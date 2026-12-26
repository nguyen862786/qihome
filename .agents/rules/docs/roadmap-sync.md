<!-- ⚠️ TỰ SINH từ .claude/rules/docs\roadmap-sync.md — không sửa tay. -->
<!-- Chạy `python scripts/sync-ai-config.py` để cập nhật sau khi sửa nguồn. -->

# Quy tắc đồng bộ tài liệu ↔ roadmap/code tự động

## 1. Tài liệu lạc hậu nguy hiểm hơn không có tài liệu

`docs/02-ky-thuat/FEATURES_AND_API.md` và `DATABASE_SCHEMA.md` chỉ có giá trị
khi luôn khớp với code. **Bất cứ khi nào** một tác vụ thêm/sửa:

- một route hoặc tính năng mới (kể cả route con),
- một màn hình/tab/component lớn mới,
- một Edge Function mới hoặc đổi input/output của Edge Function có sẵn,
- một bảng mới hoặc đổi cột/enum/constraint quan trọng,
- một hàm RPC `fn_*` mới hoặc đổi logic/bảng đọc-ghi,
- một thay đổi RLS/quyền,

→ agent **bắt buộc cập nhật phần tương ứng** trong `FEATURES_AND_API.md`
và/hoặc `DATABASE_SCHEMA.md` **trước khi báo cáo hoàn thành**.

## 2. Ghi nhật ký kèm theo

- `docs/99-ghi-chu/CHANGELOG.md`: mỗi thay đổi đáng kể một dòng, có ngày,
  mô tả ngắn, liên kết tới file/PR liên quan nếu có.
- `docs/99-ghi-chu/decisions-log.md`: chỉ ghi khi có **quyết định** kỹ thuật
  hoặc nghiệp vụ (đổi thư viện, đổi mô hình dữ liệu, đổi cách tính tiền) —
  không ghi việc vặt.

## 3. Đồng bộ với Phase/roadmap

- `.claude/plans/phase-*.md` là nguồn roadmap đang active. Khi một hạng mục
  trong plan hoàn thành, agent cập nhật trạng thái trong chính file plan đó
  (đánh dấu hoàn thành), không chỉ báo miệng trong chat.
- Khi một Phase kết thúc, tạo tài liệu bàn giao trong `docs/handoff/` tóm tắt:
  phạm vi đã làm, còn lại gì, rủi ro đã biết, liên kết tới `decisions-log.md`
  liên quan.
- Không được để `.claude/plans/` và `docs/99-ghi-chu/CHANGELOG.md` mâu thuẫn
  nhau về việc gì đã xong — nếu phát hiện lệch, ưu tiên sửa theo trạng thái
  code thật tế, rồi cập nhật cả hai.

## 4. Đồng bộ cấu hình đa agent

- Sau khi sửa bất kỳ file nào trong `.claude/`, chạy
  `python scripts/sync-ai-config.py` **trong cùng commit** để `AGENTS.md`,
  `.agents/`, `.codex/` không bị lệch khỏi nguồn sự thật.
- CI (nếu có) nên có bước kiểm tra: chạy lại script sync, diff với trạng thái
  đã commit — nếu khác nhau, fail build (tránh quên sync).
