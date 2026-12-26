# DATABASE_SCHEMA.md — Sơ Đồ & Kiểm Toán Cơ Sở Dữ Liệu (`QiHome.vn` V2.0)

> **Nguồn sự thật:** toàn bộ file trong `supabase/migrations/` (`20260712000000_init.sql` → `20261226000003_oppein_ecosystem_v2.sql`).
> **Cập nhật lần cuối:** 2026-12-26 · sau migration `20261226000003_oppein_ecosystem_v2.sql`.
> Mọi bảng nghiệp vụ đều bật **Row Level Security (RLS)** phân quyền chặt chẽ theo 7 vai trò hệ sinh thái B2B2C.

---

## 1. Sơ đồ Quan hệ Thực thể (ERD — OPPEIN Ecosystem V2.0)

```mermaid
erDiagram
    PROFILES ||--o{ PROJECTS : "sales / site_manager / subcontractor / partner"
    PROJECTS ||--o{ BOM_MATERIALS : "khóa định mức BOM"
    PROJECTS ||--o{ MATERIAL_REQUESTS : "gọi kiện QR"
    PROJECTS ||--o{ SITE_REPORTS : "nghiệm thu GPS"
    PROJECTS ||--o| COMMISSIONS : "hoa hồng / chiết khấu"
    PROJECTS ||--o{ LOGISTICS_TRACKING : "container xuyên biên giới"
    PROFILES ||--o{ VENDOR_EVALUATIONS : "chấm KPI đội lắp đặt"
    OPPEIN_CATALOG ||--o{ BOM_MATERIALS : "tham chiếu mã SKU"

    PROFILES {
        uuid id PK "= auth.users.id"
        text phone_number
        text full_name
        text role "admin | accounting | site_manager | subcontractor | sales | showroom_partner | architect_partner"
        text affiliate_code UK
        text partner_region
        text company_name
        timestamptz created_at
    }
    PROJECTS {
        uuid id PK
        text project_code UK
        text vinhomes_block
        text vinhomes_floor_can
        text client_name
        uuid sales_id FK
        uuid site_manager_id FK
        uuid subcontractor_id FK
        uuid partner_id FK "showroom_partner / architect_partner"
        numeric total_amount
        numeric vin_subsidy "GENERATED 6%"
        text status "pending_design | in_production | qc_inspection | completed"
    }
    LOGISTICS_TRACKING {
        uuid id PK
        uuid project_id FK
        text factory_location "Quảng Châu | Vũ Hán | Thanh Viên | Vô Tích | Thành Đô | Thiên Tân"
        text container_code
        integer packing_list_count
        integer scanned_packages
        text supply_stage "design_locked | factory_production | container_loading | customs_vietnam | site_assembly"
        date etd_china
        date eta_vietnam
        date installation_date
        timestamptz updated_at
    }
    OPPEIN_CATALOG {
        uuid id PK
        varchar sku UK
        varchar name
        varchar brand "OPPEIN"
        text oppein_system "kitchen_5_systems | wardrobe | interior_door | bathroom | smart_accessory"
        text cad_3d_url
        text formaldehyde_standard "DEFAULT <= 9mg/100g"
        integer warranty_years "DEFAULT 5"
        text factory_origin
        text dimensions_mm
        numeric price
        varchar unit
        boolean is_active
    }
```

---

## 2. Chi Tiết Từng Bảng & Lịch Sử Migration

### 2.1. `public.profiles` — Quản lý Tài khoản & 7 Vai trò B2B2C
*   **Mục đích:** Định danh người dùng và đối tác trong toàn bộ hệ sinh thái QiHome x OPPEIN.
*   **Cột chính:**
    *   `id` (`uuid`, PK, FK → `auth.users.id`)
    *   `phone_number` (`text`, NOT NULL) — Số điện thoại đăng nhập OTP.
    *   `full_name` (`text`, NOT NULL)
    *   `role` (`text`, NOT NULL) — Ràng buộc `CHECK` mở rộng V2.0 gồm 7 vai trò:
        *   `'admin'` — Chủ tịch / Ban Điều hành tối cao
        *   `'accounting'` — Kế toán dự án & Đối soát thanh toán quốc tế
        *   `'site_manager'` — Giám sát QC lắp ráp hiện trường
        *   `'subcontractor'` — Đội kỹ thuật lắp đặt module Flat-pack OPPEIN
        *   `'sales'` — Chuyên viên kinh doanh & Sales Affiliate cư dân
        *   `'showroom_partner'` *(Mới V2.0)* — Đại lý / Showroom nhượng quyền cấp tỉnh
        *   `'architect_partner'` *(Mới V2.0)* — Kiến trúc sư / Công ty thiết kế & xây dựng đặt OEM/ODM
    *   `affiliate_code` (`text`, UNIQUE) — Tự động sinh qua trigger (`SALE-XXXXXX`, `SHW-XXXXXX`, `ARC-XXXXXX`).
    *   `partner_region` (`text`, nullable) — Khu vực tỉnh/thành của Showroom hoặc KTS.
    *   `company_name` (`text`, nullable) — Tên pháp nhân Showroom / Studio Kiến trúc.
