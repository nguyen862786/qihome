# TASK QUEUE — SPRINT CHỐT PRODUCTION (QIHOME.VN — OPPEIN V2.0)

> Cập nhật gần nhất: 2026-12-26 | Trạng thái credit: Claude (hết credit - chờ), Antigravity (hết credit - chờ), **Codex (đang hoạt động chính)**

## Phase 1: Claude (Database & API) — [Đang chờ credit]
- [ ] Tạo SQL migration mở rộng `profiles.role` (thêm `showroom_partner`, `architect_partner`).
- [ ] Tạo bảng `logistics_tracking` (5 giai đoạn container: `design_locked`, `factory_production`, `container_loading`, `customs_vietnam`, `site_assembly`) và chuẩn hóa bảng `oppein_catalog` kèm RLS policy cho 6 cổng.
- [ ] Viết API wrapper `/app/api/ai-studio/render` kết nối RunPod Serverless + Message Queue + trừ quota 3 cấp (`internal_team`, `architect_partner`/`showroom_partner`, `client`).

## Phase 2: Codex (Frontend & UI/UX Refactor) — [Ưu tiên làm ngay]
- [x] Cập nhật Hero Section theo giọng văn B2B/B2C chuyên nghiệp, ẩn dòng tài trợ 6% Vinhomes khỏi Hero (chuyển vào Gói giải pháp cư dân / Giỏ hàng BOQ). — Đã kiểm tra Hero ở 4 độ rộng, thông tin 6% nằm trong BOQ.
- [x] Đưa hình ảnh showroom chính thức của OPPEIN vào `/public/images/oppein/` và thay thế toàn bộ placeholder. — Bổ sung 2 ảnh showroom Bạch Vân từ [OPPEIN](https://www.oppeinhome.com/OPPEIN-international-airport-showroom-from-china-to-the-world), kiểm tra 12 ảnh cục bộ và bỏ ảnh giả trong phạm vi Phase 2. Bổ sung 3 ảnh Sala và 2 video Hà Nội, sản xuất. Đã thử phát cả hai trên Chrome.
- [x] Dựng component `ContainerTrackingTimeline` (5 giai đoạn) tích hợp vào `/dashboard/client` (dùng mock data chuẩn schema trước, sẵn sàng nối Supabase sau). — Đã thử đủ 5 chặng theo logistics_tracking và mô phỏng quét kiện tại công trình trên hợp đồng mẫu.
- [x] Hoàn thiện UI `/dashboard/showroom`, `/dashboard/architect` (Asset Hub 3D/CAD), `/dashboard/admin/products` và nâng cấp `/dashboard/sales` (bộ lọc thời gian, KYC, lịch sử thanh toán hoa hồng). — Đã thử đặt mẫu showroom, tải thông số JSON theo SKU, sửa sản phẩm, lọc theo ngày và trạng thái hoa hồng, KYC mẫu. DWG và duyệt KYC thật chờ backend.

## Phase 3: Antigravity (QA & Deploy Readiness) — [Đang chờ credit]
- [ ] Chạy `npm run build`, fix toàn bộ lỗi TypeScript / ESLint / broken image links.
- [ ] Kiểm thử phân quyền RLS và responsive trên mobile cho `site_manager` / `subcontractor`.
- [ ] Xác nhận đầy đủ Environment Variables trên Vercel (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `RUNPOD_ENDPOINT_ID`, `RUNPOD_API_KEY`, `NEXT_PUBLIC_APP_URL`) trước khi merge nhánh `main`.
