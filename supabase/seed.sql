-- ============================================================================
-- Seed script V2.0 — OPPEIN Strategic Ecosystem (7 Vai trò B2B2C & Container Tracking)
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

TRUNCATE TABLE public.logistics_tracking CASCADE;
TRUNCATE TABLE public.commissions CASCADE;
TRUNCATE TABLE public.site_reports CASCADE;
TRUNCATE TABLE public.material_requests CASCADE;
TRUNCATE TABLE public.bom_materials CASCADE;
TRUNCATE TABLE public.projects CASCADE;
TRUNCATE TABLE public.profiles CASCADE;

-- 1. Mock Profiles (Đầy đủ 7 vai trò B2B2C)
INSERT INTO public.profiles (id, phone_number, full_name, role, affiliate_code, partner_region, company_name) VALUES
('a0000000-0000-0000-0000-000000000001', '0900000001', 'Nguyễn Duy Quang (Chủ tịch)', 'admin', NULL, 'Toàn quốc', 'Qi Holding / QiHome Vietnam'),
('a0000000-0000-0000-0000-000000000002', '0900000002', 'Lê Kế Toán (Accounting)', 'accounting', NULL, 'TP.HCM', 'QiHome Finance'),
('a0000000-0000-0000-0000-000000000003', '0900000003', 'Trần Văn Giám Sát (QC OPPEIN)', 'site_manager', NULL, 'Long An / TP.HCM', 'QiHome Technical QC'),
('a0000000-0000-0000-0000-000000000004', '0900000004', 'Đội Lắp Đặt Module Hùng Vương', 'subcontractor', NULL, 'Miền Nam', 'Hùng Vương Assembly Team'),
('a0000000-0000-0000-0000-000000000005', '0900000005', 'Lê Thu Trang (Sales Affiliate)', 'sales', 'SALE-NAM86', 'Vinhomes Hậu Nghĩa', NULL),
('a0000000-0000-0000-0000-000000000006', '0900000006', 'Showroom OPPEIN Bình Dương & Long An', 'showroom_partner', 'SHW-SOUTH01', 'Long An & Bình Dương', 'Công ty CP Nội Thất Đại Phát'),
('a0000000-0000-0000-0000-000000000007', '0900000007', 'KTS. Nguyễn Văn Minh (Studio M-Arch)', 'architect_partner', 'ARC-MINH88', 'TP.HCM & Hà Nội', 'M-Arch Design & Build Studio');

-- 2. Mock Projects (B2C Vinhomes + B2B Showroom + OEM/ODM Architect)
INSERT INTO public.projects (id, project_code, vinhomes_block, vinhomes_floor_căn, client_name, sales_id, site_manager_id, subcontractor_id, partner_id, total_amount, status) VALUES
('p0000000-0000-0000-0000-000000000001', 'HĐ-HAUNGHIA-001', 'Tòa Golden Silk - Phân khu 1', 'Tầng 12 - Căn 1205', 'Phan Văn Trị', 'a0000000-0000-0000-0000-000000000005', 'a0000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000004', 'a0000000-0000-0000-0000-000000000007', 350000000.00, 'in_production'),
('p0000000-0000-0000-0000-000000000002', 'PRJ-HAUNGHIA-102', 'Tòa Ruby Plaza - Phân khu 2', 'Tầng 08 - Căn 08A1', 'Hoàng Thị Hoa', 'a0000000-0000-0000-0000-000000000005', 'a0000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000004', 'a0000000-0000-0000-0000-000000000006', 450000000.00, 'in_production'),
('p0000000-0000-0000-0000-000000000003', 'PRJ-HAUNGHIA-103', 'Tòa Golden Silk - Phân khu 1', 'Tầng 15 - Căn 1502', 'Nguyễn Thị Bình', 'a0000000-0000-0000-0000-000000000005', 'a0000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000004', 'a0000000-0000-0000-0000-000000000007', 600000000.00, 'qc_inspection'),
('p0000000-0000-0000-0000-000000000004', 'PRJ-HAUNGHIA-104', 'Tòa Diamond Center', 'Tầng 20 - Căn 2011', 'Trịnh Quốc Bảo', 'a0000000-0000-0000-0000-000000000005', 'a0000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000004', 'a0000000-0000-0000-0000-000000000006', 800000000.00, 'completed');

