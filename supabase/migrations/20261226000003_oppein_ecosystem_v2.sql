-- ============================================================================
-- Migration: 20261226000003_oppein_ecosystem_v2.sql
-- Mục đích: Nâng cấp toàn diện QiHome.vn lên OPPEIN Strategic Ecosystem V2.0
--   A. Mở rộng profiles.role thêm 'showroom_partner' & 'architect_partner'
--   B. Tạo bảng logistics_tracking (Truy xuất chuỗi cung ứng Container 5 chặng)
--   C. Chuẩn hóa bảng products -> oppein_catalog (5 hệ OPPEIN, 3D/CAD, <=9mg/100g, BH 5 năm)
--   D. Cập nhật RLS 7 vai trò & RPC quét kiện QR Flat-pack
-- Idempotent: Chạy lại nhiều lần không phát sinh lỗi.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- PHẦN A: MỞ RỘNG BẢNG PROFILES & PROJECTS CHO MẠNG LƯỚI ĐỐI TÁC B2B2C
-- ----------------------------------------------------------------------------

ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS partner_region TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS company_name TEXT;

DO $$
DECLARE
    r RECORD;
BEGIN
    FOR r IN (
        SELECT con.conname
        FROM pg_constraint con
        JOIN pg_class rel ON rel.oid = con.conrelid
        JOIN pg_namespace nsp ON nsp.oid = rel.relnamespace
        WHERE nsp.nspname = 'public'
          AND rel.relname = 'profiles'
          AND con.contype = 'c'
          AND pg_get_constraintdef(con.oid) ILIKE '%role%'
    ) LOOP
        EXECUTE format('ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS %I', r.conname);
    END LOOP;
END $$;

ALTER TABLE public.profiles
    ADD CONSTRAINT profiles_role_check
    CHECK (role IN (
        'admin',
        'accounting',
        'site_manager',
        'subcontractor',
        'sales',
        'showroom_partner',
        'architect_partner'
    ));

-- Tự động sinh mã định danh đối tác cho Sales (SALE-*), Showroom (SHW-*) và KTS (ARC-*)
CREATE OR REPLACE FUNCTION public.generate_sales_affiliate_code()
RETURNS TRIGGER AS $$
DECLARE
    prefix TEXT;
    new_code TEXT;
    done BOOLEAN := FALSE;
BEGIN
    IF NEW.role IN ('sales', 'showroom_partner', 'architect_partner') AND NEW.affiliate_code IS NULL THEN
        prefix := CASE NEW.role
            WHEN 'showroom_partner' THEN 'SHW-'
            WHEN 'architect_partner' THEN 'ARC-'
            ELSE 'SALE-'
        END;

        WHILE NOT done LOOP
            new_code := prefix || UPPER(substring(md5(random()::text) from 1 for 6));
            IF NOT EXISTS (SELECT 1 FROM public.profiles WHERE affiliate_code = new_code) THEN
                NEW.affiliate_code := new_code;
                done := TRUE;
            END IF;
        END LOOP;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Liên kết dự án với Đối tác Showroom tỉnh hoặc Kiến trúc sư (OEM/ODM)
ALTER TABLE public.projects
    ADD COLUMN IF NOT EXISTS partner_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL;

-- Cập nhật RLS bảng projects để hỗ trợ showroom_partner và architect_partner
DROP POLICY IF EXISTS "Projects Select Policy" ON public.projects;
CREATE POLICY "Projects Select Policy"
ON public.projects FOR SELECT TO authenticated
USING (
    public.get_user_role() IN ('admin', 'accounting')
    OR site_manager_id = auth.uid()
    OR subcontractor_id = auth.uid()
    OR sales_id = auth.uid()
    OR partner_id = auth.uid()
);

DROP POLICY IF EXISTS "Projects Partner Insert Policy" ON public.projects;
CREATE POLICY "Projects Partner Insert Policy"
ON public.projects FOR INSERT TO authenticated
WITH CHECK (
    public.get_user_role() = 'admin'
    OR (
        public.get_user_role() IN ('showroom_partner', 'architect_partner')
        AND partner_id = auth.uid()
    )
);

