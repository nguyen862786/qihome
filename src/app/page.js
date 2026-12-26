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
import { OPPEIN_CATALOG_ITEMS, OPPEIN_SYSTEM_LABELS } from '@/data/oppeinCatalog';
import { ROLE_DASHBOARD_ROUTES } from '@/types/database.types';
import HeroSection from '@/components/home/HeroSection';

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
    if (stored) setProfile(JSON.parse(stored));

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

  const getSubtotal = () =>
    cart.reduce((total, item) => total + item.price * (quantities[item.sku] || 1), 0);

  const getTotalPackages = () =>
    cart.reduce((sum, item) => sum + (item.module_count || 3) * (quantities[item.sku] || 1), 0);

  const getVinSubsidy = () => (profile ? houseValue * 0.06 : 0);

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
      alert('Hồ sơ tín chấp đã chuyển sang thẩm định Techcombank! Hạn mức ưu đãi 0% sẽ phản hồi trong 24 giờ.');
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
              vinhomes_block: 'Golden Silk - OPPEIN Flagship',
              vinhomes_floor_căn: profile.apartment_code || 'Căn hộ tiêu chuẩn Vinhomes',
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
        `🎉 Đã khóa Hợp đồng & Lệnh đặt hàng OPPEIN thành công!\n- Mã hợp đồng: ${projectCode}\n- Nhà máy tiếp nhận: OPPEIN ${primaryFactory}\n- Tổng số kiện Flat-pack QR: ${totalPkgs} kiện\n- Theo dõi hành trình Container trực tiếp tại Cổng Khách Hàng (/dashboard/client).`
      );
      setCart([]);
    } catch (error) {
      alert('Lỗi tạo hợp đồng: ' + error.message);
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
            <div className="flex items-center space-x-3">
              <span className="font-bold text-2xl tracking-wider text-[#c49a62] bg-[#c49a62]/10 border border-[#ebdcb9] px-3 py-1 rounded-xl">
                Qi
              </span>
              <div>
                <span className="font-extrabold text-base text-slate-900 tracking-tight block leading-none">
                  QiHome.vn <span className="text-[#c49a62]">× OPPEIN</span>
                </span>
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">
                  AI Design & Cross-Border Supply Chain
                </span>
              </div>
            </div>

            <div className="hidden lg:flex space-x-6 text-xs font-bold items-center">
              <Link href="#catalog" className="text-slate-600 hover:text-[#c49a62] transition">
                Thư Viện OPPEIN 3D
              </Link>
              <Link href="/ai-studio" className="text-slate-700 hover:text-[#c49a62] transition flex items-center space-x-1">
                <span>🪄 AI Studio</span>
                <span className="bg-[#c49a62]/15 text-[#c49a62] text-[9px] px-1.5 py-0.5 rounded border border-[#ebdcb9] font-extrabold">
                  BOQ + CAD
                </span>
              </Link>
              <Link href="/dashboard/client" className="text-slate-600 hover:text-[#c49a62] transition">
                🚢 Tracking Container
              </Link>
              <Link href="/dashboard/architect" className="text-slate-600 hover:text-[#c49a62] transition">
                📐 Cổng KTS
              </Link>
              <Link href="/dashboard/showroom" className="text-slate-600 hover:text-[#c49a62] transition">
                🏬 Cổng Showroom Tỉnh
              </Link>
              {profile && (
                <Link href={dashboardHref} className="text-[#c49a62] font-extrabold hover:underline">
                  Dashboard ({profile.role.toUpperCase()})
                </Link>
              )}
            </div>

            <div className="flex items-center space-x-3">
              {profile ? (
                <>
                  <span className="text-xs text-slate-700 font-bold bg-[#faf8f5] border border-[#ebdcb9] px-3 py-1.5 rounded-xl">
                    {profile.name} {profile.is_vinhomes_resident && '🏡'}
                  </span>
                  <button onClick={handleLogout} className="text-xs text-red-500 font-bold hover:underline">
                    Đăng xuất
                  </button>
                </>
              ) : (
                <Link
                  href="/login"
                  className="bg-[#c49a62] hover:bg-[#b08752] text-white font-bold text-xs px-4 py-2 rounded-xl transition shadow-md"
                >
                  Đăng Nhập / Đối Tác
                </Link>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* V2.0 Hero Section & 5 B2B2C Pillars */}
      <HeroSection affiliate={affiliate} />

      {/* OPPEIN Catalog & Smart BOQ Cart */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex-1 grid grid-cols-1 lg:grid-cols-3 gap-10" id="catalog">
        <div className="lg:col-span-2 space-y-6">
          <div className="space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900 tracking-tight">
                  Danh Mục Sản Phẩm & Thư Viện 3D OPPEIN Chính Hãng (`oppein_catalog`)
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  100% gia công trên thiết bị HOMAG Đức · Tiêu chuẩn Formaldehyde ≤ 9mg/100g · Bảo hành 5 năm
                </p>
              </div>
              <span className="text-xs text-slate-500 font-bold">Hiển thị: {filteredProducts.length} mã SKU</span>
            </div>

            <div className="flex flex-col gap-3">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Tìm kiếm theo mã SKU (VD: OPP-KIT-5S-01) hoặc tên hệ tủ OPPEIN..."
                className="bg-white border border-[#ebdcb9] rounded-xl px-4 py-2.5 text-xs text-slate-800 focus:outline-none placeholder-slate-400"
              />

              <div className="flex flex-wrap gap-1.5">
                {Object.entries(OPPEIN_SYSTEM_LABELS).map(([sysKey, sysLabel]) => (
                  <button
                    key={sysKey}
                    onClick={() => setSelectedSystem(sysKey)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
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
              const discountPct = prod.originalPrice
                ? Math.round(((prod.originalPrice - prod.price) / prod.originalPrice) * 100)
                : 15;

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
                    <span className="absolute top-3 left-3 px-2.5 py-1 bg-[#14151b]/90 text-[#f5d7a1] text-[9px] font-black uppercase tracking-wider rounded-lg">
                      {prod.brand} · NM {prod.factory_origin}
                    </span>
                    <span className="absolute top-3 right-3 px-2 py-0.5 bg-emerald-600 text-white text-[9px] font-black rounded">
                      -{discountPct}%
                    </span>
                    <div className="absolute bottom-3 left-3 right-3 flex flex-wrap gap-1.5">
                      <span className="px-2 py-0.5 bg-white/95 text-emerald-700 text-[9px] font-extrabold rounded-md">
                        🌿 {prod.formaldehyde_standard || '≤ 9mg/100g'}
                      </span>
                      <span className="px-2 py-0.5 bg-white/95 text-slate-800 text-[9px] font-extrabold rounded-md">
                        🛡️ BH {prod.warranty_years || 5} năm
                      </span>
                      <span className="px-2 py-0.5 bg-white/95 text-[#c49a62] text-[9px] font-extrabold rounded-md">
                        📦 {prod.module_count || 4} kiện QR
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
                      <div className="text-[10px] font-extrabold uppercase text-[#c49a62]">
                        {OPPEIN_SYSTEM_LABELS[prod.oppein_system] || prod.oppein_system}
                      </div>
                      <h3 className="text-xs font-extrabold text-slate-900 group-hover:text-[#c49a62] transition line-clamp-2">
                        {prod.name}
                      </h3>
                      <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed">{prod.desc}</p>
                      <div className="text-[10px] text-slate-400 font-mono">
                        SKU: {prod.sku} · {prod.dimensions_mm || 'May đo mm'}
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                      <div>
                        <div className="flex items-center space-x-1.5">
                          <span className="text-[11px] text-slate-400 line-through">
                            {(prod.originalPrice || prod.price).toLocaleString('vi-VN')}đ
                          </span>
                          <span className="text-sm font-black text-[#c49a62]">
                            {prod.price.toLocaleString('vi-VN')}đ
                          </span>
                        </div>
                        <div className="text-[9px] text-slate-400">Đơn vị: {prod.unit}</div>
                      </div>

                      <div className="flex space-x-1.5">
                        <button
                          onClick={() => {
                            setSelectedProduct(prod);
                            setActiveGalleryIndex(0);
                          }}
                          className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-[10px] px-2.5 py-2 rounded-xl transition"
                        >
                          3D / Specs
                        </button>
                        <button
                          onClick={() => toggleCartItem(prod)}
                          className={`text-[10px] font-bold px-3 py-2 rounded-xl transition ${
                            inCart
                              ? 'bg-[#c49a62] text-white'
                              : 'bg-[#faf8f5] hover:bg-slate-100 border border-[#ebdcb9] text-slate-700'
                          }`}
                        >
                          {inCart ? '✓ Đã Chọn' : '+ Chọn Hệ'}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Smart BOQ & Container Manifest Cart */}
        <div className="lg:col-span-1">
          <div className="bg-white border border-[#ebdcb9] rounded-3xl p-6 sticky top-24 space-y-5 shadow-sm">
            <h3 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider border-b border-slate-100 pb-3 flex items-center justify-between">
              <span>🧾 Dự Toán BOQ & Kiện Container</span>
              <span className="text-[9px] bg-emerald-500/10 text-emerald-700 border border-emerald-500/20 px-2 py-0.5 rounded font-black">
                OPPEIN DIRECT
              </span>
            </h3>

            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-500">Giá trị căn hộ Vinhomes:</span>
                <strong className="text-[#c49a62]">{(houseValue / 1000000000).toFixed(1)} Tỷ VND</strong>
              </div>
              <input
                type="range"
                min="2000000000"
                max="15000000000"
                step="500000000"
                disabled={!profile}
                value={houseValue}
                onChange={(e) => setHouseValue(Number(e.target.value))}
                className="w-full h-1.5 bg-[#faf8f5] rounded-lg appearance-none cursor-pointer accent-[#c49a62]"
              />
            </div>

            {!profile ? (
              <div className="p-4 bg-amber-500/5 border border-[#ebdcb9] rounded-2xl text-center space-y-3">
                <div className="text-xl">🔒</div>
                <div className="text-xs font-bold text-slate-800">Đăng Nhập Để Khóa Báo Giá & Đặt Container</div>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  Mở khóa trợ giá hoàn thiện 6% Vinhomes, vay tín chấp 0% Techcombank hoặc đăng nhập với vai trò KTS / Showroom Tỉnh.
                </p>
                <Link
                  href="/login"
                  className="inline-block bg-[#c49a62] hover:bg-[#b08752] text-white font-bold text-[11px] px-4 py-2 rounded-xl transition"
                >
                  Đăng Nhập / Đăng Ký Ngay
                </Link>
              </div>
            ) : (
              <>
                {cart.length === 0 ? (
                  <div className="text-center py-6 text-xs text-slate-400">
                    Chưa có hệ tủ OPPEIN nào trong dự toán. Hãy chọn bên trái hoặc vào AI Studio để bóc tách BOQ + BOM/CAD tự động.
                  </div>
                ) : (
                  <div className="space-y-3 max-h-56 overflow-y-auto pr-1 divide-y divide-slate-100">
                    {cart.map((item) => (
                      <div key={item.sku} className="pt-3 first:pt-0 flex items-center justify-between text-xs">
                        <div className="space-y-1">
                          <div className="font-bold text-slate-800 truncate w-36">{item.name}</div>
                          <div className="flex items-center space-x-1.5">
                            <span className="text-[10px] text-slate-400">SL:</span>
                            <input
                              type="number"
                              value={quantities[item.sku] || 1}
                              min="1"
                              onChange={(e) => updateQuantity(item.sku, e.target.value)}
                              className="bg-[#faf8f5] border border-[#ebdcb9] text-[10px] text-center w-9 py-0.5 rounded text-slate-800"
                            />
                            <span className="text-[9px] text-slate-400">
                              ({(item.module_count || 3) * (quantities[item.sku] || 1)} kiện QR)
                            </span>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-bold text-slate-800">
                            {(item.price * (quantities[item.sku] || 1)).toLocaleString('vi-VN')}đ
                          </div>
                          <button onClick={() => toggleCartItem(item)} className="text-[9px] text-red-500 hover:underline">
                            Bỏ chọn
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="bg-[#faf8f5] border border-[#ebdcb9] rounded-2xl p-4 space-y-2.5 text-xs">
                  <div className="flex justify-between text-slate-500">
                    <span>Tổng kiện Flat-pack đóng khung gỗ:</span>
                    <strong className="text-slate-800">{getTotalPackages()} kiện QR</strong>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>Tổng dự toán OPPEIN (BOQ):</span>
                    <strong className="text-slate-800">{getSubtotal().toLocaleString('vi-VN')}đ</strong>
                  </div>
                  <div className="flex justify-between text-slate-500 border-b border-slate-200/60 pb-2">
                    <span>Đặc quyền Vinhomes (6%):</span>
                    <strong className="text-emerald-600">-{getVinSubsidy().toLocaleString('vi-VN')}đ</strong>
                  </div>
                  <div className="flex justify-between items-center pt-1 font-black text-slate-900">
                    <span>Thực chi Khách hàng:</span>
                    <span className="text-[#c49a62] text-sm">{getFinalAmount().toLocaleString('vi-VN')}đ</span>
                  </div>
                </div>

                <div className="space-y-2.5">
                  <button
                    disabled={cart.length === 0}
                    onClick={handleCreateContract}
                    className="w-full bg-[#c49a62] hover:bg-[#b08752] disabled:opacity-50 text-white font-extrabold py-3 rounded-xl transition text-xs shadow-md"
                  >
                    🚢 Khóa Hợp Đồng & Phát Lệnh Nhà Máy OPPEIN
                  </button>
                  <button
                    disabled={cart.length === 0}
                    onClick={() => setShowLoanModal(true)}
                    className="w-full bg-white hover:bg-slate-50 disabled:opacity-50 border border-[#ebdcb9] text-slate-700 font-bold py-2.5 rounded-xl transition text-xs"
                  >
                    🏦 Duyệt Tín Chấp 0% Techcombank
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
              <div className="bg-[#faf8f5] border border-[#ebdcb9] rounded-xl p-3 text-[11px] space-y-1">
                <div><strong>Nhà máy sản xuất:</strong> OPPEIN {selectedProduct.factory_origin} (Trung Quốc)</div>
                <div><strong>Chuẩn an toàn:</strong> Formaldehyde {selectedProduct.formaldehyde_standard || '≤ 9mg/100g'}</div>
                <div><strong>Bảo hành chính hãng:</strong> {selectedProduct.warranty_years || 5} năm</div>
                <div className="truncate">
                  <strong>File 3D/CAD Cloud:</strong>{' '}
                  <span className="text-[#c49a62] font-mono">{selectedProduct.cad_3d_url}</span>
                </div>
              </div>
            </div>

            <div className="flex-1 flex flex-col justify-between space-y-4">
              <div>
                <span className="text-[10px] font-black uppercase text-[#c49a62] bg-[#c49a62]/10 border border-[#ebdcb9] px-2.5 py-0.5 rounded-full">
                  {OPPEIN_SYSTEM_LABELS[selectedProduct.oppein_system] || selectedProduct.brand}
                </span>
                <h3 className="text-sm font-extrabold text-slate-900 mt-2">{selectedProduct.name}</h3>
                <p className="text-[10px] text-slate-400 font-mono mt-0.5">
                  SKU: {selectedProduct.sku} · {selectedProduct.module_count || 4} kiện Flat-pack QR
                </p>
                <div className="text-base font-black text-[#c49a62] mt-2">
                  {selectedProduct.price.toLocaleString('vi-VN')}đ{' '}
                  <span className="text-[11px] text-slate-400 font-normal">/ {selectedProduct.unit}</span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed mt-3">{selectedProduct.desc}</p>
                <div className="text-[10px] font-mono bg-[#faf8f5] p-2.5 rounded-xl border border-[#ebdcb9] mt-3">
                  {selectedProduct.specs}
                </div>
              </div>
              <div className="flex gap-2 pt-3 border-t border-slate-100">
                <Link
                  href="/ai-studio"
                  className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold py-2.5 rounded-xl text-xs text-center"
                >
                  Đưa Vào AI Studio
                </Link>
                <button
                  onClick={() => {
                    toggleCartItem(selectedProduct);
                    setSelectedProduct(null);
                  }}
                  className="flex-1 bg-[#c49a62] hover:bg-[#b08752] text-white font-bold py-2.5 rounded-xl text-xs"
                >
                  {cart.some((i) => i.sku === selectedProduct.sku) ? 'Bỏ Khỏi Dự Toán' : 'Thêm Vào Dự Toán'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showRegModal && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm flex justify-center items-center p-4 z-50">
          <div className="bg-white border border-[#ebdcb9] rounded-3xl w-full max-w-sm p-6 text-center space-y-4">
            <div className="text-3xl">🔐</div>
            <h3 className="text-sm font-extrabold uppercase text-slate-900">Yêu Cầu Đăng Nhập Hệ Sinh Thái</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Đăng nhập tài khoản Cư dân Vinhomes, Kiến trúc sư hoặc Đại lý Showroom để khóa báo giá BOQ và gửi lệnh sản xuất sang nhà máy OPPEIN.
            </p>
            <div className="flex space-x-3">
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

      {showLoanModal && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm flex justify-center items-center p-4 z-50">
          <div className="bg-white border border-[#ebdcb9] rounded-3xl w-full max-w-md p-6 relative">
            <button onClick={() => setShowLoanModal(false)} className="absolute top-4 right-4 text-slate-400 font-bold">
              ✕
            </button>
            <h3 className="text-sm font-extrabold text-slate-900 mb-2 uppercase">🏦 Liên Kết Tín Chấp 0% Techcombank</h3>
            <p className="text-xs text-slate-500 mb-4">
              Tài trợ tối đa 70% giá trị hợp đồng hoàn thiện nội thất nhập khẩu nguyên kiện OPPEIN tại QiHome.vn.
            </p>
            <form onSubmit={submitLoanForm} className="space-y-3 text-xs">
              <input
                type="text"
                required
                placeholder="Họ và tên cư dân"
                value={loanForm.fullName}
                onChange={(e) => setLoanForm({ ...loanForm, fullName: e.target.value })}
                className="w-full bg-[#faf8f5] border border-[#ebdcb9] rounded-xl px-3 py-2.5"
              />
              <input
                type="text"
                required
                placeholder="Số điện thoại liên hệ"
                value={loanForm.phone}
                onChange={(e) => setLoanForm({ ...loanForm, phone: e.target.value })}
                className="w-full bg-[#faf8f5] border border-[#ebdcb9] rounded-xl px-3 py-2.5"
              />
              <button
                type="submit"
                disabled={loanSubmitted}
                className="w-full bg-[#c49a62] text-white font-bold py-3 rounded-xl"
              >
                {loanSubmitted ? 'Đang chuyển hồ sơ...' : 'Gửi Hồ Sơ Duyệt 24h'}
              </button>
            </form>
          </div>
        </div>
      )}

      <footer className="border-t border-[#ebdcb9] py-8 bg-white text-center text-xs text-slate-500 mt-12">
        <p>
          © 2026 <strong>QiHome.vn</strong> — Nền tảng Công nghệ Thiết kế AI, Số hóa Chuỗi cung ứng & Hệ sinh thái Đối tác Chiến lược của <strong>OPPEIN</strong> tại Việt Nam (Formaldehyde ≤ 9mg/100g · Bảo hành 5 năm).
        </p>
      </footer>
    </div>
  );
}

export default function Storefront() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#faf8f5] flex items-center justify-center text-[#c49a62] text-xs font-bold">
          Đang tải Hệ sinh thái QiHome.vn × OPPEIN...
        </div>
      }
    >
      <StorefrontContent />
    </Suspense>
  );
}
