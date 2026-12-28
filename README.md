# CVNSS 4.0 Studio

Chuyển đổi Chữ Quốc Ngữ (CQN) và CVNSS 4.0, tra cứu công thức và gán nhãn văn bản tiếng Việt cho AI/LLM ngay trong trình duyệt.

**[Mở Studio](https://base27-cvnss.github.io/CVNSS4.0/)** · [Bảng tuần hoàn](https://base27-cvnss.github.io/CVNSS4.0/#bang) · [Công thức](https://base27-cvnss.github.io/CVNSS4.0/#cong-thuc) · [Gán nhãn AI](https://base27-cvnss.github.io/CVNSS4.0/#gan-nhan) · [Tải SDK 1.0.0](https://github.com/Base27-CVNSS/CVNSS4.0/raw/refs/heads/main/CVNSS-SDK-1.0.0.zip)

## Bắt đầu

- **Trực tuyến** — mở Studio và nhập văn bản ở một trong hai cột. Chọn một tiếng để xem phụ âm đầu, vần, ký hiệu dấu và mã cuối.
- **Ngoại tuyến** — [tải mã nguồn](https://github.com/Base27-CVNSS/CVNSS4.0/archive/refs/heads/main.zip), giải nén rồi mở `index.html`. Giữ nguyên thư mục `fonts` và `sdk`. Trang chạy trực tiếp, không cần cài Node.js hay cấu hình API.
- **Lưu chính xác** — dùng **Lưu cặp 1:1** để giữ hai bản chữ và vị trí nhãn. Với các biến thể như “Hoà” và “Hòa”, mã thuần có thể trùng nhau. Muốn giữ đúng bản gốc, lưu cả cặp hoặc dùng `encode` và `decode` của SDK.
- **Quyền riêng tư** — việc chuyển đổi và gán nhãn diễn ra trong trình duyệt. Xuất dữ liệu trước khi đổi câu hoặc tải lại trang. Không đưa dữ liệu thật chứa thông tin cá nhân vào kho công khai.

## Gán nhãn cho AI/LLM

Thử câu “Nguyễn Minh Anh đang nghiên cứu tiếng Việt tại Bến Tre.” Chọn **Gán nhãn AI**, chọn tiếng đầu và tiếng cuối của một cụm rồi thêm loại nhãn. Các vị trí được tính riêng cho từng hệ chữ.

| Nhãn | CQN | CVNSS 4.0 |
| --- | --- | --- |
| Người · PER | Nguyễn Minh Anh | Wylg Mihp Ahp |
| Ngôn ngữ · LANG | tiếng Việt | tizb Vidf |
| Địa điểm · LOC | Bến Tre | Benb Tre |

**Xuất JSONL** lưu nhãn, chỉ số UTF-16 và điểm mã Unicode. Có thể thêm cảm xúc, ý định, câu trả lời chuẩn SFT hoặc cặp ưu tiên. Xác nhận chất lượng do người dùng tự ghi. Các mẫu minh họa chưa được thẩm định để huấn luyện.

- [Sổ tay Annotator và kiểm soát chất lượng](sdk/ANNOTATION.md)
- [Dữ liệu gán nhãn đầu vào](sdk/examples.jsonl) và [bản ghi đầu ra](sdk/sample.jsonl)
- [Ví dụ SFT, ưu tiên và cảm xúc](sdk/llm-demo.jsonl)

## JavaScript SDK

```js
const vi = require('./sdk/cvnss.js');
const source = 'Hoà ở Bến Tre.';
const pair = vi.parallel(source);
console.log(pair.cvnss);
console.assert(vi.decode(vi.encode(source)) === source);
```

Trên trình duyệt, nạp `sdk/cvnss.js` rồi gọi `window.CVNSS`. Đọc [tài liệu API và CLI](sdk/README.md) hoặc [xem mã JavaScript](sdk/cvnss.js).

## Kiểm thử

Từ thư mục gốc với Node.js 18 trở lên, chạy các lệnh sau. Không cần cài thêm gói.

```sh
node --test sdk/test.mjs
node sdk/cli.mjs validate sdk/sample.jsonl
node sdk/cli.mjs validate sdk/llm-demo.jsonl
node sdk/prepare.mjs cqn sdk/llm-demo.jsonl --include-drafts
```

[Xem phạm vi kiểm thử](sdk/TESTS.md). Độ khớp khi khôi phục văn bản không đánh giá chất lượng ngữ nghĩa của nhãn.

## Tài liệu và giấy phép

Công thức [Chữ VN Song Song 4.0](https://chuvietnhanh.sourceforge.net/TomGonCongThucCVNSS.htm) do **Kiều Trường Lâm và Trần Tư Bình** xây dựng. Bảng tương tác thể hiện 56 vần dài, 18 ký hiệu dấu và 18 vần cần thêm P.

SDK dùng [giấy phép MIT](sdk/LICENSE). Phông chữ Inter kèm [giấy phép SIL OFL](fonts/OFL.txt).
