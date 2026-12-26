# Tham chiếu: Công thức Định giá, Trợ giá Vinhomes & Chiết khấu B2B2C OPPEIN

## 1. Dự toán Gói Nội Thất Khách Hàng Cuối (B2C / Cư dân Vinhomes)

```
tong_boq = SUM(don_gia_oppein_sku × so_luong_module)
tro_gia_vin = is_vinhomes_resident ? (gia_tri_can_ho × 0.06) : 0
thuc_chi_khach_hang = MAX(0, tong_boq - tro_gia_vin)
```

- **Tiến độ thanh toán 3 đợt chuẩn chuỗi cung ứng OPPEIN:**
  - **Đợt 1 (30%):** Khi ký Hợp đồng 3 bên & khóa bản vẽ CAD/BOM gửi nhà máy OPPEIN (`design_locked`).
  - **Đợt 2 (40%):** Khi kiện hàng Flat-pack dán QR hoàn tất đóng Container rời cảng Trung Quốc (`container_loading`).
  - **Đợt 3 (30%):** Sau khi quét đủ 100% kiện QR và nghiệm thu lắp ráp milimet tại căn hộ (`site_assembly`).

## 2. Cơ chế Hoa hồng & Chiết khấu Hệ sinh thái Đối tác (B2B2C)

| Đối tác (`profiles.role`) | Mô hình hợp tác | Mức hoa hồng / Chiết khấu chuẩn | Điều kiện giải ngân / Áp dụng |
|---|---|---|---|
| **Sales Affiliate** (`sales`) | Giới thiệu cư dân Vinhomes & khách lẻ | **2.0%** trên `tong_boq` (chia 2 đợt: 1% khi cọc Đợt 1 + 1% khi bàn giao) | Hoàn tất eKYC + ký HĐ CTV + mã số thuế |
| **Kiến trúc sư / Công ty Thiết kế** (`architect_partner`) | Đẩy đơn OEM/ODM từ thư viện 3D/CAD OPPEIN | **10% – 15%** chiết khấu thương mại B2B theo bậc doanh số quý | Đơn hàng khóa BOM/CAD qua cổng `/dashboard/architect` |
| **Đại lý / Showroom Tỉnh** (`showroom_partner`) | Phân phối khu vực & đặt bộ mẫu trưng bày | **20% – 28%** giá sỉ đại lý cấp tỉnh; hỗ trợ **40%** giá bộ mẫu trưng bày (Display Sample Kit) | Ghép chuyến Container trực tiếp về kho/showroom tỉnh |

## 3. Tiêu chuẩn Kỹ thuật Bắt buộc trên Báo giá OPPEIN

- Chuẩn phát thải an toàn sức khỏe: **Formaldehyde ≤ 9mg/100g** (chuẩn ENF / F4-Star châu Âu & Nhật Bản, sản xuất trên dây chuyền HOMAG Đức).
- Bảo hành chính hãng hệ tủ & phụ kiện đồng bộ: **5 năm** (`warranty_years = 5`).
