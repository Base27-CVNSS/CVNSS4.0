# Sổ tay gán nhãn tiếng Việt cho AI và LLM

## Mỗi mẫu có một danh tính

Giữ ID ổn định, nguồn hợp lệ, quyền sử dụng, ngôn ngữ và phiên bản hướng dẫn. Mỗi lần sửa câu phải cập nhật vị trí nhãn trên cả hai cột. Tách mẫu theo tài liệu, người nói hoặc phiên làm việc trước khi sinh thêm cách viết. Cả hai phiên bản của một câu phải ở cùng tập train, validation hoặc test.

Câu mẫu “Nguyễn Minh Anh đang nghiên cứu tiếng Việt tại Bến Tre.” cho phép thực hành ba nhãn.

| Ý nghĩa | CQN | Vị trí CQN | CVNSS | Vị trí CVNSS |
| --- | --- | --- | --- | --- |
| PER | Nguyễn Minh Anh | [0,15) | Wylg Mihp Ahp | [0,13) |
| LANG | tiếng Việt | [32,42) | tizb Vidf | [29,38) |
| LOC | Bến Tre | [47,54) | Benb Tre | [44,52) |

Để thêm LANG, chọn hai tiếng ở cột bất kỳ, nhập LANG vào ô Nhãn khác, chọn Thêm rồi Thêm nhãn LANG. Không sao chép trực tiếp chỉ số từ cột gốc. Một tiếng có thể dài hơn hoặc ngắn hơn sau chuyển đổi. Nếu làm việc bằng Python, dùng hai giá trị codePoints để cắt đúng chuỗi Unicode. So khớp lại trường text sau khi nhập.

Quy ước đề xuất cho NER phẳng là giữ trọn tên riêng, bỏ chức danh nằm ngoài tên, bỏ dấu câu hai đầu. Trong “Công ty Dừa Bến Tre” có thể chọn toàn cụm là ORG nếu đang xác định pháp nhân. Địa danh lồng trong tổ chức cần lược đồ khác nếu muốn giữ đồng thời. Với câu có hai lần nhắc cùng một tên, gán cả hai lần đúng vị trí.

## Công việc và đầu ra

| Tác vụ | Người gán nhãn thực hiện | Kiểm tra trước khi huấn luyện |
| --- | --- | --- |
| NER | Chọn vùng và loại, thêm nhãn chuyên ngành khi cần | Đọc lại chữ ở cả hai cột và so sánh điểm đầu, cuối |
| Cảm xúc, ý định | Xác định đối tượng, sắc thái và mục đích phát ngôn | Tách ý kiến được trích dẫn khỏi thái độ của tác giả |
| SFT | Dùng câu nhập làm yêu cầu, soạn câu trả lời chuẩn | Kiểm tra dữ kiện và căn cứ, xuất response |
| Cặp ưu tiên | So sánh A và B cùng yêu cầu, ghi lý do | Kiểm tra chosen, rejected, winner nhất quán. Nếu chưa phân xử, chuyển chuyên gia thay vì chọn ép |
| OCR, hình ảnh | Liên kết phần chữ với vùng bên công cụ ảnh | Giữ image_id, region_id, hệ tọa độ và độ phân giải |
| Âm thanh | Gán nhãn lời chép gắn speaker_id | Đối chiếu người nói, giọng địa phương và thời gian |
| Video, robot | Gắn mô tả vào khoảng hành động hoặc quỹ đạo | Bảo toàn clip_id, track_id và khoảng khung hình |

Trang thao tác trực tiếp với phần chữ. ID liên kết tài sản đa phương thức có thể ghi trong mã mẫu. Hộp, đa giác, mốc âm thanh và quỹ đạo vẫn thuộc công cụ chuyên dụng. Khi xây dựng pipeline bên ngoài, ghép theo ID thay vì thứ tự tệp.

Với mục tiêu SFT, chọn từ mỗi bản ghi cặp cqn và response.cqn hoặc cvnss và response.cvnss, chuyển thành hội thoại theo mẫu tokenizer. Với ưu tiên, dùng cùng một biểu diễn cho yêu cầu, chosen và rejected. Không đưa chuỗi wire, ID hoặc nhãn đích vào lời nhắc dự đoán. Nếu nhiệm vụ là khôi phục cách viết, chỉ đánh giá đáp án duy nhất cho trường hợp có đủ ngữ cảnh hoặc chấp nhận tập biến thể đúng.