DROP POLICY IF EXISTS "BOM Materials Select Policy" ON public.bom_materials;
CREATE POLICY "BOM Materials Select Policy"
ON public.bom_materials FOR SELECT TO authenticated
USING (
    public.get_user_role() IN ('admin', 'accounting', 'site_manager')
    OR EXISTS (
        SELECT 1 FROM public.projects p
        WHERE p.id = bom_materials.project_id
          AND (p.subcontractor_id = auth.uid() OR p.partner_id = auth.uid())
    )
);

DROP POLICY IF EXISTS "BOM Materials Partner Insert Policy" ON public.bom_materials;
CREATE POLICY "BOM Materials Partner Insert Policy"
ON public.bom_materials FOR INSERT TO authenticated
WITH CHECK (
    public.get_user_role() = 'admin'
    OR EXISTS (
        SELECT 1 FROM public.projects p
        WHERE p.id = bom_materials.project_id
          AND p.partner_id = auth.uid()
          AND public.get_user_role() IN ('showroom_partner', 'architect_partner')
    )
);

-- ----------------------------------------------------------------------------
-- PHẦN B: TẠO BẢNG MỚI LOGISTICS_TRACKING (TRUY XUẤT CHUỖI CUNG ỨNG CONTAINER)
-- ----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.logistics_tracking (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
    factory_location TEXT NOT NULL CHECK (factory_location IN (
        'Quảng Châu',
        'Vũ Hán',
        'Thanh Viên',
        'Vô Tích',
        'Thành Đô',
        'Thiên Tân'
    )),
    container_code TEXT NOT NULL,
    packing_list_count INTEGER NOT NULL DEFAULT 0 CHECK (packing_list_count >= 0),
    scanned_packages INTEGER NOT NULL DEFAULT 0 CHECK (scanned_packages >= 0 AND scanned_packages <= packing_list_count),
    supply_stage TEXT NOT NULL DEFAULT 'design_locked' CHECK (supply_stage IN (
        'design_locked',
        'factory_production',
        'container_loading',
        'customs_vietnam',
        'site_assembly'
    )),
    etd_china DATE,
    eta_vietnam DATE,
    installation_date DATE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_logistics_tracking_project_id ON public.logistics_tracking(project_id);
CREATE INDEX IF NOT EXISTS idx_logistics_tracking_container_code ON public.logistics_tracking(container_code);

DROP TRIGGER IF EXISTS handle_logistics_tracking_updated_at ON public.logistics_tracking;
CREATE TRIGGER handle_logistics_tracking_updated_at
    BEFORE UPDATE ON public.logistics_tracking
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.logistics_tracking ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Logistics Tracking Select Policy" ON public.logistics_tracking;
CREATE POLICY "Logistics Tracking Select Policy"
ON public.logistics_tracking FOR SELECT TO authenticated
USING (
    public.get_user_role() IN ('admin', 'accounting', 'site_manager')
    OR EXISTS (
        SELECT 1 FROM public.projects p
        WHERE p.id = logistics_tracking.project_id
          AND (
              p.sales_id = auth.uid()
              OR p.subcontractor_id = auth.uid()
              OR p.partner_id = auth.uid()
          )
    )
);

DROP POLICY IF EXISTS "Logistics Tracking Insert Policy" ON public.logistics_tracking;
CREATE POLICY "Logistics Tracking Insert Policy"
ON public.logistics_tracking FOR INSERT TO authenticated
WITH CHECK (
    public.get_user_role() IN ('admin', 'site_manager')
    OR EXISTS (
        SELECT 1 FROM public.projects p
        WHERE p.id = logistics_tracking.project_id
          AND p.partner_id = auth.uid()
          AND public.get_user_role() IN ('showroom_partner', 'architect_partner')
    )
);

DROP POLICY IF EXISTS "Logistics Tracking Update Policy" ON public.logistics_tracking;
CREATE POLICY "Logistics Tracking Update Policy"
ON public.logistics_tracking FOR UPDATE TO authenticated
USING (public.get_user_role() IN ('admin', 'site_manager'))
WITH CHECK (public.get_user_role() IN ('admin', 'site_manager'));

DROP POLICY IF EXISTS "Logistics Tracking Delete Policy" ON public.logistics_tracking;
CREATE POLICY "Logistics Tracking Delete Policy"
ON public.logistics_tracking FOR DELETE TO authenticated
USING (public.get_user_role() = 'admin');

-- RPC Quét QR mở kiện Flat-pack tại công trình (dành cho Đội lắp đặt / Giám sát / Admin)
CREATE OR REPLACE FUNCTION public.fn_scan_container_package(
    p_tracking_id UUID,
    p_increment INTEGER DEFAULT 1
)
RETURNS public.logistics_tracking
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_role TEXT;
    v_row public.logistics_tracking;
BEGIN
    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'Cần đăng nhập để quét mã QR kiện hàng' USING ERRCODE = '42501';
    END IF;

    v_role := public.get_user_role();
    IF v_role NOT IN ('admin', 'site_manager', 'subcontractor') THEN
        RAISE EXCEPTION 'Vai trò hiện tại không có quyền quét mở kiện công trình' USING ERRCODE = '42501';
    END IF;

    IF p_increment <= 0 THEN
        RAISE EXCEPTION 'Số lượng kiện quét phải lớn hơn 0';
    END IF;

    UPDATE public.logistics_tracking
    SET scanned_packages = LEAST(packing_list_count, scanned_packages + p_increment),
        supply_stage = 'site_assembly',
        updated_at = NOW()
    WHERE id = p_tracking_id
    RETURNING * INTO v_row;

    IF v_row.id IS NULL THEN
        RAISE EXCEPTION 'Không tìm thấy vận đơn Container cần quét';
    END IF;

    RETURN v_row;
END;
$$;

REVOKE ALL ON FUNCTION public.fn_scan_container_package(UUID, INTEGER) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.fn_scan_container_package(UUID, INTEGER) TO authenticated, service_role;

-- ----------------------------------------------------------------------------
-- PHẦN C: NÂNG CẤP PRODUCTS -> CHUẨN HÓA BẢNG OPPEIN_CATALOG
-- ----------------------------------------------------------------------------

DO $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM pg_tables WHERE schemaname = 'public' AND tablename = 'products'
    ) AND NOT EXISTS (
        SELECT 1 FROM pg_tables WHERE schemaname = 'public' AND tablename = 'oppein_catalog'
    ) THEN
        ALTER TABLE public.products RENAME TO oppein_catalog;
    END IF;
