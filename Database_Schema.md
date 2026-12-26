# 🗄️ DATABASE SCHEMA — QIHOME.VN (OPPEIN STRATEGIC ECOSYSTEM V2.0)

> **Chuẩn phân tầng `starter-blueprint`:** ERD chi tiết, kiểm toán bảng, hàm RPC và ma trận RLS 7 vai trò nằm tại **[`docs/02-ky-thuat/DATABASE_SCHEMA.md`](docs/02-ky-thuat/DATABASE_SCHEMA.md)**.
> **File SQL Migration thực thi:** [`supabase/migrations/20261226000003_oppein_ecosystem_v2.sql`](supabase/migrations/20261226000003_oppein_ecosystem_v2.sql).

---

## Tóm Tắt Nâng Cấp Schema V2.0

### A. Bảng `public.profiles` — Mở rộng 7 Vai trò B2B2C
*   Giữ nguyên: `'admin'`, `'accounting'`, `'site_manager'`, `'subcontractor'`, `'sales'`.
*   **Bổ sung mới:**
    *   `'showroom_partner'` — Đại lý / Showroom nhượng quyền tại các tỉnh (`SHW-XXXXXX`).
    *   `'architect_partner'` — Kiến trúc sư / Công ty nội thất & xây dựng liên kết đặt OEM/ODM (`ARC-XXXXXX`).
    *   Cột bổ trợ: `partner_region` (`text`), `company_name` (`text`).

### B. Bảng mới `public.logistics_tracking` — Truy xuất Chuỗi cung ứng Container
*   `id`: `uuid` (Primary Key)
*   `project_id`: `uuid` (Foreign Key → `public.projects`)
*   `factory_location`: `text` (`'Quảng Châu'`, `'Vũ Hán'`, `'Thanh Viên'`, `'Vô Tích'`, `'Thành Đô'`, `'Thiên Tân'`)
*   `container_code`: `text` (Mã số Container quốc tế)
*   `packing_list_count`: `integer` (Tổng số kiện hàng Flat-pack xuất xưởng)
*   `scanned_packages`: `integer` (Số kiện đã quét QR khi mở hộp tại công trình)
*   `supply_stage`: `text` (`'design_locked'`, `'factory_production'`, `'container_loading'`, `'customs_vietnam'`, `'site_assembly'`)
*   `etd_china`: `date` (Ngày xuất bến Trung Quốc)
*   `eta_vietnam`: `date` (Ngày dự kiến cập cảng/kho Việt Nam)
*   `installation_date`: `date` (Ngày hẹn lắp ráp tại căn hộ)
*   `updated_at`: `timestamptz`

### C. Bảng chuẩn hóa `public.oppein_catalog` — Danh mục SKU & Thư viện 3D OPPEIN
*   Bổ sung đầy đủ các trường chuẩn sản xuất toàn cầu của OPPEIN:
    *   `oppein_system`: `text` (`'kitchen_5_systems'`, `'wardrobe'`, `'interior_door'`, `'bathroom'`, `'smart_accessory'`)
    *   `cad_3d_url`: `text` (Link file 3D/CAD lưu trên Cloud Server để kéo-thả vào bản vẽ)
    *   `formaldehyde_standard`: `text` (Mặc định `'≤ 9mg/100g'`)
    *   `warranty_years`: `integer` (Mặc định `5`)
    *   Kèm `factory_origin`, `dimensions_mm`, `module_count`, `price`, `original_price`, `import_price`, `unit`, `image_url`, `specs`.

👉 Mở tài liệu kỹ thuật đầy đủ tại: **[`docs/02-ky-thuat/DATABASE_SCHEMA.md`](docs/02-ky-thuat/DATABASE_SCHEMA.md)**.
