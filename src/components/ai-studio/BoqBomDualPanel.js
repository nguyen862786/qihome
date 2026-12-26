'use client';

import React, { useState } from 'react';
import { OPPEIN_SYSTEM_LABELS } from '@/data/oppeinCatalog';
import { downloadBoqCsv, downloadBomCadJson } from '@/lib/exportSpecs';

/**
 * Panel xuất kép (Dual Output) sau khi Render AI:
 *   1. Bảng báo giá thương mại (BOQ) cho khách hàng/cư dân Vinhomes
 *   2. File thông số kỹ thuật sản xuất (BOM / CAD Spec) gửi thẳng nhà máy AI OPPEIN
 */
export default function BoqBomDualPanel({
  renderResult,
  selectedBlock,
  apartmentNumber,
  factoryLocation,
  profile,
  onOpenRegister,
  onCommitOrder,
}) {
  const [activeSpecTab, setActiveSpecTab] = useState('boq'); // 'boq' | 'bom_cad'

  if (!renderResult) return null;

  const locationLabel = `${selectedBlock} - Căn ${apartmentNumber}`;
  const bomSpec = renderResult.bomCadSpec;

  const handleExportBoq = () => {
    downloadBoqCsv({
      projectCode: renderResult.projectCode,
      location: locationLabel,
      items: renderResult.boq,
      totalAmount: renderResult.totalAmount,
      vinSubsidy: renderResult.vinSubsidy,
    });
  };

  const handleExportBomCad = () => {
    if (bomSpec) downloadBomCadJson(bomSpec);
  };

  return (
    <div className="w-full space-y-5 animate-fadeIn">
      {/* Rendered 2K Preview */}
      <div className="relative rounded-2xl overflow-hidden border border-[#ebdcb9] shadow-sm">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={renderResult.imageUrl}
          alt="AI Rendered OPPEIN Interior"
          className="w-full h-auto max-h-[430px] object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-transparent to-transparent flex items-end justify-between p-6">
          <div>
            <span className="px-2.5 py-0.5 bg-[#c49a62] text-white text-[9px] font-extrabold rounded uppercase">
              OPPEIN 3D SKU MATCHED · 2K RENDER
            </span>
            <h4 className="text-xs sm:text-sm font-bold text-white mt-1.5">
              {locationLabel} · Nhà máy chỉ định: OPPEIN {factoryLocation}
            </h4>
          </div>
          <div className="text-right hidden sm:block">
            <span className="text-[10px] text-emerald-300 font-bold block">
              🌿 Formaldehyde ≤ 9mg/100g · 🛡️ BH 5 Năm
            </span>
            <span className="text-[10px] text-amber-200 font-mono">
              📦 Tổng dự kiến: {bomSpec?.logisticsManifest?.packingListCount || 0} kiện Flat-pack QR
            </span>
          </div>
        </div>
      </div>

      {/* Dual Switcher + Dual Export Buttons */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#ebdcb9] pb-3">
        <div className="flex bg-[#faf8f5] p-1 rounded-xl border border-[#ebdcb9]">
          <button
            type="button"
            onClick={() => setActiveSpecTab('boq')}
            className={`px-3.5 py-2 rounded-lg text-xs font-extrabold transition ${
              activeSpecTab === 'boq' ? 'bg-[#c49a62] text-white' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            1. Bảng Báo Giá Thương Mại (BOQ)
          </button>
          <button
            type="button"
            onClick={() => setActiveSpecTab('bom_cad')}
            className={`px-3.5 py-2 rounded-lg text-xs font-extrabold transition ${
              activeSpecTab === 'bom_cad' ? 'bg-[#14151b] text-[#f5d7a1]' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            2. Hồ Sơ Nhà Máy (BOM / CAD Spec)
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleExportBoq}
            className="bg-white hover:bg-slate-50 border border-[#ebdcb9] text-slate-800 font-bold text-[11px] px-3 py-2 rounded-xl transition"
          >
            📥 Xuất BOQ (.CSV)
          </button>
          <button
            type="button"
            onClick={handleExportBomCad}
            className="bg-[#14151b] hover:bg-slate-800 text-[#f5d7a1] font-bold text-[11px] px-3 py-2 rounded-xl transition"
          >
            🏭 Xuất BOM/CAD Gửi Nhà Máy (.JSON)
          </button>
        </div>
      </div>

      {/* TAB 1: BOQ Commercial Quote */}
      {activeSpecTab === 'boq' && (
        <div className="space-y-4">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[11px] border-collapse">
              <thead>
                <tr className="border-b border-[#ebdcb9] text-slate-500 font-bold uppercase">
                  <th className="py-2">Mã SKU OPPEIN</th>
                  <th className="py-2">Hệ Sản Phẩm & Chuẩn An Toàn</th>
                  <th className="py-2 text-center">SL</th>
                  <th className="py-2 text-center">Kiện QR</th>
                  <th className="py-2 text-right">Thành Tiền</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700 font-medium">
                {renderResult.boq.map((item, idx) => (
                  <tr key={idx}>
                    <td className="py-2.5 font-mono text-slate-500 font-bold">{item.sku}</td>
                    <td className="py-2.5">
                      <div className="font-bold text-slate-900">{item.name}</div>
                      <div className="text-[9px] text-slate-400">
                        {OPPEIN_SYSTEM_LABELS[item.oppein_system] || item.oppein_system} · NM {item.factory_origin} ·{' '}
                        <span className="text-emerald-600 font-bold">{item.formaldehyde_standard}</span> · BH{' '}
                        {item.warranty_years} năm
                      </div>
                    </td>
                    <td className="py-2.5 text-center font-bold">
                      {item.qty} {item.unit}
                    </td>
                    <td className="py-2.5 text-center font-mono text-[#c49a62] font-bold">
                      {(item.module_count || 3) * item.qty} kiện
                    </td>
                    <td className="py-2.5 text-right font-extrabold text-slate-900">
                      {item.total.toLocaleString('vi-VN')}đ
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="bg-[#faf8f5] border border-[#ebdcb9] rounded-2xl p-4 flex flex-col sm:flex-row justify-between sm:items-center gap-3 text-xs">
            <div>
              <div className="font-bold text-slate-700">Tổng dự toán niêm yết OPPEIN: {renderResult.totalAmount.toLocaleString('vi-VN')}đ</div>
              {renderResult.vinSubsidy > 0 ? (
                <div className="text-xs text-emerald-700 font-semibold mt-0.5">
                  Hỗ trợ gói cư dân khu đô thị (6%): -{renderResult.vinSubsidy.toLocaleString('vi-VN')}đ
                </div>
              ) : (
                <div className="text-[11px] text-slate-500 mt-0.5">
                  Báo giá tiêu chuẩn bao gồm đóng kiện Flat-pack QR &amp; bảo hành 5 năm
                </div>
              )}
            </div>
            <div className="text-right">
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Chi phí dự kiến</span>
              <strong className="text-base font-bold text-[#c49a62]">
                {(renderResult.totalAmount - renderResult.vinSubsidy).toLocaleString('vi-VN')}đ
              </strong>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Factory BOM / CAD Technical Specification */}
      {activeSpecTab === 'bom_cad' && bomSpec && (
        <div className="bg-[#14151b] text-slate-200 border border-[#262832] rounded-2xl p-5 space-y-4 text-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
            <div>
              <span className="text-[10px] uppercase font-black text-[#e2b97f] tracking-wider">
                {bomSpec.schemaVersion} · DIRECT FACTORY EDI PAYLOAD
              </span>
              <h4 className="font-bold text-white mt-0.5">{bomSpec.assignedFactoryHub}</h4>
            </div>
            <span className="px-2.5 py-1 bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-[10px] font-mono rounded-lg">
              Manifest: {bomSpec.logisticsManifest.packingListCount} kiện Flat-pack QR
            </span>
          </div>

          <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
            {bomSpec.modules.map((mod) => (
              <div
                key={mod.sku}
                className="bg-[#1c1e26] border border-slate-800 rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div className="space-y-0.5">
                  <div className="font-bold text-white">
                    <span className="text-[#e2b97f] font-mono mr-2">[{mod.sku}]</span>
                    {mod.productName}
                  </div>
                  <div className="text-[10px] text-slate-400 font-mono">
                    Kích thước chuẩn: {mod.dimensionsMm} · Dây chuyền: {mod.machineryLine}
                  </div>
                  <div className="text-[10px] text-amber-200/80 font-mono truncate max-w-lg">
                    3D/CAD Cloud: {mod.cad3dUrl}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <span className="px-2 py-0.5 bg-[#c49a62]/20 text-[#f5d7a1] text-[10px] font-bold rounded">
                    {mod.flatPackPackages} kiện QR
                  </span>
                  <div className="text-[9px] text-slate-500 font-mono mt-1">Tem: {mod.qrLabelPrefix}-*</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Commit Contract & Push to OPPEIN Factory */}
      <div className="pt-2">
        {!profile ? (
          <button
            type="button"
            onClick={onOpenRegister}
            className="w-full bg-[#c49a62] hover:bg-[#b08752] text-white font-extrabold py-3.5 px-4 rounded-xl transition text-xs shadow-md"
          >
            🔒 Đăng Nhập Để Khóa Bản Vẽ BOM/CAD & Đẩy Đơn Sang Nhà Máy OPPEIN
          </button>
        ) : (
          <button
            type="button"
            onClick={onCommitOrder}
            className="w-full bg-[#c49a62] hover:bg-[#b08752] text-white font-extrabold py-3.5 px-4 rounded-xl transition text-xs shadow-md"
          >
            🚀 Ký Hợp Đồng · Khóa BOM/CAD & Khởi Tạo Hành Trình Container OPPEIN ({factoryLocation})
          </button>
        )}
      </div>
    </div>
  );
}
