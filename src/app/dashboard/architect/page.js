'use client';

import React, { useState, useEffect } from 'react';
import { useBrowserRecord } from '@/components/useBrowserRecord';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  OPPEIN_CATALOG_ITEMS,
  OPPEIN_SYSTEM_LABELS,
  OPPEIN_FACTORY_HUBS,
} from '@/data/oppeinCatalog';
import { dbFetchOppeinCatalog } from '@/lib/dbService';
import { buildFactoryBomCadPayload, downloadBomCadJson } from '@/lib/exportSpecs';

const INITIAL_OEM_ORDERS = [
  {
    code: 'OEM-MARCH-101',
    projectName: 'Penthouse The Metropole Thủ Thiêm (240m²)',
    factory: 'Quảng Châu',
    packages: 48,
    grossValue: 460000000,
    rebateRate: 0.14,
    stage: 'Đang sản xuất CNC HOMAG tại Quảng Châu',
  },
  {
    code: 'OEM-MARCH-102',
    projectName: 'Lô 06 Biệt Thự Vinhomes Hậu Nghĩa (Đặt sỉ OEM)',
    factory: 'Thanh Viên',
    packages: 132,
    grossValue: 1180000000,
    rebateRate: 0.15,
    stage: 'Đã đóng Container COSU-641209-5 về Cát Lái',
  },
];