## Ba lớp QA

1. Người gán nhãn tự đọc lại toàn câu. Kiểm tra vùng, kiểu nhãn, khoảng trắng, tên riêng và những mã có nhiều cách viết.
2. Trưởng nhóm chọn mẫu ngẫu nhiên theo nguồn, bổ sung trường hợp hiếm. Giao một phần cho hai người độc lập, ghi lỗi thiếu vùng, thừa vùng, sai ranh giới, sai loại, thay đổi chính tả và sai lý do ưu tiên. Thống nhất hướng dẫn trước khi mở rộng.
3. Người QA độc lập so với tập chuẩn cố định, chạy validate, kiểm tra trùng bộ và rò rỉ dữ liệu, quyết định giữ hoặc trả lại mẫu. Khi sửa, ghi phiên bản và kiểm lại từ đầu.

Các dấu xác nhận của trang chỉ là nhật ký tự khai. Một bản ghi draft chưa đủ ba bước. Cần hệ thống phân quyền, xác thực, lưu vết và phân công riêng nếu triển khai theo nhóm. Loại dữ liệu nhận diện không cần thiết trước khi nhập, đặc biệt với y tế, pháp lý, tài chính và camera. Không coi chuyển tự là ẩn danh.

## Đánh giá thí điểm

- Công thức kiểm tra khôi phục là so sánh từng chuỗi gốc với kết quả giải mã wire. Báo riêng tỷ lệ khớp khi chỉ dùng mã dễ đọc, tỷ lệ mã có nhiều cách đọc và số cụm được giữ nguyên.
- Độ đúng ngay lần đầu được tính trên các mẫu đã có người kiểm lần đầu, trước khi sửa. Tách chỉ số này khỏi tỷ lệ khôi phục chuỗi.
- Với thực thể, tính F1 khớp đúng cả loại, đầu và cuối. Với cảm xúc, báo macro-F1 cùng số mẫu từng lớp. Với cặp ưu tiên, báo đồng thuận giữa hai người và tỷ lệ cần phân xử.
- So sánh ba điều kiện cùng tập chia và ngân sách gồm CQN, CVNSS dễ đọc và hai cách viết song song. Đếm token bằng tokenizer cụ thể, đo thời gian mỗi mẫu, tỷ lệ sửa và sai số theo lĩnh vực. Tránh kết luận dựa riêng vào độ dài ký tự.

Tham khảo cách tổ chức dịch vụ của [Annotera](https://www.annotera.ai/services/llm-genai-annotation/), dự án [Annota](https://github.com/xulytiengviet/annota) và lược đồ cảm xúc trong [DANeS](https://github.com/xulytiengviet/dataset). Không dùng chỉ số thương mại của các nguồn này làm kết quả thực nghiệm của SDK.

## Xuất dữ liệu cho mô hình

Sau khi tập hợp nhiều bản ghi JSONL do trang xuất, dùng mã mẫu khác nhau cho từng dòng. Cùng một ID ở hai nhánh biểu diễn của cùng mẫu là chủ ý. Tệp llm-demo.jsonl có ba ví dụ tự tạo cho SFT, ưu tiên và cảm xúc, đều ở trạng thái nháp.

```sh
node cli.mjs validate llm-demo.jsonl
node prepare.mjs cqn llm-demo.jsonl --include-drafts > thu-cqn.jsonl
node prepare.mjs cvnss llm-demo.jsonl --include-drafts > thu-cvnss.jsonl
node prepare.mjs cqn duyet.jsonl > huan-luyen-cqn.jsonl
```

Mặc định chỉ chọn mẫu có đủ ba dấu xác nhận và trạng thái reviewed. Tùy chọn --include-drafts cho phép thử bằng bản nháp. Tệp đầu ra chỉ chứa một biểu diễn, loại wire, lý do và bảng căn chỉnh. SFT có messages. Cặp ưu tiên có prompt, chosen, rejected. Văn bản có text, entities và nhãn câu. Lọc theo trường task khi đưa vào từng trình huấn luyện. Nếu hai câu trả lời trở nên giống nhau sau chuyển đổi, chương trình dừng và báo dòng cần phân xử. Chỉ dùng tệp sau khi lệnh kết thúc thành công.
