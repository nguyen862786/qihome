# 🔗 SYSTEM INTEGRATION & API ENDPOINTS — QIHOME.VN V2.0

> **Chuẩn phân tầng `starter-blueprint`:** Bản đồ ánh xạ toàn diện *Tính năng ↔ Route ↔ Code ↔ API ↔ DB* nằm tại **[`docs/02-ky-thuat/FEATURES_AND_API.md`](docs/02-ky-thuat/FEATURES_AND_API.md)** và đặc tả chi tiết payload API nằm tại **[`docs/02-ky-thuat/API_Endpoints.md`](docs/02-ky-thuat/API_Endpoints.md)**.

## Tóm Tắt Các Điểm Tích Hợp Cốt Lõi V2.0

1.  **`POST /api/ai/render` (Core AI + OPPEIN Dual Export Engine):** Kết hợp mô hình SDXL với danh mục thật `oppein_catalog`, trả về đồng thời ảnh phối cảnh 3D 2K, **Bảng báo giá thương mại (BOQ)** (tự trừ 6% Vinhomes) và **Hồ sơ thông số kỹ thuật sản xuất (BOM/CAD Spec)** chỉ định nhà máy OPPEIN.
2.  **Cross-Border Container & QR Package Tracking (`logistics_tracking` + RPC `fn_scan_container_package`):** Đồng bộ 5 chặng vận chuyển Container từ Trung Quốc về Việt Nam và kiểm đếm kiện Flat-pack bằng mã QR tại công trình.
3.  **`POST /api/materials/qr-gen` & `POST /api/materials/disburse`:** Phát hành và xác thực mã QR JWT (`jose`, hiệu lực 60 phút) đối soát hạn mức `bom_materials` và ghi `audit_logs` bất biến.
4.  **Techcombank Digital Credit Link:** Kết nối hồ sơ vay tín chấp hoàn thiện nội thất 0% lãi suất cho cư dân Vinhomes trong 24 giờ.