export default function ArchitectPartnerPortal() {
  const router = useRouter();
  const profile = useBrowserRecord() || {
        name: 'KTS. Nguyễn Văn Minh — M-Arch Studio (Demo)',
        role: 'architect_partner',
        company_name: 'M-Arch Design & Build Studio',
        affiliate_code: 'ARC-MINH88',
      };
  const [activeTab, setActiveTab] = useState('library_3d'); // 'library_3d' | 'oem_order' | 'rebates'

  const [catalog, setCatalog] = useState(OPPEIN_CATALOG_ITEMS);
  const [query, setQuery] = useState('');
  const [systemFilter, setSystemFilter] = useState('All');

  // OEM/ODM Draft Builder
  const [oemItems, setOemItems] = useState({
    'OPP-KIT-5S-01': 1,
    'OPP-WRD-LUX-01': 2,
    'OPP-DOR-SLM-01': 4,
  });
  const [oemProjectName, setOemProjectName] = useState('Biệt thự mẫu Vinhomes Hậu Nghĩa — Khu Đồi Cảnh Quan');
  const [oemFactory, setOemFactory] = useState('Quảng Châu');
  const [oemOrders, setOemOrders] = useState(INITIAL_OEM_ORDERS);

  useEffect(() => {
    dbFetchOppeinCatalog().then(data => setCatalog(data.filter(row => row.is_active !== false && row.isActive !== false)));
  }, []);

  const toggleOemSku = (sku) => {
    setOemItems((prev) => {
      const next = { ...prev };
      if (next[sku]) delete next[sku];
      else next[sku] = 1;
      return next;
    });
  };

  const selectedLines = catalog
    .filter((item) => oemItems[item.sku])
    .map((item) => ({
      ...item,
      qty: oemItems[item.sku],
      total: item.price * oemItems[item.sku],
    }));

  const draftGross = selectedLines.reduce((s, i) => s + i.total, 0);
  const draftPackages = selectedLines.reduce((s, i) => s + (i.module_count || 3) * i.qty, 0);
  const rebateRate = draftGross >= 800000000 ? 0.15 : draftGross >= 300000000 ? 0.125 : 0.1;

  const handleDownload3dModel = (item) => {
    downloadBomCadJson({
      projectCode: item.sku,
      sample: true,
      sku: item.sku,
      name: item.name,
      oppein_system: item.oppein_system,
      factory_origin: item.factory_origin,
      dimensions_mm: item.dimensions_mm,
      module_count: item.module_count,
      cad_3d_url: item.cad_3d_url,
    });
  };

  const handleExportOemCadSpec = () => {
    const code = 'OEM-ARC-' + crypto.randomUUID().slice(0, 8);
    const payload = buildFactoryBomCadPayload({
      projectCode: code,
      clientName: profile?.company_name || profile?.name,
      location: oemProjectName,
      factoryLocation: oemFactory,
      items: selectedLines,
    });
    downloadBomCadJson(payload);
  };

  const handlePushOemOrder = (e) => {
    e.preventDefault();
    if (selectedLines.length === 0) {
      alert('Vui lòng chọn ít nhất 1 mã SKU từ thư viện 3D OPPEIN trước khi đẩy đơn OEM/ODM.');
      return;
    }
    const orderCode = 'OEM-OPP-' + crypto.randomUUID().slice(0, 8);
    const created = {
      code: orderCode,
      projectName: oemProjectName,
      factory: oemFactory,
      packages: draftPackages,
      grossValue: draftGross,
      rebateRate,
      stage: `Bản nháp BOM/CAD · ${oemFactory} (design_locked)`,
    };
    setOemOrders([created, ...oemOrders]);
    setActiveTab('rebates');
  };

  const filteredCatalog = catalog.filter(
    (item) => (systemFilter === 'All' || item.oppein_system === systemFilter)
      && [item.sku, item.name, item.dimensions_mm].join(' ').toLowerCase().includes(query.trim().toLowerCase())
  );

  const totalHistoricalRebate = oemOrders.reduce(
    (sum, o) => sum + Math.round(o.grossValue * o.rebateRate),
    0
  );

  return (
    <div className="min-h-screen bg-[#faf8f5] text-slate-800 flex flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="w-full shrink-0 md:w-56 xl:w-64 bg-[#14151b] border-r border-[#262832] flex flex-col text-white">
        <div className="p-6 border-b border-[#262832] flex items-center space-x-3">
          <Link href="/" className="font-bold text-2xl text-[#c49a62] bg-[#c49a62]/10 border border-[#c49a62]/30 px-2.5 py-0.5 rounded-xl">
            Qi
          </Link>
          <div>
            <span className="font-bold text-sm block">Architect Hub</span>
            <span className="text-[10px] text-[#e2b97f]">3D Library & OEM/ODM Direct</span>
          </div>
        </div>

        <div className="p-5 border-b border-[#262832] space-y-1">
          <div className="text-xs font-bold text-white">{profile?.name}</div>
          <div className="text-[10px] text-slate-400">
            {profile?.company_name || 'Đối tác Thiết kế & Xây dựng'} · Mã: {profile?.affiliate_code || 'ARC-PRO'}
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          {[
            { id: 'library_3d', icon: '📐', label: 'Kho Thư Viện 3D / CAD OPPEIN' },
            { id: 'oem_order', icon: '🏭', label: `Đơn nháp OEM/ODM (${selectedLines.length})` },
            { id: 'rebates', icon: '💎', label: 'Chiết Khấu & Lịch Sử Đơn' },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`w-full flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition ${
                activeTab === t.id ? 'bg-[#c49a62] text-white' : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <span>{t.icon}</span>
              <span>{t.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-[#262832] space-y-2">
          <Link href="/ai-studio" className="block text-center bg-[#c49a62]/20 text-[#f5d7a1] border border-[#c49a62]/40 rounded-xl py-2 text-xs font-bold">
            🪄 Render Phối Cảnh AI Studio
          </Link>
          <button
            onClick={() => router.push('/')}
            className="w-full bg-[#1c1d25] hover:bg-slate-900 border border-slate-800 rounded-xl py-2 text-xs font-bold text-slate-400 hover:text-white"
          >
            Về Trang Chủ Storefront
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="min-w-0 flex-1 flex flex-col">
        <header className="min-h-16 gap-3 py-3 flex-wrap border-b border-[#ebdcb9] bg-white px-6 sm:px-8 flex items-center justify-between">
          <h1 className="font-extrabold text-sm text-slate-900">
            Asset Hub 3D/CAD · Kiến trúc sư
          </h1>
          <span className="text-[10px] font-extrabold uppercase bg-[#14151b] text-[#f5d7a1] px-3 py-1 rounded-lg">
            Đơn mẫu · Chỉ lưu trong phiên
          </span>
        </header>

        <main className="p-4 lg:p-8 space-y-6 flex-1">
          {/* TAB 1: 3D/CAD SKU Library */}
          {activeTab === 'library_3d' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-4">
                <input type="search" value={query} onChange={e => setQuery(e.target.value)}
                  aria-label="Tìm tài nguyên" placeholder="Tìm theo SKU, tên hoặc kích thước"
                  className="w-full max-w-md rounded-xl border border-stone-300 bg-white p-3 text-sm" />
                <span role="status" className="text-sm">{filteredCatalog.length} sản phẩm</span>
              </div>
              <p className="text-sm text-stone-600">Tải thông số mẫu dạng JSON để đối chiếu kích thước. Tệp DWG gốc chưa kết nối.</p>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-1.5">
                  {Object.entries(OPPEIN_SYSTEM_LABELS).map(([key, label]) => (
                    <button
                      key={key}
                      onClick={() => setSystemFilter(key)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                        systemFilter === key
                          ? 'bg-[#c49a62] text-white'
                          : 'bg-white border border-[#ebdcb9] text-slate-600'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <button
                  onClick={() => setActiveTab('oem_order')}
                  className="bg-[#14151b] text-[#f5d7a1] font-bold text-xs px-4 py-2 rounded-xl"
                >
                  Chuyển sang Đơn nháp OEM/ODM ({selectedLines.length} mã) ➔
                </button>
              </div>

              {!filteredCatalog.length && <button className="underline" onClick={() => { setQuery(''); setSystemFilter('All'); }}>Xóa bộ lọc</button>}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {filteredCatalog.map((item) => {
                  const selected = Boolean(oemItems[item.sku]);
                  return (
                    <div
                      key={item.sku}
                      className="bg-white border border-[#ebdcb9] rounded-3xl overflow-hidden shadow-sm flex flex-col justify-between"
                    >
                      <div>
                        <div className="h-44 bg-slate-100 relative">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                          <span className="absolute top-3 left-3 bg-[#14151b]/90 text-[#f5d7a1] text-[9px] font-black px-2.5 py-1 rounded-lg">
                            {item.sku} · NM {item.factory_origin}
                          </span>
                        </div>
                        <div className="p-4 space-y-1.5">
                          <span className="text-[10px] font-extrabold uppercase text-[#c49a62]">
                            {OPPEIN_SYSTEM_LABELS[item.oppein_system]}
                          </span>
                          <h3 className="text-xs font-extrabold text-slate-900 line-clamp-2">{item.name}</h3>
                          <div className="text-[10px] text-slate-500 font-mono">
                            Kích thước CAD: {item.dimensions_mm}
                          </div>
                          <div className="text-[10px] text-emerald-700 font-bold">
                            🌿 Formaldehyde {item.formaldehyde_standard} · BH {item.warranty_years} năm ·{' '}
                            {item.module_count} kiện QR
                          </div>
                        </div>
                      </div>

                      <div className="p-4 pt-0 space-y-2">
                        <div className="text-xs font-black text-slate-900">
                          Giá niêm yết: {item.price.toLocaleString('vi-VN')}đ / {item.unit}
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleDownload3dModel(item)}
                            className="flex-1 bg-[#faf8f5] hover:bg-slate-100 border border-[#ebdcb9] text-slate-800 font-bold py-2 rounded-xl text-[10px]"
                          >
                            Tải thông số JSON
                          </button>
                          <button
                            onClick={() => toggleOemSku(item.sku)}
                            className={`flex-1 font-bold py-2 rounded-xl text-[10px] transition ${
                              selected ? 'bg-[#c49a62] text-white' : 'bg-[#14151b] text-[#f5d7a1]'
                            }`}
                          >
                            {selected ? '✓ Trong Đơn OEM' : '+ Chọn OEM/ODM'}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 2: Submit OEM/ODM Flat-pack Order */}
          {activeTab === 'oem_order' && (
            <form onSubmit={handlePushOemOrder} className="bg-white border border-[#ebdcb9] rounded-3xl p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                    Tên Dự án / Công trình đặt gia công OEM/ODM
                  </label>
                  <input
                    type="text"
                    required
                    value={oemProjectName}
                    onChange={(e) => setOemProjectName(e.target.value)}
                    className="w-full bg-[#faf8f5] border border-[#ebdcb9] rounded-xl px-3.5 py-2.5 text-xs font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase text-[#c49a62] mb-1">
                    Cụm Nhà máy AI OPPEIN tiếp nhận bản vẽ CAD
                  </label>
                  <select
                    value={oemFactory}
                    onChange={(e) => setOemFactory(e.target.value)}
                    className="w-full bg-[#faf8f5] border border-[#c49a62]/50 rounded-xl px-3.5 py-2.5 text-xs font-bold"
                  >
                    {OPPEIN_FACTORY_HUBS.map((h) => (
                      <option key={h.name} value={h.name}>
                        OPPEIN {h.name} ({h.area}) — {h.port}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-2.5">
                {selectedLines.map((line) => (
                  <div
                    key={line.sku}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-[#faf8f5] border border-[#ebdcb9] rounded-2xl p-3.5 text-xs"
                  >
                    <div>
                      <div className="font-bold text-slate-900">
                        <span className="font-mono text-[#c49a62] mr-2">[{line.sku}]</span>
                        {line.name}
                      </div>
                      <div className="text-[10px] text-slate-500 font-mono">{line.cad_3d_url}</div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <input
                        type="number"
                        min="1"
                        value={line.qty}
                        onChange={(e) =>
                          setOemItems({ ...oemItems, [line.sku]: Math.max(1, Number(e.target.value) || 1) })
                        }
                        className="w-14 bg-white border border-[#ebdcb9] rounded-lg py-1 text-center font-bold"
                      />
                      <span className="font-bold text-slate-800 w-28 text-right">
                        {line.total.toLocaleString('vi-VN')}đ
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="bg-[#14151b] text-white rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs">
                <div className="space-y-1">
                  <div>
                    Tổng quy mô lô OEM/ODM: <strong>{draftPackages} kiện Flat-pack dán mã QR</strong> · Giá trị Gộp:{' '}
                    <strong>{draftGross.toLocaleString('vi-VN')}đ</strong>
                  </div>
                  <div className="text-emerald-300 font-bold">
                    Chiết khấu KTS / Đối tác B2B ({(rebateRate * 100).toFixed(1)}%): +
                    {Math.round(draftGross * rebateRate).toLocaleString('vi-VN')}đ
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleExportOemCadSpec}
                    className="bg-white/15 hover:bg-white/25 text-[#f5d7a1] font-bold px-4 py-3 rounded-xl"
                  >
                    📥 Xuất BOM/CAD (.JSON)
                  </button>
                  <button
                    type="submit"
                    className="bg-[#c49a62] hover:bg-[#b08752] text-white font-extrabold px-5 py-3 rounded-xl shadow-lg"
                  >
                    Lưu đơn mẫu
                  </button>
                </div>
              </div>
            </form>
          )}

          {/* TAB 3: Architect Rebate Tiers & Order Ledger */}
          {activeTab === 'rebates' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                <div className="bg-white border border-[#ebdcb9] rounded-2xl p-4">
                  <span className="text-[10px] font-extrabold uppercase text-slate-400">Hạng Silver Studio</span>
                  <div className="text-sm font-black text-slate-900 mt-1">Chiết khấu 10.0%</div>
                  <p className="text-[11px] text-slate-500 mt-0.5">Đơn OEM/ODM dưới 300 Triệu VND</p>
                </div>
                <div className="bg-white border border-[#c49a62] rounded-2xl p-4">
                  <span className="text-[10px] font-extrabold uppercase text-[#c49a62]">Hạng Gold Architect</span>
                  <div className="text-sm font-black text-[#c49a62] mt-1">Chiết khấu 12.5%</div>
                  <p className="text-[11px] text-slate-500 mt-0.5">Đơn OEM/ODM từ 300 – 800 Triệu VND</p>
                </div>
                <div className="bg-[#14151b] text-white border border-[#262832] rounded-2xl p-4">
                  <span className="text-[10px] font-extrabold uppercase text-[#e2b97f]">Hạng Platinum Design-Build</span>
                  <div className="text-sm font-black text-emerald-400 mt-1">Chiết khấu 15.0%</div>
                  <p className="text-[11px] text-slate-300 mt-0.5">
                    Tổng chiết khấu lũy kế: {totalHistoricalRebate.toLocaleString('vi-VN')}đ
                  </p>
                </div>
              </div>

              <div className="bg-white border border-[#ebdcb9] rounded-2xl overflow-x-auto shadow-sm">
                <table className="min-w-[680px] w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-[#faf8f5] border-b border-[#ebdcb9] text-slate-500 uppercase text-[10px]">
                      <th className="py-3 px-4">Mã Lệnh OEM</th>
                      <th className="py-3 px-4">Công Trình / Dự Án</th>
                      <th className="py-3 px-4">Nhà Máy & Kiện QR</th>
                      <th className="py-3 px-4 text-right">Giá Trị Đơn</th>
                      <th className="py-3 px-4 text-right">Chiết Khấu KTS</th>
                      <th className="py-3 px-4">Tiến Độ Chuỗi Cung Ứng</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {oemOrders.map((o) => (
                      <tr key={o.code}>
                        <td className="py-3 px-4 font-mono font-bold text-slate-500">{o.code}</td>
                        <td className="py-3 px-4 font-bold text-slate-900">{o.projectName}</td>
                        <td className="py-3 px-4 text-slate-600">
                          OPPEIN {o.factory} ({o.packages} kiện)
                        </td>
                        <td className="py-3 px-4 text-right font-bold">{o.grossValue.toLocaleString('vi-VN')}đ</td>
                        <td className="py-3 px-4 text-right font-extrabold text-emerald-600">
                          +{Math.round(o.grossValue * o.rebateRate).toLocaleString('vi-VN')}đ (
                          {(o.rebateRate * 100).toFixed(1)}%)
                        </td>
                        <td className="py-3 px-4">
                          <span className="px-2.5 py-1 bg-[#c49a62]/10 text-[#c49a62] text-[10px] font-bold rounded-lg">
                            {o.stage}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
