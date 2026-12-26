'use client';

import { useDashboardProfile } from '@/components/useBrowserRecord';
import { isSupabaseLive } from '@/lib/dbService';
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';

const vietnamDay = value => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh' }).format(new Date(value));

// Match projects and commissions in 20260712000000_init.sql. Accounting's
// older local fixtures may contain multiple installments per project.
function sampleSales() {
  const sales_id = 'd0000000-0000-4000-8000-000000000001';
  const projects = [
    ['PRJ-HAUNGHIA-101', 'Phan Văn Trị', 'Golden Silk', '1205', 350000000, 'completed'],
    ['PRJ-HAUNGHIA-102', 'Hoàng Thị Hoa', 'Ruby Plaza', '08A1', 450000000, 'in_production'],
    ['PRJ-GRANDPARK-201', 'Nguyễn Thị Bình', 'Grand Park', '1502', 600000000, 'pending_design'],
  ].map(([project_code, client_name, vinhomes_block, unit, total_amount, status], i) => {
    const [year, month] = vietnamDay(new Date()).split('-').map(Number);
    const created_at = new Date(Date.UTC(year, month - 1 - i, 1)).toISOString();
    return {
      id: 'a0000000-0000-4000-8000-00000000001' + i, project_code, sales_id, client_name,
      vinhomes_block, vinhomes_floor_căn: unit, total_amount, status, created_at, updated_at: created_at,
    };
  });
  const shared = JSON.parse(localStorage.getItem('qihome_shared_commissions') || 'null');
  const ledger = projects.flatMap((project, i) => {
    const entries = shared?.filter(row => row.projectCode === project.project_code) ?? [
      { gross: project.total_amount * 0.02, status: ['paid', 'approved', 'pending'][i] },
    ];
    return entries.map((row, j) => ({
      id: 'e0000000-0000-4000-8000-' + String(100 * i + j).padStart(12, '0'),
      project_id: project.id, sales_id, commission_rate: row.gross / project.total_amount,
      amount: row.gross, status: row.status, created_at: project.created_at,
      updated_at: /^\d{2}\/\d{2}\/\d{4}$/.test(row.date) ? row.date.split('/').reverse().join('-') + 'T00:00:00Z' : project.created_at,
    }));
  });
  return { projects, ledger };
}

export default function SalesDashboard() {
  const user = useDashboardProfile('sales');
  return user && <SalesWorkspace key={user.id} user={user} />;
}

