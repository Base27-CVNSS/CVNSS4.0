# CVNSS 4.0 · SDK JavaScript 1.0.0

Bộ chuyển đổi và căn chỉnh tiếng Việt cho trình duyệt và Node.js. Chạy ngoại tuyến, không có phụ thuộc lúc chạy. Dùng Node.js 18 trở lên cho công cụ dòng lệnh và kiểm thử. Đặt thư mục làm việc ở nơi có tệp `cvnss.js`.

## Chọn đúng biểu diễn

| Mục tiêu | Dùng | Lưu ý |
| --- | --- | --- |
| Đọc và gõ CVNSS | `toCVNSS(text)`, `toCQN(code)` | Có thể có nhiều cách đọc hoặc cách đặt dấu |
| Lưu nguyên văn CQN | `encode(text)`, `decode(wire)` | Giữ chuỗi wire nguyên vẹn, kể cả dấu ~ |
| Giữ nguyên đầu vào ở cả hai chiều | `annotate(text, [], from)` | Lưu cả bản ghi. Đọc lại `record[record.input]` sau khi kiểm tra |
| Gán nhãn | `parallel`, `project`, `annotate`, `validate` | Căn chỉnh trên hai cột dễ đọc, không căn chỉnh trên wire |

Chuỗi CVNSS thuần có thể gộp cách viết. Ví dụ, cả Hòa và Hoà cho Hoal. Hàm `candidates('Hoal')` trả hai cách đọc. Có trường hợp i/y cùng mã, như í và ý. Khi không có thông tin bổ sung, hàm đọc ưu tiên một dạng. Tên người, viết tắt và câu đa ngôn ngữ cần người kiểm tra.

Bản lưu v1 dùng quy ước bổ sung của SDK. Dấu ngã ASCII được ghi hai lần. Nếu đọc lại một cụm không khôi phục đúng chuỗi, sau mã sẽ có `~{...}`, mỗi đơn vị UTF-16 gốc được ghi bằng bốn chữ số hex. Đây là dữ liệu phục hồi, có thể để lộ nguyên văn. Không xóa ký tự này, không dùng nó để khử định danh hay làm nhãn ngôn ngữ. Mã không tự xác thực tác giả. Lưu phiên bản SDK cùng dữ liệu.

## Trình duyệt

```html
<script src="cvnss.js"></script>
<script>
  const t = 'Hoà ở Bến Tre.';
  const vi = window.CVNSS;
  console.log(vi.toCVNSS(t));
  const saved = vi.encode(t);
  console.assert(vi.decode(saved) === t);
</script>
```

Mở trang ngoại tuyến bằng index.html trong gói Studio. Hai ô nhận văn bản trực tiếp. Nhập tệp TXT UTF-8 vào cột đầu tiên, đổi vị trí hai cột để nhập mã trước. Nút Khôi phục 1:1 hiển thị mã lưu, cho phép chép hoặc dán lại. Nút Lưu cặp 1:1 ghi JSON với hai bản chữ và nhãn thực thể. Để giữ cả câu trả lời, đánh giá và bước duyệt, chọn Gán nhãn AI rồi Xuất JSONL. Nút Nhập tệp đọc lại một bản ghi JSON hoặc JSONL mỗi lần.

Trang không tự lưu vào máy chủ hoặc bộ nhớ lâu dài. Tải lại trang hoặc thay câu sẽ xóa nhãn trong phiên. Khi dán vào textarea, trình duyệt có thể chuẩn hóa xuống dòng về LF. Dùng CLI với tệp UTF-8 để bảo toàn chính xác CRLF. Giới hạn nhập TXT trên trang là 256 KiB và tệp JSON là 20 MiB. Với đoạn dài nên chia mẫu và dùng CLI.

## JavaScript và TypeScript

```js
const vi = require('./cvnss.js');
// Trong Node.js ESM thay dòng trên bằng import vi from './cvnss.mjs'
const text = '🌿 Vườn bưởi ở Vĩnh Long.';
const start = text.indexOf('Vĩnh Long');
const end = start + 'Vĩnh Long'.length;
const pair = vi.parallel(text);
const entity = vi.project(pair, start, end);
const record = vi.annotate(text, [{start, end, label:'LOC'}]);
console.log(entity.cvnss.text);
console.assert(vi.validate(record));
console.assert(vi.decode(record.wire) === text);
```

Gói có `cvnss.d.ts`. Dùng import có tên trong ESM hoặc `require` trong CommonJS. Để nạp trong trình duyệt, dùng thẻ script cổ điển. Nếu muốn dùng trong một dự án npm cục bộ, trỏ lệnh `npm install ./sdk` tới thư mục có package.json. Gói chưa được đăng trên npm.

