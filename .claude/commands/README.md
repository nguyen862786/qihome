# `.claude/commands/`

Slash-command dùng chung, gọi được từ Claude Code (`/ten-command`) và tương
đương trong Codex/Antigravity sau khi `scripts/sync-ai-config.py` sinh ra bản
tương ứng.

## Quy ước file

- Tên file = tên lệnh, `kebab-case.md` — vd. `sync-docs.md` cho lệnh
  `/sync-docs`.
- Nội dung: mô tả ngắn lệnh làm gì, rồi các bước cụ thể agent phải thực hiện.
- Không đặt logic nhạy cảm (secret, endpoint nội bộ) trực tiếp trong command —
  tham chiếu tới `.claude/references/` hoặc biến môi trường.

## Mẫu có sẵn

- `sync-docs.md` — nhắc agent chạy lại quy trình cập nhật tài liệu
  (`.claude/rules/docs/roadmap-sync.md`) sau khi code thay đổi route/API/DB.

Thêm lệnh mới: tạo file theo mẫu trên, chạy
`python scripts/sync-ai-config.py` để lệnh được sinh vào `.agents/` và cấu
hình Codex tương ứng.
