(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const api = window.CueTidy;
  const labels = {
    local: ["Files stay on this device", "Tệp chỉ xử lý trên máy bạn"],
    title: ["Subtitle check", "Kiểm tra phụ đề"],
    intro: [
      "Drop SRT files anywhere to check timing, line breaks and reading speed.",
      "Thả tệp SRT vào trang để kiểm tra thời gian, ngắt dòng và tốc độ đọc.",
    ],
    paste: ["Paste SRT", "Dán SRT"],
    open: ["Open SRT files", "Mở tệp SRT"],
    demo: ["Sample", "Mẫu"],
    clear: ["Close files", "Đóng tệp"],
    before: ["Original", "Bản gốc"],
    after: ["Preview", "Xem trước"],
    apply: ["Apply suggestion", "Áp dụng gợi ý"],
    undo: ["Undo change", "Hoàn tác"],
    cues: ["Total cues", "Tổng số câu"],
    flagged: ["Need review", "Cần xem lại"],
    suggest: ["Suggestions", "Có gợi ý"],
    all: ["All cues", "Tất cả"],
    attention: ["Issues", "Có lỗi"],
    csv: ["CSV report", "Báo cáo CSV"],
    save: ["Export SRT", "Xuất SRT"],
    zip: [
      "Export all SRTs and reports (.zip)",
      "Xuất tất cả SRT và báo cáo (.zip)",
    ],
    note: [
      "Files stay in this tab. Exports use the changes you apply. Review timing against the audio.",
      "Tệp chỉ nằm trong tab này. Bản xuất chỉ gồm chỉnh sửa bạn đã áp dụng. Hãy đối chiếu thời gian với âm thanh.",
    ],
    guide: ["SRT guide", "Hướng dẫn SRT"],
    batchLink: ["Check up to 100 SRT or VTT files ↗", "Kiểm tra tới 100 tệp SRT hoặc VTT ↗"],
    rule: ["Suggest a rule", "Đề xuất quy tắc"],
    pasted: ["Paste plain SRT text here.", "Dán nội dung SRT vào đây."],
    cancel: ["Cancel", "Hủy"],
    check: ["Check text", "Kiểm tra"],
    settings: ["Review limits", "Ngưỡng kiểm tra"],
    cps: ["Characters per second", "Ký tự mỗi giây"],
    width: ["Characters per line", "Ký tự mỗi dòng"],
    gap: ["Gap for timing edits (ms)", "Khoảng cách khi chỉnh (ms)"],
    change: [
      "Changing limits resets the edits in all open files.",
      "Thay đổi ngưỡng sẽ đặt lại các chỉnh sửa trong mọi tệp đang mở.",
    ],
    update: ["Update limits", "Cập nhật"],
    drop: ["Drop SRT files here", "Thả các tệp SRT ở đây"],
    prev: ["Previous cue", "Câu trước"],
    next: ["Next cue", "Câu sau"],
    fileList: ["Choose a subtitle file", "Chọn tệp phụ đề"],
    overlap: ["Overlap", "Chồng giờ"],
    leads: ["Ends late", "Kết thúc trễ"],
    fast: ["Too fast", "Quá nhanh"],
    wide: ["Long line", "Dòng dài"],
    rows: ["Extra lines", "Nhiều dòng"],
    blank: ["No visible text", "Thiếu chữ"],
    extend: ["Extend by", "Kéo dài thêm"],
    trim: ["Trim the end by", "Rút ngắn cuối câu"],
    wrap: ["Rebalance line breaks", "Ngắt lại dòng"],
    good: ["Within limits", "Đạt"],
    fixed: ["Edited", "Đã sửa"],
    cue: ["Cue", "Câu"],
    useAll: ["Apply all", "Áp dụng hết"],
    undoAll: ["Undo all", "Hoàn tác hết"],
    review: [
      "Review manually with the audio.",
      "Hãy xem lại câu này cùng âm thanh.",
    ],
    none: [
      "No flagged cues in this file.",
      "Tệp này không còn câu bị đánh dấu.",
    ],
    clean: [
      "Timing, width and reading speed are within the selected limits.",
      "Thời gian, độ dài dòng và tốc độ đọc đều trong ngưỡng đã chọn.",
    ],
    suggestion: ["Suggested", "Gợi ý"],
    changed: ["Applied", "Đã áp dụng"],
    units: ["characters", "ký tự"],
    lines: ["lines", "dòng"],
    nextOver: [
      "The next cue starts before this one ends.",
      "Câu sau bắt đầu khi câu này chưa hết.",
    ],
    limitUnit: ["chars", "ký tự"],
    limitSpeed: ["cps", "ký tự/giây"],
    files: ["files", "tệp"],
    tooMany: [
      "Open up to 30 SRT files at once, 2 MB each and 20 MB total.",
      "Tối đa 30 tệp SRT, 2 MB mỗi tệp và 20 MB tổng cộng.",
    ],
    empty: ["This file is empty.", "Tệp trống."],
    large: [
      "Limit 2 MB and 12,000 cues per file.",
      "Tối đa 2 MB và 12.000 câu mỗi tệp.",
    ],
    segmenter: [
      "Please use an up-to-date browser with Intl.Segmenter.",
      "Vui lòng dùng trình duyệt hỗ trợ Intl.Segmenter.",
    ],
    syntax: [
      "Check SRT format, timing and cue order at cue",
      "Kiểm tra định dạng SRT và thứ tự thời gian ở câu",
    ],
    invalid: [
      "Use a UTF-8 .srt file with positive durations and ordered start times.",
      "Dùng tệp .srt UTF-8, thời lượng dương và thời điểm bắt đầu tăng dần.",
    ],
    replace: [
      "Replace the current files? Unsaved edits will be lost.",
      "Thay các tệp hiện tại? Bạn sẽ mất các thay đổi chưa lưu.",
    ],
    saved: ["Prepared for download", "Đã chuẩn bị bản tải xuống"],
    more: ["Show more", "Xem thêm"],
    unsupported: ["Choose .srt files only.", "Chỉ nhận tệp .srt."],
    remaining: ["Cues still flagged", "Số câu còn cảnh báo"],
    timed: ["Time adjustment", "Chỉnh thời gian"],
  };
  const params = new URLSearchParams(location.search);
  const lang = params.get("lang");
  let vi =
    lang === "vi"
      ? 1
      : lang === "en"
        ? 0
        : Number(navigator.language?.startsWith("vi") ?? false);
  const practice = params.get("sample") === "ferry";
  const sampleLocale = vi ? "vi" : "en";
  const t = (key) => labels[key][vi];
  const demo = [
    "1\n00:00:00,800 --> 00:00:05,200\nBy sunset, the last train had already crossed the valley.",
    "2\n00:00:05,440 --> 00:00:07,040\nWe could still hear the whistle.",
    "3\n00:00:07,600 --> 00:00:11,100\nWe stopped by the water.",
    "4\n00:00:10,950 --> 00:00:14,200\nThe air smelled of pine.",
    "5\n00:00:14,600 --> 00:00:18,000\nAnd then\nthe lake\nwent quiet.",
    "6\n00:00:18,200 --> 00:00:21,100\nBên kia hồ, đèn đã sáng.",
    "7\n00:00:21,400 --> 00:00:22,200\nWe still had a long way home.",
  ].join("\n\n");
  let profile = api.defaults,
    files = [],
    current = 0,
    isDemo = true,
    filtered = false,
    preview = true,
    take = 120,
    loading = false;
  const state = () => files[current];
  const pressed = (id, on) => $(id).setAttribute("aria-pressed", String(on));
  const write = (id, value) => ($(id).textContent = value);
  function make(tag, cls, text) {
    const e = document.createElement(tag);
    e.className = cls;
    e.textContent = text;
    return e;
  }
  function init(name, raw) {
    return {
      name,
      raw,
      proposed: api.suggest(raw, profile),
      selected: 0,
      edits: new Set(),
    };
  }
  const result = (f) =>
    f.raw.map((cue, i) => (f.edits.has(i) ? f.proposed[i] : cue));
  function evaluate(f) {
    f.out = result(f);
    f.metrics = api.inspect(f.out, profile);
    f.possible = f.proposed.flatMap((c, i) => (c.fixes.length ? [i] : []));
  }
  function localize() {
    document.documentElement.lang = vi ? "vi" : "en";
    document.title = vi
      ? "Kiểm tra và sửa phụ đề SRT hàng loạt | CueTidy"
      : "SRT subtitle checker and batch repair | CueTidy";
    $("howto").href = vi ? "huong-dan/index.html" : "guide/index.html";
    $("batchLink").href = "audit/index.html?lang=" + (vi ? "vi" : "en");
    $("howto").parentElement.setAttribute(
      "aria-label",
      vi ? "Trợ giúp" : "Help",
    );
    document
      .querySelectorAll("[data-t]")
      .forEach((el) => (el.textContent = t(el.dataset.t)));
    for (const key of ["prev", "next", "fileList"])
      $(key).setAttribute("aria-label", t(key));
    pressed("vi", !!vi);
    pressed("en", !vi);
    write("status", "");
    $("error").hidden = true;
    draw();
  }
  function load(list, sample = false) {
    if (!sample && files.some((f) => f.edits.size) && !confirm(t("replace")))
      return;
    files = list;
    current = 0;
    isDemo = sample;
    filtered = false;
    take = 120;
    preview = true;
    files.forEach(evaluate);
    $("fileList").replaceChildren(
      ...files.map((f, i) => new Option(i + 1 + " · " + f.name, i)),
    );
    $("fileList").value = "0";
    $("rows").scrollTop = 0;
    $("error").hidden = true;
    write("status", "");
    draw();
  }
  function error(e, index) {
    let msg = Object.hasOwn(labels, e.message) ? t(e.message) : t("invalid");
    if (e.cue) msg += " " + e.cue + ".";
    write("error", (index ? "#" + index + " · " : "") + msg);
    $("error").hidden = false;
  }
  async function readFiles(input) {
    const items = Array.from(input);
    if (!items.length || loading) return;
    loading = true;
    $("open").disabled = true;
    let index = 0;
    try {
      if (
        items.length > 30 ||
        items.some((f) => f.size > 2000000) ||
        items.reduce((s, f) => s + f.size, 0) > 20000000
      )
        throw new Error("tooMany");
      const list = [];
      for (const f of items) {
        index++;
        if (!/\.srt$/i.test(f.name)) throw new Error("unsupported");
        const text = new TextDecoder("utf-8", { fatal: true }).decode(
          await f.arrayBuffer(),
        );
        list.push(init(f.name, api.parse(text)));
      }
      load(list);
    } catch (e) {
      error(e, index);
    } finally {
      $("files").value = "";
      loading = false;
      $("open").disabled = false;
    }
  }
  function draw() {
    const f = state();
    $("demo").hidden = !isDemo;
    $("reset").hidden = isDemo;
    $("filename").hidden = files.length > 1;
    write("filename", f.name);
    $("fileSwitch").hidden = files.length < 2;
    $("batch").hidden = files.length < 2;
    write("fileCount", files.length > 1 ? files.length + " " + t("files") : "");
    write(
      "limits",
      profile.width +
        " " +
        t("limitUnit") +
        " · " +
        profile.cps +
        " " +
        t("limitSpeed"),
    );
    $("settings").title = t("settings");
    write("count", f.raw.length);
    write("issues", f.metrics.filter((m) => m.issues.length).length);
    const pending = f.possible.length - f.edits.size;
    write("canFix", pending);
    $("bulk").disabled = !f.possible.length;
    write(
      "bulk",
      pending
        ? t("useAll") + " (" + pending + ")"
        : f.edits.size
          ? t("undoAll")
          : t("useAll"),
    );
    write("saveLabel", t("save"));
    pressed("all", !filtered);
    pressed("flagged", filtered);
    drawRows();
    drawCue();
  }
  function drawRows() {
    const f = state(),
      list = $("rows"),
      fragment = document.createDocumentFragment();
    const scroll = list.scrollTop;
    let seen = 0;
    for (const [i, cue] of f.out.entries()) {
      const warnings = f.metrics[i].issues;
      if (filtered && !warnings.length) continue;
      if (++seen > take) {
        const more = make("button", "text", t("more"));
        more.onclick = () => {
          take += 120;
          drawRows();
        };
        fragment.append(more);
        break;
      }
      const row = make(
        "button",
        "row" + (f.selected === i ? " active" : ""),
        "",
      );
      row.dataset.i = i;
      row.setAttribute("aria-current", String(i === f.selected));
      const text = make("span", "snip", "");
      text.append(
        make("time", "", api.stamp(cue.start)),
        document.createTextNode(cue.lines.join(" ")),
      );
      const label = warnings.length
        ? t(warnings[0]) +
          (warnings.length > 1 ? " +" + (warnings.length - 1) : "")
        : t(f.edits.has(i) ? "fixed" : "good");
      row.append(
        make("span", "num", String(i + 1).padStart(2, "0")),
        text,
        make(
          "span",
          "chip " + (warnings.length ? "" : f.edits.has(i) ? "good" : "clean"),
          label,
        ),
      );
      row.onclick = () => choose(i);
      fragment.append(row);
    }
    if (!seen) fragment.append(make("p", "none", t("none")));
    list.replaceChildren(fragment);
    list.scrollTop = scroll;
  }
  function choose(i) {
    const f = state();
    if (i < 0 || i >= f.raw.length) return;
    f.selected = i;
    preview = true;
    if (filtered && !f.metrics[i].issues.length) {
      filtered = false;
      pressed("all", true);
      pressed("flagged", false);
    }
    take = Math.max(take, i + 1);
    drawRows();
    drawCue();
    const list = $("rows"),
      row = list.querySelector(".active");
    if (row) {
      const a = row.getBoundingClientRect(),
        b = list.getBoundingClientRect();
      if (a.top < b.top || a.bottom > b.bottom)
        list.scrollTop += a.top - b.top - b.height / 3;
    }
  }
  function drawCue() {
    const f = state(),
      i = f.selected,
      orig = f.raw[i],
      p = f.proposed[i],
      c = preview ? p : orig,
      m = f.metrics[i];
    const changed = f.edits.has(i),
      metrics = api.measure(c);
    pressed("after", preview);
    pressed("before", !preview);
    write("caption", c.lines.join("\n"));
    write("position", i + 1 + " / " + f.raw.length);
    write("time", api.stamp(c.start) + " – " + api.stamp(c.end));
    write("cueTitle", t("cue") + " " + String(i + 1).padStart(2, "0"));
    write(
      "duration",
      (metrics.duration / 1000).toFixed(2) +
        " s · " +
        metrics.cps.toFixed(1) +
        " " +
        t("limitSpeed"),
    );
    $("prev").disabled = i === 0;
    $("next").disabled = i === f.raw.length - 1;
    const panel = $("inspector");
    panel.replaceChildren();
    const info = (title, text, good = false) => {
      const line = make("p", good ? "good" : "", "");
      line.append(make("b", "", title), document.createTextNode("  " + text));
      panel.append(line);
    };
    const values = {
      leads: t("nextOver"),
      fast: m.cps.toFixed(2) + " / " + profile.cps + " " + t("limitSpeed"),
      wide: m.width + " / " + profile.width + " " + t("units"),
      rows: m.rows + " / 2 " + t("lines"),
      overlap: m.overlap + " ms",
      blank: "",
    };
    for (const k of m.issues) info(t(k), values[k]);

    if (p.fixes.length) {
      const text = p.fixes
        .map(
          (k) =>
            t(k) +
            (k === "wrap" ? "" : " " + Math.abs(p.end - orig.end) + " ms"),
        )
        .join(" · ");
      info(t(changed ? "changed" : "suggestion"), text, true);
    }
    if (!m.issues.length && !p.fixes.length) info(t("good"), t("clean"), true);
    if (m.issues.length && (!p.fixes.length || changed))
      panel.append(make("p", "", t("review")));
    $("apply").hidden = !p.fixes.length;
    write("apply", t(changed ? "undo" : "apply"));
  }
  function refresh() {
    const f = state();
    evaluate(f);
    if (filtered && !f.metrics[f.selected].issues.length) {
      const i = f.metrics.findIndex((m) => m.issues.length);
      if (i >= 0) f.selected = i;
    }
    preview = true;
    draw();
    write(
      "status",
      t("remaining") + " · " + f.metrics.filter((m) => m.issues.length).length,
    );
  }
  function basename(f) {
    return (
      f.name
        .replace(/\.srt$/i, "")
        .replace(/[^a-zA-Z0-9\p{L}\p{M} _-]/gu, "_")
        .trim()
        .slice(0, 90) || "subtitles"
    );
  }
  const report = (f) => api.csv(f.out, profile, f.edits);
  function download(name, body) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      body instanceof Blob
        ? body
        : new Blob([body], { type: "text/plain;charset=utf-8" }),
    );
    a.download = name;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
    write("status", t("saved") + " · " + name);
  }
  $("apply").onclick = () => {
    const f = state(),
      i = f.selected;
    if (f.edits.has(i)) f.edits.delete(i);
    else f.edits.add(i);
    refresh();
  };
  $("bulk").onclick = () => {
    const f = state();
    f.edits =
      f.edits.size === f.possible.length ? new Set() : new Set(f.possible);
    refresh();
  };
  $("open").onclick = () => $("files").click();
  $("files").onchange = (e) => readFiles(e.target.files);
  $("fileList").onchange = (e) => {
    current = Number(e.target.value);
    take = 120;
    filtered = false;
    preview = true;
    write("status", "");
    $("rows").scrollTop = 0;
    draw();
    choose(state().selected);
  };
  $("reset").onclick = () => {
    if (!files.some((f) => f.edits.size) || confirm(t("replace"))) start();
  };
  $("paste").onclick = () => $("entry").showModal();
  $("pasteForm").onsubmit = (e) => {
    e.preventDefault();
    $("entry").close();
    try {
      load([init("captions.srt", api.parse($("raw").value))]);
      $("raw").value = "";
    } catch (err) {
      error(err);
    }
  };
  for (const button of document.querySelectorAll(".cancel"))
    button.onclick = () => button.closest("dialog").close();
  $("settings").onclick = () => {
    $("speed").value = profile.cps;
    $("length").value = profile.width;
    $("gap").value = profile.gap;
    $("profile").showModal();
  };
  $("settingsForm").onsubmit = (e) => {
    e.preventDefault();
    const next = {
      width: $("length").valueAsNumber,
      cps: $("speed").valueAsNumber,
      gap: $("gap").valueAsNumber,
    };
    $("profile").close();
    if (Object.keys(next).every((k) => profile[k] === next[k])) return;
    if (files.some((f) => f.edits.size) && !confirm(t("change"))) return;
    profile = next;
    files = files.map((f) => init(f.name, f.raw));
    files.forEach(evaluate);
    filtered = false;
    take = 120;
    preview = true;
    $("rows").scrollTop = 0;
    write("status", "");
    draw();
  };
  $("prev").onclick = () => choose(state().selected - 1);
  $("next").onclick = () => choose(state().selected + 1);
  $("before").onclick = () => {
    preview = false;
    drawCue();
  };
  $("after").onclick = () => {
    preview = true;
    drawCue();
  };
  for (const id of ["all", "flagged"])
    $(id).onclick = () => {
      filtered = id === "flagged";
      take = 120;
      $("rows").scrollTop = 0;
      const i = filtered
        ? state().metrics.findIndex((m) => m.issues.length)
        : 0;
      if (i >= 0) state().selected = i;
      preview = true;
      draw();
    };
  $("en").onclick = () => {
    vi = 0;
    localize();
  };
  $("vi").onclick = () => {
    vi = 1;
    localize();
  };
  $("download").onclick = () =>
    download(basename(state()) + ".tidy.srt", api.serialize(state().out));
  $("csv").onclick = () =>
    download(basename(state()) + ".qa.csv", report(state()));
  $("zip").onclick = () =>
    download(
      "CueTidy.zip",
      cueZip(
        files.flatMap((f, i) => {
          const base = String(i + 1).padStart(2, "0") + "-" + basename(f);
          return [
            [base + ".tidy.srt", api.serialize(f.out)],
            [base + ".qa.csv", report(f)],
          ];
        }),
      ),
    );
  let dragTimer;
  window.addEventListener("dragover", (e) => {
    e.preventDefault();
    $("drag").hidden = false;
    clearTimeout(dragTimer);
    dragTimer = setTimeout(() => ($("drag").hidden = true), 180);
  });
  window.addEventListener("drop", (e) => {
    e.preventDefault();
    $("drag").hidden = true;
    readFiles(e.dataTransfer.files);
  });
  function start() {
    $("raw").value = "";
    if (practice) {
      load(
        [init("ferry.srt", api.parse(window.cueLesson(sampleLocale)))],
        true,
      );
    } else {
      load([init("last-train.srt", api.parse(demo))], true);
    }
  }
  start();
  localize();
})();
