'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { useDashboardProfile } from '@/components/useBrowserRecord';
import { isSupabaseLive } from '@/lib/dbService';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { OPPEIN_CATALOG_ITEMS, OPPEIN_SYSTEM_LABELS } from '@/data/oppeinCatalog';

// Normalize Supabase rows and the legacy browser catalog for the same form.
function productView(row) {
  return {
    ...row,
    supplier: row.brand ?? row.supplier ?? 'OPPEIN',
    imageUrl: row.image_url || row.imageUrl || row.image,
    importPrice: Number(row.import_price ?? row.importPrice ?? 0),
    listedPrice: Number(row.price ?? row.listedPrice ?? 0),
    inStockQty: row.in_stock_qty ?? row.inStockQty ?? 0,
    allowPreOrder: row.allow_pre_order ?? row.allowPreOrder ?? false,
    preOrderLeadDays: row.lead_time_days ?? row.preOrderLeadDays,
    isActive: row.is_active ?? row.isActive ?? true,
  };
}

// Suppliers list (OPPEIN Strategic Ecosystem V2.0)
const SUPPLIERS = ['OPPEIN', 'QiPrime', 'Blum', 'Kohler', 'Euroto'];

// Category mappings
const CATEGORIES_L1 = [
  'Đồ gỗ liền tường',
  'Đồ rời',
  'Thiết bị vệ sinh',
  'Đồ decor nghệ thuật',
  'Vật liệu thô (Sơn/Thạch cao)'
];

const CATEGORIES_L2 = {
  'Đồ gỗ liền tường': ['Tủ bếp', 'Tủ quần áo', 'Kệ tivi', 'Hệ vách ốp'],
  'Đồ rời': ['Sofa', 'Giường ngủ', 'Bàn ăn', 'Bàn trà', 'Ghế thư giãn'],
  'Thiết bị vệ sinh': ['Bồn rửa chén', 'Bồn cầu thông minh', 'Sen tắm nhiệt độ', 'Vòi lavabo'],
  'Đồ decor nghệ thuật': ['Đèn chùm', 'Tranh ảnh', 'Rèm cửa', 'Cây xanh trang trí'],
  'Vật liệu thô (Sơn/Thạch cao)': ['Sơn nội thất', 'Tấm thạch cao', 'Sơn lót chống thấm']
};

function localCatalog() {
  const parsedLocal = JSON.parse(localStorage.getItem('qihome_custom_products') || '[]');
  // Combine OPPEIN default catalog products with custom local ones for sandbox view
  const defaultData = OPPEIN_CATALOG_ITEMS.map((item, index) => ({
    ...item,
    id: 'c0000000-0000-4000-8000-' + String(index + 1).padStart(12, '0'),
    image_url: item.image,
    import_price: item.importPrice,
    original_price: item.originalPrice,
    in_stock_qty: 12,
    allow_pre_order: true,
    is_active: true,
    supplier: item.brand || 'OPPEIN',
    catL1: 'Đồ gỗ liền tường',
    catL2: item.oppein_system,
    listedPrice: item.price,
    imageUrl: item.image,
    inStockQty: 12,
    allowPreOrder: true,
    preOrderLeadDays: '21 - 28 ngày (Container)',
    shelfLocation: `Nhà máy OPPEIN ${item.factory_origin}`,
    isActive: true,
  }));

  // Merge default and local
  const merged = [...parsedLocal, ...defaultData.filter(d => !parsedLocal.some(p => p.sku === d.sku))];
  return merged.map(productView);
}

export default function AdminProductsDashboard() {
  const profile = useDashboardProfile('accounting');
  return profile && <ProductWorkspace profile={profile} />;
}