END $$;

CREATE TABLE IF NOT EXISTS public.oppein_catalog (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sku VARCHAR(64) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    brand VARCHAR(100) NOT NULL DEFAULT 'OPPEIN',
    oppein_system TEXT NOT NULL DEFAULT 'kitchen_5_systems' CHECK (oppein_system IN (
        'kitchen_5_systems',
        'wardrobe',
        'interior_door',
        'bathroom',
        'smart_accessory'
    )),
    cad_3d_url TEXT,
    formaldehyde_standard TEXT NOT NULL DEFAULT '≤ 9mg/100g',
    warranty_years INTEGER NOT NULL DEFAULT 5 CHECK (warranty_years >= 1),
    factory_origin TEXT NOT NULL DEFAULT 'Quảng Châu',
    dimensions_mm TEXT,
    module_count INTEGER NOT NULL DEFAULT 1 CHECK (module_count >= 1),
    import_price NUMERIC(15, 2),
    original_price NUMERIC(15, 2),
    price NUMERIC(15, 2) NOT NULL,
    unit VARCHAR(50) NOT NULL DEFAULT 'Hệ',
    image_url TEXT,
    description TEXT,
    specs TEXT,
    in_stock_qty INTEGER NOT NULL DEFAULT 10,
    allow_pre_order BOOLEAN NOT NULL DEFAULT TRUE,
    lead_time_days TEXT DEFAULT '21 - 28 ngày (Nhập khẩu nguyên Container)',
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Bổ sung idempotent các cột OPPEIN nếu bảng được đổi tên từ products cũ
ALTER TABLE public.oppein_catalog ADD COLUMN IF NOT EXISTS brand VARCHAR(100) NOT NULL DEFAULT 'OPPEIN';
ALTER TABLE public.oppein_catalog ADD COLUMN IF NOT EXISTS oppein_system TEXT NOT NULL DEFAULT 'kitchen_5_systems';
ALTER TABLE public.oppein_catalog ADD COLUMN IF NOT EXISTS cad_3d_url TEXT;
ALTER TABLE public.oppein_catalog ADD COLUMN IF NOT EXISTS formaldehyde_standard TEXT NOT NULL DEFAULT '≤ 9mg/100g';
ALTER TABLE public.oppein_catalog ADD COLUMN IF NOT EXISTS warranty_years INTEGER NOT NULL DEFAULT 5;
ALTER TABLE public.oppein_catalog ADD COLUMN IF NOT EXISTS factory_origin TEXT NOT NULL DEFAULT 'Quảng Châu';
ALTER TABLE public.oppein_catalog ADD COLUMN IF NOT EXISTS dimensions_mm TEXT;
ALTER TABLE public.oppein_catalog ADD COLUMN IF NOT EXISTS module_count INTEGER NOT NULL DEFAULT 1;
ALTER TABLE public.oppein_catalog ADD COLUMN IF NOT EXISTS import_price NUMERIC(15, 2);
ALTER TABLE public.oppein_catalog ADD COLUMN IF NOT EXISTS original_price NUMERIC(15, 2);
ALTER TABLE public.oppein_catalog ADD COLUMN IF NOT EXISTS in_stock_qty INTEGER NOT NULL DEFAULT 10;
ALTER TABLE public.oppein_catalog ADD COLUMN IF NOT EXISTS allow_pre_order BOOLEAN NOT NULL DEFAULT TRUE;
ALTER TABLE public.oppein_catalog ADD COLUMN IF NOT EXISTS lead_time_days TEXT DEFAULT '21 - 28 ngày (Nhập khẩu nguyên Container)';
ALTER TABLE public.oppein_catalog ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT TRUE;
ALTER TABLE public.oppein_catalog ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conname = 'oppein_catalog_system_check'
    ) THEN
        ALTER TABLE public.oppein_catalog
            ADD CONSTRAINT oppein_catalog_system_check
            CHECK (oppein_system IN (
                'kitchen_5_systems',
                'wardrobe',
                'interior_door',
                'bathroom',
                'smart_accessory'
            ));
    END IF;
