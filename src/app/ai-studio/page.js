'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import {
  dbFetchOppeinCatalog,
  dbCreateLogisticsShipment,
  isSupabaseLive,
} from '@/lib/dbService';
import {
  OPPEIN_CATALOG_ITEMS,
  OPPEIN_FACTORY_HUBS,
  OPPEIN_SYSTEM_LABELS,
} from '@/data/oppeinCatalog';
import BoqBomDualPanel from '@/components/ai-studio/BoqBomDualPanel';

const PROJECT_SCOPES = [
  { id: 'standard-home', name: 'Nhà phố / Căn hộ tiêu chuẩn (Khách hàng cá nhân)' },
  { id: 'b2b-studio', name: 'Dự án Thiết kế B2B (Kiến trúc sư / Showroom)' },
  { id: 'vin-haunghia', name: 'Gói Cư dân — Vinhomes Hậu Nghĩa (Tùy chọn ưu đãi 6%)' },
  { id: 'vin-hocmon', name: 'Gói Cư dân — Vinhomes Hóc Môn (Tùy chọn ưu đãi 6%)' },
  { id: 'vin-cangio', name: 'Gói Cư dân — Vinhomes Cần Giờ (Tùy chọn ưu đãi 6%)' },
];

const APARTMENT_TYPES = [
  'Căn hộ Studio (32m²)',
  'Căn hộ 1PN+ (48m²)',
  'Căn hộ 2PN (68m²)',
  'Căn hộ 3PN (88m²)',
  'Biệt thự / Shophouse May đo',
];

