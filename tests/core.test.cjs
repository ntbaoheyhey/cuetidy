const test = require("node:test");
const assert = require("node:assert/strict");
const {
  parse,
  measure,
  inspect,
  stamp,
  serialize,
  suggest,
  csv,
  defaults,
} = require("../docs/core.js");
const zip = require("../docs/zip.js");
const c = (start, end, ...lines) => ({ start, end, lines });
test("BOM, CRLF, optional numbers, decimal time and Vietnamese graphemes", () => {
  const a = parse(
    "\uFEFF98\r\n00:00:00.003 --> 00:00:01,003\r\n" +
      "ế".normalize("NFD").repeat(15) +
      "\r\n👩‍💻\r\n\r\n00:00:01,003 --> 00:00:03,100\r\nHai",
  );
  assert.equal(measure(a[0]).chars, 17);
  assert.deepEqual(inspect(a)[0].issues, []);
  assert.deepEqual(parse(serialize(a)), a);
  assert.equal(stamp(360000000), "100:00:00,000");
});
test("malformed input cannot silently drop a caption", () => {
  for (const bad of [
    "",
    "WEBVTT",
    "1\n00:00:03,000 --> 00:00:01,000\nA",
    "00:00:60,000 --> 00:01:01,000\nX",
    "1\n00:00:00,000 --> 00:00:10,000\nA\n2\n00:00:02,000 --> 00:00:03,000\nB",
    "00:00:00,000 --> 00:00:10,000\n ",
  ])
    assert.throws(() => parse(bad));
  assert.throws(() => suggest([], { ...defaults, cps: 0 }));
});
test("only shorten a small overlap with enough reading time", () => {
  const a = [c(0, 2000, "A"), c(1800, 2500, "B")];
  const changed = suggest(a);
  assert.equal(changed[0].end, 1720);
  assert.deepEqual(
    inspect(changed).map((r) => r.issues),
    [[], []],
  );
  assert.equal(suggest([c(0, 2000, "J".repeat(32)), a[1]])[0].end, 2000);
  assert.equal(suggest([c(0, 2100, "A"), a[1]])[0].end, 2100);
  assert.deepEqual(
    inspect([c(0, 5000, "A"), c(1000, 2000, "B"), c(2900, 5500, "C")]).map(
      (m) => m.overlap,
    ),
    [0, 1000, 2100],
  );
});
test("readability changes require room, including the configured gap", () => {
  const row = c(0, 800, "a".repeat(20));
  assert.equal(suggest([row, c(1300, 2400, "b")])[0].end, 1177);
  assert.equal(suggest([row, c(1200, 2400, "b")])[0].end, 800);
  assert.equal(suggest([row])[0].end, 800);
  assert.equal(
    suggest([c(0, 100, "a".repeat(20)), c(3000, 5000, "OK")])[0].end,
    100,
  );
});
test("balanced reflow preserves words and avoids speaker changes and formatting", () => {
  const text = "Thành phố lên đèn, chuyến tàu cuối cùng đã qua cầu.";
  const result = suggest([c(0, 5000, text)])[0];
  assert.equal(result.lines.length, 2);
  assert.equal(result.lines.join(" "), text);
  for (const s of [
    "- " + text,
    "<i>" + text + "</i>",
    text.replace(" ", "  "),
    "f".repeat(80),
  ]) {
    assert.deepEqual(suggest([c(0, 5000, s)])[0].lines, [s]);
  }
});
test("500 timelines keep starts and words and never introduce new overlaps", () => {
  let seed = 123;
  const rand = (n) => {
    seed = (1664525 * seed + 1013904223) >>> 0;
    return seed % n;
  };
  for (let j = 0; j < 500; j++) {
    const a = Array.from({ length: 8 }, (_, i) =>
      c(
        i * 1500,
        i * 1500 + rand(2100) + 80,
        "ab ".repeat(rand(26) + 1).trim(),
      ),
    );
    const b = suggest(a);
    b.forEach((cue, i) => {
      assert.equal(cue.start, a[i].start);
      assert.ok(cue.end > cue.start);
      assert.equal(cue.lines.join(" "), a[i].lines.join(" "));
      if (a[i + 1] && a[i].end <= a[i + 1].start)
        assert.ok(cue.end <= a[i + 1].start);
      if (cue.fixes.includes("trim"))
        assert.ok(measure(cue).cps <= defaults.cps);
    });
  }
});
test("CSV contains measurements and no dialogue, ZIP has plain file names", async () => {
  const a = suggest([c(0, 3000, "=PRIVATE_CANARY")]);
  const text = csv(a, defaults, new Set());
  assert.ok(!text.includes("PRIVATE_CANARY"));
  assert.match(text, /00:00:03,000/);
  assert.throws(() => zip([["../secret", "test"]]));
  assert.ok(zip([["01-ví dụ.csv", text]]).size > text.length);
});

test("a short incoming overlap need not block a safe extension into silence", () => {
  const a = [
    c(0, 2400, "one"),
    c(2200, 3200, "x".repeat(23)),
    c(4400, 8700, "three"),
  ];
  const b = suggest(a);
  assert.deepEqual(
    b.map((cue) => cue.end),
    [2120, 3553, 8700],
  );
  assert.deepEqual(
    inspect(b).map((m) => m.issues),
    [[], [], []],
  );
  // Applying only the second suggestion may not increase any overlap.
  assert.equal(inspect([a[0], b[1], a[2]])[1].overlap, 200);
  // The previous caption still covers the proposed extension here.
  assert.equal(suggest([c(0, 3800, "one"), a[1], a[2]])[1].end, 3200);
});

test("both guide examples match their real edits, exports and reports", () => {
  const lesson = require("../docs/lesson.js");
  for (const locale of ["en", "vi"]) {
    const folder = locale === "vi" ? "huong-dan" : "guide";
    const file = require("node:path").join(
      __dirname,
      "../docs",
      folder,
      "ferry.srt",
    );
    assert.equal(
      require("node:fs").readFileSync(file, "utf8").replaceAll("\r\n", "\n"),
      lesson(locale),
    );
    const raw = parse(lesson(locale)),
      edited = suggest(raw);
    assert.deepEqual(
      edited.map((c) => c.fixes),
      [["trim"], ["extend"], ["wrap"]],
    );
    assert.deepEqual(
      edited.map((c) => c.end),
      [2120, locale === "vi" ? 3553 : 3612, 8700],
    );
    assert.deepEqual(
      inspect(parse(serialize(edited))).map((m) => m.issues),
      [[], [], []],
    );
    const report = csv(edited, defaults, new Set([0, 1, 2]));
    assert.ok(!report.includes(raw[0].lines[0]));
    assert.equal(edited[2].lines.join(" "), raw[2].lines[0]);
  }
});
