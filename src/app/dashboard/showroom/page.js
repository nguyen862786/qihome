'use client';

import React, { useState } from 'react';
import { useBrowserRecord } from '@/components/useBrowserRecord';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import ContainerTrackingTimeline from '@/components/logistics/ContainerTrackingTimeline';
import { SHOWROOM_SAMPLE_KITS, OPPEIN_FACTORY_HUBS } from '@/data/oppeinCatalog';


const INITIAL_LOCAL_LEADS = [
  {
    code: 'SHW-LA-201',
    client: 'Anh Đặng Quốc Hùng',
    address: 'Biệt thự Vinhomes Hậu Nghĩa — Long An',
    packageName: 'Tủ bếp Đảo Starmoon 5 Hệ Thống + 3 Tủ Áo Milano',
    retailAmount: 245000000,
    wholesaleMargin: 58800000,
    stage: 'Đang ghép Container Quảng Châu',
  },
  {
    code: 'SHW-BD-202',
    client: 'Chị Nguyễn Bích Ngọc',
    address: 'KĐT Phố Đông — TP. Thủ Dầu Một, Bình Dương',
    packageName: 'Hệ Bếp Chữ L Nordic + 4 Bộ Cửa SilentCore 45dB',
    retailAmount: 116600000,
    wholesaleMargin: 27984000,
    stage: 'Đã khóa BOM/CAD tại Showroom',
  },
  {
    code: 'SHW-LA-203',
    client: 'Gia đình Bác sĩ Minh',
    address: 'Nhà phố trung tâm TP. Tân An, Long An',
    packageName: 'Trọn gói Nội thất OPPEIN 5 Hệ + Phòng tắm AquaZen',
    retailAmount: 380000000,
    wholesaleMargin: 91200000,
    stage: 'Đang lắp ráp hoàn thiện tại nhà',
  },
];

const INITIAL_PROVINCE_CONTAINERS = [
  {
    id: 'b0000000-0000-4000-8000-000000000001',
    project_id: 'a0000000-0000-4000-8000-000000000002',
    factory_location: 'Quảng Châu',
    container_code: 'MSCU-904118-3',
    packing_list_count: 92,
    scanned_packages: 0,
    supply_stage: 'customs_vietnam',
    etd_china: '2026-12-19',
    eta_vietnam: '2026-12-28',
    installation_date: '2027-01-03',
    destinationProvince: 'Kho Showroom Long An & Bình Dương',
  },
  {
    id: 'b0000000-0000-4000-8000-000000000002',
    project_id: 'a0000000-0000-4000-8000-000000000003',
    factory_location: 'Thanh Viên',
    container_code: 'COSU-718320-9',
    packing_list_count: 110,
    scanned_packages: 0,
    supply_stage: 'container_loading',
    etd_china: '2026-12-27',
    eta_vietnam: '2027-01-06',
    installation_date: '2027-01-12',
    destinationProvince: 'Kho Showroom Long An & Đồng Nai',
  },
];

