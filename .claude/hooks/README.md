# `.claude/hooks/`

Hook chạy quanh tool-call (trước/sau khi agent gọi một công cụ), dùng để chặn
hoặc nhắc nhở tự động theo policy của dự án.

## Quy ước file

- Mỗi hook là một file mô tả (hoặc script, tuỳ công cụ agent hỗ trợ) đặt tên
  theo sự kiện nó gắn vào: `pre-write.md`, `post-migration.md`...
- Mô tả rõ: (1) hook kích hoạt khi nào, (2) điều kiện chặn/cảnh báo, (3) hành
  động agent phải làm khi hook kích hoạt.
- Hook chỉ nên **nhắc/chặn**, không tự động sửa code thay agent — giữ agent
  chịu trách nhiệm về thay đổi.

## Mẫu có sẵn

- `pre-migration-check.md` — nhắc agent xác nhận migration mới là file mới
  (không sửa file cũ) và idempotent, trước khi cho phép chạy.

Thêm hook mới: tạo file theo mẫu, mô tả điều kiện kích hoạt rõ ràng, rồi chạy
`python scripts/sync-ai-config.py` nếu công cụ agent khác cần bản dịch riêng.
