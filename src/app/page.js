'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import {
  dbFetchOppeinCatalog,
  dbCreateLogisticsShipment,
  isSupabaseLive,
} from '@/lib/dbService';
import {
  OPPEIN_CATALOG_ITEMS,
  OPPEIN_SYSTEM_LABELS,
  RESIDENT_PROGRAM_OPTIONS,
} from '@/data/oppeinCatalog';
import { ROLE_DASHBOARD_ROUTES } from '@/types/database.types';
import HeroSection from '@/components/home/HeroSection';
import OppeinStrategicSection from '@/components/home/OppeinStrategicSection';

const SALES_AGENTS = {
  'SALE-NAM86': 'Lê Thu Trang',
  'SALE-LINH90': 'Trần Hoài Linh',
  'SALE-QUANG86': 'Nguyễn Duy Quang',
};

function StorefrontContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [products, setProducts] = useState(OPPEIN_CATALOG_ITEMS);
  const [isLive, setIsLive] = useState(false);

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSystem, setSelectedSystem] = useState('All');

  const [affiliate, setAffiliate] = useState(null);
  const [residentProgramId, setResidentProgramId] = useState('none');
  const [houseValue, setHouseValue] = useState(5000000000);
  const [cart, setCart] = useState([]);
  const [quantities, setQuantities] = useState({});
  const [profile, setProfile] = useState(null);

  const [showLoanModal, setShowLoanModal] = useState(false);
  const [loanForm, setLoanForm] = useState({ fullName: '', phone: '', income: '20-50', tenure: '3' });
  const [loanSubmitted, setLoanSubmitted] = useState(false);
  const [showRegModal, setShowRegModal] = useState(false);

  const [selectedProduct, setSelectedProduct] = useState(null);
  const [activeGalleryIndex, setActiveGalleryIndex] = useState(0);

  useEffect(() => {
    const stored = localStorage.getItem('qihome_user_profile');
    if (stored) {
      const parsed = JSON.parse(stored);
      setProfile(parsed);
    }

    const affCode = searchParams.get('aff');
    if (affCode) {
      const salesName = SALES_AGENTS[affCode.toUpperCase()] || `Đối tác (${affCode.toUpperCase()})`;
      const affData = { code: affCode.toUpperCase(), name: salesName };
      localStorage.setItem('qihome_affiliate_sales', JSON.stringify(affData));
      setAffiliate(affData);
    } else {
      const savedAff = localStorage.getItem('qihome_affiliate_sales');
      if (savedAff) setAffiliate(JSON.parse(savedAff));
    }

    loadOppeinCatalog();
  }, [searchParams]);

  const loadOppeinCatalog = async () => {
    setIsLive(isSupabaseLive());
    const merged = await dbFetchOppeinCatalog();
    setProducts(merged);

    const initialQuants = {};
    merged.forEach((p) => {
      initialQuants[p.sku] = 1;
    });
    setQuantities(initialQuants);
  };

  const toggleCartItem = (product) => {
    if (!profile) {
      setShowRegModal(true);
      return;
    }
    if (cart.some((item) => item.sku === product.sku)) {
      setCart(cart.filter((item) => item.sku !== product.sku));
    } else {
      setCart([...cart, product]);
    }
  };

  const updateQuantity = (sku, val) => {
    if (!profile) return;
    setQuantities({ ...quantities, [sku]: Math.max(1, Number(val)) });
  };

  const activeResidentProgram =
    RESIDENT_PROGRAM_OPTIONS.find((opt) => opt.id === residentProgramId) || RESIDENT_PROGRAM_OPTIONS[0];

  const getSubtotal = () =>
    cart.reduce((total, item) => total + item.price * (quantities[item.sku] || 1), 0);

  const getTotalPackages = () =>
    cart.reduce((sum, item) => sum + (item.module_count || 3) * (quantities[item.sku] || 1), 0);

  const getVinSubsidy = () => {
    if (!profile || activeResidentProgram.subsidyRate <= 0) return 0;
    return Math.round(houseValue * activeResidentProgram.subsidyRate);
  };

  const getFinalAmount = () => Math.max(0, getSubtotal() - getVinSubsidy());

  const handleLogout = () => {
    localStorage.removeItem('qihome_user_profile');
    setProfile(null);
    router.push('/login');
  };

  const submitLoanForm = (e) => {
    e.preventDefault();
    setLoanSubmitted(true);
    setTimeout(() => {
      setShowLoanModal(false);
      setLoanSubmitted(false);
      alert('Hồ sơ đề nghị cấp hạn mức trả góp đã được chuyển tới bộ phận thẩm định ngân hàng đối tác.');
    }, 1200);
  };

  const handleCreateContract = async () => {
    if (!profile) {
      setShowRegModal(true);
      return;
    }
    if (cart.length === 0) return;

    const projectCode = 'HĐ-OPPEIN-' + Date.now().toString().slice(-6);
    const primaryFactory = cart[0]?.factory_origin || 'Quảng Châu';
    const totalPkgs = getTotalPackages();

    try {
      let createdProjectId = null;
      if (isLive) {
        const { data: project, error: pError } = await supabase
          .from('projects')
          .insert([
            {
              project_code: projectCode,
              vinhomes_block:
                activeResidentProgram.id !== 'none' ? activeResidentProgram.label : 'Dự án Bán lẻ B2C QiHome',
              vinhomes_floor_căn: profile.apartment_code || 'Công trình khách hàng cá nhân',
              client_name: profile.name,
              sales_id: 'a0000000-0000-0000-0000-000000000005',
              site_manager_id: 'a0000000-0000-0000-0000-000000000003',
              subcontractor_id: 'a0000000-0000-0000-0000-000000000004',
              total_amount: getSubtotal(),
              status: 'pending_design',
            },
          ])
          .select()
          .single();

        if (pError) throw pError;
        createdProjectId = project.id;

        const bomInserts = cart.map((item) => ({
          project_id: project.id,
          sku: item.sku,
          item_name: item.name,
          allocated_quantity: quantities[item.sku] || 1,
          disbursed_quantity: 0,
          unit: item.unit,
        }));
        await supabase.from('bom_materials').insert(bomInserts);
      }

      await dbCreateLogisticsShipment({
        project_id: createdProjectId,
        projectCode,
        factory_location: primaryFactory,
        packing_list_count: totalPkgs,
        scanned_packages: 0,
        supply_stage: 'design_locked',
      });

      alert(
        `Đã khởi tạo hồ sơ đặt hàng thành công.\n- Mã hợp đồng: ${projectCode}\n- Tổ hợp sản xuất tiếp nhận: OPPEIN ${primaryFactory}\n- Số lượng dự kiến: ${totalPkgs} kiện Flat-pack QR\n- Quý khách có thể theo dõi tiến độ tại Cổng Khách Hàng (/dashboard/client).`
      );
      setCart([]);
    } catch (error) {
      alert('Lỗi khởi tạo hồ sơ: ' + error.message);
    }
  };

  const filteredProducts = products.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.sku.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSystem = selectedSystem === 'All' || p.oppein_system === selectedSystem;
    return matchesSearch && matchesSystem;
  });

  const dashboardHref = profile ? ROLE_DASHBOARD_ROUTES[profile.role] || '/dashboard' : '/login';

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-[#faf8f5] text-slate-800">
      {/* Navigation */}
      <nav className="border-b border-[#ebdcb9] bg-white sticky top-0 z-30 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <Link href="/" className="flex items-center space-x-3">
              <span className="font-bold text-2xl tracking-wider text-[#c49a62] bg-[#c49a62]/10 border border-[#ebdcb9] px-3 py-1 rounded-xl">
                Qi
              </span>
              <div>
                <span className="font-bold text-base text-slate-900 tracking-tight block leading-none">
                  QiHome.vn <span className="text-[#c49a62]">× OPPEIN</span>
                </span>
                <span className="text-[10px] font-medium text-slate-500">
                  Nội thất May đo &amp; Chuỗi Cung ứng Số
                </span>
              </div>
            </Link>

            <div className="hidden lg:flex space-x-6 text-[13px] font-semibold items-center">
              <Link href="#he-sinh-thai" className="text-slate-600 hover:text-[#c49a62] transition">
                Dịch vụ &amp; Hợp tác
              </Link>
              <Link href="#oppein-partner" className="text-slate-600 hover:text-[#c49a62] transition">
                Đối tác OPPEIN
              </Link>
              <Link href="#catalog" className="text-slate-600 hover:text-[#c49a62] transition">
                Danh mục Sản phẩm
              </Link>
              <Link href="/ai-studio" className="text-slate-700 hover:text-[#c49a62] transition">
                AI Studio
              </Link>
              <Link href="/dashboard/architect" className="text-slate-600 hover:text-[#c49a62] transition">
                Cổng KTS
              </Link>
              <Link href="/dashboard/showroom" className="text-slate-600 hover:text-[#c49a62] transition">
                Cổng Showroom
              </Link>
              <Link href="/dashboard/client" className="text-slate-600 hover:text-[#c49a62] transition">
                Tra cứu Đơn hàng
              </Link>
              {profile && (
                <Link href={dashboardHref} className="text-[#c49a62] font-bold hover:underline">
                  Quản trị ({profile.role})
                </Link>
              )}
            </div>

            <div className="flex items-center space-x-3">
              {profile ? (
                <>
                  <span className="text-xs text-slate-700 font-semibold bg-[#faf8f5] border border-[#ebdcb9] px-3 py-1.5 rounded-xl">
                    {profile.name}
                  </span>
                  <button onClick={handleLogout} className="text-xs text-red-600 font-semibold hover:underline">
                    Đăng xuất
                  </button>
                </>
              ) : (
                <Link
                  href="/login"
                  className="bg-[#14151b] hover:bg-slate-800 text-white font-semibold text-xs px-4 py-2.5 rounded-xl transition"
                >
                  Đăng nhập / Đối tác
                </Link>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section (Chuẩn hóa Tone & Voice, không hiển thị Vinhomes 6%) */}
      <HeroSection affiliate={affiliate} />

      {/* 3 Trụ cột Dịch vụ & Khối Đối tác Sản xuất Chiến lược OPPEIN */}
      <OppeinStrategicSection />

      {/* Danh mục Sản phẩm OPPEIN & Giỏ hàng Dự toán BOQ */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 flex-1 grid grid-cols-1 lg:grid-cols-3 gap-10" id="catalog">
        <div className="lg:col-span-2 space-y-6">
          <div className="space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Danh Mục Hệ Sản Phẩm &amp; Dữ Liệu 3D OPPEIN
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  Dây chuyền tự động hóa chuẩn Đức · Tiêu chuẩn Formaldehyde ≤ 9mg/100g · Bảo hành 5 năm
                </p>
              </div>
              <span className="text-xs text-slate-500 font-semibold">Hiển thị: {filteredProducts.length} mã SKU</span>
            </div>

            <div className="flex flex-col gap-3">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Tìm theo mã SKU (VD: OPP-KIT-5S-01) hoặc tên hệ sản phẩm..."
                className="bg-white border border-[#ebdcb9] rounded-xl px-4 py-2.5 text-xs text-slate-800 focus:outline-none placeholder-slate-400"
              />

              <div className="flex flex-wrap gap-2">
                {Object.entries(OPPEIN_SYSTEM_LABELS).map(([sysKey, sysLabel]) => (
                  <button
                    key={sysKey}
                    onClick={() => setSelectedSystem(sysKey)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition ${
                      selectedSystem === sysKey
                        ? 'bg-[#c49a62] text-white shadow-sm'
                        : 'bg-white border border-[#ebdcb9] hover:border-[#c49a62] text-slate-600'
                    }`}
                  >
                    {sysLabel}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredProducts.map((prod) => {
              const inCart = cart.some((item) => item.sku === prod.sku);

              return (
                <div
                  key={prod.sku}
                  className="bg-white border border-[#ebdcb9] rounded-3xl overflow-hidden shadow-sm flex flex-col hover:shadow-md transition group"
                >
                  <div
                    onClick={() => {
                      setSelectedProduct(prod);
                      setActiveGalleryIndex(0);
                    }}
                    className="h-60 overflow-hidden relative cursor-pointer bg-slate-100"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={prod.image}
                      alt={prod.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                    />
                    <span className="absolute top-3 left-3 px-2.5 py-1 bg-[#14151b]/85 text-[#f5d7a1] text-[10px] font-semibold rounded-lg">
                      {prod.brand} · Tổ hợp {prod.factory_origin}
                    </span>
                    <div className="absolute bottom-3 left-3 right-3 flex flex-wrap gap-1.5">
                      <span className="px-2 py-0.5 bg-white/95 text-slate-800 text-[10px] font-semibold rounded-md">
                        Formaldehyde {prod.formaldehyde_standard || '≤ 9mg/100g'}
                      </span>
                      <span className="px-2 py-0.5 bg-white/95 text-slate-800 text-[10px] font-semibold rounded-md">
                        Bảo hành {prod.warranty_years || 5} năm
                      </span>
                      <span className="px-2 py-0.5 bg-white/95 text-[#c49a62] text-[10px] font-semibold rounded-md">
                        {prod.module_count || 4} kiện QR
                      </span>
                    </div>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div
                      onClick={() => {
                        setSelectedProduct(prod);
                        setActiveGalleryIndex(0);
                      }}
                      className="cursor-pointer space-y-1.5"
                    >
                      <div className="text-[11px] font-bold uppercase text-[#c49a62]">
                        {OPPEIN_SYSTEM_LABELS[prod.oppein_system] || prod.oppein_system}
                      </div>
                      <h3 className="text-sm font-bold text-slate-900 group-hover:text-[#c49a62] transition line-clamp-2 leading-snug">
                        {prod.name}
                      </h3>
                      <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">{prod.desc}</p>
                      <div className="text-[11px] text-slate-400 font-mono">
                        SKU: {prod.sku} · {prod.dimensions_mm || 'May đo theo mặt bằng'}
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                      <div>
                        <div className="text-sm font-bold text-slate-900">
                          {prod.price.toLocaleString('vi-VN')}đ
                        </div>
                        <div className="text-[11px] text-slate-500">Đơn vị: {prod.unit}</div>
                      </div>

                      <div className="flex space-x-2">
                        <button
                          onClick={() => {
                            setSelectedProduct(prod);
                            setActiveGalleryIndex(0);
                          }}
                          className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs px-3 py-2 rounded-xl transition"
                        >
                          Thông số 3D
                        </button>
                        <button
                          onClick={() => toggleCartItem(prod)}
                          className={`text-xs font-semibold px-3.5 py-2 rounded-xl transition ${
                            inCart
                              ? 'bg-[#c49a62] text-white'
                              : 'bg-[#faf8f5] hover:bg-slate-100 border border-[#ebdcb9] text-slate-700'
                          }`}
                        >
                          {inCart ? '✓ Đã chọn' : '+ Dự toán'}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Giỏ hàng BOQ & Tùy chọn Gói Giải pháp Cư dân */}
        <div className="lg:col-span-1">
          <div className="bg-white border border-[#ebdcb9] rounded-3xl p-6 sticky top-24 space-y-5 shadow-sm">
            <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">
                Bảng Dự Toán Tạm Tính (BOQ)
              </h3>
              <span className="text-[10px] bg-[#faf8f5] text-slate-600 border border-[#ebdcb9] px-2 py-0.5 rounded font-semibold">
                Flat-pack QR
              </span>
            </div>

            {!profile ? (
              <div className="p-5 bg-[#faf8f5] border border-[#ebdcb9] rounded-2xl text-center space-y-3">
                <div className="text-xs font-bold text-slate-800">Đăng nhập để lập dự toán BOQ</div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Lưu cấu hình sản phẩm, xuất bảng dự toán chi tiết hoặc truy cập tài khoản Đối tác Kiến trúc sư / Showroom.
                </p>
                <Link
                  href="/login"
                  className="inline-block bg-[#c49a62] hover:bg-[#b08752] text-white font-semibold text-xs px-5 py-2.5 rounded-xl transition"
                >
                  Đăng nhập / Đăng ký
                </Link>
              </div>
            ) : (
              <>
                {cart.length === 0 ? (
                  <div className="text-center py-6 text-xs text-slate-500 leading-relaxed">
                    Chưa có hạng mục nào được chọn. Chọn sản phẩm từ danh mục bên trái hoặc thiết kế trực tiếp trên AI Studio.
                  </div>
                ) : (
                  <div className="space-y-3 max-h-56 overflow-y-auto pr-1 divide-y divide-slate-100">
                    {cart.map((item) => (
                      <div key={item.sku} className="pt-3 first:pt-0 flex items-center justify-between text-xs">
                        <div className="space-y-1">
                          <div className="font-semibold text-slate-800 truncate w-36">{item.name}</div>
                          <div className="flex items-center space-x-1.5">
                            <span className="text-[11px] text-slate-500">SL:</span>
                            <input
                              type="number"
                              value={quantities[item.sku] || 1}
                              min="1"
                              onChange={(e) => updateQuantity(item.sku, e.target.value)}
                              className="bg-[#faf8f5] border border-[#ebdcb9] text-xs text-center w-10 py-0.5 rounded text-slate-800"
                            />
                            <span className="text-[11px] text-slate-400">
                              ({(item.module_count || 3) * (quantities[item.sku] || 1)} kiện)
                            </span>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-bold text-slate-800">
                            {(item.price * (quantities[item.sku] || 1)).toLocaleString('vi-VN')}đ
                          </div>
                          <button onClick={() => toggleCartItem(item)} className="text-[11px] text-red-600 hover:underline">
                            Xóa
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Tùy chọn Gói Giải pháp Cư dân (chỉ hiển thị thanh trượt 6% khi chọn phân khu Vinhomes) */}
                <div className="pt-2 border-t border-slate-100 space-y-2.5">
                  <label className="block text-[11px] font-semibold text-slate-600">
                    Gói giải pháp Khu đô thị (Tùy chọn)
                  </label>
                  <select
                    value={residentProgramId}
                    onChange={(e) => setResidentProgramId(e.target.value)}
                    className="w-full bg-[#faf8f5] border border-[#ebdcb9] rounded-xl px-3 py-2 text-xs text-slate-700 focus:outline-none"
                  >
                    {RESIDENT_PROGRAM_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label}
                      </option>
                    ))}
                  </select>

                  {activeResidentProgram.subsidyRate > 0 && (
                    <div className="bg-[#faf8f5] border border-[#ebdcb9] rounded-xl p-3 space-y-1.5">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-slate-600">Giá trị căn hộ tham chiếu:</span>
                        <strong className="text-[#c49a62]">{(houseValue / 1000000000).toFixed(1)} Tỷ VND</strong>
                      </div>
                      <input
                        type="range"
                        min="2000000000"
                        max="15000000000"
                        step="500000000"
                        value={houseValue}
                        onChange={(e) => setHouseValue(Number(e.target.value))}
                        className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#c49a62]"
                      />
                    </div>
                  )}
                </div>

                <div className="bg-[#faf8f5] border border-[#ebdcb9] rounded-2xl p-4 space-y-2.5 text-xs">
                  <div className="flex justify-between text-slate-600">
                    <span>Quy cách đóng gói dự kiến:</span>
                    <strong className="text-slate-800">{getTotalPackages()} kiện Flat-pack QR</strong>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Tổng dự toán niêm yết (BOQ):</span>
                    <strong className="text-slate-800">{getSubtotal().toLocaleString('vi-VN')}đ</strong>
                  </div>
                  {activeResidentProgram.subsidyRate > 0 && (
                    <div className="flex justify-between text-slate-600 border-b border-slate-200/60 pb-2">
                      <span>Hỗ trợ gói cư dân (6%):</span>
                      <strong className="text-emerald-700">-{getVinSubsidy().toLocaleString('vi-VN')}đ</strong>
                    </div>
                  )}
                  <div className="flex justify-between items-center pt-1 font-bold text-slate-900">
                    <span>Chi phí dự kiến:</span>
                    <span className="text-[#c49a62] text-sm">{getFinalAmount().toLocaleString('vi-VN')}đ</span>
                  </div>
                </div>

                <div className="space-y-2.5">
                  <button
                    disabled={cart.length === 0}
                    onClick={handleCreateContract}
                    className="w-full bg-[#c49a62] hover:bg-[#b08752] disabled:opacity-50 text-white font-semibold py-3 rounded-xl transition text-xs shadow-sm"
                  >
                    Xác nhận Đặt hàng &amp; Khởi tạo Mã Theo dõi
                  </button>
                  <button
                    disabled={cart.length === 0}
                    onClick={() => setShowLoanModal(true)}
                    className="w-full bg-white hover:bg-slate-50 disabled:opacity-50 border border-[#ebdcb9] text-slate-700 font-semibold py-2.5 rounded-xl transition text-xs"
                  >
                    Đăng ký Tư vấn Trả góp Ngân hàng
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </main>

      {/* Product 3D & Technical Modal */}
      {selectedProduct && (
        <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-sm flex justify-center items-center p-4 z-50 animate-fadeIn">
          <div className="bg-white border border-[#ebdcb9] rounded-3xl w-full max-w-2xl p-6 relative text-slate-800 flex flex-col md:flex-row gap-6 max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setSelectedProduct(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-800 text-lg font-bold z-10"
            >
              ✕
            </button>
            <div className="flex-1 space-y-3">
              <div className="h-64 rounded-2xl overflow-hidden bg-slate-100 border border-[#ebdcb9]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={selectedProduct.gallery?.[activeGalleryIndex] || selectedProduct.image}
                  alt={selectedProduct.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="bg-[#faf8f5] border border-[#ebdcb9] rounded-xl p-3.5 text-xs space-y-1.5">
                <div><strong>Tổ hợp sản xuất:</strong> OPPEIN {selectedProduct.factory_origin}</div>
                <div><strong>Tiêu chuẩn an toàn:</strong> Formaldehyde {selectedProduct.formaldehyde_standard || '≤ 9mg/100g'}</div>
                <div><strong>Chính sách bảo hành:</strong> {selectedProduct.warranty_years || 5} năm</div>
                <div className="truncate">
                  <strong>Tệp 3D/CAD:</strong>{' '}
                  <span className="text-[#c49a62] font-mono">{selectedProduct.cad_3d_url}</span>
                </div>
              </div>
            </div>

            <div className="flex-1 flex flex-col justify-between space-y-4">
              <div>
                <span className="text-[11px] font-semibold text-[#c49a62] bg-[#c49a62]/10 border border-[#ebdcb9] px-2.5 py-0.5 rounded-full">
                  {OPPEIN_SYSTEM_LABELS[selectedProduct.oppein_system] || selectedProduct.brand}
                </span>
                <h3 className="text-base font-bold text-slate-900 mt-2">{selectedProduct.name}</h3>
                <p className="text-xs text-slate-500 font-mono mt-1">
                  SKU: {selectedProduct.sku} · {selectedProduct.module_count || 4} kiện Flat-pack QR
                </p>
                <div className="text-base font-bold text-[#c49a62] mt-2">
                  {selectedProduct.price.toLocaleString('vi-VN')}đ{' '}
                  <span className="text-xs text-slate-500 font-normal">/ {selectedProduct.unit}</span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed mt-3">{selectedProduct.desc}</p>
                <div className="text-xs bg-[#faf8f5] p-3 rounded-xl border border-[#ebdcb9] mt-3 text-slate-700">
                  {selectedProduct.specs}
                </div>
              </div>
              <div className="flex gap-2.5 pt-3 border-t border-slate-100">
                <Link
                  href="/ai-studio"
                  className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold py-2.5 rounded-xl text-xs text-center"
                >
                  Mở trong AI Studio
                </Link>
                <button
                  onClick={() => {
                    toggleCartItem(selectedProduct);
                    setSelectedProduct(null);
                  }}
                  className="flex-1 bg-[#c49a62] hover:bg-[#b08752] text-white font-semibold py-2.5 rounded-xl text-xs"
                >
                  {cart.some((i) => i.sku === selectedProduct.sku) ? 'Bỏ khỏi dự toán' : 'Đưa vào dự toán'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showRegModal && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm flex justify-center items-center p-4 z-50">
          <div className="bg-white border border-[#ebdcb9] rounded-3xl w-full max-w-sm p-6 text-center space-y-4">
            <h3 className="text-sm font-bold text-slate-900">Đăng nhập Tài khoản</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Vui lòng đăng nhập tài khoản Khách hàng, Kiến trúc sư hoặc Đại lý Showroom để lưu bảng dự toán BOQ và khởi tạo đơn hàng.
            </p>
            <div className="flex space-x-3">
              <button onClick={() => setShowRegModal(false)} className="flex-1 bg-slate-100 py-2.5 rounded-xl text-xs font-semibold">
                Đóng
              </button>
              <button onClick={() => router.push('/login')} className="flex-1 bg-[#c49a62] text-white py-2.5 rounded-xl text-xs font-semibold">
                Đăng nhập
              </button>
            </div>
          </div>
        </div>
      )}

      {showLoanModal && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm flex justify-center items-center p-4 z-50">
          <div className="bg-white border border-[#ebdcb9] rounded-3xl w-full max-w-md p-6 relative">
            <button onClick={() => setShowLoanModal(false)} className="absolute top-4 right-4 text-slate-400 font-bold">
              ✕
            </button>
            <h3 className="text-sm font-bold text-slate-900 mb-1.5">Đăng ký Tư vấn Trả góp Ngân hàng Đối tác</h3>
            <p className="text-xs text-slate-600 mb-4 leading-relaxed">
              Hỗ trợ phương án thanh toán linh hoạt theo tiến độ hợp đồng hoàn thiện nội thất tại QiHome.vn.
            </p>
            <form onSubmit={submitLoanForm} className="space-y-3 text-xs">
              <input
                type="text"
                required
                placeholder="Họ và tên khách hàng"
                value={loanForm.fullName}
                onChange={(e) => setLoanForm({ ...loanForm, fullName: e.target.value })}
                className="w-full bg-[#faf8f5] border border-[#ebdcb9] rounded-xl px-3.5 py-2.5"
              />
              <input
                type="text"
                required
                placeholder="Số điện thoại liên hệ"
                value={loanForm.phone}
                onChange={(e) => setLoanForm({ ...loanForm, phone: e.target.value })}
                className="w-full bg-[#faf8f5] border border-[#ebdcb9] rounded-xl px-3.5 py-2.5"
              />
              <button
                type="submit"
                disabled={loanSubmitted}
                className="w-full bg-[#c49a62] text-white font-semibold py-3 rounded-xl"
              >
                {loanSubmitted ? 'Đang gửi thông tin...' : 'Gửi yêu cầu tư vấn'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Structured B2B/B2C Footer */}
      <footer className="border-t border-[#ebdcb9] bg-white mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-1 md:grid-cols-4 gap-8 text-xs text-slate-600">
          <div className="space-y-2.5 md:col-span-2">
            <div className="font-bold text-sm text-slate-900">
              QiHome.vn × OPPEIN Vietnam Strategic Ecosystem
            </div>
            <p className="leading-relaxed max-w-md">
              Nền tảng Nội thất May đo &amp; Chuỗi Cung ứng Số kết nối trực tiếp gia chủ, kiến trúc sư và hệ thống showroom với tiêu chuẩn sản xuất nhà máy thông minh OPPEIN (Formaldehyde ≤ 9mg/100g · Bảo hành 5 năm).
            </p>
          </div>

          <div className="space-y-2">
            <div className="font-bold text-slate-900">Dịch vụ &amp; Công cụ</div>
            <ul className="space-y-1.5">
              <li><Link href="/ai-studio" className="hover:text-[#c49a62]">AI Studio &amp; Bóc tách BOM/CAD</Link></li>
              <li><Link href="#catalog" className="hover:text-[#c49a62]">Danh mục Sản phẩm OPPEIN</Link></li>
              <li><Link href="/dashboard/client" className="hover:text-[#c49a62]">Cổng Tra cứu Hành trình Đơn hàng</Link></li>
            </ul>
          </div>

          <div className="space-y-2">
            <div className="font-bold text-slate-900">Cổng Đối tác &amp; Điều hành</div>
            <ul className="space-y-1.5">
              <li><Link href="/dashboard/architect" className="hover:text-[#c49a62]">Cổng Kiến trúc sư &amp; Thiết kế (B2B)</Link></li>
              <li><Link href="/dashboard/showroom" className="hover:text-[#c49a62]">Cổng Đại lý &amp; Showroom Tỉnh</Link></li>
              <li><Link href="/dashboard/sales" className="hover:text-[#c49a62]">Cổng Tư vấn Kinh doanh</Link></li>
              <li><Link href="/login" className="hover:text-[#c49a62]">Đăng nhập Hệ thống Quản trị</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-slate-100 py-4 text-center text-[11px] text-slate-400">
          © 2026 QiHome.vn — Hệ thống Thiết kế 3D &amp; Quản trị Chuỗi cung ứng Nội thất May đo.
        </div>
      </footer>
    </div>
  );
}

export default function Storefront() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#faf8f5] flex items-center justify-center text-[#c49a62] text-xs font-semibold">
          Đang tải dữ liệu QiHome.vn...
        </div>
      }
    >
      <StorefrontContent />
    </Suspense>
  );
}