function SalesWorkspace({ user }) {
  const router = useRouter();
  const [profile, setProfile] = useState(user);
  const isLive = isSupabaseLive();
  const [sample] = useState(() => isLive ? null : sampleSales());
  const [activeTab, setActiveTab] = useState('affiliate'); // 'affiliate' | 'clients' | 'kyc' | 'payout_history'

  // Date filters states
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [quickPeriod, setQuickPeriod] = useState('All'); // 'month' | 'last_month' | 'quarter' | 'year' | 'All'

  // KYC and Profile states
  const [fullName, setFullName] = useState(user.full_name || user.name || '');
  const [phone, setPhone] = useState(user.phone || '');
  const [email, setEmail] = useState(user.email || '');
  const [bankNo, setBankNo] = useState(user.bank_no || '');
  const [bankName, setBankName] = useState(user.bank_name || '');
  const [bankBranch, setBankBranch] = useState(user.bank_branch || '');
  const [mst, setMst] = useState(user.tax_code || '');
  const [kycStatus, setKycStatus] = useState(user.kyc_status || 'unverified'); // 'unverified' | 'pending' | 'verified'
  const [isContractSigned, setIsContractSigned] = useState(user.is_contract_signed || false);
  const [signLog, setSignLog] = useState(user.sign_log || '');
  const [frontImage, setFrontImage] = useState(null);
  const [backImage, setBackImage] = useState(null);

  // OTP signing states
  const [otpCode, setOtpCode] = useState('');
  const [otpSent, setOtpSent] = useState(false);

  const [projects, setProjects] = useState(sample?.projects || []);
  const [ledger, setLedger] = useState(sample?.ledger || []);
  const [loadError, setLoadError] = useState('');
  const [payoutFilter, setPayoutFilter] = useState('all');

  useEffect(() => {
    if (!isLive) return;
    let active = true;
    Promise.all([
      supabase.from('projects').select('id, client_name, vinhomes_block, vinhomes_floor_căn, total_amount, status, created_at').eq('sales_id', profile.id),
      supabase.from('commissions').select('*').eq('sales_id', profile.id),
    ]).then(([orders, commissions]) => {
      if (!active) return;
      if (orders.error || commissions.error) {
        setLoadError('Chưa tải được dữ liệu bán hàng. Vui lòng tải lại trang.');
        return;
      }
      setLoadError('');
      setProjects(orders.data);
      setLedger(commissions.data);
    });
    return () => { active = false; };
  }, [profile, isLive]);

  const handleQuickPeriodChange = period => {
    setQuickPeriod(period);
    const today = vietnamDay(new Date());
    const [year, month] = today.split('-').map(Number);
    const first = { month: month - 1, last_month: month - 2, quarter: Math.floor((month - 1) / 3) * 3, year: 0 }[period];
    const length = { quarter: 3, year: 12 }[period] || 1;
    const day = (m, d) => new Date(Date.UTC(year, m, d)).toISOString().slice(0, 10);
    setStartDate(first === undefined ? '' : day(first, 1));
    setEndDate(first === undefined ? '' : day(first + length, 0));
  };

  // Profile submission handler
  const handleSaveProfile = async (e) => {
    e.preventDefault();
    
    const mstRegex = /^[0-9]{10}$|^[0-9]{13}$/;
    if (!mstRegex.test(mst)) {
      alert('⚠️ Mã số thuế cá nhân phải gồm chính xác 10 hoặc 13 chữ số!');
      return;
    }

    try {
      if (isLive && profile?.id) {
        const { error } = await supabase
          .from('profiles')
          .update({
            full_name: fullName,
            phone,
            email,
            bank_no: bankNo,
            bank_name: bankName,
            bank_branch: bankBranch,
            tax_code: mst
          })
          .eq('id', profile.id);
        
        if (error) throw error;
      }

      // Save to localStorage cache
      const updated = {
        ...profile,
        full_name: fullName,
        name: fullName,
        phone,
        email,
        bank_no: bankNo,
        bank_name: bankName,
        bank_branch: bankBranch,
        tax_code: mst,
        kyc_status: kycStatus,
        is_contract_signed: isContractSigned,
        sign_log: signLog
      };

      localStorage.setItem('qihome_user_profile', JSON.stringify(updated));
      setProfile(updated);
      alert('💾 Đã cập nhật hồ sơ cá nhân và thông tin tài khoản thành công!');
    } catch (err) {
      alert('Lỗi lưu hồ sơ: ' + err.message);
    }
  };

  const handleDocUpload = side => {
    if (isLive || kycStatus !== 'unverified') return;
    if (side === 'front') setFrontImage(true);
    else setBackImage(true);
    if (side === 'front' ? backImage : frontImage) {
      setKycStatus('pending');
      const updated = { ...profile, kyc_status: 'pending' };
      localStorage.setItem('qihome_user_profile', JSON.stringify(updated));
      setProfile(updated);
    }
  };

  // OTP E-Contract signing triggers
  const handleSendOTP = () => {
    if (isLive) return alert('Dịch vụ ký điện tử chưa kết nối.');
    if (!phone) {
      alert('⚠️ Vui lòng cung cấp và lưu Số điện thoại ở form Thông tin trước khi gửi mã OTP ký hợp đồng!');
      return;
    }
    setOtpSent(true);
    alert(`📲 Mô phỏng OTP · Dùng mã 123456. Không gửi SMS.`);
  };

  const handleVerifyOTP = () => {
    if (otpCode !== '123456') {
      alert('❌ Mã OTP không hợp lệ. Vui lòng nhập mã thử nghiệm: 123456');
      return;
    }

    const now = new Date();

    const mockDevice = typeof navigator !== 'undefined' ? navigator.userAgent.slice(0, 60) + '...' : 'Chrome Mobile';
    const logStr = `Mô phỏng ký lúc ${now.toLocaleString('vi-VN')} - Thiết bị: ${mockDevice}`;

    setIsContractSigned(true);
    setSignLog(logStr);

    const updated = {
      ...profile,
      is_contract_signed: true,
      sign_log: logStr
    };
    localStorage.setItem('qihome_user_profile', JSON.stringify(updated));
    setProfile(updated);
    alert('Đã mô phỏng ký hợp đồng trên trình duyệt.');
  };

  const getReferralUrl = () => {
    if (typeof window !== 'undefined') {
      const code = profile?.affiliate_code || 'SALE-NAM86';
      return `${window.location.origin}/?aff=${code}`;
    }
    return 'http://localhost:3000/?aff=SALE-NAM86';
  };

  const copyReferralUrl = () => {
    navigator.clipboard.writeText(getReferralUrl());
    alert('📋 Đã sao chép đường link Affiliate của bạn!');
  };

  if (!profile) return null;

  const isProfileComplete = kycStatus === 'verified' && isContractSigned && profile.tax_code;
  const invalidRange = startDate && endDate && startDate > endDate;
  const visible = projects.filter(row => {
    const day = vietnamDay(row.created_at);
    return (!startDate || day >= startDate) && (!endDate || day <= endDate);
  });
  const byId = new Map(visible.map(row => [row.id, row]));
  const payouts = ledger.filter(row => byId.has(row.project_id)).map(row => {
    const gross = Number(row.amount);
    const tax = profile.tax_code ? Math.round(gross * 0.1) : 0;
    return {
      id: row.id, projectId: row.project_id, title: byId.get(row.project_id).client_name,
      gross, tax, net: gross - tax, taxLabel: profile.tax_code ? '10%' : '—',
      status: row.status !== 'paid' && !isProfileComplete ? 'blocked' : row.status,
      date: row.status === 'paid' ? vietnamDay(row.updated_at).split('-').reverse().join('/') : '—',
    };
  });
  const payoutHistory = payouts.filter(row => payoutFilter === 'all' || row.status === payoutFilter);
  const clients = visible.map(row => {
    const entries = payouts.filter(item => item.projectId === row.id);
    const paid = entries.filter(item => item.status === 'paid').length;
    return {
      id: row.id, name: row.client_name, unit: [row.vinhomes_block, row.vinhomes_floor_căn].join(' · '),
      boqValue: Number(row.total_amount), commission: entries.reduce((sum, item) => sum + item.gross, 0),
      date: vietnamDay(row.created_at).split('-').reverse().join('/'),
      status: paid ? (paid === entries.length ? 'paid' : 'paid_stage1') :
        entries.some(item => item.status === 'blocked') ? 'YÊU CẦU BỔ SUNG HỒ SƠ' : 'pending',
      customerStatus: row.status === 'completed' ? 'ĐÃ BÀN GIAO' : row.status === 'pending_design' ? 'ĐANG TƯ VẤN' : 'ĐÃ KÝ HỢP ĐỒNG',
    };
  });
  const stats = {
    referredClients: clients.length,
    signedContracts: visible.filter(row => row.status !== 'pending_design').length,
    totalSalesValue: clients.reduce((sum, row) => sum + row.boqValue, 0),
    commissionsEarned: payouts.reduce((sum, row) => sum + row.gross, 0),
    commissionsPaid: payouts.reduce((sum, row) => sum + (row.status === 'paid' ? row.gross : 0), 0),
  };

  return (
    <div className="min-h-screen text-slate-800 flex flex-col md:flex-row relative overflow-hidden bg-[#faf8f5]">
      {/* LEFT SIDEBAR PANEL */}
      <aside className="w-full shrink-0 md:w-56 xl:w-64 bg-[#14151b] border-r border-[#262832] flex flex-col z-10 relative">
        {/* Brand Header Logo */}
        <div className="p-6 border-b border-[#262832] flex items-center space-x-3">
          <span className="font-bold text-2xl tracking-wider text-[#c49a62] bg-[#c49a62]/10 border border-[#c49a62]/20 px-2 py-0.5 rounded-xl">Qi</span>
          <span className="font-bold text-base text-white tracking-tight">QiHome.vn</span>
        </div>

        {/* User profile section */}
        <div className="px-6 py-6 border-b border-[#262832] flex items-center space-x-3 text-white">
          <div className="w-10 h-10 rounded-full bg-[#c49a62]/20 border border-[#c49a62]/40 flex items-center justify-center font-bold text-[#c49a62] text-sm">
            SL
          </div>
          <div>
            <div className="text-xs font-bold text-white">{fullName || 'Sales Partner'}</div>
            <div className="text-[10px] text-slate-500">Affiliate Specialist</div>
          </div>
        </div>

        {/* Stacked Vertical Menu Navigation */}
        <nav className="flex-1 px-4 py-6 space-y-2.5">
          <div className="text-[10px] uppercase font-bold text-slate-500 px-3 mb-2 tracking-wider">
            Nghiệp vụ Sales
          </div>
          
          <button
            onClick={() => setActiveTab('affiliate')}
            className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl text-xs font-bold transition duration-200 ${
              activeTab === 'affiliate' 
                ? 'bg-[#c49a62] text-white shadow-lg shadow-[#c49a62]/20' 
                : 'text-slate-400 hover:text-white hover:bg-slate-900/40'
            }`}
          >
            <span>🔗</span>
            <span>Tiếp Thị Liên Kết</span>
          </button>

          <button
            onClick={() => setActiveTab('clients')}
            className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl text-xs font-bold transition duration-200 ${
              activeTab === 'clients' 
                ? 'bg-[#c49a62] text-white shadow-lg shadow-[#c49a62]/20' 
                : 'text-slate-400 hover:text-white hover:bg-slate-900/40'
            }`}
          >
            <span>👥</span>
            <span>Danh Sách Khách Hàng</span>
          </button>

          <button
            onClick={() => setActiveTab('payout_history')}
            className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl text-xs font-bold transition duration-200 ${
              activeTab === 'payout_history' 
                ? 'bg-[#c49a62] text-white shadow-lg shadow-[#c49a62]/20' 
                : 'text-slate-400 hover:text-white hover:bg-slate-900/40'
            }`}
          >
            <span>💵</span>
            <span>Lịch Sử Thanh Toán</span>
          </button>

          <button
            onClick={() => setActiveTab('kyc')}
            className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl text-xs font-bold transition duration-200 ${
              activeTab === 'kyc' 
                ? 'bg-[#c49a62] text-white shadow-lg shadow-[#c49a62]/20' 
                : 'text-slate-400 hover:text-white hover:bg-slate-900/40'
            }`}
          >
            <span>👤</span>
            <span>KYC & Pháp Lý</span>
          </button>
        </nav>

        {/* Logout / Exit at Bottom */}
        <div className="p-4 border-t border-[#262832]">
          <button
            onClick={() => router.push('/')}
            className="w-full bg-[#1c1d25] hover:bg-slate-900 border border-slate-800 rounded-xl py-2.5 text-xs font-bold text-slate-400 hover:text-white transition flex items-center justify-center space-x-2"
          >
            <span>Quay lại Storefront</span>
          </button>
        </div>
      </aside>

      {/* RIGHT CONTENT AREA */}
      <div className="min-w-0 flex-1 flex flex-col min-h-screen overflow-y-auto z-10 relative">
        <header className="min-h-16 gap-3 py-3 flex-wrap border-b border-[#ebdcb9] bg-white px-4 lg:px-8 flex justify-between items-center sticky top-0 z-20">
          <div className="flex items-center space-x-3">
            <h1 className="font-bold text-sm text-slate-800">Cổng Tiếp Thị Sales Affiliate</h1>
          </div>
          
          <div className="flex items-center space-x-4">
            {!isProfileComplete ? (
              <span className="text-[9px] font-black uppercase bg-red-500/10 text-red-600 border border-red-500/20 px-2 py-1 rounded">
                ⚠️ Bổ sung Hồ Sơ Pháp Lý
              </span>
            ) : (
              <span className="text-[9px] font-black uppercase bg-emerald-500/10 text-emerald-600 border border-emerald-550/20 px-2 py-1 rounded">
                ✓ Pháp lý Hoàn tất (Đạt KYC)
              </span>
            )}

            <span className="text-[10px] font-bold text-slate-550 uppercase bg-[#faf8f5] border border-[#ebdcb9] px-3 py-1 rounded-lg">
              Mã: {profile.affiliate_code || 'SALE-NAM86'}
            </span>
          </div>
        </header>

        <main className="p-4 lg:p-8 space-y-6 flex-1">
          
          {loadError && <p role="alert">{loadError}</p>}
          {!isLive && <p className="text-sm text-stone-600">Dữ liệu mẫu · Chỉ dùng thông tin giả lập. Không nhập giấy tờ hoặc tài khoản thật.</p>}
          {activeTab !== 'kyc' && <>
              {/* Filter controls row */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-[#faf8f5] p-4 rounded-xl border border-[#ebdcb9] text-xs">
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">Ngày tạo dự án</label>
                  <select
                    value={quickPeriod}
                    onChange={(e) => handleQuickPeriodChange(e.target.value)}
                    className="w-full bg-white border border-[#ebdcb9] rounded-lg px-2 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-[#c49a62] font-bold"
                  >
                    <option value="custom" disabled>Tùy chọn</option>
                    <option value="All">Tất cả thời gian</option>
                    <option value="month">Tháng này</option>
                    <option value="last_month">Tháng trước</option>
                    <option value="quarter">Quý này</option>
                    <option value="year">Năm nay</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">Từ ngày</label>
                  <input
                    type="date"
                    aria-label="Từ ngày" value={startDate}
                    onChange={(e) => {
                      setStartDate(e.target.value);
                      setQuickPeriod('custom');
                    }}
                    className="w-full bg-white border border-[#ebdcb9] rounded-lg px-2.5 py-1.5 text-xs text-slate-850 focus:outline-none focus:border-[#c49a62]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">Đến ngày</label>
                  <input
                    type="date"
                    aria-label="Đến ngày" value={endDate}
                    onChange={(e) => {
                      setEndDate(e.target.value);
                      setQuickPeriod('custom');
                    }}
                    className="w-full bg-white border border-[#ebdcb9] rounded-lg px-2.5 py-1.5 text-xs text-slate-850 focus:outline-none focus:border-[#c49a62]"
                  />
                </div>
              </div>

            {invalidRange && <p role="alert" className="text-red-700">Ngày kết thúc phải từ ngày bắt đầu trở đi.</p>}
          </>}
          {/* KPI Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <div className="bg-white border border-[#ebdcb9] rounded-2xl p-5 shadow-sm">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Khách được giới thiệu</div>
              <div className="text-xl font-black mt-2 text-[#c49a62]">{stats.referredClients} cư dân</div>
              <div className="text-[9px] text-slate-500 mt-1">Đã lưu mã cookie 30 ngày</div>
            </div>
            <div className="bg-white border border-[#ebdcb9] rounded-2xl p-5 shadow-sm">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Hợp đồng đã ký chốt</div>
              <div className="text-xl font-black text-[#c49a62] mt-2">{stats.signedContracts} căn hộ</div>
              <div className="text-[9px] text-[#c49a62] font-semibold mt-1">✓ Đang thi công đạt chuẩn</div>
            </div>
            <div className="bg-white border border-[#ebdcb9] rounded-2xl p-5 shadow-sm">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Tổng doanh số của bạn</div>
              <div className="text-xl font-black text-[#c49a62] mt-2">{stats.totalSalesValue.toLocaleString('vi-VN')}đ</div>
              <div className="text-[9px] text-slate-500 mt-1">Dựa trên gói BOQ thực tế</div>
            </div>
            <div className="bg-white border border-[#ebdcb9] rounded-2xl p-5 shadow-sm">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Hoa hồng tích lũy (2%)</div>
              <div className="text-xl font-black text-emerald-600 mt-2">{stats.commissionsEarned.toLocaleString('vi-VN')}đ</div>
              <div className="text-[9px] text-slate-500 mt-1">
                Đã nhận: <strong className="text-emerald-600">{stats.commissionsPaid.toLocaleString('vi-VN')}đ</strong>
              </div>
            </div>
          </div>

          {activeTab === 'affiliate' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-8">
                {/* Sales Link & QR Generation Box */}
                <div className="bg-white border border-[#ebdcb9] rounded-2xl p-6 shadow-sm space-y-4">
                  <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3">🔗 Đường link Định danh Giới thiệu Khách hàng</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Chia sẻ link này cho cư dân Vinhomes Hậu Nghĩa tự thiết kế bằng AI. Khi khách hàng bấm ký hợp đồng tay ba, hệ thống tự động ghi nhận hoa hồng 2% cho bạn.
                  </p>
                  <div className="flex items-center space-x-2 pt-2">
                    <input
                      type="text"
                      readOnly
                      value={getReferralUrl()}
                      className="bg-[#faf8f5] border border-[#ebdcb9] rounded-lg px-3 py-2 text-xs text-[#c49a62] w-full focus:outline-none font-mono"
                    />
                    <button
                      onClick={copyReferralUrl}
                      className="bg-[#c49a62] hover:bg-[#b08752] text-white text-xs px-4 py-2 rounded-lg font-bold transition whitespace-nowrap"
                    >
                      Sao Chép Link
                    </button>
                  </div>
                </div>
              </div>

              {/* Visual QR Code Box */}
              <div className="lg:col-span-4">
                <div className="bg-[#f4ebd9] border border-[#e2d5c3] rounded-2xl p-6 space-y-4 shadow-sm flex flex-col items-center">
                  <div className="bg-white p-3 rounded-xl border border-[#e2d5c3] flex flex-col items-center">
                    <div className="w-24 h-24 bg-slate-100 flex flex-col justify-center items-center opacity-85 relative">
                      <div className="grid grid-cols-4 gap-0.5 w-20 h-20">
                        {Array.from({ length: 16 }).map((_, i) => (
                          <div key={i} className={`rounded-sm ${(i % 2 === 0 || i < 4) ? 'bg-slate-900' : 'bg-transparent'}`}></div>
                        ))}
                      </div>
                      <div className="absolute inset-0 flex items-center justify-center bg-white/95 p-1 font-mono text-[7px] text-slate-600 break-all select-all">
                        {profile.affiliate_code || 'SALE-NAM86'}
                      </div>
                    </div>
                    <span className="text-[9px] text-slate-500 font-bold uppercase mt-2 tracking-wider">Mã QR Tiếp Thị</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'clients' && (
            <div className="bg-white border border-[#ebdcb9] rounded-2xl p-6 space-y-4 shadow-sm text-slate-800">
              <div className="flex flex-wrap gap-3 justify-between items-center border-b border-slate-100 pb-3">
                <h3 className="text-sm font-bold text-slate-900">Danh Sách Khách Hàng</h3>
                <span className="text-xs font-mono text-[#c49a62] font-extrabold bg-[#c49a62]/10 border border-[#c49a62]/20 px-2 py-0.5 rounded">
                  Bộ lọc thời gian
                </span>
              </div>

              <div className="overflow-x-auto pt-2">
                <table className="min-w-[680px] w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-[#ebdcb9] text-slate-500 font-semibold">
                      <th className="py-3 px-2">Tên Khách hàng</th>
                      <th className="py-3 px-2">Căn hộ & Toà</th>
                      <th className="py-3 px-2">Giá trị gói BOQ</th>
                      <th className="py-3 px-2">Hoa hồng nhận (2%)</th>
                      <th className="py-3 px-2">Thời gian</th>
                      <th className="py-3 px-2">Trạng thái giải ngân</th>
                      <th className="py-3 px-2 text-right">Tình trạng khách hàng</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    {clients.length === 0 ? (
                      <tr>
                        <td colSpan="7" className="py-6 text-center text-slate-450 text-xs">
                          Chưa có khách hàng nào truy cập qua đường link của bạn hoặc nằm ngoài khoảng thời gian lọc.
                        </td>
                      </tr>
                    ) : (
                      clients.map((client) => (
                        <tr key={client.id} className="hover:bg-slate-50/50">
                          <td className="py-3 px-2 font-semibold text-slate-900">{client.name}</td>
                          <td className="py-3 px-2 text-slate-500">{client.unit}</td>
                          <td className="py-3 px-2 font-mono">{client.boqValue.toLocaleString('vi-VN')}đ</td>
                          <td className="py-3 px-2 font-mono text-emerald-600 font-semibold">+{client.commission.toLocaleString('vi-VN')}đ</td>
                          <td className="py-3 px-2 text-slate-500">{client.date}</td>
                          <td className="py-3 px-2">
                            {client.status.includes('YÊU CẦU BỔ SUNG') ? (
                              <span className="px-2 py-0.5 rounded text-[9px] font-black bg-red-100 border border-red-200 text-red-600">
                                {client.status}
                              </span>
                            ) : (
                              <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                                client.status === 'paid' ? 'bg-[#c49a62]/10 text-[#c49a62] border border-[#ebdcb9]' : 
                                client.status === 'paid_stage1' ? 'bg-amber-500/10 text-amber-600 border border-amber-500/20' :
                                'bg-slate-100 text-slate-500 border border-slate-200'
                              }`}>
                                {client.status === 'paid' ? 'Đã thanh toán' : client.status === 'paid_stage1' ? 'Đã nhận một phần' : 'Chờ đối soát'}
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-2 text-right">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                              client.customerStatus === 'ĐÃ BÀN GIAO' ? 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/20' :
                              client.customerStatus === 'ĐÃ KÝ HỢP ĐỒNG' ? 'bg-amber-500/10 text-amber-600 border border-amber-500/20' :
                              'bg-slate-100 text-slate-500 border border-slate-200'
                            }`}>
                              {client.customerStatus}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Tab 4: Lịch Sử Thanh Toán (payout_history) */}
          {activeTab === 'payout_history' && (
            <div className="bg-white border border-[#ebdcb9] rounded-2xl p-6 space-y-4 shadow-sm text-slate-800 animate-fadeIn">
              <div className="flex flex-wrap gap-3 justify-between items-center border-b border-slate-100 pb-3">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">💵 Lịch Sử Thanh Toán Hoa Hồng</h3>
                  <p className="text-[10px] text-slate-500 mt-0.5">Lọc theo ngày tạo dự án. Thuế và thực nhận là số tạm tính.</p>
                </div>
                <span className="text-xs px-2.5 py-0.5 bg-[#c49a62]/10 text-[#c49a62] border border-[#c49a62]/20 rounded-full font-bold">
                  {payoutHistory.length} khoản
                </span>
                <select aria-label="Trạng thái hoa hồng" className="max-w-full rounded-lg border border-stone-300 p-2 text-xs"
                  value={payoutFilter} onChange={e => setPayoutFilter(e.target.value)}>
                  <option value="all">Mọi trạng thái</option>
                  <option value="paid">Đã thanh toán</option>
                  <option value="approved">Dự kiến chi</option>
                  <option value="pending">Chờ đối soát</option>
                  <option value="blocked">Thiếu hồ sơ</option>
                </select>
                <span className="text-xs">
                  Tổng {payoutHistory.reduce((sum, row) => sum + row.gross, 0).toLocaleString('vi-VN')}đ
                </span>
              </div>

              <div className="overflow-x-auto pt-2">
                <table className="min-w-[680px] w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-[#ebdcb9] text-slate-500 font-semibold">
                      <th className="py-3 px-2">Mã Lệnh Chi</th>
                      <th className="py-3 px-2">Nội Dung Thanh Toán</th>
                      <th className="py-3 px-2 text-right">Hoa hồng</th>
                      <th className="py-3 px-2 text-center">Thuế TNCN (Tax)</th>
                      <th className="py-3 px-2 text-right">Thực nhận (Net)</th>
                      <th className="py-3 px-2 text-center">Cập nhật khi đã chi</th>
                      <th className="py-3 px-2 text-right">Tình Trạng</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    {payoutHistory.length === 0 ? (
                      <tr>
                        <td colSpan="7" className="py-6 text-center text-slate-450 text-xs">
                          Chưa ghi nhận lịch sử giao dịch nào.
                        </td>
                      </tr>
                    ) : (
                      payoutHistory.map(payout => (
                        <tr key={payout.id} className="hover:bg-slate-50/50">
                          <td className="py-3 px-2 font-mono font-bold text-slate-800 break-all">{payout.id}</td>
                          <td className="py-3 px-2 font-semibold text-slate-700">{payout.title}</td>
                          <td className="py-3 px-2 text-right font-bold">{payout.gross.toLocaleString('vi-VN')}đ</td>
                          <td className="py-3 px-2 text-center text-red-500 font-medium">
                            {payout.tax > 0 ? `-${payout.tax.toLocaleString('vi-VN')}đ` : '0đ'}
                            <span className="text-[8px] bg-red-50 border border-red-100 text-red-500 rounded px-1 ml-1">
                              {payout.taxLabel}
                            </span>
                          </td>
                          <td className="py-3 px-2 text-right font-black text-emerald-600">{payout.net.toLocaleString('vi-VN')}đ</td>
                          <td className="py-3 px-2 text-center font-bold text-slate-600">{payout.date}</td>
                          <td className="py-3 px-2 text-right">
                            {payout.status === 'blocked' ? (
                              <span className="px-2 py-0.5 rounded text-[8px] font-black bg-red-100 border border-red-200 text-red-600">
                                YÊU CẦU BỔ SUNG HỒ SƠ PHÁP LÝ
                              </span>
                            ) : (
                              <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                                payout.status === 'paid' ? 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/20' : 
                                payout.status === 'approved' ? 'bg-blue-500/10 text-blue-600 border border-blue-500/20' : 
                                'bg-slate-100 text-slate-500 border border-slate-200'
                              }`}>
                                {payout.status === 'paid' ? 'Đã thanh toán' : 
                                 payout.status === 'approved' ? 'Dự kiến chi' : 'Chờ đối soát'}
                              </span>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Tab 3: KYC & Pháp Lý (kyc) */}
          {activeTab === 'kyc' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start animate-fadeIn">
              
              <div className="lg:col-span-8 space-y-6">
                <div className="bg-white border border-[#ebdcb9] rounded-2xl p-6 space-y-4 shadow-sm text-slate-800">
                  <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3 flex items-center justify-between">
                    <span>👤 Hồ Sơ Cá Nhân & Thông Tin Tài Khoản</span>
                  </h3>
                  
                  <form onSubmit={handleSaveProfile} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Họ và tên (KYC)</label>
                      <input
                        type="text"
                        required
                        disabled={kycStatus === 'verified'}
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="w-full bg-[#faf8f5] border border-[#ebdcb9] rounded-xl px-3 py-2 text-xs text-slate-800 disabled:opacity-60 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Mã số thuế cá nhân (MST)</label>
                      <input
                        type="text"
                        required
                        value={mst}
                        onChange={(e) => setMst(e.target.value)}
                        placeholder="MST gồm 10 hoặc 13 chữ số"
                        className="w-full bg-[#faf8f5] border border-[#ebdcb9] rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-[#c49a62]"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Số điện thoại liên hệ</label>
                      <input
                        type="text"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full bg-[#faf8f5] border border-[#ebdcb9] rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-[#c49a62]"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Địa chỉ Email</label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full bg-[#faf8f5] border border-[#ebdcb9] rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none"
                      />
                    </div>

                    <div className="md:col-span-2 border-t border-slate-100 pt-3">
                      <h4 className="text-[10px] uppercase font-bold text-[#c49a62] mb-3 tracking-wider">Thông tin tài khoản thụ hưởng hoa hồng</h4>
                    </div>

                    <div>
                      <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Số tài khoản ngân hàng</label>
                      <input
                        type="text"
                        required
                        value={bankNo}
                        onChange={(e) => setBankNo(e.target.value)}
                        className="w-full bg-[#faf8f5] border border-[#ebdcb9] rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Tên ngân hàng</label>
                      <input
                        type="text"
                        required
                        placeholder="Ví dụ: Techcombank, Vietcombank..."
                        value={bankName}
                        onChange={(e) => setBankName(e.target.value)}
                        className="w-full bg-[#faf8f5] border border-[#ebdcb9] rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Chi nhánh ngân hàng</label>
                      <input
                        type="text"
                        required
                        value={bankBranch}
                        onChange={(e) => setBankBranch(e.target.value)}
                        className="w-full bg-[#faf8f5] border border-[#ebdcb9] rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none"
                      />
                    </div>

                    <div className="md:col-span-2 flex justify-end pt-2">
                      <button
                        type="submit"
                        className="bg-[#c49a62] hover:bg-[#b08752] text-white font-bold px-6 py-2 rounded-xl transition text-xs shadow-sm"
                      >
                        💾 Lưu Thông Tin Tài Khoản
                      </button>
                    </div>
                  </form>
                </div>

                {/* E-Contract Digital Signing Area */}
                {kycStatus === 'verified' && (
                  <div className="bg-white border border-[#ebdcb9] rounded-2xl p-6 space-y-4 shadow-sm text-slate-800 animate-fadeIn">
                    <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3 flex items-center justify-between">
                      <span>✍️ Hợp Đồng Hợp Tác Tiếp Thị Số Hóa (E-Contract)</span>
                      <span className={`text-[9px] font-bold px-2 py-0.5 rounded ${
                        isContractSigned ? 'bg-emerald-500/10 text-emerald-600 border border-emerald-520/20' : 'bg-red-500/10 text-red-600 border border-red-500/20'
                      }`}>
                        {isContractSigned ? 'ĐÃ KÝ THÀNH CÔNG' : 'CHƯA KÝ HỢP ĐỒNG'}
                      </span>
                    </h3>

                    <div className="bg-[#faf8f5] border border-[#ebdcb9] p-4 rounded-xl text-[10px] text-slate-650 h-44 overflow-y-auto leading-relaxed font-mono">
                      <div className="text-center font-bold text-slate-800 text-xs mb-3">
                        CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM<br />
                        Độc lập - Tự do - Hạnh phúc<br />
                        ---<br />
                        HỢP ĐỒNG HỢP TÁC TIẾP THỊ SỐ HÓA
                      </div>
                      <p className="mb-2"><strong>BÊN A:</strong> Công ty Cổ phần Nội thất Thông minh QiHome.vn</p>
                      <p className="mb-2">
                        <strong>BÊN B (Cộng tác viên / Sales Affiliate):</strong><br />
                        - Họ và tên: {fullName || '---'}<br />
                        - Mã số thuế: {mst || '---'}<br />
                        - Số tài khoản ngân hàng: {bankNo || '---'} ({bankName || '---'} - {bankBranch || '---'})
                      </p>
                      <p className="mb-2">
                        <strong>ĐIỀU 1: PHẠM VI HỢP TÁC</strong><br />
                        Bên B thực hiện tiếp thị, giới thiệu cư dân các khu đô thị Vinhomes đăng ký và sử dụng phần mềm AI Studio tự thiết kế căn hộ của Bên A.
                      </p>
                      <p className="mb-2">
                        <strong>ĐIỀU 2: CHÍNH SÁCH HOA HỒNG & THUẾ</strong><br />
                        - Bên B được hưởng 2.0% trên tổng giá trị hợp đồng BOQ ký chốt thi công thành công thực tế (Giải ngân làm 2 đợt: 1.0% khi khách cọc đợt 1 và 1.0% khi nghiệm thu bàn giao căn hộ).<br />
                        - Khoản thuế thu nhập cá nhân (TNCN) 10% sẽ được Bên A tự động trích nộp hộ về chi cục thuế dựa trên MST cá nhân Bên B cung cấp trước khi giải ngân.
                      </p>
                      {isContractSigned && (
                        <div className="mt-4 p-2 bg-emerald-50 border border-emerald-200 text-emerald-700 font-bold rounded">
                          ✓ {signLog}
                        </div>
                      )}
                    </div>

                    {!isContractSigned ? (
                      <div className="space-y-4 pt-2">
                        <p className="text-xs text-slate-500 leading-relaxed">
                          * Bấm nút gửi mã OTP. Hệ thống sẽ gửi tin nhắn SMS chứa mã xác nhận 6 số để tiến hành ký chữ ký số pháp lý cho Hợp đồng trên.
                        </p>
                        <div className="flex items-center space-x-3">
                          {!otpSent ? (
                            <button
                              type="button"
                              onClick={handleSendOTP}
                              className="bg-[#c49a62] hover:bg-[#b08752] text-white font-bold px-4 py-2.5 rounded-xl transition text-xs shadow-sm"
                            >
                              📲 Gửi Mã OTP Ký Hợp Đồng
                            </button>
                          ) : (
                            <div className="flex items-center space-x-2 w-full">
                              <input
                                type="text"
                                placeholder="Nhập mã OTP (123456)"
                                value={otpCode}
                                onChange={(e) => setOtpCode(e.target.value)}
                                className="bg-[#faf8f5] border border-[#ebdcb9] rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none"
                              />
                              <button
                                type="button"
                                onClick={handleVerifyOTP}
                                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-2 rounded-xl transition text-xs shadow-sm"
                              >
                                ✓ Ký Xác Nhận Hợp Đồng
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="text-xs text-emerald-600 font-bold flex items-center space-x-2 pt-2">
                        <span>✓</span> <span>Hồ sơ đã ghi nhận trạng thái ký.</span>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* KYC Camera uploads */}
              <div className="lg:col-span-4 space-y-6">
                
                <div className="bg-[#f4ebd9] border border-[#e2d5c3] rounded-2xl p-6 space-y-4 shadow-sm text-xs text-slate-800">
                  <h3 className="text-sm font-bold text-slate-900 border-b border-[#e2d5c3] pb-3">🛡️ Trạng Thái Xác Thực KYC</h3>
                  
                  <div className="flex items-center justify-between">
                    <span>KYC Status:</span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                      kycStatus === 'verified' ? 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/20' :
                      kycStatus === 'pending' ? 'bg-amber-500/10 text-amber-600 border border-amber-550/20 animate-pulse' :
                      'bg-red-500/10 text-red-600 border border-red-500/20'
                    }`}>
                      {kycStatus === 'verified' ? 'ĐÃ XÁC THỰC' :
                       kycStatus === 'pending' ? 'ĐANG THẨM ĐỊNH' : 'CHƯA XÁC THỰC'}
                    </span>
                  </div>

                  {kycStatus === 'unverified' && (
                    <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl leading-relaxed">
                      <strong>Cảnh báo:</strong> Tài khoản của bạn sẽ bị tạm khoá tính năng rút tiền hoa hồng cho đến khi KYC thành công và ký hợp đồng CTV.
                    </div>
                  )}

                  {kycStatus === 'pending' && (
                    <div className="p-3 bg-amber-50 border border-amber-200 text-amber-700 rounded-xl leading-relaxed">
                      <strong>Đang chờ thẩm định:</strong> Phòng nhân sự QiHome đang kiểm tra đối soát ảnh CCCD mặt trước/sau của bạn.
                    </div>
                  )}

                  {kycStatus === 'verified' && (
                    <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl leading-relaxed">
                      <strong>Xác thực thành công:</strong> Tài khoản đã được kích hoạt chức năng thanh toán hoa hồng tự động.
                    </div>
                  )}
                </div>

                {/* CCCD image uploads card (Mobile Camera Web upload simulated) */}
                <div className="bg-white border border-[#ebdcb9] rounded-2xl p-6 space-y-4 shadow-sm text-xs text-slate-800">
                  <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3">Xác minh giấy tờ · Mô phỏng</h3>
                  
                  {isLive || kycStatus !== 'unverified' ? (
                    <p>{isLive ? 'Tải giấy tờ trực tuyến chưa kết nối.' : 'Đã tiếp nhận hai mặt giấy tờ mẫu.'}</p>
                  ) : <div className="space-y-4">
                    <div className="space-y-1">
                      <div className="text-[10px] text-slate-500 font-semibold uppercase">Mặt trước CCCD</div>
                      {!frontImage ? (
                        <button
                          type="button"
                          onClick={() => handleDocUpload('front')}
                          className="w-full bg-[#faf8f5] border border-[#ebdcb9] hover:border-[#c49a62]/40 rounded-xl py-4 flex flex-col items-center justify-center text-slate-500 transition"
                        >
                          <span className="text-xl">📷</span>
                          <span className="text-[10px] font-bold text-[#c49a62] mt-1">Mô phỏng mặt trước</span>
                        </button>
                      ) : (
                        <div className="p-2 bg-emerald-50 border border-emerald-200 text-emerald-700 font-bold rounded flex items-center justify-between">
                          <span>CCCD_Front.jpg</span>
                          <span>✓ Mẫu</span>
                        </div>
                      )}
                    </div>

                    <div className="space-y-1">
                      <div className="text-[10px] text-slate-500 font-semibold uppercase">Mặt sau CCCD</div>
                      {!backImage ? (
                        <button
                          type="button"
                          onClick={() => handleDocUpload('back')}
                          className="w-full bg-[#faf8f5] border border-[#ebdcb9] hover:border-[#c49a62]/40 rounded-xl py-4 flex flex-col items-center justify-center text-slate-500 transition"
                        >
                          <span className="text-xl">📷</span>
                          <span className="text-[10px] font-bold text-[#c49a62] mt-1">Mô phỏng mặt sau</span>
                        </button>
                      ) : (
                        <div className="p-2 bg-emerald-50 border border-emerald-200 text-emerald-700 font-bold rounded flex items-center justify-between">
                          <span>CCCD_Back.jpg</span>
                          <span>✓ Mẫu</span>
                        </div>
                      )}
                    </div>
                  </div>}
                </div>

              </div>

            </div>
          )}

        </main>
      </div>
    </div>
  );
}
