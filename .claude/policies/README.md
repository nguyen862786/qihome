# `.claude/policies/`

Chính sách bắt buộc — khác với `rules/` ở chỗ: policy là **giới hạn cứng**
(an toàn, phạm vi, phê duyệt), không phải hướng dẫn kỹ thuật.

## Quy ước file

- Mỗi policy nêu rõ: hành động bị giới hạn, điều kiện áp dụng, và yêu cầu
  (chặn hẳn / cần phê duyệt người thật / chỉ cảnh báo).
- Policy áp dụng cho **mọi agent** (Claude Code, Codex, Antigravity) như nhau
  — không có ngoại lệ riêng cho từng công cụ trừ khi ghi rõ lý do kỹ thuật.

## Mẫu có sẵn

- `approval-required.md` — danh sách thao tác không đảo ngược được, luôn cần
  con người phê duyệt trước khi thực thi.

Thêm policy mới: tạo file theo mẫu, rồi chạy `python scripts/sync-ai-config.py`.