END $$;

DROP TRIGGER IF EXISTS handle_oppein_catalog_updated_at ON public.oppein_catalog;
CREATE TRIGGER handle_oppein_catalog_updated_at
    BEFORE UPDATE ON public.oppein_catalog
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.oppein_catalog ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public read active oppein_catalog" ON public.oppein_catalog;
CREATE POLICY "Allow public read active oppein_catalog"
ON public.oppein_catalog FOR SELECT
TO anon, authenticated
USING (is_active = TRUE OR public.get_user_role() IN ('admin', 'accounting'));

DROP POLICY IF EXISTS "Allow admin modify oppein_catalog" ON public.oppein_catalog;
CREATE POLICY "Allow admin modify oppein_catalog"
ON public.oppein_catalog FOR ALL
TO authenticated
USING (public.get_user_role() = 'admin')
WITH CHECK (public.get_user_role() = 'admin');

-- Nạp dữ liệu chuẩn OPPEIN 3D/SKU thật bao phủ đủ 5 hệ sản phẩm
INSERT INTO public.oppein_catalog (
    sku, name, brand, oppein_system, cad_3d_url, formaldehyde_standard, warranty_years,
    factory_origin, dimensions_mm, module_count, import_price, original_price, price, unit,
    image_url, description, specs
) VALUES
    (
        'OPP-KIT-5S-01',
        'Hệ Tủ Bếp Đảo Đá Thạch Anh OPPEIN Starmoon (Đồng Bộ 5 Hệ Thống)',
        'OPPEIN',
        'kitchen_5_systems',
        'https://cdn.qihome.vn/oppein-3d/OPP-KIT-5S-01-starmoon.dwg',
        '≤ 9mg/100g',
        5,
        'Quảng Châu',
        '3600 x 600 x 2400 mm + Đảo 1800 x 900 mm',
        14,
        62000000.00,
        105000000.00,
        89000000.00,
        'Hệ trọn gói',
        '/images/cb17520f98fa50444b4d580964fc69e7.jpg',
        'Tủ bếp tích hợp 5 hệ thống đồng bộ từ nhà máy AI OPPEIN Quảng Châu: Hệ tủ cốt ENF + Mặt đá thạch anh + Bếp hút + Chậu vòi + Phụ kiện lưu trữ thông minh.',
        'Dây chuyền HOMAG Đức | Cánh Sơn Mài Piano / PETG | Formaldehyde ≤ 9mg/100g | 14 kiện Flat-pack QR.'
    ),
    (
        'OPP-KIT-5S-02',
        'Hệ Tủ Bếp Chữ L OPPEIN Nordic Minimalist (5 Hệ Thống)',
        'OPPEIN',
        'kitchen_5_systems',
        'https://cdn.qihome.vn/oppein-3d/OPP-KIT-5S-02-nordic.dwg',
        '≤ 9mg/100g',
        5,
        'Thanh Viên',
        '3200 x 1800 x 2400 mm',
        11,
        45000000.00,
        78000000.00,
        65000000.00,
        'Hệ trọn gói',
        '/images/306d8ed842d197c34447a81976615549.jpg',
        'Thiết kế tối giản chuẩn căn hộ Vinhomes 2PN-3PN, tích hợp sẵn khay chia dao thớt và ray âm giảm chấn đồng bộ OPPEIN.',
        'Dây chuyền HOMAG Đức | Cốt ván siêu sạch ≤ 9mg/100g | Cạnh dán Laser không đường line | 11 kiện Flat-pack QR.'
    ),
    (
        'OPP-WRD-LUX-01',
        'Hệ Tủ Áo Kịch Trần Cánh Kính Khung Nhôm OPPEIN Milano Walk-in',
        'OPPEIN',
        'wardrobe',
        'https://cdn.qihome.vn/oppein-3d/OPP-WRD-LUX-01-milano.dwg',
        '≤ 9mg/100g',
        5,
        'Vô Tích',
        '2800 x 600 x 2650 mm',
        9,
        36000000.00,
        62000000.00,
        52000000.00,
        'Hệ',
        '/images/3ba7aecadbb591ec3ea1c15a853362f5.jpg',
        'Tủ áo may đo thông minh cánh kính cường lực xám khói kết hợp hệ đèn LED cảm biến mở cửa tự sáng chuẩn Boutique Ý.',
        'Khung nhôm Anodized siêu mảnh | Kính cường lực 5mm | Cốt gỗ Formaldehyde ≤ 9mg/100g | 9 kiện Flat-pack QR.'
    ),
    (
        'OPP-DOR-SLM-01',
        'Cửa Gỗ Nội Thất Giấu Khuôn Cách Âm OPPEIN SilentCore 45dB',
        'OPPEIN',
        'interior_door',
        'https://cdn.qihome.vn/oppein-3d/OPP-DOR-SLM-01-silentcore.dwg',
        '≤ 9mg/100g',
        5,
        'Vũ Hán',
        '900 x 2400 x 45 mm',
        2,
        8500000.00,
        15800000.00,
        12900000.00,
        'Bộ cửa',
        '/images/1626aee735a6d69aa16af41338600615.jpg',
        'Cửa gỗ nội thất cao kịch trần đồng màu hệ vách ốp OPPEIN, khóa từ tính đóng êm triệt tiêu tiếng ồn.',
        'Cấu trúc lõi cách âm 45dB | Bản lề âm 3D | Gioăng TPE đàn hồi | 2 kiện Flat-pack khung gỗ QR.'
    ),
    (
        'OPP-BTH-VAN-01',
        'Hệ Tủ Lavabo Đôi Đá Nung Kết Chống Ẩm OPPEIN AquaZen',
        'OPPEIN',
        'bathroom',
        'https://cdn.qihome.vn/oppein-3d/OPP-BTH-VAN-01-aquazen.dwg',
        '≤ 9mg/100g',
        5,
        'Thành Đô',
        '1200 x 520 x 850 mm',
        3,
        13500000.00,
        24000000.00,
        19500000.00,
        'Bộ',
        '/images/cd9e64d0b00dd68229be9255288b0379.jpg',
        'Tủ phòng tắm treo tường cốt chống nước đa lớp kết hợp gương LED sấy sương thông minh cảm ứng một chạm.',
        'Mặt đá Sintered Stone chống ố | Gương LED khử sương IP44 | Bảo hành 5 năm | 3 kiện Flat-pack QR.'
    ),
    (
        'OPP-ACC-SMT-01',
        'Giá Bát Đĩa Nâng Hạ Điện Cảm Ứng & Hệ Đèn LED OPPEIN SmartLift',
        'OPPEIN',
        'smart_accessory',
        'https://cdn.qihome.vn/oppein-3d/OPP-ACC-SMT-01-smartlift.dwg',
        '≤ 9mg/100g',
        5,
        'Thiên Tân',
        '800 x 280 x 700 mm',
        1,
        9200000.00,
        16900000.00,
        13800000.00,
        'Bộ',
        '/images/6080384cd8220dbc4c266ca5fd07b534.jpg',
        'Cơ cấu nâng hạ điện tử chạm nhẹ tự trượt xuống tầm tay, tích hợp sấy khô khử khuẩn UV cho khoang tủ bếp trên OPPEIN.',
        'Tải trọng 25kg | Cảm biến chống kẹt an toàn | Thép không gỉ 304 phủ Nano | 1 kiện nguyên hộp QR.'
    )
