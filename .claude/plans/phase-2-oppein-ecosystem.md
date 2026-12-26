# Phase 2 — OPPEIN Strategic Ecosystem V2.0 Pivot

**Trạng thái:** đang active (Hoàn tất triển khai V2.0 — sẵn sàng kiểm thử local & merge `main`)

## Phạm vi triển khai

- [x] **Hạ tầng chuẩn `starter-blueprint`**: Thiết lập `.claude/` làm Single Source of Truth, script `scripts/sync-ai-config.py` sinh tự động `AGENTS.md`, `.agents/`, `.codex/`, và phân tầng `docs/01-tong-quan` → `99-ghi-chu` (gom toàn bộ tài liệu rời ở gốc vào `docs/`).
- [x] **Tài liệu chiến lược V2.0**: Viết mới toàn diện `CLAUDE.md`, `Context.md` (`docs/01-tong-quan/Context.md`), `DATABASE_SCHEMA.md`, `FEATURES_AND_API.md`, `API_Endpoints.md`, `ARCHITECTURE.md`.
- [x] **Database Migration V2.0 (`20261226000003_oppein_ecosystem_v2.sql`)**:
  - Mở rộng `profiles.role` thêm `'showroom_partner'` và `'architect_partner'`.
  - Tạo bảng `logistics_tracking` (theo dõi chuỗi cung ứng Container 5 giai đoạn từ 6 cụm nhà máy OPPEIN Trung Quốc về công trình Việt Nam + đếm kiện QR Flat-pack).
  - Chuẩn hóa bảng `oppein_catalog` (`oppein_system`, `cad_3d_url`, `formaldehyde_standard = '≤ 9mg/100g'`, `warranty_years = 5`) kèm RLS bảo mật.
- [x] **Frontend & Portals V2.0**:
  - Cập nhật **Hero Section** & Storefront kết nối `oppein_catalog` (AI QiHome + OPPEIN Số 1 Thế Giới + Đặc quyền Vinhomes & Đại lý toàn quốc).
  - Nâng cấp **AI Studio Workspace**: chọn trực tiếp SKU 3D từ `oppein_catalog`, xuất kép **BOQ (Báo giá)** + **BOM/CAD Spec (Thông số gửi nhà máy OPPEIN)**.
  - Tạo component **`ContainerTrackingTimeline`** và tích hợp vào `/dashboard/client`.
  - Xây dựng 2 Portal B2B mới: `/dashboard/showroom` (Đại lý/Showroom tỉnh) và `/dashboard/architect` (Kiến trúc sư/Công ty Nội thất OEM/ODM).

## Ngoài phạm vi Phase 2 (Phase 3 tiếp theo)

- Kết nối Webhook EDI thời gian thực hai chiều trực tiếp với hệ thống MES/ERP nội bộ tại trụ sở OPPEIN Quảng Châu.
- Viewer WebGL 3D `.glb/.gltf` xoay 360° trực tiếp trong trình duyệt không qua ảnh render 2K.
