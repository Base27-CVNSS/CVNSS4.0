# Kiểm thử phiên bản 1.0.0

Ngày 28/12/2026. Môi trường Node.js 24.24.0 và Chromium. Chạy lại phần kiểm thử đóng gói bằng `node --test test.mjs`.

| Phép kiểm | Kết quả |
| --- | --- |
| Ví dụ ở mục III.1, 56 vần dài trong tài liệu gốc | 56/56 ở cả hai chiều |
| Các cặp ví dụ lấy thêm ở mục II.B | 103/103 khi ghi mã, 101/103 khi đọc mã thuần về đúng cách viết ban đầu |
| Phục hồi bằng wire cho cả hai nhóm | 159/159 lượt đối chiếu |
| Vòng về với dạng chữ do bảng sinh | 18.629/18.629 |
| Đọc và mã hóa lại mã dễ đọc | 18.080/18.080 |
| Chuỗi hỗn hợp được sinh xác định | 25.000/25.000 |

Hai trường hợp khác cách viết trong nhóm bổ sung là í và tỉ. Khi chỉ có mã thuần, hàm đọc ưu tiên ý và tỷ. Hai nhóm ví dụ đối chiếu có thể có tiếng trùng nhau. Nguồn là [tài liệu hai tác giả](https://chuvietnhanh.sourceforge.net/TomGonCongThucCVNSS.htm). Việc kiểm tra các ví dụ gốc thực hiện riêng. Bộ kiểm thử phân phối có nhóm ví dụ khác bao phủ cả 56 vần, 18 ký hiệu dấu, 18 vần thêm p, các ca biên Unicode, ranh giới, dòng lệnh và chuẩn bị dữ liệu.

Thử bằng trình duyệt gồm nhập cả hai cột, đối chiếu công thức, tra bảng theo vần, thêm nhãn tùy chọn từ cột CVNSS, xuất JSONL cho NER và cặp ưu tiên, nhập lại chuỗi wire và chạy kiểm tra toàn bảng. Đây là kiểm thử chức năng. Chưa có thử nghiệm huấn luyện, thẩm định nhãn độc lập hay đánh giá trên kho văn bản tự nhiên đại diện.
