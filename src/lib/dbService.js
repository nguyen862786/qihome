import { supabase } from './supabase';
import {
  OPPEIN_CATALOG_ITEMS,
  MOCK_CONTAINER_TRACKING,
} from '@/data/oppeinCatalog';

/**
 * Tầng dịch vụ truy xuất cơ sở dữ liệu tập trung cho QiHome.vn (OPPEIN Ecosystem V2.0).
 * Tự động phát hiện cấu hình Supabase Live hoặc chuyển mượt về Sandbox Fallback.
 */

export function isSupabaseLive() {
  if (process.env.NEXT_PUBLIC_SANDBOX_MODE === 'true') return false;
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      !process.env.NEXT_PUBLIC_SUPABASE_URL.includes('your-project-id')
  );
}

// 1. Auth & Profiles (7 vai trò B2B2C)
export async function dbFetchProfile(userId) {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single();
  return { data, error };
}

export async function dbFetchProfileByPhone(phone) {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('phone_number', phone)
    .single();
  return { data, error };
}

// 2. OPPEIN Catalog (Thư viện 3D/SKU thật 100% mã sản phẩm OPPEIN)
export async function dbFetchOppeinCatalog() {
  let dbItems = [];

  if (isSupabaseLive()) {
    try {
      const { data, error } = await supabase
        .from('oppein_catalog')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: false });

      if (!error && data && data.length > 0) {
        dbItems = data.map((item) => {
          const fallback = OPPEIN_CATALOG_ITEMS.find((p) => p.sku === item.sku);
          const price = Number(item.price) || 0;
          return {
            id: item.id,
            sku: item.sku,
            name: item.name,
            brand: item.brand || 'OPPEIN',
            oppein_system: item.oppein_system || fallback?.oppein_system || 'kitchen_5_systems',
            cad_3d_url: item.cad_3d_url || fallback?.cad_3d_url || `https://cdn.qihome.vn/oppein-3d/${item.sku}.dwg`,
            formaldehyde_standard: item.formaldehyde_standard || '≤ 9mg/100g',
            warranty_years: Number(item.warranty_years) || 5,
            factory_origin: item.factory_origin || fallback?.factory_origin || 'Quảng Châu',
            dimensions_mm: item.dimensions_mm || fallback?.dimensions_mm || 'Theo bản vẽ CAD may đo',
            module_count: Number(item.module_count) || fallback?.module_count || 4,
            importPrice: Number(item.import_price) || Math.round(price * 0.7),
            originalPrice: Number(item.original_price) || Math.round(price * 1.18),
            price,
            unit: item.unit || 'Hệ',
            image: item.image_url || fallback?.image || '/images/cb17520f98fa50444b4d580964fc69e7.jpg',
            gallery: fallback?.gallery || [item.image_url || '/images/cb17520f98fa50444b4d580964fc69e7.jpg'],
            desc: item.description || fallback?.desc || 'Sản phẩm may đo đồng bộ từ nhà máy thông minh AI OPPEIN.',
            specs: item.specs || fallback?.specs || 'Dây chuyền HOMAG Đức | Formaldehyde ≤ 9mg/100g | Bảo hành 5 năm.',
            inStockQty: item.in_stock_qty ?? 10,
            allowPreOrder: item.allow_pre_order ?? true,
            preOrderLeadDays: item.lead_time_days || '21 - 28 ngày (Container)',
          };
        });
      }
    } catch (err) {
      console.warn('Fallback sang OPPEIN_CATALOG_ITEMS local:', err.message);
    }
  }

  let parsedLocal = [];
  if (typeof window !== 'undefined') {
    const localSaved = localStorage.getItem('qihome_custom_products');
    parsedLocal = localSaved ? JSON.parse(localSaved) : [];
  }

  const normalizedLocal = parsedLocal.map((p) => ({
    ...p,
    brand: p.brand || p.supplier || 'OPPEIN',
    oppein_system: p.oppein_system || 'kitchen_5_systems',
    formaldehyde_standard: p.formaldehyde_standard || '≤ 9mg/100g',
    warranty_years: Number(p.warranty_years) || 5,
    factory_origin: p.factory_origin || 'Quảng Châu',
    cad_3d_url: p.cad_3d_url || `https://cdn.qihome.vn/oppein-3d/${p.sku}.dwg`,
    originalPrice: Number(p.originalPrice || Math.round(Number(p.price || 0) * 1.18)),
  }));

  const base = dbItems.length > 0 ? dbItems : OPPEIN_CATALOG_ITEMS;
  return [...normalizedLocal, ...base.filter((b) => !normalizedLocal.some((l) => l.sku === b.sku))];
}

