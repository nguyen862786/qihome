# 🧠 SYSTEM CONTEXT: QIHOME.VN — NỀN TẢNG NỘI THẤT MAY ĐO & CHUỖI CUNG ỨNG SỐ (V2.0)

> Tài liệu định vị mô hình kinh doanh B2B/B2C, tiêu chuẩn đối tác sản xuất OPPEIN và quy chuẩn vận hành của hệ thống **QiHome.vn V2.0**.
> *(Bản gốc phân tầng đặt tại [`docs/01-tong-quan/Context.md`](docs/01-tong-quan/Context.md))*.

---

## 1. ĐỊNH VỊ NỀN TẢNG & MÔ HÌNH VẬN HÀNH (V2.0)

*   **Đơn vị vận hành:** **QiHome.vn** (thuộc hệ sinh thái **Qi Holding / Qi Prime**, điều hành bởi Chủ tịch **Nguyễn Duy Quang**).
*   **Định vị cốt lõi:**
    **QiHome.vn** là **Nền tảng Nội thất May đo & Chuỗi Cung ứng Số** tại Việt Nam — kết nối trực tiếp gia chủ, kiến trúc sư và hệ thống showroom địa phương với năng lực sản xuất nhà máy thông minh của đối tác chiến lược **OPPEIN**.
*   **Chuỗi vận hành chuẩn hóa:**
    *   *Trước đây:* Mua ván gia công thủ công tại xưởng địa phương, khó đồng bộ chất lượng và tiến độ khi mở rộng quy mô.
    *   *Hiện tại (V2.0):* **Thiết kế 3D trên dữ liệu SKU thực tế → Xuất đồng thời dự toán BOQ & hồ sơ kỹ thuật BOM/CAD → Sản xuất tự động tại nhà máy OPPEIN, đóng kiện Flat-pack dán mã QR từng module → Nhập khẩu theo Container về Việt Nam → Kiểm đếm QR và lắp ráp chuẩn xác tại công trình.**
*   **Nguyên tắc truyền thông & ngôn ngữ (Tone & Voice):**
    *   Khách quan, điềm đạm, chuyên nghiệp theo chuẩn nền tảng công nghệ & chuỗi cung ứng quốc tế.
    *   Không dùng ngôn từ PR phóng đại; trình bày năng lực bằng số liệu kiểm chứng, tiêu chuẩn kỹ thuật và quy trình minh bạch.

---

## 2. ĐỐI TÁC SẢN XUẤT CHIẾN LƯỢC: OPPEIN (4 CHỈ SỐ NỀN TẢNG)

1.  **`1994` — Hơn 30 năm kinh nghiệm:** Phát triển đồng bộ các dòng nội thất may đo toàn diện cho nhà ở và dự án thương mại.
2.  **`5 Tổ hợp Nhà máy (>3.000.000 m²)`:** Hệ thống sản xuất quy mô lớn (Quảng Châu, Thanh Viên, Vô Tích, Thành Đô, Thiên Tân & Vũ Hán) vận hành trên dây chuyền tự động hóa chuẩn Đức (HOMAG).
3.  **`130+ Quốc gia & 8.700+ Showroom`:** Mạng lưới phân phối và cung ứng dự án đã kiểm chứng trên quy mô toàn cầu.
4.  **`Formaldehyde ≤ 9mg/100g | Bảo hành 5 năm`:** Đáp ứng tiêu chuẩn an toàn phát thải châu Âu và bảo hành đồng bộ hệ tủ, mặt đá, phụ kiện.

---

## 3. BA TRỤ CỘT DỊCH VỤ TRỌNG TÂM TRÊN QIHOME.VN

1.  **Dịch vụ Bán lẻ Trọn gói (B2C — Khách hàng cá nhân & Gia chủ):**
    *   Đội ngũ kỹ sư QiHome trực tiếp khảo sát hiện trạng, tư vấn thiết kế 3D trên AI Studio, đặt nhập khẩu nguyên kiện từ nhà máy OPPEIN và thi công lắp ráp hoàn thiện tại nhà.
    *   *Gói giải pháp cư dân (Tùy chọn theo dự án):* Các chương trình đồng hành theo từng khu đô thị (như ưu đãi hỗ trợ hoàn thiện 6% tại một số phân khu Vinhomes) được cấu hình linh hoạt dưới dạng tùy chọn trong **Giỏ hàng BOQ** khi khách hàng chọn đúng khu đô thị áp dụng.
2.  **Cổng Kiến trúc sư & Công ty Thiết kế (`/dashboard/architect`):**
    *   Cung cấp tài khoản đối tác B2B để truy cập kho thư viện 3D/CAD thật 100% mã SKU OPPEIN (`oppein_catalog`), bóc tách thông số kỹ thuật, gửi đơn đặt hàng OEM/ODM và theo dõi mức chiết khấu thương mại minh bạch.
3.  **Cổng Đại lý & Showroom Tỉnh (`/dashboard/showroom`):**
    *   Công cụ dành cho hệ thống showroom liên kết tại các tỉnh/thành: quản lý hồ sơ khách hàng địa phương, dùng chung AI Studio để tư vấn tại quầy, đặt bộ mẫu trưng bày và theo dõi lịch Container ghép chuyến về kho tỉnh.

---

## 4. QUY CHUẨN KỸ THUẬT & BẢO MẬT DỮ LIỆU

*   **Hạ tầng ứng dụng:** Next.js 16 (App Router) + Supabase PostgreSQL (Row Level Security 7 vai trò) + Tailwind CSS v4, triển khai qua Vercel (hỗ trợ song song chế độ Live Database và Sandbox Demo).
*   **Minh bạch chuỗi cung ứng (`logistics_tracking`):** Mọi đơn hàng đều được theo dõi qua 5 bước (`design_locked` → `factory_production` → `container_loading` → `customs_vietnam` → `site_assembly`) kèm đối soát số kiện quét QR tại công trình (`scanned_packages / packing_list_count`).
*   **Kiểm soát định mức & kiểm toán:** Định mức vật tư (`bom_materials`) được khóa sau khi chốt thiết kế; nhật ký hệ thống (`audit_logs`) bất biến và phân quyền truy cập chặt chẽ theo từng vai trò.
