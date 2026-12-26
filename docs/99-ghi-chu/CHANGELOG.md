# Changelog — `QiHome.vn`

> Mỗi thay đổi đáng kể ghi theo ngày — mô tả ngắn — liên kết file/migration liên quan (theo `.claude/rules/docs/roadmap-sync.md`).

## 2026-12-26 — Tối ưu Typography Tiếng Việt với `Be Vietnam Pro`

- Chuyển toàn bộ bộ font giao diện & tiêu đề từ `Outfit`/`Plus Jakarta Sans` (bị lỗi biến vòng lặp `--font-sans` và lệch dấu thanh) sang **`Be Vietnam Pro`** kết hợp **`JetBrains Mono`** (`src/app/layout.js`, `src/app/globals.css`), tăng `line-height` và cỡ chữ giúp hiển thị dấu Tiếng Việt sắc nét, thoáng mắt.

## 2026-12-26 — Nâng cấp toàn diện lên OPPEIN Strategic Ecosystem V2.0 & Chuẩn `starter-blueprint`

- **Hạ tầng dự án (`starter-blueprint`):** Thiết lập `.claude/` làm Single Source of Truth, thêm `scripts/sync-ai-config.py` sinh tự động `AGENTS.md`, `.agents/`, `.codex/`; phân tầng `docs/01-tong-quan` → `99-ghi-chu` và gom toàn bộ tài liệu `.docx`/`.txt`/ảnh tham khảo rời ở thư mục gốc vào đúng tầng `docs/`.
- **Chiến lược & Tài liệu V2.0:** Viết mới `CLAUDE.md`, `docs/01-tong-quan/Context.md` (`Context.md`), `docs/02-ky-thuat/DATABASE_SCHEMA.md` (`Database_Schema.md`), `docs/02-ky-thuat/FEATURES_AND_API.md`, `docs/02-ky-thuat/API_Endpoints.md` (`API_Endpoints.md`), `docs/02-ky-thuat/ARCHITECTURE.md`.
- **Database Migration (`supabase/migrations/20261226000003_oppein_ecosystem_v2.sql`):** Mở rộng `profiles.role` thêm `'showroom_partner'` và `'architect_partner'`; tạo bảng `logistics_tracking` (5 giai đoạn Container xuyên biên giới & đếm kiện QR); chuẩn hóa bảng `oppein_catalog` (`oppein_system`, `cad_3d_url`, `formaldehyde_standard`, `warranty_years`) và RLS 7 vai trò.
- **Frontend & B2B2C Portals:** Cập nhật Hero Section & Storefront kết nối `oppein_catalog`; nâng cấp AI Studio xuất kép **BOQ + BOM/CAD Spec**; tạo component `ContainerTrackingTimeline` tích hợp vào `/dashboard/client`; khởi tạo 2 cổng mới `/dashboard/showroom` và `/dashboard/architect`.