- `parallel(input, from='cqn')` nhận `'cqn'` hoặc `'cvnss'`. Trả `cqn`, `cvnss`, `tokens`. Mỗi token chứa hai cách viết, `source` theo CQN, `target` theo CVNSS, trạng thái khớp và cờ đa nghĩa chính tả. Từ ngoài bảng được giữ nguyên. Bộ tách bảo vệ liên kết và email thông thường. Đây là bộ nhận dạng cấu trúc âm tiết, không phân tách từ ghép hoặc xác định ngôn ngữ.
- `project(pair,start,end,from='cqn')` chiếu đoạn trọn tiếng. Nhãn dùng khoảng nửa mở, tính từ 0, theo đơn vị UTF-16 của JavaScript. Mỗi kết quả còn có `codePoints` cho công cụ đếm điểm mã Unicode. Chỉ số không phải byte UTF-8 hay số cụm ký tự hiển thị.
- `annotate(input, labels=[], from='cqn')` tạo bản ghi. Mỗi nhãn có `start,end,label` và có thể chỉ định `from:'cvnss'` khi chọn ở cột mã. Mặc định nhãn theo CQN, kể cả khi input là CVNSS. Nhãn không được lấn nhau. Bản ghi khóa vị trí bằng `alignment` với từng hàng [đầu CQN, cuối CQN, đầu CVNSS, cuối CVNSS].
- `validate(record)` dựng lại bản ghi từ cột gốc. Trả true khi cặp, vị trí và chuỗi lưu khớp, ném lỗi nếu không. Không tự kiểm tra tính đúng ngữ nghĩa hoặc xác minh người duyệt.
- `analyze(word)` trả cấu trúc âm đầu, vần, nhóm dấu và dấu cuối hoặc null. `rules()` sao chép các bảng. `audit()` thống kê các tổ hợp. `verifyBijection()` kiểm tra khả năng khôi phục bằng wire trên các dạng chữ được sinh, và tính ổn định của chu trình mã thuần → CQN ưu tiên → mã thuần.
- Khi chuyển từ bản 5.1.0-embed, thay `encode` dùng để hiển thị bằng `toCVNSS`. Để đọc mã thuần dùng `toCQN`. Hai bí danh `encodeStrict`, `decodeStrict` trỏ đến cặp wire mới. Tệp cũ không có dữ liệu khôi phục nên SDK không suy đoán lại các biến thể đã mất. Bản này không giả lập mọi hàm nội bộ của bản cũ.

## Dòng lệnh

Chạy từ thư mục SDK. Trong Windows, dùng cmd.exe với chuyển hướng tệp để tránh các trình bao chuyển mã văn bản. Chọn đường dẫn đầu ra khác đầu vào.

```sh
node cli.mjs plain vanban.txt > de-doc.txt
node cli.mjs read de-doc.txt > doc-uu-tien.txt
node cli.mjs encode vanban.txt > luu.txt
node cli.mjs decode luu.txt > khoi-phuc.txt
node cli.mjs pairs tung-cau.txt > cap.jsonl
node cli.mjs annotate examples.jsonl > du-lieu.jsonl
node cli.mjs validate du-lieu.jsonl
node cli.mjs test
node --test test.mjs
```

Các lệnh đầu đọc toàn văn một lần. Các lệnh pairs, annotate và validate xử lý từng dòng UTF-8, bỏ dòng trắng. Lệnh pairs tạo cặp cho mỗi dòng. Lệnh annotate nhận từng đối tượng có `id,text,labels` và `from` tùy chọn. Xem examples.jsonl và kết quả dự kiến trong sample.jsonl. Nếu gặp lỗi, CLI dừng, báo số dòng và trả mã thoát khác 0. Đầu ra có thể đã chứa các dòng trước đó. Kiểm tra thành công trước khi chuyển sang tập huấn luyện.

## Nguồn và giới hạn

Công thức [Chữ VN Song Song 4.0](https://chuvietnhanh.sourceforge.net/TomGonCongThucCVNSS.htm) của Kiều Trường Lâm và Trần Tư Bình, bản 11/12/2025. Tham chiếu [văn bản đối chiếu](https://chuvietnhanh.sourceforge.net/TruyenKieuSongNguCQN-CVNSS.htm) để xét gi, qu. Chọn qy cho quy, qi cho qui. Vần uôp là phần mở rộng kế thừa tệp người dùng, không tính vào 56 vần dài. Bảng các tổ hợp có cả tiếng không có nghĩa, không phải từ điển xác nhận chính tả.

Tái cấu trúc từ CVNSS.js 5.1.0-embed (MIT) và bảng HTML do người dùng cung cấp. Tham khảo hướng kiểm tra hai chiều từ [CVNSS4.0-CIR](https://github.com/xulytiengviet/CVNSS4.0-CIR) và xử lý âm tiết từ [Tokenizer](https://github.com/xulytiengviet/Tokenizer). Tài liệu gán nhãn ở ANNOTATION.md. Phần mềm không liên kết API thương mại, không tự huấn luyện và không đưa ra cam kết về tiết kiệm token.

Để chuẩn bị dữ liệu huấn luyện từ JSONL, xem hướng dẫn và ví dụ chạy prepare.mjs trong ANNOTATION.md. Dữ liệu mẫu không phải tập đã qua chuyên gia thẩm định.
