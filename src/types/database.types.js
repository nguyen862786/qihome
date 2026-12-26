/**
 * Cầu nối định nghĩa Schema & Enum đồng bộ 1:1 từ:
 * supabase/migrations/20261226000003_oppein_ecosystem_v2.sql
 * Không sửa lệch tên cột/giá trị enum nếu chưa có migration tương ứng.
 */

export const USER_ROLES = [
  'admin',
  'accounting',
  'site_manager',
  'subcontractor',
  'sales',
  'showroom_partner',
  'architect_partner',
];

export const ROLE_DASHBOARD_ROUTES = {
  admin: '/dashboard/admin',
  accounting: '/dashboard/accounting',
  site_manager: '/dashboard/site-manager',
  subcontractor: '/dashboard/subcontractor',
  sales: '/dashboard/sales',
  showroom_partner: '/dashboard/showroom',
  architect_partner: '/dashboard/architect',
};

export const OPPEIN_FACTORIES = [
  'Quảng Châu',
  'Vũ Hán',
  'Thanh Viên',
  'Vô Tích',
  'Thành Đô',
  'Thiên Tân',
];

export const SUPPLY_STAGES = [
  'design_locked',
  'factory_production',
  'container_loading',
  'customs_vietnam',
  'site_assembly',
];

export const OPPEIN_SYSTEMS = [
  'kitchen_5_systems',
  'wardrobe',
  'interior_door',
  'bathroom',
  'smart_accessory',
];

export const OPPEIN_DEFAULTS = {
  FORMALDEHYDE_STANDARD: '≤ 9mg/100g',
  WARRANTY_YEARS: 5,
  MACHINERY_ORIGIN: 'HOMAG (Đức)',
};
