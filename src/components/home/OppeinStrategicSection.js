'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  OPPEIN_STRATEGIC_METRICS,
  OPPEIN_SHOWROOM_GALLERY,
} from '@/data/oppeinCatalog';

/**
 * Hai khối chiến lược trên Trang chủ:
 *   1. Cấu trúc 3 Trụ cột Dịch vụ của QiHome.vn (Bán lẻ B2C · Cổng KTS · Cổng Showroom Tỉnh)
 *   2. Khối "Đối tác Sản xuất Chiến lược: OPPEIN" với 4 chỉ số chọn lọc & hình ảnh Showroom thực tế
 */
export default function OppeinStrategicSection() {
  const [showResidentInfo, setShowResidentInfo] = useState(false);

  return (
    <div className="space-y-16 pt-14">
      {/* KHỐI 1: 3 TRỤ CỘT DỊCH VỤ TRỌNG TÂM */}
      <section id="he-sinh-thai" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="max-w-3xl">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#c49a62]">
            Mô hình Cung ứng &amp; Hợp tác
          </span>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mt-1">
            Ba Trụ Cột Dịch Vụ Trên Nền Tảng QiHome.vn
          </h2>
          <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
            Phục vụ đồng bộ từ nhu cầu hoàn thiện trọn gói của gia chủ đến hạ tầng dữ liệu 3D và chuỗi cung ứng cho đối tác chuyên môn.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Trụ cột 1: Dịch vụ Bán lẻ Trọn gói (B2C) */}
          <div className="bg-white border border-[#ebdcb9] rounded-3xl p-6 shadow-sm flex flex-col justify-between space-y-5">
            <div className="space-y-3">
              <div className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#faf8f5] border border-[#ebdcb9] text-slate-800 font-bold text-sm">
                01
              </div>
              <h3 className="text-base font-bold text-slate-900">
                Dịch vụ Bán lẻ Trọn gói (B2C)
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Đội ngũ kỹ sư QiHome trực tiếp khảo sát, thiết kế, nhập khẩu nguyên kiện từ nhà máy và lắp ráp hoàn thiện cho khách hàng cá nhân.
              </p>

              {/* Gói Giải pháp Cư dân thu gọn tinh tế */}
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => setShowResidentInfo(!showResidentInfo)}
                  className="text-xs font-semibold text-slate-500 hover:text-[#c49a62] flex items-center space-x-1.5 transition"
                >
                  <span>{showResidentInfo ? '▾' : '▸'}</span>
                  <span>Gói Giải pháp Cư dân theo Khu đô thị (Tùy chọn)</span>
                </button>
                {showResidentInfo && (
                  <div className="mt-2 bg-[#faf8f5] border border-[#ebdcb9] rounded-xl p-3 text-xs text-slate-600 leading-relaxed">
                    Khách hàng thuộc các phân khu đối tác (như Vinhomes Hậu Nghĩa, Hóc Môn, Cần Giờ) có thể chọn gói cư dân trong mục <strong>Giỏ hàng BOQ</strong> bên dưới để tự động tính mức hỗ trợ hoàn thiện 6% theo chính sách từng dự án.
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center gap-3 pt-3 border-t border-slate-100">
              <Link
                href="#catalog"
                className="flex-1 bg-[#c49a62] hover:bg-[#b08752] text-white font-semibold text-xs py-2.5 px-4 rounded-xl text-center transition"
              >
                Xem Danh mục &amp; Dự toán
              </Link>
              <Link
                href="/dashboard/client"
                className="bg-[#faf8f5] hover:bg-slate-100 border border-[#ebdcb9] text-slate-700 font-semibold text-xs py-2.5 px-3.5 rounded-xl transition"
              >
                Tra cứu HĐ
              </Link>
            </div>
          </div>

          {/* Trụ cột 2: Cổng Kiến trúc sư & Công ty Thiết kế */}
          <div className="bg-white border border-[#ebdcb9] rounded-3xl p-6 shadow-sm flex flex-col justify-between space-y-5">
            <div className="space-y-3">
              <div className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#faf8f5] border border-[#ebdcb9] text-slate-800 font-bold text-sm">
                02
              </div>
              <h3 className="text-base font-bold text-slate-900">
                Cổng Kiến trúc sư &amp; Công ty Thiết kế
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Đăng ký tài khoản B2B, truy cập kho thư viện 3D/CAD OPPEIN để render trực tiếp, nhận báo giá đối tác và theo dõi chiết khấu.
              </p>
            </div>

            <div className="flex items-center gap-3 pt-3 border-t border-slate-100">
              <Link
                href="/dashboard/architect"
                className="flex-1 bg-[#14151b] hover:bg-slate-800 text-white font-semibold text-xs py-2.5 px-4 rounded-xl text-center transition"
              >
                Mở Cổng Kiến trúc sư
              </Link>
              <Link
                href="/ai-studio"
                className="bg-[#faf8f5] hover:bg-slate-100 border border-[#ebdcb9] text-slate-700 font-semibold text-xs py-2.5 px-3.5 rounded-xl transition"
              >
                AI Studio
              </Link>
            </div>
          </div>

          {/* Trụ cột 3: Cổng Đại lý & Showroom Tỉnh */}
          <div className="bg-white border border-[#ebdcb9] rounded-3xl p-6 shadow-sm flex flex-col justify-between space-y-5">
            <div className="space-y-3">
              <div className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#faf8f5] border border-[#ebdcb9] text-slate-800 font-bold text-sm">
                03
              </div>
              <h3 className="text-base font-bold text-slate-900">
                Cổng Đại lý &amp; Showroom Tỉnh
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Quản lý khách hàng địa phương, sử dụng chung AI Studio và theo dõi lịch container về tỉnh.
              </p>
            </div>

            <div className="flex items-center gap-3 pt-3 border-t border-slate-100">
              <Link
                href="/dashboard/showroom"
                className="flex-1 bg-[#14151b] hover:bg-slate-800 text-white font-semibold text-xs py-2.5 px-4 rounded-xl text-center transition"
              >
                Mở Cổng Đại lý Showroom
              </Link>
              <Link
                href="/login"
                className="bg-[#faf8f5] hover:bg-slate-100 border border-[#ebdcb9] text-slate-700 font-semibold text-xs py-2.5 px-3.5 rounded-xl transition"
              >
                Đăng nhập
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* KHỐI 2: ĐỐI TÁC SẢN XUẤT CHIẾN LƯỢC: OPPEIN */}
      <section id="oppein-partner" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white border border-[#ebdcb9] rounded-3xl p-6 sm:p-10 shadow-sm space-y-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-slate-100 pb-6">
            <div className="max-w-2xl">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#c49a62]">
                Năng lực Sản xuất &amp; Chuẩn mực Kỹ thuật
              </span>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mt-1">
                Đối tác Sản xuất Chiến lược: OPPEIN
              </h2>
              <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                Mọi cấu hình sản phẩm trên QiHome được chuẩn hóa theo mã kỹ thuật nhà máy, đóng kiện Flat-pack nguyên thùng kèm mã QR định danh từng chi tiết trước khi xuất xưởng.
              </p>
            </div>
            <a
              href="https://www.oppeinhome.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-semibold text-slate-600 hover:text-[#c49a62] bg-[#faf8f5] border border-[#ebdcb9] px-4 py-2.5 rounded-xl transition shrink-0 self-start lg:self-auto"
            >
              Tham khảo Hồ sơ OPPEIN Global ↗
            </a>
          </div>

          {/* 4 Chỉ số chọn lọc chuẩn xác */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {OPPEIN_STRATEGIC_METRICS.map((item) => (
              <div
                key={item.figure}
                className="bg-[#faf8f5] border border-[#ebdcb9] rounded-2xl p-5 flex flex-col justify-between"
              >
                <div className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
                  {item.figure}
                </div>
                <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                  {item.label}
                </p>
              </div>
            ))}
          </div>

          {/* Hình ảnh Showroom & Nhà máy thực tế từ oppeinhome.com */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {OPPEIN_SHOWROOM_GALLERY.map((photo) => (
              <div
                key={photo.src}
                className="group rounded-2xl overflow-hidden border border-[#ebdcb9] bg-[#faf8f5] flex flex-col"
              >
                <div className="h-44 overflow-hidden bg-slate-100">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={photo.src}
                    alt={photo.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  />
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between">
                  <h3 className="text-xs font-bold text-slate-900 leading-snug">
                    {photo.title}
                  </h3>
                  <p className="text-[11px] text-slate-500 mt-1.5 leading-relaxed">
                    {photo.caption}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
