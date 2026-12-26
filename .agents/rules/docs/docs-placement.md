<!-- ⚠️ TỰ SINH từ .claude/rules/docs\docs-placement.md — không sửa tay. -->
<!-- Chạy `python scripts/sync-ai-config.py` để cập nhật sau khi sửa nguồn. -->

# Quy tắc đặt tài liệu vào đúng tầng `docs/`

| Thư mục | Nội dung | Đối tượng đọc |
|---|---|---|
| `docs/01-tong-quan/` | Tầm nhìn, mô hình kinh doanh, chân dung người dùng, mục tiêu sản phẩm | Founder, PM, nhân viên mới |
| `docs/02-ky-thuat/` | `ARCHITECTURE.md`, `FEATURES_AND_API.md`, `DATABASE_SCHEMA.md`, `ai-tool-config.md`, deploy, tích hợp bên thứ ba | Kỹ sư, AI agent |
| `docs/03-san-pham/` | Đặc tả tính năng chi tiết (spec), user story, acceptance criteria | PM, kỹ sư, QA |
| `docs/04-van-hanh/` | SOP vận hành, quy trình xử lý sự cố, runbook, checklist vận hành định kỳ | Vận hành, support |
| `docs/05-mau/` | Template/mẫu tài liệu dùng lại (mẫu spec, mẫu báo cáo, mẫu hợp đồng nội bộ) | Mọi vai trò khi tạo tài liệu mới |
| `docs/06-design/` | Design system, wireframe, brand guideline, asset thiết kế dùng chung | Designer, frontend |
| `docs/99-ghi-chu/` | `CHANGELOG.md`, `decisions-log.md` — nhật ký thay đổi & quyết định | Mọi vai trò |
| `docs/handoff/` | Tài liệu bàn giao giữa các phase, đội, hoặc agent | PM, lead kỹ thuật |

## Nguyên tắc chọn thư mục

1. **Tài liệu kỹ thuật tra cứu khi code** (bản đồ tính năng, schema, kiến
   trúc) → luôn `02-ky-thuat/`, không rải ra nơi khác.
2. **Tài liệu mô tả "làm gì" cho một tính năng cụ thể** (trước khi code) →
   `03-san-pham/`. Sau khi code xong và ổn định, nếu cần cập nhật lại bản đồ
   tổng → phản ánh vào `02-ky-thuat/FEATURES_AND_API.md`.
3. **Tài liệu "làm như thế nào" lặp lại định kỳ** (vd. quy trình đóng sổ cuối
   tháng, quy trình xử lý khiếu nại) → `04-van-hanh/`.
4. **Bất kỳ tài liệu nào định dùng lại ≥ 2 lần với cấu trúc giống nhau** →
   tạo template trong `05-mau/` thay vì copy-paste file cũ.
5. Không tạo thư mục số mới ở gốc `docs/` ngoài danh sách trên mà không cập
   nhật bảng này và `CLAUDE.md` mục 2 + mục 5.

## File không thuộc `docs/`

- `README.md` của từng thư mục code (`apps/*`, `packages/*`) ở lại cạnh code,
  không chuyển vào `docs/` — vì nó là tài liệu cục bộ gắn với thư mục đó.
