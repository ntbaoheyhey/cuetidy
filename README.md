# CueTidy

[Batch SRT and VTT check](https://ntbaoheyhey.github.io/cuetidy/audit/) · [SRT editor](https://ntbaoheyhey.github.io/cuetidy/) · [Offline ZIP](https://github.com/ntbaoheyhey/cuetidy/releases/latest) · [Tiếng Việt](#tiếng-việt)

Check a batch of SRT subtitles after transcription or translation. Review named timing problems, see each proposed line break, then export the edits you accept. A separate CSV lets a producer review cue numbers and measurements without reading the dialogue.

![CueTidy showing a line break and timing review for a seven-cue sample](docs/preview.png)

## Batch audit

[Try the three sample tracks](https://ntbaoheyhey.github.io/cuetidy/audit/). The first track has a 600 ms overlap and an empty caption. In the second, a caption ends exactly when it starts. The third has no findings. Choose up to 100 of your own SRT or WebVTT files to get a single CSV. The batch check is read-only.

For an automated delivery check, run the same code in Node.js 20 or newer. No package installation or API key is needed.

```sh
node docs/audit/check.js --min-ms=500 captions/en.vtt captions/vi.srt > report.csv
```

Use `node audit/check.js` inside the unzipped offline edition. The default threshold is 1 ms. An overlap at or above the threshold gets flagged once on the later cue, referencing the earlier cue that ends last. [WebVTT allows overlapping cues](https://www.w3.org/TR/webvtt1/#webvtt-cue-timings). A second speaker may be intentional.

- Exit 0 means no findings. Exit 1 means review the CSV. Exit 2 means at least one file could not be processed or the arguments are invalid.
- File numbers follow input order, starting at 1. The report omits filenames, cue identifiers and dialogue. It includes line numbers and times. Save the ordered file list separately if another person needs to reproduce a result.
- Checks include invalid intervals, missing or tag-only text, out-of-order starts and malformed timing lines. Use this for ordinary subtitle tracks. It skips WebVTT notes, styles and regions and does not validate positioning or compare against audio.
- Each UTF-8 file is limited to 2 MB, 12,000 cue blocks and 100,000 line breaks. The batch limit is 25 MB. The SRT editor below has its own limits.

## Try a review

[Work through a three-cue repair](https://ntbaoheyhey.github.io/cuetidy/guide/) or [open the practice file](https://ntbaoheyhey.github.io/cuetidy/?lang=en&sample=ferry). The timing example keeps an 80 ms pause between two cues and makes room for a fast line without moving its start. To test the original demo instead, open the checker without parameters.

1. Open the sample. Switch between **Original** and **Preview** on cue 1. The proposal balances two lines without changing words.
2. Click **Apply all** on this sample. Four cues change. Cue 7 stays flagged because it needs more reading time and the file has no later cue to establish how much room is available.
3. Open your own UTF-8 SRT files. Set limits before editing. Review changes for each file separately. **Export SRT** writes the active file. The ZIP option includes every open file and its CSV, with a numeric prefix to prevent collisions.
4. Check the result with the video. The illustration is a stand-in for framing. The engine has no audio, speaker or shot information.

The page accepts up to 30 files, 2 MB and 12,000 cues each, 20 MB total. It expects ordered start times and positive durations. It renumbers cues and normalizes timestamp separators and line endings when exporting. Keep originals. Files and edits live in the tab until closed, replaced or reloaded. CSV reports contain exact timecodes and metrics, so review those before sharing. There is no analytics script or upload endpoint.

## How edits work

- The starting profile uses up to 42 visible grapheme clusters per line and 17 per second. Combining marks in Vietnamese and joined emoji each count with their base. These are adjustable editorial preferences.
- Wrapping targets at most two lines, preferring punctuation and balanced lengths. Markup, speaker prefixes and unusual spacing are left for review. Basic formatting tags are counted as markup and displayed literally in the preview.
- A fast cue may gain up to 700 ms when the next cue leaves room. An overlap up to 250 ms may be trimmed if at least 800 ms and enough reading time remain. The default target gap is 80 ms. Start times stay fixed.
- Overlapping cues are marked on both sides. Some cues need manual work. **Issues** filters the current export, while **Preview** includes a proposed edit for the selected cue. An edit only enters the export once applied.

## Custom workflow requests

For teams with an existing delivery checklist, a small paid pilot starts at **US$25** for one custom validation rule, a synthetic test case and a compatible CSV field. Examples include flagging a gap below a specified number of frames or checking a required speaker tag.

[Describe a workflow](https://github.com/ntbaoheyhey/cuetidy/issues/new?template=workflow.yml) with a fictional example, acceptance criteria and a budget if you have one. Requests are public. Never include a real client file, contact details or payment information. An issue is an inquiry. Scope, delivery, price and a suitable payment channel need agreement before any paid work begins. Development is AI-assisted. The existing tool, bug reports and normal feature requests are free.

## Tiếng Việt

[Kiểm tra hàng loạt SRT và VTT](https://ntbaoheyhey.github.io/cuetidy/audit/?lang=vi) để rà soát tới 100 tệp trong một lượt. Chọn ngưỡng chồng giờ rồi xuất một báo cáo CSV. Số tệp trong báo cáo theo thứ tự hiển thị, bắt đầu từ 1. Tên tệp và lời thoại được giữ ngoài báo cáo. Hãy đối chiếu với video vì hai người nói cùng lúc có thể cần phụ đề hiện đồng thời.

[Hướng dẫn sửa ba lỗi SRT](https://ntbaoheyhey.github.io/cuetidy/huong-dan/) · [Mở tệp thực hành](https://ntbaoheyhey.github.io/cuetidy/?lang=vi&sample=ferry)

[Mở CueTidy](https://ntbaoheyhey.github.io/cuetidy/) và chọn **VI**. Thả tệp SRT vào trang, chọn ngưỡng đọc, so sánh **Bản gốc** với **Xem trước** rồi áp dụng các gợi ý phù hợp. Bấm **Xuất SRT** để lưu tệp đang xem. Khi có nhiều tệp, chọn xuất ZIP để nhận tất cả phụ đề và báo cáo CSV. Kiểm tra lại với âm thanh trước khi giao. Tải bản ngoại tuyến rồi mở `index.html` để dùng khi không có mạng.

Bạn có thể [đề xuất quy tắc kiểm tra riêng](https://github.com/ntbaoheyhey/cuetidy/issues/new?template=workflow.yml) bằng tiếng Việt. Gói thử từ 25 USD gồm một quy tắc, một tình huống kiểm thử giả lập và một trường trong báo cáo CSV. Đây là nơi công khai. Chỉ gửi ví dụ tự đặt, không gửi nội dung của khách hàng, thông tin liên hệ hay dữ liệu thanh toán. Hai bên cần thống nhất trước khi nhận việc.

## Run and test

Open `docs/index.html` directly in a modern browser with `Intl.Segmenter`, or serve the directory locally. No dependencies or build step are needed.

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory docs
node --test tests/*.cjs
```

Tests use Node 20 or later. The engine in `docs/core.js` also works with CommonJS for local batch workflows.

MIT licensed. The example dialogue and artwork are original. OpenAI Codex produced and tested this project.