function ProductWorkspace({ profile }) {
  const [isLive, setIsLive] = useState(isSupabaseLive);

  // Products catalog states
  const [productsList, setProductsList] = useState(() => isLive ? [] : localCatalog());
  const [system, setSystem] = useState('kitchen_5_systems');
  const [filter, setFilter] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  
  // Create / Edit modal states
  const [showFormModal, setShowFormModal] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [currentId, setCurrentId] = useState('');

  // Form inputs matching requirements
  const [sku, setSku] = useState('');
  const [name, setName] = useState('');
  const [supplier, setSupplier] = useState(SUPPLIERS[0]);
  const [catL1, setCatL1] = useState(CATEGORIES_L1[0]);
  const [catL2, setCatL2] = useState('');
  const [description, setDescription] = useState('');
  const [specs, setSpecs] = useState('');
  
  // Media states
  const [imageUrl, setImageUrl] = useState('/images/oppein/hero-kitchens.webp');
  const [mediaGallery, setMediaGallery] = useState([]);
  const [videoUrl, setVideoUrl] = useState('');
  const [dragging, setDragging] = useState(false);

  // Pricing & Logistics
  const [importPrice, setImportPrice] = useState(10000000);
  const [listedPrice, setListedPrice] = useState(15000000);
  const [inStockQty, setInStockQty] = useState(10);
  const [allowPreOrder, setAllowPreOrder] = useState(false);
  const [preOrderLeadDays, setPreOrderLeadDays] = useState('7 - 10 ngày');

  // Advanced features
  const [aiTags, setAiTags] = useState('');
  const [uom, setUom] = useState('Bộ'); // Bộ, Cái, Mét tới, Thùng, Chiếc
  const [shelfLocation, setShelfLocation] = useState('Kệ A1 - Kho Hậu Nghĩa');
  const [isActive, setIsActive] = useState(true);

  const [revision, setRevision] = useState(0);
  const loadProducts = useLiveDb => {
    if (useLiveDb) setRevision(value => value + 1);
    else setProductsList(localCatalog());
  };

  useEffect(() => {
    if (!isLive) return;
    let active = true;
    supabase.from('oppein_catalog').select('*').then(({ data, error }) => {
      if (!active) return;
      if (error) setIsLive(false);
      setProductsList(error ? localCatalog() : data.map(productView));
    });
    return () => { active = false; };
  }, [isLive, revision]);

  // Dynamic profit margin percentage
  const calculateMargin = () => {
    if (listedPrice <= 0) return 0;
    const diff = listedPrice - importPrice;
    return Math.round((diff / listedPrice) * 100);
  };

  // Simulated drag-and-drop file upload to S3
  const handleDragOver = (e) => {
    e.preventDefault();
    setDragging(true);
  };

  const handleDragLeave = () => {
    setDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    
    const file = e.dataTransfer.files[0];
    if (!file || !['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 500000) {
      alert('Chọn ảnh JPG, PNG hoặc WebP dưới 500 KB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setImageUrl(reader.result);
      setMediaGallery(prev => [...prev, reader.result]);
    };
    reader.readAsDataURL(file);
  };

  // Open creation form
  const handleOpenAddForm = () => {
    setSystem('kitchen_5_systems');
    setIsEditMode(false);
    setSku('SP-AC-' + Date.now().toString().slice(-4));
    setName('');
    setSupplier(SUPPLIERS[0]);
    setCatL1(CATEGORIES_L1[0]);
    setCatL2(CATEGORIES_L2[CATEGORIES_L1[0]][0]);
    setDescription('');
    setSpecs('');
    setImageUrl('/images/oppein/hero-kitchens.webp');
    setMediaGallery(['/images/oppein/hero-kitchens.webp']);
    setVideoUrl('');
    setImportPrice(8000000);
    setListedPrice(12000000);
    setInStockQty(12);
    setAllowPreOrder(false);
    setPreOrderLeadDays('7 ngày');
    setAiTags('');
    setUom('Cái');
    setShelfLocation('Kệ A1 - Kho Hậu Nghĩa');
    setIsActive(true);
    setShowFormModal(true);
  };

  // Open edit form
  const handleOpenEditForm = (item) => {
    setSystem(item.oppein_system || 'kitchen_5_systems');
    setIsEditMode(true);
    setCurrentId(item.id);
    setSku(item.sku);
    setName(item.name);
    setSupplier(item.supplier || SUPPLIERS[0]);
    setCatL1(item.catL1 || CATEGORIES_L1[0]);
    setCatL2(item.catL2 || '');
    setDescription(item.desc || item.description || '');
    setSpecs(item.specs || '');
    setImageUrl(item.imageUrl || item.image || '/images/oppein/hero-kitchens.webp');
    setMediaGallery(item.gallery || [item.imageUrl || item.image]);
    setVideoUrl(item.videoUrl || '');
    setImportPrice(item.importPrice ?? Math.round(item.price * 0.7));
    setListedPrice(item.listedPrice || item.price || 0);
    setInStockQty(item.inStockQty || 0);
    setAllowPreOrder(item.allowPreOrder || false);
    setPreOrderLeadDays(item.preOrderLeadDays || '7 ngày');
    setAiTags(item.aiTags || '');
    setUom(item.unit || 'Cái');
    setShelfLocation(item.shelfLocation || 'Kệ A1 - Kho Hậu Nghĩa');
    setIsActive(item.isActive !== undefined ? item.isActive : true);
    setShowFormModal(true);
  };

  // Delete product
  const handleDeleteProduct = async (id, targetSku) => {
    const confirm = window.confirm(!isLive && OPPEIN_CATALOG_ITEMS.some(item => item.sku === targetSku)
      ? `Ẩn sản phẩm mẫu ${targetSku}?` : `Xóa sản phẩm ${targetSku}?`);
    if (!confirm) return;

    if (!isLive && OPPEIN_CATALOG_ITEMS.some(item => item.sku === targetSku)) {
      const hidden = { ...productsList.find(row => row.id === id), is_active: false, isActive: false };
      const local = JSON.parse(localStorage.getItem('qihome_custom_products') || '[]');
      localStorage.setItem('qihome_custom_products', JSON.stringify([hidden, ...local.filter(row => row.sku !== targetSku)]));
      return loadProducts(false);
    }
    if (isLive) {
      try {
        const { error } = await supabase.from('oppein_catalog').delete().eq('id', id);
        if (error) throw error;
        return loadProducts(true);
      } catch (err) {
        alert('Không thể xóa sản phẩm: ' + err.message);
        return;
      }
    }

    let localSaved = localStorage.getItem('qihome_custom_products');
    let parsedLocal = localSaved ? JSON.parse(localSaved) : [];
    let updatedLocal = parsedLocal.filter(p => p.sku !== targetSku);
    localStorage.setItem('qihome_custom_products', JSON.stringify(updatedLocal));

    alert('Đã xóa sản phẩm thành công!');
    loadProducts(isLive);
  };

  // Submit add/edit form
  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!sku.trim()) {
      alert('Vui lòng điền mã sản phẩm SKU');
      return;
    }

    if (!isEditMode && productsList.some(row => row.sku.toLowerCase() === sku.trim().toLowerCase())) {
      alert('Mã SKU đã tồn tại.');
      return;
    }
    const previous = productsList.find(row => row.id === currentId && isEditMode);
    const payload = {
      ...previous,
      id: isEditMode ? currentId : crypto.randomUUID(),
      sku: sku.trim(),
      name,
      supplier,
      catL1,
      catL2,
      desc: description,
      specs,
      image: imageUrl,
      imageUrl,
      gallery: mediaGallery.length > 0 ? mediaGallery : [imageUrl],
      videoUrl,
      importPrice: Number(importPrice),
      price: Number(listedPrice),
      listedPrice: Number(listedPrice),
      inStockQty: Number(inStockQty),
      allowPreOrder,
      preOrderLeadDays,
      aiTags,
      unit: uom,
      shelfLocation,
      isActive
    };

    const dbPayload = {
        sku: payload.sku,
        name,
        brand: supplier || 'OPPEIN',
        oppein_system: system,
        formaldehyde_standard: '≤ 9mg/100g',
        warranty_years: 5,
        import_price: Number(importPrice),
        price: Number(listedPrice),
        original_price: previous?.original_price ?? previous?.originalPrice ?? Number(listedPrice),
        unit: uom,
        image_url: imageUrl,
        description,
        specs,
        in_stock_qty: Number(inStockQty),
        allow_pre_order: allowPreOrder,
        lead_time_days: preOrderLeadDays,
        is_active: isActive,
      };
    if (isLive) {
      try {
        if (isEditMode) {
          const { error } = await supabase.from('oppein_catalog').update(dbPayload).eq('id', currentId);
          if (error) throw error;
        } else {
          const { error } = await supabase.from('oppein_catalog').insert([dbPayload]);
          if (error) throw error;
        }
      } catch (err) {
        alert('Không lưu được sản phẩm: ' + err.message);
        return;
      }
    }

    if (isLive) {
      setShowFormModal(false);
      loadProducts(true);
      return;
    }
    Object.assign(payload, dbPayload);
    // Save to local storage for local sync
    let localSaved = localStorage.getItem('qihome_custom_products');
    let parsedLocal = localSaved ? JSON.parse(localSaved) : [];
    
    parsedLocal = [payload, ...parsedLocal.filter(p => (!isEditMode || p.id !== currentId) && p.sku !== payload.sku)];
    try {
      localStorage.setItem('qihome_custom_products', JSON.stringify(parsedLocal));
    } catch {
      alert('Bộ nhớ trình duyệt đã đầy. Hãy dùng ảnh nhỏ hơn.');
      return;
    }

    alert(isEditMode ? 'Cập nhật sản phẩm thành công!' : 'Tạo mới sản phẩm thành công!');
    setShowFormModal(false);
    loadProducts(isLive);
  };

  const filteredProducts = productsList.filter(p =>
    (filter === 'All' || filter === p.oppein_system) && (
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (p.supplier && p.supplier.toLowerCase().includes(searchTerm.toLowerCase()))
  ));

  return (
    <div className="min-h-screen text-slate-800 flex flex-col md:flex-row relative overflow-hidden bg-[#faf8f5]">
      
      {/* SIDEBAR PANEL */}
      <aside className="w-full shrink-0 md:w-56 xl:w-64 bg-[#14151b] border-r border-[#262832] flex flex-col z-10 relative">
        <div className="p-6 border-b border-[#262832] flex items-center space-x-3">
          <span className="font-bold text-2xl tracking-wider text-[#c49a62] bg-[#c49a62]/10 border border-[#c49a62]/20 px-2 py-0.5 rounded-xl">Qi</span>
          <span className="font-bold text-base text-white tracking-tight">QiHome.vn</span>
        </div>

        <div className="px-6 py-6 border-b border-[#262832] flex items-center space-x-3 text-white">
          <div className="w-10 h-10 rounded-full bg-[#c49a62]/20 border border-[#c49a62]/40 flex items-center justify-center font-bold text-[#c49a62] text-sm">
            AD
          </div>
          <div>
            <div className="text-xs font-bold text-white">{profile?.name || 'Administrator'}</div>
            <div className="text-[10px] text-slate-500">Cấu hình Hệ thống</div>
          </div>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-2.5">
          <div className="text-[10px] uppercase font-bold text-slate-500 px-3 mb-2 tracking-wider">
            Quản trị & Giám sát
          </div>
          
          <Link
            href="/dashboard/admin"
            className="w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl text-xs font-bold text-slate-400 hover:text-white hover:bg-slate-900/40 transition duration-200"
          >
            <span>📊</span>
            <span>Tiến Độ Dự Án</span>
          </Link>

          <Link
            href="/dashboard/admin"
            className="w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl text-xs font-bold text-slate-400 hover:text-white hover:bg-slate-900/40 transition duration-200"
          >
            <span>👥</span>
            <span>Danh Sách Khách Hàng</span>
          </Link>

          <Link
            href="/dashboard/admin"
            className="w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl text-xs font-bold text-slate-400 hover:text-white hover:bg-slate-900/40 transition duration-200"
          >
            <span>🤝</span>
            <span>Đối Tác</span>
          </Link>

          {/* Active custom products link */}
          <Link
            href="/dashboard/admin/products"
            className="w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl text-xs font-bold bg-[#c49a62] text-white shadow-lg shadow-[#c49a62]/20 transition duration-200"
          >
            <span>📦</span>
            <span>Quản Lý Sản Phẩm</span>
          </Link>

          <Link
            href="/dashboard/admin"
            className="w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl text-xs font-bold text-slate-400 hover:text-white hover:bg-slate-900/40 transition duration-200"
          >
            <span>🔔</span>
            <span>Đơn Cần Duyệt</span>
          </Link>
        </nav>

        <div className="p-4 border-t border-[#262832]">
          <Link
            href="/"
            className="w-full bg-[#1c1d25] hover:bg-slate-900 border border-slate-800 rounded-xl py-2.5 text-xs font-bold text-slate-400 hover:text-white transition flex items-center justify-center space-x-2"
          >
            <span>Quay lại Storefront</span>
          </Link>
        </div>
      </aside>

      {/* CONTENT PANEL */}
      <div className="min-w-0 flex-1 flex flex-col min-h-screen overflow-y-auto z-10 relative">
        <header className="min-h-16 gap-3 py-3 flex-wrap border-b border-[#ebdcb9] bg-white px-4 lg:px-8 flex justify-between items-center sticky top-0 z-20">
          <h1 className="font-bold text-sm text-slate-800">Quản Lý Danh Mục Sản Phẩm</h1>
          
          <button
            onClick={handleOpenAddForm}
            className="bg-[#c49a62] hover:bg-[#b08752] text-white font-bold text-xs px-4 py-2 rounded-xl transition shadow-md"
          >
            + Thêm Sản Phẩm Mới
          </button>
        </header>

        <main className="p-4 lg:p-8 space-y-6 flex-1">
          <p className="text-sm text-stone-600">{isLive ? 'Danh mục Supabase' : 'Dữ liệu mẫu · Thay đổi lưu trong trình duyệt'}</p>
          <div className="bg-white border border-[#ebdcb9] rounded-2xl p-4 shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="relative w-full md:w-80">
              <span className="absolute left-3 top-2 text-slate-400 text-xs">🔍</span>
              <input
                type="text"
                placeholder="Tìm kiếm vật tư theo SKU, tên, nhà cung cấp..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-[#faf8f5] border border-[#ebdcb9] rounded-xl pl-9 pr-4 py-1.5 text-xs text-slate-850 focus:outline-none"
              />
            </div>
            <select aria-label="Lọc hệ sản phẩm" value={filter} onChange={e => setFilter(e.target.value)} className="max-w-full rounded-lg border border-stone-300 p-2 text-sm">
              {Object.entries(OPPEIN_SYSTEM_LABELS).map(([key, text]) => <option key={key} value={key}>{text}</option>)}
            </select>
            <span className="text-xs text-slate-500 font-bold">Hiển thị: {filteredProducts.length} sản phẩm</span>
          </div>

          {/* Table display */}
          <div className="bg-white border border-[#ebdcb9] rounded-2xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="min-w-[680px] w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-[#ebdcb9] bg-[#faf8f5] text-slate-500 font-semibold uppercase">
                    <th className="py-3 px-4">Ảnh</th>
                    <th className="py-3 px-4">Mã SKU</th>
                    <th className="py-3 px-4">Tên Sản Phẩm</th>
                    <th className="py-3 px-4">Hãng/Supplier</th>
                    <th className="py-3 px-4 text-right">Giá Nhập (Gốc)</th>
                    <th className="py-3 px-4 text-right">Giá Bán Niêm Yết</th>
                    <th className="py-3 px-4 text-center">Tồn Kho</th>
                    <th className="py-3 px-4 text-center">Trạng Thái</th>
                    <th className="py-3 px-4 text-center">Hành động</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700 font-semibold">
                  {filteredProducts.map((item) => {
                    const margin = item.listedPrice ? Math.round(((item.listedPrice - item.importPrice) / item.listedPrice) * 100) : 0;
                    return (
                      <tr key={item.id} className="hover:bg-slate-50/50 transition">
                        <td className="py-3 px-4">
                          <div className="w-10 h-10 rounded-lg overflow-hidden border border-[#ebdcb9] bg-slate-100">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={item.imageUrl || item.image} alt={item.name} className="w-full h-full object-cover" />
                          </div>
                        </td>
                        <td className="py-3 px-4 font-mono text-slate-550">{item.sku}</td>
                        <td className="py-3 px-4 text-slate-900">
                          <div>{item.name}</div>
                          <span className="text-[9px] text-[#c49a62] bg-[#c49a62]/10 px-1.5 py-0.5 rounded border border-[#ebdcb9]/40 mt-1 inline-block uppercase font-bold">
                            {OPPEIN_SYSTEM_LABELS[item.oppein_system] || item.catL2}
                          </span>
                        </td>
                        <td className="py-3 px-4">{item.supplier}</td>
                        <td className="py-3 px-4 text-right text-red-500 font-mono">
                          {item.importPrice?.toLocaleString('vi-VN')}đ
                        </td>
                        <td className="py-3 px-4 text-right font-mono text-[#c49a62]">
                          {item.listedPrice?.toLocaleString('vi-VN')}đ
                          <span className="block text-[8px] text-emerald-600 font-bold">Margin: {margin}%</span>
                        </td>
                        <td className="py-3 px-4 text-center">
                          {item.inStockQty > 0 ? (
                            <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 text-[9px] font-bold rounded">
                              Còn Hàng ({item.inStockQty})
                            </span>
                          ) : item.allowPreOrder ? (
                            <span className="px-2 py-0.5 bg-amber-500/10 text-amber-600 border border-amber-500/20 text-[9px] font-bold rounded">
                              Pre-order ({item.preOrderLeadDays})
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 bg-red-500/10 text-red-600 border border-red-500/20 text-[9px] font-bold rounded">
                              Hết Hàng
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span className={`px-2 py-0.5 text-[9px] font-bold rounded ${
                            item.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'
                          }`}>
                            {item.isActive ? 'ĐANG BÁN' : 'ĐÃ ẨN'}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-center">
                          <div className="flex items-center justify-center space-x-2">
                            <button
                              onClick={() => handleOpenEditForm(item)}
                              className="text-xs text-[#c49a62] hover:underline"
                            >
                              Sửa
                            </button>
                            <button
                              onClick={() => handleDeleteProduct(item.id, item.sku)}
                              className="text-xs text-red-500 hover:underline"
                            >
                              {!isLive && OPPEIN_CATALOG_ITEMS.some(row => row.sku === item.sku) ? 'Ẩn' : 'Xóa'}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>

      {/* FORM INPUT MODAL FOR ADD / EDIT PRODUCTS */}
      {showFormModal && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm flex justify-center items-center p-4 z-50 animate-fadeIn">
          <div className="bg-white border border-[#ebdcb9] rounded-3xl w-full max-w-4xl p-6 relative text-slate-800 max-h-[90vh] overflow-y-auto">
            <button 
              onClick={() => setShowFormModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-800 transition text-lg font-bold"
            >
              ✕
            </button>

            <h3 className="text-sm font-extrabold uppercase tracking-wide text-slate-900 border-b border-slate-150 pb-3 mb-6">
              {isEditMode ? `⚙️ Chỉnh sửa sản phẩm: ${sku}` : '➕ Thêm sản phẩm nội thất mới'}
            </h3>

            <form onSubmit={handleFormSubmit} className="space-y-6 text-xs font-semibold">
              
              {/* Section 1: Core Fields */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">Mã sản phẩm (SKU) *</label>
                  <input
                    type="text"
                    required
                    disabled={isEditMode}
                    placeholder="Ví dụ: SP-AC-001"
                    value={sku}
                    onChange={(e) => setSku(e.target.value)}
                    className="w-full bg-[#faf8f5] border border-[#ebdcb9] rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">Tên sản phẩm E-Commerce *</label>
                  <input
                    type="text"
                    required
                    placeholder="Ví dụ: Sofa Da Cao Cấp Indochine"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-[#faf8f5] border border-[#ebdcb9] rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none"
                  />
                </div>
              </div>

              <label className="block text-xs font-medium">Hệ sản phẩm OPPEIN
                <select value={system} onChange={e => setSystem(e.target.value)} className="mt-2 w-full rounded-lg border border-stone-300 p-2">
                  {Object.entries(OPPEIN_SYSTEM_LABELS).filter(([key]) => key !== 'All').map(([key, text]) => <option key={key} value={key}>{text}</option>)}
                </select>
              </label>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">Nhà cung cấp (Supplier)</label>
                  <select
                    value={supplier}
                    onChange={(e) => setSupplier(e.target.value)}
                    className="w-full bg-[#faf8f5] border border-[#ebdcb9] rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none"
                  >
                    {SUPPLIERS.map(s => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">Hạng mục chính (L1)</label>
                  <select
                    value={catL1}
                    onChange={e => {
                      setCatL1(e.target.value);
                      setCatL2(CATEGORIES_L2[e.target.value]?.[0] || '');
                    }}
                    className="w-full bg-[#faf8f5] border border-[#ebdcb9] rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none"
                  >
                    {CATEGORIES_L1.map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">Hạng mục phụ (L2)</label>
                  <select
                    value={catL2}
                    onChange={(e) => setCatL2(e.target.value)}
                    className="w-full bg-[#faf8f5] border border-[#ebdcb9] rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none"
                  >
                    {(CATEGORIES_L2[catL1] || []).map(sub => (
                      <option key={sub} value={sub}>{sub}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Section 3: Media upload S3 drag drop */}
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                  Ảnh sản phẩm
                </label>
                <div
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  className={`border-2 border-dashed rounded-2xl p-6 text-center transition cursor-pointer ${
                    dragging ? 'border-[#c49a62] bg-[#c49a62]/10' : 'border-[#ebdcb9] bg-[#faf8f5]'
                  }`}
                >
                  <Image width={180} height={96} unoptimized src={imageUrl || '/images/oppein/hero-kitchens.webp'} alt="Xem trước" className="mx-auto mb-3 h-24 rounded-lg object-cover" />
                  <p className="text-xs text-slate-600">Thả ảnh JPG, PNG hoặc WebP tại đây</p>
                  <p className="text-[10px] text-slate-400 mt-1">Xem trước tại trình duyệt · Tối đa 500 KB</p>
                </div>
                
                <div className="grid grid-cols-2 gap-4 mt-3">
                  <div>
                    <label className="block text-[9px] uppercase tracking-wider text-slate-400 mb-1">Đường dẫn hình ảnh chính</label>
                    <input
                      type="text"
                      value={imageUrl.startsWith('data:') ? '' : imageUrl}
                      onChange={(e) => setImageUrl(e.target.value)}
                      className="w-full bg-[#faf8f5] border border-[#ebdcb9] rounded-xl px-3 py-1.5 text-[10px] font-mono focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] uppercase tracking-wider text-slate-400 mb-1">Link Youtube/Tiktok review</label>
                    <input
                      type="text"
                      placeholder="https://youtube.com/watch?..."
                      value={videoUrl}
                      onChange={(e) => setVideoUrl(e.target.value)}
                      className="w-full bg-[#faf8f5] border border-[#ebdcb9] rounded-xl px-3 py-1.5 text-[10px] font-mono focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Section 4: Pricing & Margin dynamically calculated */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 bg-[#faf8f5] p-4 rounded-2xl border border-[#ebdcb9]">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">Giá nhập kho (Giá gốc) *</label>
                  <input
                    type="number"
                    required
                    placeholder="Ví dụ: 10000000"
                    value={importPrice}
                    onChange={(e) => setImportPrice(Number(e.target.value))}
                    className="w-full bg-white border border-[#ebdcb9] rounded-xl px-3 py-2 text-xs font-mono text-red-500 focus:outline-none"
                  />
                  <span className="text-[9px] text-slate-400 mt-1 block">* Chỉ Admin/Kế toán nhìn thấy</span>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">Giá bán niêm yết E-Com *</label>
                  <input
                    type="number"
                    required
                    placeholder="Ví dụ: 15000000"
                    value={listedPrice}
                    onChange={(e) => setListedPrice(Number(e.target.value))}
                    className="w-full bg-white border border-[#ebdcb9] rounded-xl px-3 py-2 text-xs font-mono text-[#c49a62] focus:outline-none"
                  />
                </div>

                <div className="flex flex-col justify-center items-center text-center">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-550 block">Biên lợi nhuận định mức</span>
                  <strong className="text-xl font-black text-emerald-600 mt-1">{calculateMargin()}%</strong>
                </div>
              </div>

              {/* Section 5: Logistics */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">Số lượng tồn thực tế</label>
                  <input
                    type="number"
                    value={inStockQty}
                    onChange={(e) => setInStockQty(Number(e.target.value))}
                    className="w-full bg-[#faf8f5] border border-[#ebdcb9] rounded-xl px-3 py-2 text-xs focus:outline-none"
                  />
                </div>

                <div className="flex items-center space-x-2 pt-6">
                  <input
                    type="checkbox"
                    id="allowPreOrder"
                    checked={allowPreOrder}
                    onChange={(e) => setAllowPreOrder(e.target.checked)}
                    className="rounded text-[#c49a62] focus:ring-[#c49a62]"
                  />
                  <label htmlFor="allowPreOrder" className="text-[11px] text-slate-700 cursor-pointer">Cho phép đặt hàng sản xuất trước</label>
                </div>

                {allowPreOrder && (
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">Thời gian sản xuất dự kiến</label>
                    <input
                      type="text"
                      placeholder="Ví dụ: 7 - 10 ngày"
                      value={preOrderLeadDays}
                      onChange={(e) => setPreOrderLeadDays(e.target.value)}
                      className="w-full bg-[#faf8f5] border border-[#ebdcb9] rounded-xl px-3 py-2 text-xs focus:outline-none"
                    />
                  </div>
                )}
              </div>

              {/* Section 6: Advanced details */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6 pt-4 border-t border-slate-100">
                <div className="md:col-span-2">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">Bộ từ khóa gợi ý AI Prompt *</label>
                  <input
                    type="text"
                    placeholder="sofa da, màu nâu, indochine, phòng khách"
                    value={aiTags}
                    onChange={(e) => setAiTags(e.target.value)}
                    className="w-full bg-[#faf8f5] border border-[#ebdcb9] rounded-xl px-3 py-2 text-xs focus:outline-none"
                  />
                  <span className="text-[9px] text-slate-400 mt-1 block">* Tách bằng dấu phẩy để AI mapping tự động</span>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">Đơn vị tính (UoM)</label>
                  <select
                    value={uom}
                    onChange={(e) => setUom(e.target.value)}
                    className="w-full bg-[#faf8f5] border border-[#ebdcb9] rounded-xl px-3 py-2 text-xs focus:outline-none"
                  >
                    <option value="Bộ">Bộ</option>
                    <option value="Cái">Cái</option>
                    <option value="Mét tới">Mét tới</option>
                    <option value="Thùng">Thùng</option>
                    <option value="Chiếc">Chiếc</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">Vị trí lưu kho kệ hàng</label>
                  <input
                    type="text"
                    value={shelfLocation}
                    onChange={(e) => setShelfLocation(e.target.value)}
                    className="w-full bg-[#faf8f5] border border-[#ebdcb9] rounded-xl px-3 py-2 text-xs focus:outline-none"
                  />
                </div>
              </div>

              {/* Rich description fields */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">Mô tả sản phẩm chi tiết</label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Mô tả chất liệu, nguồn gốc xuất xứ..."
                    className="w-full bg-[#faf8f5] border border-[#ebdcb9] rounded-xl px-3 py-2 text-xs focus:outline-none h-20 resize-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">Thông số kỹ thuật chi tiết</label>
                  <textarea
                    value={specs}
                    onChange={(e) => setSpecs(e.target.value)}
                    placeholder="Kích thước cụ thể, tải trọng, hướng dẫn vệ sinh..."
                    className="w-full bg-[#faf8f5] border border-[#ebdcb9] rounded-xl px-3 py-2 text-xs focus:outline-none h-20 resize-none"
                  />
                </div>
              </div>

              {/* Publish Toggle & Submit */}
              <div className="pt-4 border-t border-slate-150 flex items-center justify-between gap-4">
                <div className="flex items-center space-x-2">
                  <button
                    type="button"
                    onClick={() => setIsActive(!isActive)}
                    className={`w-12 h-6 rounded-full p-0.5 transition ${
                      isActive ? 'bg-[#c49a62]' : 'bg-slate-300'
                    }`}
                  >
                    <div className={`w-5 h-5 bg-white rounded-full shadow-sm transform transition duration-200 ${
                      isActive ? 'translate-x-6' : 'translate-x-0'
                    }`}></div>
                  </button>
                  <span className="text-xs text-slate-700 font-bold">Kích hoạt mở bán (Hiển thị trên E-com)</span>
                </div>

                <div className="flex space-x-3">
                  <button
                    type="button"
                    onClick={() => setShowFormModal(false)}
                    className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold px-5 py-2.5 rounded-xl transition"
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    className="bg-[#c49a62] hover:bg-[#b08752] text-white font-bold px-6 py-2.5 rounded-xl transition shadow-md"
                  >
                    {isEditMode ? 'Cập Nhật' : 'Lưu Sản Phẩm'}
                  </button>
                </div>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
