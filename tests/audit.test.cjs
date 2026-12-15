const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs"),
  path = require("node:path"),
  os = require("node:os");
const { spawnSync } = require("node:child_process");
const { audit, csv } = require("../docs/audit/check.js");
const vt = (s, n = 1) => audit("WEBVTT\n\n" + s, "vtt", n);
const bad = (s) => s.findings.map((f) => f.code);
const example =
  "00:00.000 --> 00:04.000\nText\n\n00:02.500 --> 00:02.600\nTwo\n\n00:03.400 --> 00:04.200\nThree\n\n00:04.200 --> 00:06.500\nFour";
test("nested overlaps report the earlier active cue and actual shared time", () => {
  const r = vt(example);
  assert.deepEqual(
    r.findings.map((f) => [f.cue, f.other, f.overlap]),
    [
      [2, 1, 100],
      [3, 1, 600],
    ],
  );
  assert.deepEqual(
    vt(example, 600).findings.map((f) => f.cue),
    [3],
  );
  assert.deepEqual(vt(example, 601).findings, []);
});
test("WebVTT skips metadata, region, style and NOTE blocks and accepts identifiers and settings", () => {
  const source =
    "\ufeffWEBVTT - demo\nKind: captions\n\nSTYLE\n::cue {color: lime;}\n\nREGION\nid:abc\n\nNOTE offline\nNo dialogue\n\ncue-id\n00:01.150 --> 01:02.200 align:start position:10%\n<v T>Chào\n\n02:00:04.050 --> 02:00:05.000\n🎧";
  const r = audit(source.replace(/\n/g, "\r\n"), "vtt");
  assert.equal(r.count, 2);
  assert.deepEqual(bad(r), []);
});
test("a reversed or zero interval never hides the following caption", () => {
  const r = audit(
    "1\n00:00:01,000 --> 00:00:01,000\nA\n\n2\n00:00:01,000 --> 00:00:00,000\nB\n\n3\n00:00:02,000 --> 00:00:04,000\nC",
    "srt",
  );
  assert.deepEqual(bad(r), ["interval", "interval"]);
  assert.equal(r.count, 3);
  assert.equal(r.findings[1].line, 6);
});
test("flag empty, tag-only and whitespace-only captions", () => {
  const r = vt(
    "00:00.000 --> 00:01.000\n\n00:01.000 --> 00:02.000\n<b></b>\n\n00:02.000 --> 00:03.000\n<v Name>&nbsp;\u200b</v>\n\n00:03.000 --> 00:05.000\n<i>đỏ</i>",
  );
  assert.deepEqual(bad(r), ["empty", "empty", "empty"]);
});
test("out-of-order cues are checked on the time line using original positions", () => {
  const r = vt("00:02.000 --> 00:04.000\nA\n\n00:01.000 --> 00:02.300\nB");
  assert.deepEqual(bad(r), ["overlap", "order"]);
  assert.equal(r.findings[0].other, 2);
  assert.equal(r.findings[0].overlap, 300);
});
test("malformed time ranges, missing separators and invalid encodings are surfaced", () => {
  assert.deepEqual(bad(vt("00:64.000 --> 02:00.000\nX")), ["timing"]);
  assert.deepEqual(
    bad(vt("00:01.000 --> 00:04.000\nX\n00:03.000 --> 00:05.000\nY")),
    ["separator"],
  );
  assert.deepEqual(bad(audit("00:01.000 --> 00:04.000\nX", "vtt")), ["header"]);
  assert.deepEqual(bad(audit(Buffer.of(255), "srt")), ["encoding"]);
  assert.deepEqual(bad(audit("", "srt")), ["no_cues"]);
  assert.deepEqual(bad(audit("A".repeat(2000001), "srt")), ["limit"]);
  assert.throws(() => vt(example, -1));
});
test("CSV contains no cue labels, filenames, dialogue or spreadsheet formula input", () => {
  const r = vt(
    "SECRET\n00:00.000 --> 00:00.000\n=HYPERLINK(SECRET)\n\n00:00.000 --> 00:01.000\nSECRET",
  );
  const content = csv([r, vt("00:01.000 --> 00:02.000\nword")]);
  assert.equal(content.split("\r\n")[1], "1,vtt,2,1,4,interval,0,0,,");
  assert.match(content, /2,vtt,1,,,clear,,,,/);
  assert.doesNotMatch(content, /SECRET|HYPERLINK|word|=/);
});
test("CLI reports 61 files in input order with no dialogue, including unreadable files", (t) => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), "cue-check-"));
  t.after(() => fs.rmSync(d, { recursive: true, force: true }));
  const a = path.join(d, "unpublished.srt"),
    b = path.join(d, "customer.vtt");
  fs.writeFileSync(a, "1\n00:00:01,000 --> 00:00:04,000\nPRIVATE");
  fs.writeFileSync(b, "WEBVTT\n\n" + example);
  const run = (...files) =>
    spawnSync(
      process.execPath,
      [require.resolve("../docs/audit/check.js"), ...files],
      { encoding: "utf8" },
    );
  const all = run(...Array(60).fill(a), b);
  assert.equal(all.status, 1);
  assert.match(all.stdout, /61,vtt,4,3,9,overlap,3400,4200,600,1/);
  assert.doesNotMatch(all.stdout + all.stderr, /PRIVATE|customer|unpublished/);
  assert.equal(run("--min-ms=601", a, b).status, 0);
  assert.equal(run(a, path.join(d, "absent.vtt")).status, 2);
  assert.equal(run("--min-ms=0", b).status, 2);
  assert.equal(run(...Array(101).fill(b)).status, 2);
});
