/* CueTidy — the engine has no I/O. All time values are integer milliseconds. */
(function (scope) {
  "use strict";
  const segmenter =
    typeof Intl.Segmenter === "function" &&
    new Intl.Segmenter("und", { granularity: "grapheme" });
  function size(text) {
    if (!segmenter) throw new Error("segmenter");
    let count = 0;
    for (const _ of segmenter.segment(text)) count++;
    return count;
  }
  const defaults = Object.freeze({ width: 42, cps: 17, gap: 80 });
  const pad = (n, width = 2) => String(n).padStart(width, "0");
  function stamp(t) {
    return (
      [
        Math.floor(t / 3600000),
        Math.floor(t / 60000) % 60,
        Math.floor(t / 1000) % 60,
      ]
        .map((n) => pad(n))
        .join(":") +
      "," +
      pad(t % 1000, 3)
    );
  }
  function millis(s) {
    const m = /^(\d{2,3}):([0-5]\d):([0-5]\d)[,.](\d{3})$/.exec(s);
    if (!m) return NaN;
    return (+m[1] * 3600 + +m[2] * 60 + +m[3]) * 1000 + +m[4];
  }
  function parse(source) {
    if (typeof source !== "string" || !source.trim()) throw new Error("empty");
    if (
      source.length > 2000000 ||
      new TextEncoder().encode(source).length > 2000000
    )
      throw new Error("large");
    const blocks = source
      .replace(/^\uFEFF/, "")
      .replace(/\r\n?/g, "\n")
      .trim()
      .split(/\n(?:[ \t]*\n)+/);
    if (blocks.length > 12000) throw new Error("large");
    let last = 0;
    return blocks.map((block, i) => {
      const lines = block.split("\n");
      if (/^\d+$/.test(lines[0].trim())) lines.shift();
      const range = lines
        .shift()
        .trim()
        .split(/[ \t]+-->[ \t]+/);
      const [start, end] = range.map(millis);
      if (
        range.length !== 2 ||
        !(start >= last && end > start) ||
        !lines.length ||
        lines.some((s) => !s.trim() || /-->|\u0000|\uFFFD/.test(s)) ||
        lines.join("\n").length > 4096
      ) {
        throw Object.assign(new Error("syntax"), { cue: i + 1 });
      }
      last = start;
      return { id: i + 1, start, end, lines };
    });
  }
  const visible = (s) =>
    s.replace(/<\/?(?:b|i|u|font)(?:\s[^>]*)?>|\{\\[^}]*\}/gi, "").trim();
  const wordsOf = (cue) => cue.lines.map(visible).join(" ");
  function measure(cue) {
    const chars = size(wordsOf(cue));
    return {
      chars,
      width: Math.max(...cue.lines.map((line) => size(visible(line)))),
      rows: cue.lines.length,
      duration: cue.end - cue.start,
      cps: (chars * 1000) / (cue.end - cue.start),
    };
  }
  function inspect(cues, profile = defaults) {
    let maxEnd = 0;
    return cues.map((cue, i) => {
      const m = measure(cue),
        issues = [];
      const overlap = Math.max(0, Math.min(cue.end, maxEnd) - cue.start);
      if (overlap) issues.push("overlap");
      if (cues[i + 1] && cue.end > cues[i + 1].start) issues.push("leads");
      if (m.cps > profile.cps) issues.push("fast");
      if (m.width > profile.width) issues.push("wide");
      if (m.rows > 2) issues.push("rows");
      if (!wordsOf(cue).trim()) issues.push("blank");
      maxEnd = Math.max(maxEnd, cue.end);
      return { ...m, overlap, issues };
    });
  }
  function reflow(cue, width) {
    const text = cue.lines.map((s) => s.trim()).join(" ");
    // Leave markup, non-standard spacing, and speaker turns to the editor.
    if (
      cue.lines.some((s) => /[<>{}]|^\s*[-–—]|[^\S ]| {2,}/u.test(s)) ||
      size(text) > 2 * width + 1
    )
      return cue.lines;
    if (size(text) <= width) return [text];
    let best = cue.lines,
      cost = Infinity;
    for (let i = 1; i < text.length - 1; i++) {
      if (text[i] !== " ") continue;
      const a = text.slice(0, i),
        b = text.slice(i + 1);
      const x = size(a),
        y = size(b);
      if (x > width || y > width || /^[,.;:!?]/u.test(b)) continue;
      const score = Math.abs(x - y) - (/[.,;:!?]$/u.test(a) ? 6 : 0);
      if (score < cost) {
        best = [a, b];
        cost = score;
      }
    }
    return best;
  }
  function suggest(cues, profile = defaults) {
    const { width, cps, gap } = profile;
    if (
      ![width, cps, gap].every(Number.isInteger) ||
      width < 12 ||
      width > 80 ||
      cps < 5 ||
      cps > 40 ||
      gap < 0 ||
      gap > 500
    )
      throw new Error("limits");
    const original = inspect(cues, profile);
    let activeUntil = 0;
    return cues.map((cue, i) => {
      const { issues, chars } = original[i];
      const lines =
        issues.includes("wide") || issues.includes("rows")
          ? reflow(cue, width)
          : cue.lines;
      const next = cues[i + 1],
        fixes = [];
      if (lines !== cue.lines) fixes.push("wrap");
      let end = cue.end;
      if (next && !issues.includes("blank")) {
        const earliest =
          cue.start + Math.max(800, Math.ceil((chars * 1000) / cps));
        const latest = next.start - gap;
        // Never invent time past the file, move a start, or shorten a fast cue.
        if (
          cue.start >= activeUntil &&
          cue.end > next.start &&
          cue.end - next.start <= 250 &&
          latest >= earliest
        ) {
          end = latest;
          fixes.push("trim");
        } else if (
          // An earlier overlap is unchanged if it ends before the added time.
          cue.end >= activeUntil &&
          issues.includes("fast") &&
          earliest <= latest &&
          earliest - end <= 700
        ) {
          end = earliest;
          fixes.push("extend");
        }
      }
      activeUntil = Math.max(activeUntil, cue.end);
      return { ...cue, end, lines, fixes };
    });
  }
  function serialize(cues) {
    return (
      cues
        .map((cue, i) =>
          [
            String(i + 1),
            stamp(cue.start) + " --> " + stamp(cue.end),
            ...cue.lines,
          ].join("\r\n"),
        )
        .join("\r\n\r\n") + "\r\n"
    );
  }
  function csv(cues, profile, chosen) {
    const checks = inspect(cues, profile);
    const rows = cues.map((c, i) => {
      const m = checks[i];
      return [
        i + 1,
        stamp(c.start),
        stamp(c.end),
        m.cps.toFixed(2),
        m.width,
        m.rows,
        m.overlap,
        chosen.has(i) ? c.fixes.join(" ") : "",
        m.issues.join(" "),
      ];
    });
    return (
      "\uFEFF" +
      [
        "cue,start,end,cps,widest_line,rows,overlap_ms,applied,review",
        ...rows.map((row) => row.map((v) => '"' + v + '"').join(",")),
      ].join("\r\n") +
      "\r\n"
    );
  }
  const api = {
    defaults,
    parse,
    stamp,
    measure,
    inspect,
    suggest,
    serialize,
    csv,
  };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else scope.CueTidy = api;
})(globalThis);