// 3. Logistics Container Tracking (Truy xuất chuỗi cung ứng xuyên biên giới)
export async function dbFetchLogisticsByProject(projectId, projectCode = 'HĐ-HAUNGHIA-001') {
  if (isSupabaseLive() && projectId) {
    try {
      const { data, error } = await supabase
        .from('logistics_tracking')
        .select('*')
        .eq('project_id', projectId)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (!error && data) return { data, isLive: true };
    } catch (err) {
      console.warn('Logistics query fallback:', err.message);
    }
  }

  if (typeof window !== 'undefined') {
    const localShipments = JSON.parse(localStorage.getItem('qihome_logistics_shipments') || '[]');
    const matched = localShipments.find((s) => s.projectCode === projectCode || s.project_id === projectId);
    if (matched) return { data: matched, isLive: false };
  }

  return {
    data: { ...MOCK_CONTAINER_TRACKING, projectCode },
    isLive: false,
  };
}

export async function dbCreateLogisticsShipment(shipmentPayload) {
  const record = {
    id: 'ship-' + Date.now(),
    factory_location: shipmentPayload.factory_location || 'Quảng Châu',
    container_code: shipmentPayload.container_code || `OPPN-${Date.now().toString().slice(-6)}-0`,
    packing_list_count: Number(shipmentPayload.packing_list_count) || 18,
    scanned_packages: Number(shipmentPayload.scanned_packages) || 0,
    supply_stage: shipmentPayload.supply_stage || 'design_locked',
    etd_china: shipmentPayload.etd_china || '2027-01-10',
    eta_vietnam: shipmentPayload.eta_vietnam || '2027-01-20',
    installation_date: shipmentPayload.installation_date || '2027-01-25',
    project_id: shipmentPayload.project_id || null,
    projectCode: shipmentPayload.projectCode || null,
    updated_at: new Date().toISOString(),
  };

  if (isSupabaseLive() && record.project_id) {
    const { projectCode, id, ...dbRow } = record;
    const { data, error } = await supabase
      .from('logistics_tracking')
      .insert([dbRow])
      .select()
      .single();
    if (!error && data) return { data, error: null };
  }

  if (typeof window !== 'undefined') {
    const prev = JSON.parse(localStorage.getItem('qihome_logistics_shipments') || '[]');
    localStorage.setItem('qihome_logistics_shipments', JSON.stringify([record, ...prev]));
  }
  return { data: record, error: null };
}

export async function dbScanContainerPackage(trackingRecord, increment = 1) {
  if (isSupabaseLive() && trackingRecord?.id && !String(trackingRecord.id).startsWith('ship-')) {
    try {
      const { data, error } = await supabase.rpc('fn_scan_container_package', {
        p_tracking_id: trackingRecord.id,
        p_increment: increment,
      });
      if (!error && data) return { data, error: null };
    } catch (err) {
      console.warn('RPC scan fallback sang local state:', err.message);
    }
  }

  const nextScanned = Math.min(
    trackingRecord.packing_list_count,
    (trackingRecord.scanned_packages || 0) + increment
  );
  const updated = {
    ...trackingRecord,
    scanned_packages: nextScanned,
    supply_stage: nextScanned > 0 ? 'site_assembly' : trackingRecord.supply_stage,
    updated_at: new Date().toISOString(),
  };

  if (typeof window !== 'undefined') {
    const prev = JSON.parse(localStorage.getItem('qihome_logistics_shipments') || '[]');
    const rest = prev.filter((item) => item.projectCode !== updated.projectCode);
    localStorage.setItem('qihome_logistics_shipments', JSON.stringify([updated, ...rest]));
  }
  return { data: updated, error: null };
}

// 4. Projects, BOM, Material Requests & QC (Giữ tương thích ngược cho toàn bộ Dashboard)
export async function dbFetchProjects(role, userId) {
  let query = supabase.from('projects').select(`
    *,
    sales:sales_id(full_name, phone_number),
    site_manager:site_manager_id(full_name, phone_number),
    subcontractor:subcontractor_id(full_name, phone_number)
  `);

  if (role === 'site_manager') query = query.eq('site_manager_id', userId);
  else if (role === 'subcontractor') query = query.eq('subcontractor_id', userId);
  else if (role === 'sales') query = query.eq('sales_id', userId);
  else if (role === 'showroom_partner' || role === 'architect_partner') {
    query = query.eq('partner_id', userId);
  }

  const { data, error } = await query.order('created_at', { ascending: false });
  return { data, error };
}

export async function dbFetchBOM(projectId) {
  return supabase.from('bom_materials').select('*').eq('project_id', projectId);
}

export async function dbFetchSiteReports(projectId) {
  return supabase
    .from('site_reports')
    .select('*, subcontractor:subcontractor_id(full_name)')
    .eq('project_id', projectId)
    .order('timestamp', { ascending: false });
}

export async function dbFetchCommissions(salesId = null) {
  let query = supabase.from('commissions').select('*, project:project_id(project_code, client_name, total_amount)');
  if (salesId) query = query.eq('sales_id', salesId);
  return query.order('created_at', { ascending: false });
}