export default function ShowroomPartnerPortal() {
  const router = useRouter();
  const profile = useBrowserRecord() || {
        name: 'Showroom OPPEIN Long An & Bình Dương (Demo)',
        role: 'showroom_partner',
        partner_region: 'Cụm Miền Đông & Tây Nam Bộ',
        affiliate_code: 'SHW-SOUTH01',
      };
  const [activeTab, setActiveTab] = useState('leads'); // 'leads' | 'containers' | 'samples'

  const [query, setQuery] = useState('');
  const [leads, setLeads] = useState(INITIAL_LOCAL_LEADS);
  const [containers, setContainers] = useState(INITIAL_PROVINCE_CONTAINERS);
  const [selectedContainerIdx, setSelectedContainerIdx] = useState(0);

  const [newLeadName, setNewLeadName] = useState('');
  const [newLeadAddr, setNewLeadAddr] = useState('');
  const [newLeadVal, setNewLeadVal] = useState(180000000);



  const handleAddLocalLead = (e) => {
    e.preventDefault();
    if (!newLeadName.trim()) return;
    const val = Number(newLeadVal) || 150000000;
    const created = {
      code: 'SHW-LOC-' + crypto.randomUUID().slice(0, 8),
      client: newLeadName.trim(),
      address: newLeadAddr.trim() || 'Khách hàng khu vực tỉnh',
      packageName: 'Cấu hình AI Studio OPPEIN 5 Hệ Thống',
      retailAmount: val,
      wholesaleMargin: Math.round(val * 0.24),
      stage: 'Mới tiếp nhận tại Showroom',
    };
    setLeads([created, ...leads]);
    setQuery('');
    setNewLeadName('');
    setNewLeadAddr('');
  };

  const handleOrderSampleKit = (kit) => {
    const shipmentCode = `OPPN-KIT-${crypto.randomUUID().slice(0, 8)}`;
    const newCont = {
      id: crypto.randomUUID(),
      project_id: crypto.randomUUID(),
      factory_location: kit.factory,
      container_code: shipmentCode,
      packing_list_count: kit.packages,
      scanned_packages: 0,
      supply_stage: 'factory_production',
      etd_china: '2027-01-08',
      eta_vietnam: '2027-01-18',
      installation_date: '2027-01-22',

      destinationProvince: `${profile?.partner_region || 'Showroom Tỉnh'} (Mẫu trưng bày ${kit.kitCode})`,
    };
    setContainers([newCont, ...containers]);
    setSelectedContainerIdx(0);
    setActiveTab('containers');
  };

  const matches = leads.filter(row => [row.code, row.client, row.address, row.stage]
    .join(' ').toLowerCase().includes(query.trim().toLowerCase()));
  const totalRetail = leads.reduce((s, l) => s + l.retailAmount, 0);
  const totalMargin = leads.reduce((s, l) => s + l.wholesaleMargin, 0);

  return (
    <div className="min-h-screen bg-[#faf8f5] text-slate-800 flex flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="w-full shrink-0 md:w-56 xl:w-64 bg-[#14151b] border-r border-[#262832] flex flex-col text-white">
        <div className="p-6 border-b border-[#262832] flex items-center space-x-3">
          <Link href="/" className="font-bold text-2xl text-[#c49a62] bg-[#c49a62]/10 border border-[#c49a62]/30 px-2.5 py-0.5 rounded-xl">
            Qi
          </Link>
          <div>
            <span className="font-bold text-sm block">Showroom Portal</span>
            <span className="text-[10px] text-[#e2b97f]">Đại Lý Nhượng Quyền OPPEIN</span>
          </div>
        </div>

        <div className="p-5 border-b border-[#262832] space-y-1">
          <div className="text-xs font-bold text-white">{profile?.name}</div>
          <div className="text-[10px] text-slate-400">
            Khu vực: {profile?.partner_region || 'Cấp Tỉnh/Thành'} · Mã: {profile?.affiliate_code || 'SHW-PARTNER'}
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          {[
            { id: 'leads', icon: '👥', label: 'Khách Hàng Địa Phương' },
            { id: 'containers', icon: '🚢', label: 'Lịch Container Về Tỉnh' },
            { id: 'samples', icon: '🏬', label: 'Đặt Mẫu Trưng Bày (-40%)' },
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
            🪄 Mở AI Studio Tư Vấn Khách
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
            Quản lý showroom · Dữ liệu mẫu
          </h1>
          <span className="text-[10px] font-extrabold uppercase bg-emerald-500/10 text-emerald-700 border border-emerald-500/20 px-3 py-1 rounded-lg">
            Chỉ lưu trong phiên · Không gửi đơn thật
          </span>
        </header>

        <main className="p-4 lg:p-8 space-y-6 flex-1">
          {/* KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <div className="bg-white border border-[#ebdcb9] rounded-2xl p-4">
              <span className="text-[10px] uppercase font-bold text-slate-400">Doanh số bán lẻ khu vực</span>
              <div className="text-base font-black text-slate-900 mt-1">{totalRetail.toLocaleString('vi-VN')}đ</div>
            </div>
            <div className="bg-white border border-[#ebdcb9] rounded-2xl p-4">
              <span className="text-[10px] uppercase font-bold text-slate-400">Biên lợi nhuận Đại lý (24%)</span>
              <div className="text-base font-black text-emerald-600 mt-1">{totalMargin.toLocaleString('vi-VN')}đ</div>
            </div>
            <div className="bg-white border border-[#ebdcb9] rounded-2xl p-4">
              <span className="text-[10px] uppercase font-bold text-slate-400">Chuyến Container về tỉnh</span>
              <div className="text-base font-bold text-[#c49a62] mt-1">{containers.length} Container đang vận chuyển</div>
            </div>
            <div className="bg-white border border-[#ebdcb9] rounded-2xl p-4">
              <span className="text-[10px] uppercase font-bold text-slate-400">Tổ hợp sản xuất kết nối</span>
              <div className="text-base font-bold text-slate-900 mt-1">5+ Tổ hợp OPPEIN (&gt;3.000.000 m²)</div>
            </div>
          </div>

          {/* TAB 1: Local Customers */}
          {activeTab === 'leads' && (
            <div className="space-y-6">
              <form
                onSubmit={handleAddLocalLead}
                className="bg-white border border-[#ebdcb9] rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 items-end"
              >
                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Tên khách địa phương</label>
                  <input
                    type="text"
                    required
                    value={newLeadName}
                    onChange={(e) => setNewLeadName(e.target.value)}
                    placeholder="VD: Anh Trần Minh Tuấn"
                    className="w-full bg-[#faf8f5] border border-[#ebdcb9] rounded-xl px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Địa chỉ công trình tại tỉnh</label>
                  <input
                    type="text"
                    value={newLeadAddr}
                    onChange={(e) => setNewLeadAddr(e.target.value)}
                    placeholder="VD: KĐT Waterpoint Bến Lức, Long An"
                    className="w-full bg-[#faf8f5] border border-[#ebdcb9] rounded-xl px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Dự toán gói OPPEIN (VND)</label>
                  <input
                    type="number"
                    value={newLeadVal}
                    onChange={(e) => setNewLeadVal(e.target.value)}
                    className="w-full bg-[#faf8f5] border border-[#ebdcb9] rounded-xl px-3 py-2 text-xs font-mono"
                  />
                </div>
                <button
                  type="submit"
                  className="bg-[#c49a62] hover:bg-[#b08752] text-white font-extrabold py-2.5 px-4 rounded-xl text-xs"
                >
                  + Tạo Hồ Sơ Khách Tỉnh
                </button>
              </form>
              <div className="flex flex-wrap items-center gap-3">
                <input type="search" value={query} onChange={e => setQuery(e.target.value)}
                  aria-label="Tìm khách hàng" placeholder="Tìm khách, địa chỉ, mã đơn hoặc trạng thái"
                  className="w-full max-w-md rounded-xl border border-stone-300 bg-white p-3 text-sm" />
                <span role="status" className="text-sm">{matches.length} / {leads.length} khách hàng</span>
              </div>

              <div className="bg-white border border-[#ebdcb9] rounded-2xl overflow-x-auto shadow-sm">
                <table className="min-w-[680px] w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-[#faf8f5] border-b border-[#ebdcb9] text-slate-500 uppercase text-[10px]">
                      <th className="py-3 px-4">Mã Đơn Tỉnh</th>
                      <th className="py-3 px-4">Khách Hàng & Địa Chỉ</th>
                      <th className="py-3 px-4">Cấu Hình OPPEIN</th>
                      <th className="py-3 px-4 text-right">Giá Bán Lẻ</th>
                      <th className="py-3 px-4 text-right">Chiết Khấu Đại Lý</th>
                      <th className="py-3 px-4">Trạng Thái</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {matches.map((item) => (
                      <tr key={item.code}>
                        <td className="py-3 px-4 font-mono font-bold text-slate-500">{item.code}</td>
                        <td className="py-3 px-4">
                          <div className="font-bold text-slate-900">{item.client}</div>
                          <div className="text-[10px] text-slate-400">{item.address}</div>
                        </td>
                        <td className="py-3 px-4 text-slate-700">{item.packageName}</td>
                        <td className="py-3 px-4 text-right font-bold">{item.retailAmount.toLocaleString('vi-VN')}đ</td>
                        <td className="py-3 px-4 text-right font-extrabold text-emerald-600">
                          +{item.wholesaleMargin.toLocaleString('vi-VN')}đ
                        </td>
                        <td className="py-3 px-4">
                          <span className="px-2.5 py-1 bg-[#c49a62]/10 text-[#c49a62] text-[10px] font-bold rounded-lg">
                            {item.stage}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 2: Container Schedule to Province */}
          {activeTab === 'containers' && (
            <div className="space-y-6">
              <div className="flex flex-wrap gap-2">
                {containers.map((c, idx) => (
                  <button
                    key={c.container_code}
                    onClick={() => setSelectedContainerIdx(idx)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold border transition ${
                      selectedContainerIdx === idx
                        ? 'bg-[#14151b] text-[#f5d7a1] border-[#c49a62]'
                        : 'bg-white border-[#ebdcb9] text-slate-700'
                    }`}
                  >
                    🚢 {c.container_code} · NM {c.factory_location} ({c.packing_list_count} kiện)
                  </button>
                ))}
              </div>

              <p className="font-medium text-sm">{containers[selectedContainerIdx].destinationProvince}</p>
              <ContainerTrackingTimeline tracking={containers[selectedContainerIdx]} compact />
            </div>
          )}

          {/* TAB 3: Display Sample Kits */}
          {activeTab === 'samples' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {SHOWROOM_SAMPLE_KITS.map((kit) => (
                <div
                  key={kit.kitCode}
                  className="bg-white border border-[#ebdcb9] rounded-3xl p-6 shadow-sm flex flex-col justify-between space-y-5"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] font-bold text-slate-400">{kit.kitCode}</span>
                      <span className="px-2.5 py-0.5 bg-emerald-500/10 text-emerald-700 text-[10px] font-extrabold rounded-full">
                        {kit.subsidyLabel}
                      </span>
                    </div>
                    <h3 className="text-sm font-extrabold text-slate-900">{kit.name}</h3>
                    <p className="text-xs text-slate-600 leading-relaxed">{kit.itemsSummary}</p>
                    <div className="text-[11px] text-slate-500 pt-1">
                      🏭 Xuất từ: <strong>Nhà máy OPPEIN {kit.factory}</strong> · Đóng gói:{' '}
                      <strong>{kit.packages} kiện Flat-pack khung gỗ QR</strong>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                    <div>
                      <span className="text-xs text-slate-400 line-through block">
                        Giá niêm yết: {kit.retailValue.toLocaleString('vi-VN')}đ
                      </span>
                      <strong className="text-base font-black text-[#c49a62]">
                        Giá Đại lý: {kit.franchisePrice.toLocaleString('vi-VN')}đ
                      </strong>
                    </div>
                    <button
                      onClick={() => handleOrderSampleKit(kit)}
                      className="bg-[#c49a62] hover:bg-[#b08752] text-white font-extrabold text-xs px-4 py-3 rounded-xl transition shadow-md"
                    >
                      📦 Đặt Bộ Mẫu Showroom
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
