'use client';

import React from 'react';
import { SUPPLY_STAGE_META } from '@/data/oppeinCatalog';

/**
 * Cross-Border Container Tracking Timeline (OPPEIN Strategic Ecosystem V2.0)
 * Hiển thị 5 giai đoạn từ nhà máy AI OPPEIN (Trung Quốc) -> Đóng Container ->
 * Thông quan Việt Nam -> Quét QR mở kiện Flat-pack & Lắp ráp milimet tại căn hộ.
 */
export default function ContainerTrackingTimeline({
  tracking,
  onScanPackage,
  compact = false,
}) {
  if (!tracking) return null;

  const currentIdx = Math.max(
    0,
    SUPPLY_STAGE_META.findIndex((s) => s.key === tracking.supply_stage)
  );

  const totalPkgs = Math.max(1, Number(tracking.packing_list_count) || 1);
  const scannedPkgs = Math.min(totalPkgs, Number(tracking.scanned_packages) || 0);
  const scanPct = Math.round((scannedPkgs / totalPkgs) * 100);

  const formatDateVi = (dateStr) => {
    if (!dateStr) return 'Đang cập nhật';
    const d = new Date(dateStr);
    return Number.isNaN(d.getTime()) ? dateStr : d.toLocaleDateString('vi-VN');
  };

  return (
    <div className="bg-white border border-[#ebdcb9] rounded-3xl p-6 shadow-sm space-y-6">
      {/* Header & Container Identity */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-0.5 bg-[#14151b] text-[#f5d7a1] text-[10px] font-black uppercase tracking-wider rounded-lg">
              🚢 Cross-Border Container Tracking
            </span>
            <span className="px-2.5 py-0.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 text-[10px] font-extrabold rounded-lg">
              🌿 Formaldehyde ≤ 9mg/100g · BH 5 Năm
            </span>
          </div>
          <h3 className="text-sm sm:text-base font-extrabold text-slate-900 mt-2">
            Hành Trình Container Xuyên Biên Giới: Nhà Máy AI OPPEIN {tracking.factory_location} ➔ Việt Nam
          </h3>
        </div>

        <div className="bg-[#faf8f5] border border-[#ebdcb9] rounded-2xl px-4 py-2.5 flex items-center space-x-4 text-xs shrink-0">
          <div>
            <span className="text-[9px] uppercase font-bold text-slate-400 block">Mã số Container</span>
            <strong className="font-mono text-slate-900 text-sm">{tracking.container_code}</strong>
          </div>
          <div className="h-7 w-px bg-[#ebdcb9]" />
          <div>
            <span className="text-[9px] uppercase font-bold text-slate-400 block">Nhà máy xuất xưởng</span>
            <strong className="text-[#c49a62]">OPPEIN {tracking.factory_location}</strong>
          </div>
        </div>
      </div>

      {/* 5-Stage Horizontal / Responsive Stepper */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
        {SUPPLY_STAGE_META.map((stage, idx) => {
          const isCompleted = idx < currentIdx;
          const isCurrent = idx === currentIdx;

          return (
            <div
              key={stage.key}
              className={`rounded-2xl p-4 border transition flex flex-col justify-between ${
                isCurrent
                  ? 'bg-[#14151b] border-[#c49a62] text-white shadow-lg shadow-[#c49a62]/15'
                  : isCompleted
                  ? 'bg-emerald-500/5 border-emerald-500/30 text-slate-800'
                  : 'bg-[#faf8f5] border-[#ebdcb9]/70 text-slate-400'
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xl">{stage.icon}</span>
                  <span
                    className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full ${
                      isCurrent
                        ? 'bg-[#c49a62] text-white'
                        : isCompleted
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-200 text-slate-500'
                    }`}
                  >
                    {isCurrent ? 'Đang xử lý' : isCompleted ? 'Hoàn tất ✓' : `Chặng ${stage.step}`}
                  </span>
                </div>
                <h4
                  className={`text-xs font-extrabold leading-snug ${
                    isCurrent ? 'text-[#f5d7a1]' : isCompleted ? 'text-slate-900' : 'text-slate-500'
                  }`}
                >
                  {stage.step}. {stage.title}
                </h4>
                {!compact && (
                  <p
                    className={`text-[10px] leading-relaxed ${
                      isCurrent ? 'text-slate-300' : isCompleted ? 'text-slate-600' : 'text-slate-400'
                    }`}
                  >
                    {stage.desc}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Key Dates & QR Flat-pack Package Counter */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 pt-1">
        <div className="lg:col-span-7 grid grid-cols-3 gap-3 bg-[#faf8f5] border border-[#ebdcb9] rounded-2xl p-4 text-xs">
          <div>
            <span className="text-[9px] uppercase font-bold text-slate-400 block">ETD Xuất Bến TQ</span>
            <strong className="text-slate-900 mt-1 block">{formatDateVi(tracking.etd_china)}</strong>
            <span className="text-[9px] text-slate-400">Cảng xuất {tracking.factory_location}</span>
          </div>
          <div>
            <span className="text-[9px] uppercase font-bold text-slate-400 block">ETA Cập Cảng / Kho VN</span>
            <strong className="text-[#c49a62] mt-1 block">{formatDateVi(tracking.eta_vietnam)}</strong>
            <span className="text-[9px] text-slate-400">Thông quan CO/CQ chính ngạch</span>
          </div>
          <div>
            <span className="text-[9px] uppercase font-bold text-slate-400 block">Hẹn Lắp Ráp Căn Hộ</span>
            <strong className="text-emerald-700 mt-1 block">{formatDateVi(tracking.installation_date)}</strong>
            <span className="text-[9px] text-slate-400">Chuẩn xác từng milimet</span>
          </div>
        </div>

        <div className="lg:col-span-5 bg-[#faf8f5] border border-[#ebdcb9] rounded-2xl p-4 flex flex-col justify-between space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-extrabold text-slate-800">📦 Đối Soát Kiện Flat-Pack Quét QR</span>
            <strong className="font-mono text-[#c49a62]">
              {scannedPkgs} / {tracking.packing_list_count} kiện ({scanPct}%)
            </strong>
          </div>

          <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
            <div
              className="bg-gradient-to-r from-[#c49a62] to-emerald-600 h-2.5 rounded-full transition-all duration-500"
              style={{ width: `${scanPct}%` }}
            />
          </div>

          <div className="flex items-center justify-between gap-2 pt-0.5">
            <span className="text-[10px] text-slate-500">
              {scannedPkgs >= tracking.packing_list_count
                ? '✔ Đã mở & kiểm đủ 100% kiện module QR tại công trình'
                : 'Mỗi kiện gỗ dán mã QR định danh module từ nhà máy'}
            </span>
            {onScanPackage && scannedPkgs < tracking.packing_list_count && (
              <button
                type="button"
                onClick={onScanPackage}
                className="bg-[#14151b] hover:bg-slate-800 text-[#f5d7a1] font-bold text-[10px] px-3 py-1.5 rounded-xl transition shrink-0"
              >
                📲 Quét QR Kiện (+1)
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