export default function AIStudio() {
  const router = useRouter();

  const [selectedBlock, setSelectedBlock] = useState(PROJECT_SCOPES[0].name);
  const [apartmentNumber, setApartmentNumber] = useState('1205');
  const [selectedType, setSelectedType] = useState(APARTMENT_TYPES[2]);
  const [selectedStyle, setSelectedStyle] = useState('modern');
  const [selectedBudget, setSelectedBudget] = useState('premium');
  const [factoryLocation, setFactoryLocation] = useState('Quảng Châu');
  const [prompt, setPrompt] = useState('');

  // Kho thư viện 3D/SKU thật từ oppein_catalog
  const [catalog, setCatalog] = useState(OPPEIN_CATALOG_ITEMS);
  const [selectedSkus, setSelectedSkus] = useState({
    'OPP-KIT-5S-01': 1,
    'OPP-WRD-LUX-01': 1,
    'OPP-DOR-SLM-01': 2,
    'OPP-ACC-SMT-01': 1,
  });

  const [profile, setProfile] = useState(null);
  const [credits, setCredits] = useState(3);
  const [generating, setGenerating] = useState(false);
  const [genLogs, setGenLogs] = useState([]);
  const [renderResult, setRenderResult] = useState(null);
  const [progress, setProgress] = useState(0);
  const [showRegModal, setShowRegModal] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem('qihome_user_profile');
    if (stored) {
      const user = JSON.parse(stored);
      setProfile(user);
      const key = `qihome_credits_${user.phone || user.id}`;
      const saved = localStorage.getItem(key);
      const initial = user.is_vinhomes_resident || user.role === 'architect_partner' ? 15 : 5;
      setCredits(saved === null ? initial : Number(saved));
      if (saved === null) localStorage.setItem(key, String(initial));
    } else {
      const guest = localStorage.getItem('qihome_guest_credits');
      setCredits(guest === null ? 2 : Number(guest));
      if (guest === null) localStorage.setItem('qihome_guest_credits', '2');
    }

    dbFetchOppeinCatalog().then((items) => setCatalog(items));
  }, []);

  const toggleSkuSelection = (sku) => {
    setSelectedSkus((prev) => {
      const next = { ...prev };
      if (next[sku]) delete next[sku];
      else next[sku] = 1;
      return next;
    });
  };

  const updateSkuQty = (sku, qty) => {
    setSelectedSkus((prev) => ({ ...prev, [sku]: Math.max(1, Number(qty) || 1) }));
  };

  const handleGenerate = async () => {
    if (Object.keys(selectedSkus).length === 0) {
      alert('Vui lòng chọn ít nhất 1 hệ sản phẩm từ thư viện 3D OPPEIN để bóc tách BOQ & BOM/CAD.');
      return;
    }
    if (credits <= 0) {
      if (!profile) setShowRegModal(true);
      else alert('Bạn đã hết lượt Render AI. Vui lòng nạp thêm Credit ở thanh trên.');
      return;
    }

    setGenerating(true);
    setRenderResult(null);
    setProgress(10);

    const nextCredits = credits - 1;
    setCredits(nextCredits);
    localStorage.setItem(
      profile ? `qihome_credits_${profile.phone || profile.id}` : 'qihome_guest_credits',
      String(nextCredits)
    );

    const logs = [
      `Đang nạp mặt bằng ${selectedType} (${selectedBlock})...`,
      `Đang kéo model 3D/CAD thật từ oppein_catalog (${Object.keys(selectedSkus).length} mã SKU)...`,
      `Đang kiểm tra chuẩn cốt gỗ Formaldehyde ≤ 9mg/100g & thông số máy HOMAG Đức...`,
      `Đang kết xuất phối cảnh 3D 2K và tách kép Báo giá BOQ + Hồ sơ nhà máy OPPEIN ${factoryLocation}...`,
    ];
    setGenLogs([logs[0]]);

    let idx = 1;
    const timer = setInterval(() => {
      setProgress((p) => Math.min(92, p + 22));
      if (idx < logs.length) {
        setGenLogs((prev) => [...prev, logs[idx]]);
        idx += 1;
      }
    }, 900);

    const chosenPayload = catalog
      .filter((item) => selectedSkus[item.sku])
      .map((item) => ({ ...item, qty: selectedSkus[item.sku] }));

    try {
      const response = await fetch('/api/ai/render', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          block: selectedBlock,
          floorApartment: `Căn ${apartmentNumber} (${selectedType})`,
          style: selectedStyle,
          budget: selectedBudget,
          factoryLocation,
          selectedItems: chosenPayload,
          customPrompt: prompt,
        }),
      });
      const data = await response.json();
      clearInterval(timer);
      setProgress(100);
      if (data.success) setRenderResult(data);
      else alert('Lỗi render AI: ' + data.error);
    } catch (err) {
      clearInterval(timer);
      alert('Không thể kết nối AI Engine: ' + err.message);
    } finally {
      setGenerating(false);
    }
  };

  const handleBuyCredits = () => {
    if (window.confirm('Nạp thêm 5 lượt Render AI & Xuất CAD OPPEIN (20.000đ)?')) {
      const next = credits + 5;
      setCredits(next);
      localStorage.setItem(
        profile ? `qihome_credits_${profile.phone || profile.id}` : 'qihome_guest_credits',
        String(next)
      );
    }
  };

  const handleCommitFactoryOrder = async () => {
    if (!profile) {
      setShowRegModal(true);
      return;
    }
    if (!renderResult) return;

    const totalPackages = renderResult.bomCadSpec?.logisticsManifest?.packingListCount || 24;
    let projectId = null;

    try {
      if (isSupabaseLive()) {
        const { data: project, error: pErr } = await supabase
          .from('projects')
          .insert([
            {
              project_code: renderResult.projectCode,
              vinhomes_block: selectedBlock,
              vinhomes_floor_căn: `Căn ${apartmentNumber}`,
              client_name: profile.name,
              sales_id: 'a0000000-0000-0000-0000-000000000005',
              site_manager_id: 'a0000000-0000-0000-0000-000000000003',
              subcontractor_id: 'a0000000-0000-0000-0000-000000000004',
              partner_id:
                profile.role === 'architect_partner' || profile.role === 'showroom_partner'
                  ? profile.id
                  : null,
              total_amount: renderResult.totalAmount,
              status: 'pending_design',
            },
          ])
          .select()
          .single();

        if (pErr) throw pErr;
        projectId = project.id;

        await supabase.from('bom_materials').insert(
          renderResult.boq.map((item) => ({
            project_id: project.id,
            sku: item.sku,
            item_name: item.name,
            allocated_quantity: item.qty,
            disbursed_quantity: 0,
            unit: item.unit,
          }))
        );
      }

      await dbCreateLogisticsShipment({
        project_id: projectId,
        projectCode: renderResult.projectCode,
        factory_location: factoryLocation,
        packing_list_count: totalPackages,
        scanned_packages: 0,
        supply_stage: 'design_locked',
      });

      localStorage.setItem(
        'qihome_client_project',
        JSON.stringify({
          id: projectId,
          projectCode: renderResult.projectCode,
          clientName: profile.name,
          vinhomesBlock: selectedBlock,
          vinhomesFloorCăn: `Căn ${apartmentNumber}`,
          totalAmount: renderResult.totalAmount,
          vinSubsidy: renderResult.vinSubsidy,
          status: 'in_production',
          dateSigned: new Date().toLocaleDateString('vi-VN'),
          kTSName: 'OPPEIN AI Studio & KTS. Nguyễn Văn Minh',
          handoverDate: '2027-01-28',
          nextPaymentDate: '15/01/2027',
        })
      );

      alert(
        `🎉 Đã khóa bản vẽ BOM/CAD & truyền lệnh sản xuất sang Nhà máy AI OPPEIN ${factoryLocation}!\n- Mã hợp đồng: ${renderResult.projectCode}\n- Tổng kiện Flat-pack QR: ${totalPackages} kiện\n- Đang chuyển tới Cổng Theo Dõi Container (/dashboard/client)...`
      );
      router.push('/dashboard/client');
    } catch (err) {
      alert('Lỗi khởi tạo đơn hàng nhà máy: ' + err.message);
    }
  };

  return (
    <div className="min-h-screen bg-[#faf8f5] text-slate-800 flex flex-col">
      <nav className="border-b border-[#ebdcb9] bg-white sticky top-0 z-30 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Link href="/" className="font-bold text-2xl text-[#c49a62] bg-[#c49a62]/10 border border-[#ebdcb9] px-3 py-1 rounded-xl">
              Qi
            </Link>
            <div>
              <span className="font-extrabold text-sm sm:text-base text-slate-900 block">
                AI Studio × Thư Viện 3D OPPEIN
              </span>
              <span className="text-[10px] text-slate-400 font-semibold">
                Xuất kép Báo giá BOQ & Hồ sơ sản xuất BOM/CAD gửi thẳng nhà máy
              </span>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <span className="text-xs font-bold bg-[#faf8f5] border border-[#ebdcb9] px-3 py-1.5 rounded-xl">
              Credit AI: <strong className="text-[#c49a62]">{credits}</strong>
            </span>
            <button
              onClick={handleBuyCredits}
              className="bg-[#c49a62] hover:bg-[#b08752] text-white text-[10px] px-3 py-1.5 rounded-xl font-bold uppercase"
            >
              + Nạp Credit
            </button>
            <Link href="/" className="text-xs font-bold text-slate-500 hover:text-slate-900">
              Storefront
            </Link>
          </div>
        </div>
      </nav>

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Control Column */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-white border border-[#ebdcb9] rounded-3xl p-6 shadow-sm space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b border-slate-100 pb-3">
              1. Cấu Hình Công Trình &amp; Tổ Hợp Sản Xuất OPPEIN
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Nhóm công trình / Gói áp dụng</label>
                <select
                  value={selectedBlock}
                  onChange={(e) => setSelectedBlock(e.target.value)}
                  className="w-full bg-[#faf8f5] border border-[#ebdcb9] rounded-xl px-3 py-2 text-xs"
                >
                  {PROJECT_SCOPES.map((b) => (
                    <option key={b.id} value={b.name}>{b.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Mã căn</label>
                <input
                  type="text"
                  value={apartmentNumber}
                  onChange={(e) => setApartmentNumber(e.target.value)}
                  className="w-full bg-[#faf8f5] border border-[#ebdcb9] rounded-xl px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Loại mặt bằng</label>
                <select
                  value={selectedType}
                  onChange={(e) => setSelectedType(e.target.value)}
                  className="w-full bg-[#faf8f5] border border-[#ebdcb9] rounded-xl px-3 py-2 text-xs"
                >
                  {APARTMENT_TYPES.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-[10px] font-bold uppercase text-[#c49a62] mb-1">
                  🏭 Chỉ định Nhà máy AI OPPEIN xuất Container
                </label>
                <select
                  value={factoryLocation}
                  onChange={(e) => setFactoryLocation(e.target.value)}
                  className="w-full bg-[#faf8f5] border border-[#c49a62]/50 rounded-xl px-3 py-2 text-xs font-bold text-slate-800"
                >
                  {OPPEIN_FACTORY_HUBS.map((hub) => (
                    <option key={hub.name} value={hub.name}>
                      OPPEIN {hub.name} ({hub.area}) — {hub.specialty}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Style & Finish Tier */}
            <div className="grid grid-cols-4 gap-2 pt-1">
              {[
                { id: 'modern', name: 'Hiện đại' },
                { id: 'minimalist', name: 'Tối giản' },
                { id: 'indochine', name: 'Á Đông' },
                { id: 'neoclassical', name: 'Tân cổ điển' },
              ].map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSelectedStyle(s.id)}
                  className={`py-2 px-2 rounded-xl border text-[10px] font-bold transition ${
                    selectedStyle === s.id
                      ? 'border-[#c49a62] bg-[#c49a62]/15 text-[#c49a62]'
                      : 'border-[#ebdcb9] bg-[#faf8f5] text-slate-500'
                  }`}
                >
                  {s.name}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'standard', name: 'OPPEIN Essential', desc: 'Melamine ENF' },
                { id: 'premium', name: 'OPPEIN Pro', desc: 'PETG / Laser' },
                { id: 'luxury', name: 'OPPEIN Master', desc: 'Sơn Mài / Kính Ý' },
              ].map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setSelectedBudget(b.id)}
                  className={`p-2 rounded-xl border text-center transition ${
                    selectedBudget === b.id
                      ? 'border-[#c49a62] bg-[#c49a62]/15 text-[#c49a62]'
                      : 'border-[#ebdcb9] bg-[#faf8f5] text-slate-500'
                  }`}
                >
                  <div className="text-[10px] font-extrabold">{b.name}</div>
                  <div className="text-[9px] text-slate-400">{b.desc}</div>
                </button>
              ))}
            </div>

            {/* Real 3D SKU Library Selector */}
            <div className="pt-2 border-t border-slate-100 space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="text-[10px] font-extrabold uppercase text-slate-900">
                  2. Chọn Module 3D/SKU Thật Từ `oppein_catalog`
                </label>
                <span className="text-[10px] font-bold text-[#c49a62]">
                  Đã chọn: {Object.keys(selectedSkus).length} hệ
                </span>
              </div>

              <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                {catalog.map((item) => {
                  const isChecked = Boolean(selectedSkus[item.sku]);
                  return (
                    <div
                      key={item.sku}
                      className={`p-2.5 rounded-xl border text-xs transition flex items-center justify-between gap-2 ${
                        isChecked ? 'border-[#c49a62] bg-[#c49a62]/5' : 'border-[#ebdcb9] bg-[#faf8f5]'
                      }`}
                    >
                      <label className="flex items-start space-x-2 cursor-pointer flex-1 min-w-0">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleSkuSelection(item.sku)}
                          className="mt-1 rounded text-[#c49a62]"
                        />
                        <div className="min-w-0">
                          <div className="font-bold text-slate-900 truncate text-[11px]">{item.name}</div>
                          <div className="text-[9px] text-slate-500 font-mono">
                            {item.sku} · {OPPEIN_SYSTEM_LABELS[item.oppein_system] || item.oppein_system} ·{' '}
                            {item.module_count || 3} kiện QR
                          </div>
                        </div>
                      </label>
                      {isChecked && (
                        <input
                          type="number"
                          min="1"
                          value={selectedSkus[item.sku]}
                          onChange={(e) => updateSkuQty(item.sku, e.target.value)}
                          className="w-11 bg-white border border-[#ebdcb9] rounded-lg px-1.5 py-1 text-center text-[11px] font-bold"
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Ghi chú thêm cho AI & Nhà máy (VD: Đảo bếp đá thạch anh trắng vân mây, tủ áo kịch trần 2m65)..."
              className="w-full bg-[#faf8f5] border border-[#ebdcb9] rounded-xl px-3 py-2 text-xs h-14 resize-none"
            />

            <button
              onClick={handleGenerate}
              disabled={generating}
              className="w-full bg-[#c49a62] hover:bg-[#b08752] disabled:opacity-50 text-white font-extrabold py-3.5 px-4 rounded-xl transition text-xs uppercase tracking-wider shadow-lg shadow-[#c49a62]/20"
            >
              {generating ? '⚡ Đang Render 3D & Bóc Tách BOM/CAD...' : '⚡ Kết Xuất Phối Cảnh 3D & Xuất Kép BOQ + BOM/CAD'}
            </button>
          </div>
        </div>

        {/* Right Output Viewport */}
        <div className="lg:col-span-7">
          <div className="bg-white border border-[#ebdcb9] rounded-3xl p-6 min-h-[520px] flex flex-col justify-center shadow-sm">
            {!generating && !renderResult && (
              <div className="text-center max-w-md mx-auto space-y-3">
                <div className="text-5xl">🏛️</div>
                <h3 className="text-sm font-extrabold text-slate-900">
                  Không Gian Thiết Kế AI Kết Nối Trực Tiếp Nhà Máy OPPEIN
                </h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Tích chọn các hệ tủ bếp 5 hệ thống, tủ áo cánh kính, cửa cách âm từ <strong>`oppein_catalog`</strong> ở cột trái. Hệ thống sẽ phối cảnh 3D 2K và tự động xuất đồng thời <strong>Bảng báo giá (BOQ)</strong> cùng <strong>File kỹ thuật sản xuất (BOM/CAD Spec)</strong>.
                </p>
              </div>
            )}

            {generating && (
              <div className="max-w-md mx-auto w-full bg-[#faf8f5] border border-[#ebdcb9] rounded-2xl p-6 space-y-4">
                <div className="flex justify-between text-xs font-extrabold text-slate-800">
                  <span className="text-[#c49a62]">OPPEIN AI & CAD COMPILER</span>
                  <span>{progress}%</span>
                </div>
                <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                  <div className="bg-[#c49a62] h-2 transition-all duration-500" style={{ width: `${progress}%` }} />
                </div>
                <div className="bg-white border border-[#ebdcb9] rounded-xl p-3 font-mono text-[10px] text-slate-600 space-y-1.5">
                  {genLogs.map((log, i) => (
                    <div key={i}>✔ {log}</div>
                  ))}
                </div>
              </div>
            )}

            {!generating && renderResult && (
              <BoqBomDualPanel
                renderResult={renderResult}
                selectedBlock={selectedBlock}
                apartmentNumber={apartmentNumber}
                factoryLocation={factoryLocation}
                profile={profile}
                onOpenRegister={() => setShowRegModal(true)}
                onCommitOrder={handleCommitFactoryOrder}
              />
            )}
          </div>
        </div>
      </main>

      {showRegModal && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm flex justify-center items-center p-4 z-50">
          <div className="bg-white border border-[#ebdcb9] rounded-3xl w-full max-w-sm p-6 text-center space-y-4">
            <div className="text-3xl">🔐</div>
            <h3 className="text-sm font-extrabold uppercase text-slate-900">Đăng Nhập Để Khóa BOM/CAD</h3>
            <p className="text-xs text-slate-500">
              Vui lòng đăng nhập tài khoản Cư dân, Kiến trúc sư hoặc Đại lý Showroom để đẩy đơn hàng sang nhà máy OPPEIN.
            </p>
            <div className="flex gap-3">
              <button onClick={() => setShowRegModal(false)} className="flex-1 bg-slate-100 py-2 rounded-xl text-xs font-bold">
                Đóng
              </button>
              <button onClick={() => router.push('/login')} className="flex-1 bg-[#c49a62] text-white py-2 rounded-xl text-xs font-bold">
                Đăng Nhập
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