*   **Migration:** `20260712000000_init.sql`, mở rộng tại `20261226000003_oppein_ecosystem_v2.sql`.

### 2.2. `public.logistics_tracking` *(Mới V2.0)* — Truy Xuất Chuỗi Cung Ứng Container Xuyên Biên Giới
*   **Mục đích:** Theo dõi minh bạch từng lô hàng may đo Flat-pack từ 6 cụm nhà máy thông minh OPPEIN (Trung Quốc) về đến khi mở hộp quét QR lắp ráp tại căn hộ Việt Nam.
*   **Cột chuẩn V2.0:**
    *   `id` (`uuid`, PK, `DEFAULT gen_random_uuid()`)
    *   `project_id` (`uuid`, NOT NULL, FK → `public.projects(id) ON DELETE CASCADE`)
    *   `factory_location` (`text`, NOT NULL) — `CHECK (factory_location IN ('Quảng Châu', 'Vũ Hán', 'Thanh Viên', 'Vô Tích', 'Thành Đô', 'Thiên Tân'))`
    *   `container_code` (`text`, NOT NULL) — Mã số Container quốc tế (VD: `MSCU-892461-0`).
    *   `packing_list_count` (`integer`, NOT NULL, `DEFAULT 0`) — Tổng số kiện hàng Flat-pack theo Manifest xuất xưởng.
    *   `scanned_packages` (`integer`, NOT NULL, `DEFAULT 0`) — Số kiện đã quét mã QR xác thực khi mở hộp tại công trình (`0 <= scanned_packages <= packing_list_count`).
    *   `supply_stage` (`text`, NOT NULL, `DEFAULT 'design_locked'`) — 5 giai đoạn chuẩn:
        1. `'design_locked'` (Khóa bản vẽ AI & truyền CAD/BOM sang nhà máy)
        2. `'factory_production'` (Dây chuyền HOMAG Đức gia công & dán QR module)
        3. `'container_loading'` (Đóng kiện khung gỗ & xếp lên Container xuất cảng)
        4. `'customs_vietnam'` (Vận chuyển xuyên biên giới & thông quan hải quan Việt Nam)
        5. `'site_assembly'` (Cập căn hộ, quét QR mở hộp & lắp ráp chuẩn milimet)
    *   `etd_china` (`date`) — Ngày tàu/xe container xuất bến tại Trung Quốc.
    *   `eta_vietnam` (`date`) — Ngày dự kiến cập cảng / kho trung chuyển Việt Nam.
    *   `installation_date` (`date`) — Ngày hẹn kỹ thuật viên lắp ráp hoàn thiện tại căn hộ.
    *   `created_at`, `updated_at` (`timestamptz`, tự động cập nhật qua trigger `set_updated_at()`).
*   **Migration:** `20261226000003_oppein_ecosystem_v2.sql`.

### 2.3. `public.oppein_catalog` *(Chuẩn hóa V2.0 từ `products` / `materials_catalog`)*
*   **Mục đích:** Kho danh mục SKU sản phẩm & thư viện 3D/CAD thật 100% của OPPEIN phục vụ đồng thời E-Commerce Storefront, AI Studio, Cổng KTS và Cổng Showroom tỉnh.
*   **Cột đặc thù OPPEIN V2.0:**
    *   `id` (`uuid`, PK), `sku` (`varchar(64)`, UNIQUE, NOT NULL), `name` (`varchar(255)`, NOT NULL), `brand` (`varchar(100)`, `DEFAULT 'OPPEIN'`)
    *   `oppein_system` (`text`, NOT NULL) — `CHECK (oppein_system IN ('kitchen_5_systems', 'wardrobe', 'interior_door', 'bathroom', 'smart_accessory'))`
    *   `cad_3d_url` (`text`) — Đường dẫn file 3D/CAD/BIM lưu trên Cloud Server để kéo-thả vào bản vẽ kỹ thuật.
    *   `formaldehyde_standard` (`text`, NOT NULL, `DEFAULT '≤ 9mg/100g'`) — Tiêu chuẩn an toàn cốt gỗ toàn cầu.
    *   `warranty_years` (`integer`, NOT NULL, `DEFAULT 5`) — Thời hạn bảo hành chính hãng (mặc định 5 năm).
    *   `factory_origin` (`text`, `DEFAULT 'Quảng Châu'`), `dimensions_mm` (`text`), `module_count` (`integer`, `DEFAULT 1`)
    *   `import_price` (`numeric(15,2)`), `price` (`numeric(15,2)`, NOT NULL), `original_price` (`numeric(15,2)`), `unit` (`varchar(50)`), `image_url` (`text`), `description` (`text`), `specs` (`text`), `in_stock_qty` (`integer`), `allow_pre_order` (`boolean`), `lead_time_days` (`text`), `is_active` (`boolean`, `DEFAULT true`).
