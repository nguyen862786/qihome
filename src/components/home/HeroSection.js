'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';

const HERO_IMAGES = [
  '/images/oppein/hero-kitchens.webp',
  '/images/oppein/cat-wardrobe-1.webp',
  '/images/oppein/cat-kitchen-1.webp',
  '/images/oppein/cat-door-1.webp',
];

export default function HeroSection({ affiliate }) {
  const [heroImageIndex, setHeroImageIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setHeroImageIndex((prev) => (prev + 1) % HERO_IMAGES.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  return (
    <header className="relative py-24 sm:py-28 border-b border-[#ebdcb9] overflow-hidden">
      <div
        className="absolute inset-0 bg-cover bg-center transition-all duration-1000 ease-in-out scale-105"
        style={{ backgroundImage: `url(${HERO_IMAGES[heroImageIndex]})` }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#14151b]/88 via-[#14151b]/80 to-[#14151b]/92" />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center space-y-6">
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <span className="inline-flex items-center bg-white/10 border border-[#ebdcb9]/35 text-[#f5d7a1] text-xs font-semibold tracking-wide px-4 py-1.5 rounded-full backdrop-blur-sm">
            Nền tảng Nội thất May đo &amp; Chuỗi Cung ứng Số
          </span>
          {affiliate && (
            <span className="inline-flex items-center bg-emerald-500/15 border border-emerald-400/35 rounded-full px-4 py-1.5 text-xs text-emerald-300 font-medium">
              Chuyên viên tư vấn phụ trách: {affiliate.name}
            </span>
          )}
        </div>

        <h1 className="text-2xl sm:text-4xl lg:text-[44px] font-bold text-white leading-[1.32] max-w-4xl mx-auto">
          Kiến Tạo Không Gian Sống Chuẩn Xác Từ Thiết Kế Đến Lắp Ráp
        </h1>

        <p className="text-slate-200 text-sm sm:text-base max-w-3xl mx-auto leading-relaxed font-normal">
          QiHome kết nối trực tiếp gia chủ, kiến trúc sư và hệ thống showroom với tiêu chuẩn sản xuất nhà máy thông minh của OPPEIN. Trải nghiệm thiết kế 3D với dữ liệu sản phẩm thật, bóc tách dự toán minh bạch và theo dõi hành trình từng kiện hàng đến khi hoàn thiện.
        </p>

        <div className="flex flex-wrap justify-center gap-3.5 pt-3">
          <Link
            href="/ai-studio"
            className="bg-[#c49a62] hover:bg-[#b08752] text-white font-semibold text-sm px-7 py-3.5 rounded-xl transition shadow-lg shadow-black/25"
          >
            Trải nghiệm AI Studio
          </Link>
          <Link
            href="#he-sinh-thai"
            className="bg-white/12 hover:bg-white/20 border border-white/30 text-white font-semibold text-sm px-7 py-3.5 rounded-xl transition backdrop-blur-sm"
          >
            Dành cho Đối tác &amp; KTS
          </Link>
        </div>

        {/* Slide Dots */}
        <div className="flex justify-center space-x-2 pt-4">
          {HERO_IMAGES.map((_, idx) => (
            <button
              key={idx}
              type="button"
              aria-label={`Chuyển ảnh showroom ${idx + 1}`}
              onClick={() => setHeroImageIndex(idx)}
              className={`h-1.5 rounded-full transition-all ${
                heroImageIndex === idx ? 'w-7 bg-[#c49a62]' : 'w-2 bg-white/35 hover:bg-white/60'
              }`}
            />
          ))}
        </div>
      </div>
    </header>
  );
}
