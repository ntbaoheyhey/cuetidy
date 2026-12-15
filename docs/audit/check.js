// CueTidy batch checks. Uses no dependency, network, storage or external service.
(function (scope) {
  "use strict";
  const limits = Object.freeze({
    files: 100,
    bytes: 2000000,
    batch: 25000000,
    cues: 12000,
  });
  const fail = (format, code) => ({
    format,
    count: 0,
    findings: [{ code, line: 0, cue: 0 }],
  });
  function formatOf(name) {
    return /\.vtt$/i.test(name) ? "vtt" : /\.srt$/i.test(name) ? "srt" : null;
  }
  function time(s, vtt) {
    const m = (
      vtt
        ? /^(?:(\d{2,}):)?([0-5]\d):([0-5]\d)\.(\d{3})$/
        : /^(\d{2,}):([0-5]\d):([0-5]\d)[,.](\d{3})$/
    ).exec(s);
    if (!m) return null;
    const ms = ((+(m[1] || 0) * 60 + +m[2]) * 60 + +m[3]) * 1000 + +m[4];
    return Number.isSafeInteger(ms) ? ms : null;
  }
  const visible = (s) =>
    s
      .replace(
        /<(?:\/?(?:b|u|i|font|c|v|lang|ruby|rt)(?:[. \t][^<>]*)?|\d[\d:.]*)>/gi,
        "",
      )
      .replace(
        /\{\\[^{}]*\}|&(?:nbsp|lrm|rlm|#160);|[\s\u200b-\u200f\ufeff]/gi,
        "",
      ).length > 0;
  function audit(input, format, minimum = 1) {
    if (format !== "srt" && format !== "vtt") throw new TypeError("format");
    if (!Number.isInteger(minimum) || minimum < 1 || minimum > 60000)
      throw new RangeError("threshold");
    if (typeof input === "string") {
      if (input.length > limits.bytes) return fail(format, "limit");
      input = new TextEncoder().encode(input);
    }
    if (input.byteLength > limits.bytes) return fail(format, "limit");
    let text;
    try {
      text = new TextDecoder("utf-8", { fatal: true }).decode(input);
    } catch {
      return fail(format, "encoding");
    }
    if (text.includes("\0")) return fail(format, "encoding");
    text = text.replace(/\r\n?/g, "\n");
    let breaks = 0;
    for (const c of text)
      if (c === "\n" && ++breaks > 100000) return fail(format, "limit");
    const lines = text.split("\n"),
      vtt = format === "vtt";
    const out = { format, count: 0, findings: [] },
      timed = [];
    const add = (code, details) => out.findings.push({ code, ...details });
    let i = 0,
      latest = -1,
      seenTimed = false;
    if (vtt) {
      if (!/^WEBVTT(?:[ \t].*)?$/.test(lines[0]) || lines[0].includes("-->"))
        add("header", { line: 1, cue: 0 });
      else {
        i++;
        while (i < lines.length && lines[i].trim() && !lines[i].includes("-->"))
          i++;
        if (i < lines.length && lines[i].includes("-->"))
          add("separator", { line: i + 1, cue: 0 });
      }
    }
    while (i < lines.length) {
      if (!lines[i].trim()) {
        i++;
        continue;
      }
      const first = i;
      while (i < lines.length && lines[i].trim()) i++;
      const label = lines[first].trim();
      if (
        vtt &&
        (/^NOTE(?:[ \t]|$)/.test(label) ||
          (!seenTimed && /^(STYLE|REGION)$/.test(label))) &&
        !label.includes("-->")
      ) {
        if (!lines.slice(first, i).some((l) => l.includes("-->"))) continue;
      }
      if (++out.count > limits.cues) return fail(format, "limit");
      const cue = out.count;
      let row = first;
      if (
        !label.includes("-->") &&
        (vtt || /^\d+$/.test(label)) &&
        first + 1 < i
      )
        row++;
      const line = row + 1;
      const m = /^(\S+)[ \t]+-->[ \t]+(\S+)(?:[ \t]+(.+))?$/.exec(
        lines[row].trim(),
      );
      const start = m ? time(m[1], vtt) : null,
        end = m ? time(m[2], vtt) : null;
      if (
        start === null ||
        end === null ||
        (!vtt && m[3]) ||
        m[3]?.includes("-->")
      ) {
        add("timing", { cue, line });
        continue;
      }
      seenTimed = true;
      const data = { cue, line, start, end };
      if (start < latest) add("order", data);
      latest = Math.max(latest, start);
      if (end <= start) add("interval", data);
      else timed.push(data);
      let hasText = false,
        joined = false;
      for (let k = row + 1; k < i; k++) {
        if (lines[k].includes("-->")) {
          if (!joined) add("separator", { cue, line: k + 1 });
          joined = true;
        }
        if (!joined && visible(lines[k])) hasText = true;
      }
      if (!hasText) add("empty", data);
    }
    if (!out.count) add("no_cues", { line: 0, cue: 0 });
    // Keep the longest active interval so nested overlaps stay visible.
    timed.sort((a, b) => a.start - b.start || a.cue - b.cue);
    let longest = null;
    for (const item of timed) {
      if (longest) {
        const overlap = Math.min(longest.end, item.end) - item.start;
        if (overlap >= minimum)
          add("overlap", { ...item, other: longest.cue, overlap });
      }
      if (!longest || item.end > longest.end) longest = item;
    }
    out.findings.sort((a, b) => a.line - b.line);
    return out;
  }
  function csv(results) {
    const rows = [
      "file,format,blocks,cue,line,check,start_ms,end_ms,overlap_ms,other_cue",
    ];
    results.forEach((r, index) => {
      for (const item of r.findings.length ? r.findings : [{ code: "clear" }]) {
        rows.push(
          [
            index + 1,
            r.format,
            r.count,
            item.cue || "",
            item.line || "",
            item.code,
            item.start,
            item.end,
            item.overlap,
            item.other,
          ].join(","),
        );
      }
    });
    return rows.join("\r\n") + "\r\n";
  }
  const api = { limits, formatOf, audit, csv, fail };
  if (typeof module === "undefined" || !module.exports) {
    scope.CueAudit = api;
    return;
  }
  module.exports = api;
  if (require.main !== module) return;
  const fs = require("node:fs"),
    args = process.argv.slice(2);
  let minimum = 1;
  if (args[0]?.startsWith("--min-ms=")) minimum = Number(args.shift().slice(9));
  const usage = "node check.js [--min-ms=1] first.vtt second.srt > audit.csv\n";
  const help = args[0] === "--help";
  if (
    help ||
    !Number.isInteger(minimum) ||
    minimum < 1 ||
    minimum > 60000 ||
    !args.length ||
    args.length > limits.files
  ) {
    process.stderr.write(usage);
    process.exitCode = help ? 0 : 2;
    return;
  }
  let used = 0;
  const reports = args.map((name) => {
    const format = formatOf(name);
    if (!format) return fail("other", "format");
    let fd;
    try {
      fd = fs.openSync(
        name,
        fs.constants.O_RDONLY |
          (fs.constants.O_NOFOLLOW || 0) |
          (fs.constants.O_NONBLOCK || 0),
      );
      const st = fs.fstatSync(fd);
      if (!st.isFile()) return fail(format, "unreadable");
      if (st.size > limits.bytes || used + st.size > limits.batch)
        return fail(format, "limit");
      const buffer = Buffer.alloc(st.size + 1);
      let pos = 0;
      while (pos < buffer.length) {
        const n = fs.readSync(fd, buffer, pos, buffer.length - pos, null);
        if (n === 0) break;
        pos += n;
      }
      if (pos !== st.size) return fail(format, "unreadable");
      used += pos;
      return audit(buffer.subarray(0, pos), format, minimum);
    } catch {
      return fail(format, "unreadable");
    } finally {
      if (fd !== undefined) fs.closeSync(fd);
    }
  });
  process.stdout.write(csv(reports));
  const issue = reports.flatMap((r) => r.findings.map((f) => f.code));
  process.exitCode = issue.some((c) =>
    ["limit", "unreadable", "encoding", "format"].includes(c),
  )
    ? 2
    : issue.length
      ? 1
      : 0;
})(globalThis);
