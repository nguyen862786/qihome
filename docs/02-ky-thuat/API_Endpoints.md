# 🔗 SYSTEM INTEGRATION & API ENDPOINTS (`QiHome.vn` V2.0 — OPPEIN Ecosystem)

> Đặc tả kiến trúc tích hợp API nội bộ và liên kết đối tác chiến lược (Nhà máy AI OPPEIN, Logistics xuyên biên giới, Ngân hàng Techcombank, Hệ thống QR Flat-pack).

---

## 1. Core AI Render & Dual-Export Engine (`POST /api/ai/render`)

*   **Hạ tầng xử lý:** Next.js Route Handler kết nối Replicate API (Stable Diffusion XL + ControlNet) và bộ ánh xạ SKU thật từ `oppein_catalog`.
*   **Payload đầu vào (`JSON`):**
    ```json
    {
      "block": "Tòa Golden Silk (Phân khu 1)",
      "floorApartment": "Tầng 12 - Căn 1205",
      "style": "modern",
      "budget": "premium",
      "factoryLocation": "Quảng Châu",
      "selectedSkus": ["OPP-KIT-5S-01", "OPP-WRD-LUX-02", "OPP-DOR-SLM-03"],
      "customPrompt": "Không gian mở kết nối đảo bếp đá thạch anh OPPEIN"
    }
    ```
*   **Payload đầu ra kép (`Dual Output: BOQ + BOM/CAD Spec`):**
    *   `imageUrl`: Ảnh phối cảnh 3D độ phân giải 2K.
    *   `boq`: Danh mục báo giá thương mại dành cho khách hàng / cư dân Vinhomes (đơn giá VND, thành tiền, tiêu chuẩn `Formaldehyde ≤ 9mg/100g`, `warrantyYears: 5`, tự động tính `vinSubsidy` 6%).
    *   `bomCadSpec`: Hồ sơ thông số kỹ thuật chuẩn sản xuất gửi thẳng sang hệ thống MES của Nhà máy OPPEIN (`factoryLocation`, danh sách module Flat-pack, kích thước chuẩn milimet `dimensionsMm`, link `cad3dUrl`, tổng số kiện `packingListCount`).

---

## 2. Chuỗi Cung Ứng Container & Quét Kiện QR Flat-Pack (`logistics_tracking`)

*   **Đồng bộ 5 chặng xuyên biên giới:**
    1. `design_locked`: Khóa hợp đồng & đẩy `bomCadSpec` sang một trong 6 cụm nhà máy OPPEIN (`Quảng Châu`, `Vũ Hán`, `Thanh Viên`, `Vô Tích`, `Thành Đô`, `Thiên Tân`).
    2. `factory_production`: Gia công trên dây chuyền HOMAG Đức, dán tem QR từng thùng Flat-pack.
    3. `container_loading`: Gán mã vận đơn `container_code`, tổng số kiện `packing_list_count` và ngày tàu chạy `etd_china`.
    4. `customs_vietnam`: Cập nhật lịch thông quan cảng/cửa khẩu và ngày về kho `eta_vietnam`.
    5. `site_assembly`: Quét QR mở từng hộp tại công trình qua RPC `public.fn_scan_container_package(p_tracking_id, p_increment)` để cộng dồn `scanned_packages` đến khi khớp 100% `packing_list_count`.

---

## 3. Hệ Thống Mã Hóa QR Xuất Kho Tức Thời (`POST /api/materials/qr-gen` & `/api/materials/disburse`)

*   **Cơ chế bảo mật:** Ký số JWT thuật toán `HS256` qua thư viện `jose` trên chuỗi định danh `[projectCode + sku + quantity]`.
*   **Giới hạn thời gian sống (TTL):** **60 phút** kể từ thời điểm phát hành lệnh để chống chụp lại/tái sử dụng mã QR cũ.
*   **Đối soát tự động:** Endpoint `/api/materials/disburse` kiểm tra số dư `allocated_quantity - disbursed_quantity` trong `bom_materials` trước khi trừ kho và ghi bản ghi bất biến vào `audit_logs`.

---

## 4. Cổng Tín Dụng Ngân Hàng Liên Kết (Techcombank Digital Credit Link)

*   **Luồng dữ liệu:** Truyền mã dự án căn hộ + định danh khách hàng + giá trị thực chi (sau khi khấu trừ 6% gói tài trợ hoàn thiện Vinhomes) sang cổng thẩm định hạn mức tín chấp 0% lãi suất dành cho cư dân trong 24 giờ.
