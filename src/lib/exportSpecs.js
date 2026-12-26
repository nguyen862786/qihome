/**
 * Bộ xuất kép (Dual Exporter) cho QiHome AI Studio & Cổng Kiến Trúc Sư:
 *   1. Bảng báo giá thương mại (BOQ - CSV mở bằng Excel)
 *   2. Hồ sơ thông số kỹ thuật sản xuất (BOM / CAD Spec - JSON chuẩn MES gửi nhà máy OPPEIN)
 */

export function buildFactoryBomCadPayload({
  projectCode,
  clientName = 'Khách hàng QiHome',
  location = 'Vinhomes Việt Nam',
  factoryLocation = 'Quảng Châu',
  items = [],
}) {
  const modules = items.map((item, idx) => {
    const qty = Number(item.qty || 1);
    const pkgPerUnit = Number(item.module_count || 3);
    return {
      lineNo: idx + 1,
      sku: item.sku,
      productName: item.name,
      oppeinSystem: item.oppein_system || 'kitchen_5_systems',
      cad3dUrl: item.cad_3d_url || `https://cdn.qihome.vn/oppein-3d/${item.sku}.dwg`,
      dimensionsMm: item.dimensions_mm || 'Theo bản vẽ CAD căn hộ',
      quantity: qty,
      unit: item.unit || 'Hệ',
      flatPackPackages: qty * pkgPerUnit,
      qrLabelPrefix: `${projectCode}-${item.sku}`,
      formaldehydeStandard: item.formaldehyde_standard || '≤ 9mg/100g',
      machineryLine: 'HOMAG German CNC & Laser Edging',
      warrantyYears: Number(item.warranty_years || 5),
    };
  });

  const totalPackages = modules.reduce((sum, m) => sum + m.flatPackPackages, 0);

  return {
    schemaVersion: 'OPPEIN-MES-SPEC-2.0',
    generatedAt: new Date().toISOString(),
    strategicPartner: 'QiHome.vn Vietnam Strategic Hub',
    projectCode,
    clientName,
    deliverySite: location,
    assignedFactoryHub: `Nhà máy AI OPPEIN — ${factoryLocation} (Trung Quốc)`,
    qualityStandards: {
      machinery: 'HOMAG Germany Automated Line',
      formaldehydeLimit: '≤ 9mg/100g (ENF Global Standard)',
      packagingProtocol: 'Flat-pack nguyên thùng chèn khung gỗ + Tem QR định danh từng module',
      warrantyYears: 5,
    },
    logisticsManifest: {
      packingListCount: totalPackages,
      shippingMethod: 'Cross-Border Full/Consolidated Container → Vietnam',
      initialSupplyStage: 'design_locked',
    },
    modules,
  };
}

export function downloadBoqCsv({
  projectCode,
  location,
  items = [],
  totalAmount = 0,
  vinSubsidy = 0,
}) {
  if (typeof window === 'undefined') return;

  const headers = [
    'STT',
    'Ma SKU OPPEIN',
    'Ten Hang Muc',
    'He San Pham',
    'Nha May Xuat Xu',
    'Chuan Formaldehyde',
    'Bao Hanh',
    'So Luong',
    'Don Vi',
    'Don Gia (VND)',
    'Thanh Tien (VND)',
  ];

  const rows = items.map((item, idx) => {
    const qty = Number(item.qty || 1);
    const price = Number(item.price || 0);
    const lineTotal = Number(item.total || price * qty);
    return [
      idx + 1,
      item.sku,
      `"${(item.name || '').replace(/"/g, '""')}"`,
      item.oppein_system || 'kitchen_5_systems',
      item.factory_origin || 'Quảng Châu',
      item.formaldehyde_standard || '≤ 9mg/100g',
      `${item.warranty_years || 5} năm`,
      qty,
      item.unit || 'Hệ',
      price,
      lineTotal,
    ].join(',');
  });

  const netPayable = Math.max(0, totalAmount - vinSubsidy);
  const summaryRows = [
    '',
    `Dự án:,${projectCode},Địa điểm:,"${location}"`,
    `Tổng dự toán BOQ (VND):,${totalAmount}`,
    `Trợ giá hoàn thiện Vinhomes (6%):,-${vinSubsidy}`,
    `Thực chi khách hàng (VND):,${netPayable}`,
  ];

  const csvContent = '\uFEFF' + [headers.join(','), ...rows, ...summaryRows].join('\n');
  triggerBrowserDownload(csvContent, `BOQ_${projectCode}_OPPEIN.csv`, 'text/csv;charset=utf-8;');
}

export function downloadBomCadJson(specPayload) {
  if (typeof window === 'undefined') return;
  const jsonText = JSON.stringify(specPayload, null, 2);
  triggerBrowserDownload(
    jsonText,
    `BOM_CAD_FACTORY_SPEC_${specPayload.projectCode}.json`,
    'application/json;charset=utf-8;'
  );
}

function triggerBrowserDownload(content, filename, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
