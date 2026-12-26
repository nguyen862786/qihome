# `.claude/skills/`

Quy trình đóng gói, tái sử dụng được — khác `commands/` ở chỗ: skill thường
nhiều bước hơn, có thể cần nhiều lần qua lại, và mô tả **cách làm** một loại
việc lặp lại trong dự án này (không phải lệnh gọi nhanh một lần).

## Quy ước file

- Thư mục con `kebab-case/` nếu skill cần nhiều file (script, template); file
  đơn `kebab-case.md` nếu chỉ là hướng dẫn quy trình.
- Mỗi skill nêu rõ: khi nào dùng, input cần có, các bước, kết quả đầu ra mong
  đợi, và cách kiểm chứng đã làm đúng.

## Mẫu có sẵn

- `new-feature-rollout.md` — quy trình chuẩn để đưa một tính năng mới từ spec
  tới production, đi qua đủ 4 vai trò trong `.claude/agents/`.

Thêm skill mới: tạo file/thư mục theo mẫu, rồi chạy
`python scripts/sync-ai-config.py` để agent khác cũng thấy được.
