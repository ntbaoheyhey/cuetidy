(() => {
  "use strict";
  const $ = (id) => document.getElementById(id),
    api = window.CueAudit;
  const translations = {
    kicker: ["SRT + WEBVTT", "SRT + WEBVTT"],
    title: ["Batch caption check", "Kiểm tra phụ đề hàng loạt"],
    intro: [
      "Catch timing problems across a whole delivery. Files stay on this device. The CSV omits names and dialogue.",
      "Rà soát thời gian cho cả bộ phụ đề ngay trên máy. Báo cáo CSV bỏ tên tệp và lời thoại.",
    ],
    pick: ["Choose files", "Chọn tệp"],
    hint: [
      "Or drop files here. Up to 100 UTF-8 files, 2 MB each, 25 MB total.",
      "Hoặc thả tệp vào đây. Tối đa 100 tệp UTF-8, 2 MB mỗi tệp, tổng 25 MB.",
    ],
    threshold: ["Minimum overlap", "Chồng giờ từ"],
    clear: ["Clear", "Xóa danh sách"],
    sample: ["Try samples", "Thử tệp mẫu"],
    csv: ["Export CSV", "Xuất CSV"],
    batch: ["Files", "Tệp"],
    flags: ["Findings", "Cần xem"],
    note: [
      "Overlap can be intentional, for example when two speakers talk together. Review timing against the video. This check does not edit the source.",
      "Hai người nói cùng lúc có thể cần hai dòng hiện đồng thời. Hãy đối chiếu với video trước khi sửa. Công cụ này giữ nguyên tệp gốc.",
    ],
    details: ["What does the report cover?", "Báo cáo có gì?"],
    how: [
      "File numbers match the list above. Line numbers start at 1. A cue may have several findings. A clear file has one summary row.",
      "Tệp được đánh số theo danh sách trên. Số dòng bắt đầu từ 1. Một câu có thể có nhiều lỗi. Tệp không có cảnh báo sẽ có một dòng tổng kết.",
    ],
    scope: [
      "Checks cover timestamps, empty cues, order and overlaps. WebVTT positioning settings are ignored. Reading speed, wording and placement still need review.",
      "Công cụ kiểm tra mốc giờ, câu trống, thứ tự và chồng thời gian. Công cụ bỏ qua thiết lập vị trí WebVTT. Tốc độ đọc, nội dung và vị trí hiển thị cần được xem lại.",
    ],
    limit: [
      "Up to 12,000 cue blocks and 100,000 line breaks per file. Review the report before sharing as it contains timings and line numbers.",
      "Tối đa 12.000 khối phụ đề và 100.000 dấu xuống dòng mỗi tệp. Kiểm tra trước khi chia sẻ vì báo cáo chứa mốc thời gian và số dòng.",
    ],
    editor: ["SRT editor", "Chỉnh sửa SRT"],
    cli: ["Run in a terminal", "Chạy từ dòng lệnh"],
    request: ["Request a workflow", "Đề xuất quy tắc riêng"],
    samples: ["Sample files", "Tệp mẫu"],
    your: ["Your files", "Tệp của bạn"],
    ready: ["Check a delivery", "Chọn bộ phụ đề"],
    blocks: ["cue blocks", "khối phụ đề"],
    files: ["files", "tệp"],
    review: ["findings", "mục cần xem"],
    pickOne: ["Select a file", "Chọn một tệp"],
    clean: [
      "No findings at these settings.",
      "Không có cảnh báo ở ngưỡng đã chọn.",
    ],
    cue: ["Cue", "Câu"],
    line: ["Line", "Dòng"],
    compared: ["with cue", "với câu"],
    checking: ["Checking files…", "Đang kiểm tra…"],
    more: ["Load more", "Xem thêm"],
    tooLarge: [
      "Choose up to 100 files and 25 MB total. The previous results are unchanged.",
      "Chọn tối đa 100 tệp với tổng dung lượng 25 MB. Kết quả cũ vẫn được giữ.",
    ],
    overlap: ["Overlap", "Chồng giờ"],
    interval: [
      "End time is at or before start",
      "Kết thúc trước hoặc cùng lúc bắt đầu",
    ],
    order: ["Start times are out of order", "Mốc bắt đầu sai thứ tự"],
    header: [
      "Missing or invalid WEBVTT header",
      "Thiếu hoặc sai tiêu đề WEBVTT",
    ],
    separator: [
      "Check the blank line before this cue",
      "Kiểm tra dòng trống trước câu này",
    ],
    timing: ["Unrecognized time range", "Sai định dạng mốc thời gian"],
    empty: ["No visible caption text", "Không có chữ hiển thị"],
    no_cues: ["No caption blocks found", "Không có khối phụ đề"],
    encoding: ["Save the file in UTF-8 first", "Hãy lưu tệp dưới dạng UTF-8"],
    limitFile: [
      "File exceeds the size or cue limit",
      "Tệp vượt giới hạn kích thước hoặc số câu",
    ],
    format: ["Choose an SRT or VTT file", "Cần tệp SRT hoặc VTT"],
    unreadable: ["Unable to read this file", "Không đọc được tệp này"],
  };
  const samples = [
    [
      "ferry.vi.vtt",
      "WEBVTT\n\n00:00.000 --> 00:03.400\nChuyến phà sắp rời bến.\n\n00:02.800 --> 00:05.000\nMời lên tàu.\n\n00:05.100 --> 00:07.000\n<b></b>",
    ],
    [
      "walkthrough.en.srt",
      "1\n00:00:00,000 --> 00:00:02,500\nFind the blue sign.\n\n2\n00:00:02,600 --> 00:00:02,600\nTurn left.",
    ],
    [
      "museum.fr.vtt",
      "WEBVTT\n\n00:00.000 --> 00:02.100\nBienvenue.\n\n00:02.150 --> 00:04.000\nEntrez ici.",
    ],
  ];
  const params = new URLSearchParams(location.search);
  let lang = params.get("lang") || navigator.language;
  let vi = lang.startsWith("vi"),
    rows = [],
    chosen = 0,
    mode = "samples",
    generation = 0,
    cap = 60;
  const t = (k) => translations[k][vi ? 1 : 0];
  const quantity = (n, key) =>
    n + " " + (!vi && n === 1 ? t(key).slice(0, -1) : t(key));
  let loading = false;
  function el(tag, txt, cls) {
    const n = document.createElement(tag);
    if (txt !== undefined) n.textContent = txt;
    if (cls) n.className = cls;
    return n;
  }
  function summary(r) {
    const threshold = Number($("threshold").value);
    return {
      ...r,
      findings: r.findings.filter(
        (f) => f.code !== "overlap" || f.overlap >= threshold,
      ),
    };
  }
  function clock(ms) {
    const n = Math.trunc(ms / 1000),
      pad = (v) => String(v).padStart(2, "0");
    return (
      pad(Math.trunc(n / 3600)) +
      ":" +
      pad(Math.trunc((n % 3600) / 60)) +
      ":" +
      pad(n % 60) +
      "." +
      String(ms % 1000).padStart(3, "0")
    );
  }
  function detail() {
    const slot = $("findings"),
      selected = rows[chosen],
      pos = slot.scrollTop;
    slot.replaceChildren();
    $("selected").textContent = selected ? selected.name : t("pickOne");
    $("count").textContent = "";
    if (!selected) return;
    const r = summary(selected.report);
    $("count").textContent = quantity(r.count, "blocks");
    if (!r.findings.length) slot.append(el("p", t("clean"), "quiet"));
    for (const f of r.findings.slice(0, cap)) {
      const li = el("div", undefined, "finding"),
        loc = el("div", undefined, "where");
      loc.append(el("strong", f.cue ? t("cue") + " " + f.cue : "—"));
      if (f.line) loc.append(el("small", t("line") + " " + f.line));
      const desc = el("div");
      desc.append(
        el(
          "strong",
          t(f.code === "limit" ? "limitFile" : f.code) +
            (f.overlap
              ? " · " + f.overlap + " ms " + t("compared") + " " + f.other
              : ""),
        ),
      );
      if (f.start !== undefined)
        desc.append(el("small", clock(f.start) + " → " + clock(f.end), "time"));
      li.append(loc, desc);
      slot.append(li);
    }
    if (r.findings.length > cap) {
      const more = el("button", t("more"), "outline");
      more.onclick = () => {
        cap += 60;
        detail();
        slot.focus({ preventScroll: true });
      };
      slot.append(more);
    }
    slot.scrollTop = cap > 60 ? pos : 0;
  }
  function selectIndex(i) {
    chosen = i;
    cap = 60;
    [...$("list").children].forEach((n, j) =>
      n.setAttribute("aria-pressed", String(j === i)),
    );
    detail();
  }
  function show() {
    document.documentElement.lang = vi ? "vi" : "en";
    document.title = t("title") + " | CueTidy";
    document
      .querySelector("nav")
      .setAttribute("aria-label", vi ? "Ngôn ngữ" : "Language");
    for (const k of ["en", "vi"])
      $(k).setAttribute("aria-pressed", String(k === (vi ? "vi" : "en")));
    for (const k of ["edit", "back"])
      $(k).href = "../index.html?lang=" + (vi ? "vi" : "en");
    document
      .querySelectorAll("[data-i]")
      .forEach((e) => (e.textContent = t(e.dataset.i)));
    $("head").textContent = t(mode);
    $("clear").textContent = mode === "ready" ? t("sample") : t("clear");
    $("csv").disabled = loading || !rows.length;
    $("list").replaceChildren();
    let count = 0,
      total = 0;
    rows.forEach((file, i) => {
      const r = summary(file.report);
      count += r.count;
      total += r.findings.length;
      const b = el("button", undefined, "file");
      const title = el("span", file.name, "name");
      title.append(el("small", quantity(r.count, "blocks")));
      const badge = el(
        "span",
        r.findings.length,
        "n" + (r.findings.length ? "" : " good"),
      );
      b.append(el("span", String(i + 1).padStart(2, "0"), "num"), title, badge);
      b.onclick = () => selectIndex(i);
      $("list").append(b);
    });
    $("stats").textContent = [
      quantity(rows.length, "files"),
      quantity(count, "blocks"),
      quantity(total, "review"),
    ].join(" · ");
    selectIndex(chosen);
  }
  function useSamples() {
    rows = samples.map(([name, text]) => ({
      name,
      report: api.audit(text, api.formatOf(name)),
    }));
    mode = "samples";
    chosen = 0;
    show();
  }
  async function load(files) {
    if (!files.length) return;
    if (
      files.length > api.limits.files ||
      files.reduce((n, f) => n + f.size, 0) > api.limits.batch
    ) {
      $("error").textContent = t("tooLarge");
      $("error").hidden = false;
      return;
    }
    $("error").hidden = true;
    const id = ++generation,
      results = [];
    loading = true;
    $("csv").disabled = true;
    for (const file of files) {
      $("stats").textContent =
        t("checking") + " " + (results.length + 1) + "/" + files.length;
      let report;
      const format = api.formatOf(file.name);
      if (!format) report = api.fail("other", "format");
      else if (file.size > api.limits.bytes) report = api.fail(format, "limit");
      else
        try {
          report = api.audit(await file.arrayBuffer(), format);
        } catch {
          report = api.fail(format, "unreadable");
        }
      if (generation !== id) return;
      results.push({ name: file.name, report });
    }
    loading = false;
    mode = "your";
    rows = results;
    chosen = 0;
    show();
  }
  $("open").onclick = () => $("files").click();
  $("files").onchange = (e) => {
    const files = Array.from(e.target.files);
    e.target.value = "";
    load(files);
  };
  $("clear").onclick = () => {
    generation++;
    loading = false;
    $("error").hidden = true;
    if (mode === "ready") return useSamples();
    mode = "ready";
    rows = [];
    chosen = 0;
    show();
  };
  $("csv").onclick = () => {
    const content = api.csv(rows.map((row) => summary(row.report)));
    const a = el("a");
    a.href = URL.createObjectURL(
      new Blob([content], { type: "text/csv;charset=utf-8" }),
    );
    a.download =
      mode === "samples" ? "cuetidy-sample.csv" : "cuetidy-audit.csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  };
  $("threshold").onchange = show;
  for (const key of ["vi", "en"])
    $(key).onclick = () => {
      vi = key === "vi";
      $("error").textContent = t("tooLarge");
      show();
    };
  document.ondragover = (e) => {
    e.preventDefault();
    $("drop").classList.add("active");
  };
  document.ondragleave = (e) => {
    if (!e.relatedTarget) $("drop").classList.remove("active");
  };
  document.ondrop = (e) => {
    e.preventDefault();
    $("drop").classList.remove("active");
    load(Array.from(e.dataTransfer.files));
  };
  useSamples();
})();