-- 3. Mock BOM Materials (Chuẩn SKU OPPEIN Flat-pack)
INSERT INTO public.bom_materials (id, project_id, sku, item_name, allocated_quantity, disbursed_quantity, unit) VALUES
(gen_random_uuid(), 'p0000000-0000-0000-0000-000000000001', 'OPP-KIT-5S-01', 'Hệ Tủ Bếp Đảo Đá Thạch Anh OPPEIN Starmoon (5 Hệ Thống)', 1.00, 1.00, 'Hệ trọn gói'),
(gen_random_uuid(), 'p0000000-0000-0000-0000-000000000001', 'OPP-WRD-LUX-01', 'Hệ Tủ Áo Kịch Trần Cánh Kính OPPEIN Milano Walk-in', 2.00, 1.00, 'Hệ'),
(gen_random_uuid(), 'p0000000-0000-0000-0000-000000000001', 'OPP-DOR-SLM-01', 'Cửa Gỗ Nội Thất Giấu Khuôn OPPEIN SilentCore 45dB', 3.00, 3.00, 'Bộ cửa'),
(gen_random_uuid(), 'p0000000-0000-0000-0000-000000000002', 'OPP-KIT-5S-02', 'Hệ Tủ Bếp Chữ L OPPEIN Nordic Minimalist (5 Hệ Thống)', 1.00, 0.00, 'Hệ trọn gói'),
(gen_random_uuid(), 'p0000000-0000-0000-0000-000000000002', 'OPP-BTH-VAN-01', 'Hệ Tủ Lavabo Đôi Đá Nung Kết OPPEIN AquaZen', 2.00, 0.00, 'Bộ');

-- 4. Mock Cross-Border Container Logistics Tracking
INSERT INTO public.logistics_tracking (
    id, project_id, factory_location, container_code, packing_list_count, scanned_packages,
    supply_stage, etd_china, eta_vietnam, installation_date
) VALUES
('c0000000-0000-0000-0000-000000000001', 'p0000000-0000-0000-0000-000000000001', 'Quảng Châu', 'MSCU-892461-0', 38, 14, 'customs_vietnam', '2026-12-18', '2026-12-28', '2027-01-04'),
('c0000000-0000-0000-0000-000000000002', 'p0000000-0000-0000-0000-000000000002', 'Thanh Viên', 'COSU-641209-5', 26, 0, 'container_loading', '2026-12-25', '2027-01-05', '2027-01-10'),
('c0000000-0000-0000-0000-000000000003', 'p0000000-0000-0000-0000-000000000003', 'Vô Tích', 'SITG-773180-2', 44, 44, 'site_assembly', '2026-12-05', '2026-12-16', '2026-12-24'),
('c0000000-0000-0000-0000-000000000004', 'p0000000-0000-0000-0000-000000000004', 'Vũ Hán', 'OOCL-559012-8', 52, 52, 'site_assembly', '2026-11-15', '2026-11-26', '2026-12-02');

-- 5. Mock Site Reports & Commissions
INSERT INTO public.site_reports (id, project_id, subcontractor_id, image_url, gps_latitude, gps_longitude, qc_status, qc_notes) VALUES
(gen_random_uuid(), 'p0000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000004', '/images/cb17520f98fa50444b4d580964fc69e7.jpg', 10.87910500, 106.54123500, 'passed', 'Đã quét đủ 44/44 kiện QR OPPEIN, lắp hệ tủ bếp đảo chuẩn khe hở < 1.2mm.');

INSERT INTO public.commissions (id, project_id, sales_id, commission_rate, amount, status) VALUES
(gen_random_uuid(), 'p0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000005', 0.02, 7000000.00, 'pending'),
(gen_random_uuid(), 'p0000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000005', 0.02, 9000000.00, 'pending'),
(gen_random_uuid(), 'p0000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000005', 0.02, 12000000.00, 'approved'),
(gen_random_uuid(), 'p0000000-0000-0000-0000-000000000004', 'a0000000-0000-0000-0000-000000000005', 0.02, 16000000.00, 'paid');
