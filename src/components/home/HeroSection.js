'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { OPPEIN_FACTORY_HUBS } from '@/data/oppeinCatalog';

const HERO_IMAGES = [
  '/images/cb17520f98fa50444b4d580964fc69e7.jpg',
  '/images/3ba7aecadbb591ec3ea1c15a853362f5.jpg',
  '/images/306d8ed842d197c34447a81976615549.jpg',
  '/images/1626aee735a6d69aa16af41338600615.jpg',
];

export default function HeroSection({ affiliate }) {
  const [heroImageIndex, setHeroImageIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setHeroImageIndex((prev) => (prev + 1) % HERO_IMAGES.length);
    }, 5500);
    return () => clearInterval(timer);
  }, []);

  return (
    <>
      {/* HERO BANNER — QIHOME AI x OPPEIN GLOBAL x VINHOMES & B2B2C */}
      <header className="relative py-20 sm:py-24 border-b border-[#ebdcb9] overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center transition-all duration-1000 ease-in-out scale-105"
          style={{ backgroundImage: `url(${HERO_IMAGES[heroImageIndex]})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#14151b]/88 via-[#14151b]/80 to-[#1c1914]/92 backdrop-blur-[1.5px]" />

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center space-y-6">
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="inline-flex items-center space-x-2 bg-[#c49a62]/20 border border-[#c49a62]/50 text-[#f5d7a1] text-[11px] font-extrabold uppercase tracking-wider px-3.5 py-1.5 rounded-full">
              <span>🌍 OPPEIN Strategic Ecosystem V2.0</span>
              <span className="text-white/40">|</span>
              <span>Top 1 Nội Thất May Đo Thế Giới</span>
            </span>
            {affiliate && (
              <span className="inline-flex items-center bg-emerald-500/20 border border-emerald-400/40 rounded-full px-3.5 py-1.5 text-[11px] text-emerald-300 font-bold">
                🤝 Chuyên viên đồng hành: {affiliate.name}
              </span>
            )}
          </div>

          <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight leading-tight max-w-5xl mx-auto">
            Công Nghệ Thiết Kế AI <span className="text-[#e2b97f]">QiHome</span> × Đế Chế Nội Thất Số 1 Thế Giới{' '}
            <span className="text-[#e2b97f]">OPPEIN</span>
          </h1>

          <p className="text-slate-200 text-xs sm:text-sm max-w-3xl mx-auto leading-relaxed font-medium">
            Số hóa toàn diện chuỗi cung ứng từ <strong className="text-white">6 đại tổ hợp nhà máy AI OPPEIN &gt; 3.000.000m²</strong>{' '}
            (Quảng Châu, Vũ Hán, Thanh Viên, Vô Tích, Thành Đô, Thiên Tân) — đóng kiện{' '}
            <strong className="text-[#f5d7a1]">Flat-pack dán mã QR từng module</strong>, nhập khẩu nguyên Container xuyên biên giới và lắp ráp chuẩn xác từng milimet tại căn hộ Việt Nam.
          </p>

          {/* Đặc quyền Vinhomes & Hệ thống Đại lý toàn quốc */}
          <div className="max-w-3xl mx-auto bg-white/10 border border-[#ebdcb9]/30 backdrop-blur-md px-5 py-3 rounded-2xl text-xs text-[#f8e7c9] font-semibold leading-relaxed">
            🏡 <strong className="text-white">Đặc quyền Cư dân Vinhomes</strong> (nhận tài trợ hoàn thiện tới <strong className="text-emerald-300">6% giá trị căn hộ</strong> & vay 0% Techcombank)
            {' '}·{' '}🏢 Kết nối trực tiếp <strong className="text-white">Hệ thống Đại lý Showroom Tỉnh & Kiến trúc sư OEM/ODM toàn quốc</strong>.
          </div>

          {/* 3 Giá trị cốt lõi OPPEIN */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-4xl mx-auto pt-1 text-left">
            <div className="bg-white/10 border border-white/15 rounded-2xl p-3.5 backdrop-blur-sm">
              <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#e2b97f]">Chuẩn Mực Toàn Cầu</div>
              <div className="text-xs font-bold text-white mt-1">Dây chuyền HOMAG Đức · Bảo hành 5 Năm</div>
              <div className="text-[11px] text-slate-300 mt-0.5">An toàn sức khỏe Formaldehyde ≤ 9mg/100g</div>
            </div>
            <div className="bg-white/10 border border-white/15 rounded-2xl p-3.5 backdrop-blur-sm">
              <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#e2b97f]">Thư Viện 3D/AI Thật 100%</div>
              <div className="text-xs font-bold text-white mt-1">Tủ Bếp 5 Hệ Thống · Tủ Áo · Cửa</div>
              <div className="text-[11px] text-slate-300 mt-0.5">Xuất kép Báo giá BOQ & File BOM/CAD nhà máy</div>
            </div>
            <div className="bg-white/10 border border-white/15 rounded-2xl p-3.5 backdrop-blur-sm">
              <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#e2b97f]">Minh Bạch Xuyên Biên Giới</div>
              <div className="text-xs font-bold text-white mt-1">Tracking Container 5 Giai Đoạn</div>
              <div className="text-[11px] text-slate-300 mt-0.5">Quét mã QR kiểm đếm từng kiện Flat-pack tại nhà</div>
            </div>
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-wrap justify-center gap-3 pt-3">
            <Link
              href="/ai-studio"
              className="bg-[#c49a62] hover:bg-[#b08752] text-white font-extrabold text-xs px-6 py-3.5 rounded-xl transition shadow-lg shadow-[#c49a62]/30"
            >
              🪄 Thiết Kế AI & Xuất BOM/CAD OPPEIN
            </Link>
            <Link
              href="/dashboard/client"
              className="bg-white hover:bg-slate-100 text-slate-900 font-extrabold text-xs px-5 py-3.5 rounded-xl transition"
            >
              🚢 Tra Cứu Hành Trình Container
            </Link>
            <Link
              href="/dashboard/architect"
              className="bg-white/15 hover:bg-white/25 border border-white/25 text-white font-bold text-xs px-5 py-3.5 rounded-xl transition"
            >
              📐 Cổng KTS & Thư Viện 3D
            </Link>
            <Link
              href="/dashboard/showroom"
              className="bg-white/15 hover:bg-white/25 border border-white/25 text-white font-bold text-xs px-5 py-3.5 rounded-xl transition"
            >
              🏬 Cổng Đại Lý Showroom Tỉnh
            </Link>
          </div>
        </div>
      </header>

      {/* MẠNG LƯỚI B2B2C 5 TRỤ CỘT & 6 NHÀ MÁY AI OPPEIN */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-2">
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#c49a62]">
              Hệ Sinh Thái Kết Nối B2B2C (5 Trụ Cột Chiến Lược)
            </span>
            <h2 className="text-base sm:text-lg font-extrabold text-slate-900 mt-0.5">
              Từ 6 Đại Nhà Máy Thông Minh OPPEIN Đến Từng Công Trình Việt Nam
            </h2>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {OPPEIN_FACTORY_HUBS.map((hub) => (
              <span
                key={hub.name}
                title={`${hub.specialty} (${hub.area})`}
                className="text-[10px] font-bold bg-white border border-[#ebdcb9] text-slate-700 px-2.5 py-1 rounded-lg"
              >
                🏭 {hub.name} <span className="text-[#c49a62]">({hub.area})</span>
              </span>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <Link href="/ai-studio" className="bg-white border border-[#ebdcb9] hover:border-[#c49a62] rounded-2xl p-4 shadow-sm transition flex flex-col justify-between">
            <div>
              <div className="text-2xl">🏡</div>
              <h3 className="text-xs font-extrabold text-slate-900 mt-2">1. Cư Dân Vinhomes & Gia Chủ</h3>
              <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                Thiết kế AI 5 phút, hưởng trợ giá 6% Vinhomes & theo dõi Container về tận căn hộ.
              </p>
            </div>
            <span className="text-[10px] font-black text-[#c49a62] mt-3">Vào AI Studio ➔</span>
          </Link>

          <Link href="/dashboard/architect" className="bg-white border border-[#ebdcb9] hover:border-[#c49a62] rounded-2xl p-4 shadow-sm transition flex flex-col justify-between">
            <div>
              <div className="text-2xl">📐</div>
              <h3 className="text-xs font-extrabold text-slate-900 mt-2">2. Kiến Trúc Sư & Studio</h3>
              <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                Tải kho model 3D/CAD thật 100% mã OPPEIN, bóc tách BOM tự động & nhận chiết khấu B2B.
              </p>
            </div>
            <span className="text-[10px] font-black text-[#c49a62] mt-3">Mở Cổng KTS ➔</span>
          </Link>

          <Link href="/dashboard/architect" className="bg-white border border-[#ebdcb9] hover:border-[#c49a62] rounded-2xl p-4 shadow-sm transition flex flex-col justify-between">
            <div>
              <div className="text-2xl">🏗️</div>
              <h3 className="text-xs font-extrabold text-slate-900 mt-2">3. Công Ty Xây Dựng (OEM/ODM)</h3>
              <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                Đặt gia công OEM/ODM số lượng lớn đóng kiện Flat-pack QR, lắp đặt nhanh không bụi gỗ.
              </p>
            </div>
            <span className="text-[10px] font-black text-[#c49a62] mt-3">Đặt OEM/ODM ➔</span>
          </Link>

          <Link href="/dashboard/showroom" className="bg-white border border-[#ebdcb9] hover:border-[#c49a62] rounded-2xl p-4 shadow-sm transition flex flex-col justify-between">
            <div>
              <div className="text-2xl">🏬</div>
              <h3 className="text-xs font-extrabold text-slate-900 mt-2">4. Đại Lý & Showroom Tỉnh</h3>
              <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                Quản lý khách địa phương, ghép lịch Container về tỉnh & đặt bộ mẫu trưng bày ưu đãi 40%.
              </p>
            </div>
            <span className="text-[10px] font-black text-[#c49a62] mt-3">Cổng Showroom ➔</span>
          </Link>

          <Link href="/dashboard/client" className="bg-white border border-[#ebdcb9] hover:border-[#c49a62] rounded-2xl p-4 shadow-sm transition flex flex-col justify-between">
            <div>
              <div className="text-2xl">🚢</div>
              <h3 className="text-xs font-extrabold text-slate-900 mt-2">5. Nhà Máy OPPEIN & Logistics</h3>
              <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                Đồng bộ dữ liệu sản xuất HOMAG Đức, thông quan Container chính ngạch CO/CQ xuyên biên giới.
              </p>
            </div>
            <span className="text-[10px] font-black text-[#c49a62] mt-3">Tracking Container ➔</span>
          </Link>
        </div>
      </section>
    </>
  );
}