*   **Migration:** `20261226000003_oppein_ecosystem_v2.sql` (kế thừa và chuẩn hóa từ `20260712000002_materials_catalog.sql`).

### 2.4. Các Bảng Cốt Lõi Giữ Nguyên & Mở Rộng Nhẹ
*   **`public.projects`:** Quản lý từng hợp đồng căn hộ / đơn hàng OEM/ODM. Bổ sung cột `partner_id UUID REFERENCES public.profiles(id)` để gắn đơn hàng với `showroom_partner` hoặc `architect_partner`. Cột `vin_subsidy` tự động tính `total_amount * 0.06`.
*   **`public.bom_materials`:** Định mức module/vật tư khóa cứng của từng dự án (`allocated_quantity` vs `disbursed_quantity`).
*   **`public.material_requests`:** Luồng yêu cầu xuất kiện/vật tư có kiểm soát vượt định mức (`is_over_budget`) và mã `qr_code_token` JWT 60 phút.
*   **`public.site_reports`:** Nhật ký ảnh nghiệm thu lắp ráp bắt buộc kèm tọa độ GPS (`gps_latitude`, `gps_longitude`) và trạng thái QC (`pending`, `passed`, `failed`).
*   **`public.commissions`:** Đối soát hoa hồng Sales Affiliate (2%) và chiết khấu đối tác.
*   **`public.vendor_evaluations`:** Bảng chấm điểm chất lượng & tốc độ đội lắp đặt.
*   **`public.audit_logs`:** Nhật ký kiểm toán bất biến (trigger `protect_audit_logs` chặn mọi lệnh `UPDATE`/`DELETE`).

---

## 3. Hàm RPC & Trigger Quan Trọng

| Hàm / Trigger | Loại | Vai trò & Bảo mật | Migration |
|---|---|---|---|
| `public.get_user_role()` | `SECURITY DEFINER` | Trả về `role` của `auth.uid()` phục vụ toàn bộ biểu thức RLS | `20260712000000_init.sql` |
| `public.generate_sales_affiliate_code()` | Trigger `BEFORE INSERT` | Tự sinh mã định danh đối tác: `SALE-*` (`sales`), `SHW-*` (`showroom_partner`), `ARC-*` (`architect_partner`) | `20261226000003_oppein_ecosystem_v2.sql` |
| `public.fn_scan_container_package(p_tracking_id, p_increment)` | RPC `SECURITY DEFINER` | Quét QR mở kiện Flat-pack tại căn hộ, tăng `scanned_packages` an toàn không vượt `packing_list_count` và tự động chuyển `supply_stage = 'site_assembly'` | `20261226000003_oppein_ecosystem_v2.sql` |
| `public.protect_audit_logs()` | Trigger `BEFORE UPDATE OR DELETE` | Cấm tuyệt đối sửa/xóa lịch sử kiểm toán `audit_logs` | `20260712000000_init.sql` |

---

## 4. Ma Trận Phân Quyền Row Level Security (RLS — 7 Vai Trò)

> Ký hiệu: **R** (Select) · **C** (Insert) · **U** (Update) · **D** (Delete) · **—** (Cấm truy cập).

| Bảng dữ liệu | Khách / `anon` | `sales` | `showroom_partner` | `architect_partner` | `subcontractor` | `site_manager` | `accounting` | `admin` |
|---|---|---|---|---|---|---|---|---|
| `profiles` | — | R | R | R | R | R | R | R/C/U/D |
| `oppein_catalog` | R (active) | R | R | R (kèm 3D/CAD) | R | R | R | R/C/U/D |
| `projects` | — | R (của mình) | R/C (đơn tỉnh mình) | R/C (đơn OEM/ODM mình) | R/U (báo QC) | R/U | R/U | R/C/U/D |
| `logistics_tracking` | — *(tra qua cổng HĐ)* | R (dự án mình) | R (lô hàng tỉnh mình) | R (đơn OEM mình) | R + RPC quét QR | R/C/U | R | R/C/U/D |
| `bom_materials` | — | — | R (đơn mình) | R/C (đơn OEM mình) | R (căn mình lắp) | R | R | R/C/U/D |
| `material_requests` | — | — | — | — | R/C (của mình) | R/U | R | R/C/U/D |
| `site_reports` | — | — | R (đơn mình) | R (đơn mình) | R/C (của mình) | R/U (chấm QC) | R | R/C/U/D |
| `commissions` | — | R (của mình) | R (của mình) | R (của mình) | — | — | R | R/C/U/D |
| `audit_logs` | — | C | C | C | C | C | C | R/C *(bất biến)* |