ON CONFLICT (sku) DO UPDATE SET
    name = EXCLUDED.name,
    brand = EXCLUDED.brand,
    oppein_system = EXCLUDED.oppein_system,
    cad_3d_url = EXCLUDED.cad_3d_url,
    formaldehyde_standard = EXCLUDED.formaldehyde_standard,
    warranty_years = EXCLUDED.warranty_years,
    factory_origin = EXCLUDED.factory_origin,
    dimensions_mm = EXCLUDED.dimensions_mm,
    module_count = EXCLUDED.module_count,
    original_price = EXCLUDED.original_price,
    price = EXCLUDED.price,
    unit = EXCLUDED.unit,
    image_url = EXCLUDED.image_url,
    description = EXCLUDED.description,
    specs = EXCLUDED.specs,
    updated_at = NOW();

-- Tự kiểm tra trạng thái RLS sau migration
DO $$
BEGIN
    IF NOT (SELECT relrowsecurity FROM pg_class WHERE oid = 'public.logistics_tracking'::regclass) THEN
        RAISE EXCEPTION 'RLS chưa được bật trên bảng public.logistics_tracking';
    END IF;
    IF NOT (SELECT relrowsecurity FROM pg_class WHERE oid = 'public.oppein_catalog'::regclass) THEN
        RAISE EXCEPTION 'RLS chưa được bật trên bảng public.oppein_catalog';
    END IF;
    RAISE NOTICE '20261226000003_oppein_ecosystem_v2: OK — profiles (7 roles), logistics_tracking, oppein_catalog & RLS verified.';
END $$;
