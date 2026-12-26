# TASK QUEUE — SPRINT CHỐT PRODUCTION (QIHOME.VN — OPPEIN V2.0)

> Cập nhật gần nhất: 2026-12-26 | Trạng thái credit: Claude (hết credit - chờ), Antigravity (hết credit - chờ), **Codex (đang hoạt động chính)**

## Phase 1: Claude (Database & API) — [Đang chờ credit]
- [ ] Tạo SQL migration mở rộng `profiles.role` (thêm `showroom_partner`, `architect_partner`).
- [ ] Tạo bảng `logistics_tracking` (5 giai đoạn container: `design_locked`, `factory_production`, `container_loading`, `customs_vietnam`, `site_assembly`) và chuẩn hóa bảng `oppein_catalog` kèm RLS policy cho 6 cổng.
- [ ] Viết API wrapper `/app/api/ai-studio/render` kết nối RunPod Serverless + Message Queue + trừ quota 3 cấp (`internal_team`, `architect_partner`/`showroom_partner`, `client`).

## Phase 2: Codex (Frontend & UI/UX Refactor) — [Ưu tiên làm ngay]
- [x] Cập nhật Hero Section theo giọng văn B2B/B2C chuyên nghiệp, ẩn dòng tài trợ 6% Vinhomes khỏi Hero (chuyển vào Gói giải pháp cư dân / Giỏ hàng BOQ). — Đã kiểm tra Hero ở 4 độ rộng, thông tin 6% nằm trong BOQ.
- [x] Đưa hình ảnh showroom chính thức của OPPEIN vào `/public/images/oppein/` và thay thế toàn bộ placeholder. — Bổ sung 2 ảnh showroom Bạch Vân từ [OPPEIN](https://www.oppeinhome.com/OPPEIN-international-airport-showroom-from-china-to-the-world), kiểm tra 12 ảnh cục bộ và bỏ ảnh giả trong phạm vi Phase 2. Đã thay cụm ảnh Sala bằng video chuyển đổi số ngay dưới Hero, giữ hai video nhà máy và showroom Hà Nội.
- [x] Dựng component `ContainerTrackingTimeline` (5 giai đoạn) tích hợp vào `/dashboard/client` (dùng mock data chuẩn schema trước, sẵn sàng nối Supabase sau). — Đã thử đủ 5 chặng theo logistics_tracking và mô phỏng quét kiện tại công trình trên hợp đồng mẫu.
- [x] Hoàn thiện UI `/dashboard/showroom`, `/dashboard/architect` (Asset Hub 3D/CAD), `/dashboard/admin/products` và nâng cấp `/dashboard/sales` (bộ lọc thời gian, KYC, lịch sử thanh toán hoa hồng). — Đã thử đặt mẫu showroom, tải thông số JSON theo SKU, sửa sản phẩm, lọc theo ngày và trạng thái hoa hồng, KYC mẫu. DWG và duyệt KYC thật chờ backend.

## Phase 3: Antigravity (QA & Deploy Readiness) — [Codex kiểm thử thay · Chưa đủ điều kiện chạy thật]
- [x] Chạy `npm run build`, fix toàn bộ lỗi TypeScript / ESLint / broken image links. — Build 21/21, lint sạch, 30/30 ảnh tĩnh production tải được. Đã sửa ảnh báo cáo mẫu cục bộ.
- [ ] Kiểm thử phân quyền RLS và responsive trên mobile cho `site_manager` / `subcontractor`. — Mobile đạt trên Chrome giả lập. Migration gốc lỗi SQL, 3/17 ca RLS không đạt sau khi mô phỏng sửa cú pháp trong bộ nhớ.
- [ ] Xác nhận đầy đủ Environment Variables trên Vercel (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `RUNPOD_ENDPOINT_ID`, `RUNPOD_API_KEY`, `NEXT_PUBLIC_APP_URL`) trước khi merge nhánh `main`. — Vercel production chưa có cả 6 biến. Không thay đổi cấu hình.

### Bàn giao QA ngày 26/12/2026

- Vercel đang chạy `6da4c8a`. Không thấy bản ghi lỗi HTTP 4xx/5xx hoặc runtime trong cửa sổ 25 phút. Đã kiểm tra 8 trang công khai. Sửa đổi Phase 3 chỉ có trên máy.
- Bản build sandbox đã kiểm tra 15 đường dẫn và các tab chính ở 320, 390, 430, 768 px. Đã thử chuyển dự án, ký và duyệt QC mẫu, chọn vật tư, đính kèm ảnh. Camera, GPS và kho ảnh thật chưa được nghiệm thu.
- [Kiểm thử PostgreSQL cục bộ](../tests/phase3-rls.cjs) dùng PGlite 0.6.4 qua NODE_PATH, giả lập auth.uid(). Chạy `node tests/phase3-rls.cjs` để kiểm tra migration nguyên bản. [Init dòng 192](../supabase/migrations/20260712000000_init.sql#L192) dùng FOR INSERT OR DELETE sai cú pháp. Migration đánh giá nhà thầu cũng cần sẵn hai hồ sơ mẫu.
- Chạy thêm `--simulate-init-fix` để tách hai policy trong bộ nhớ. Thầu phụ vẫn ghi được báo cáo, yêu cầu vật tư và quét kiện ngoài dự án được giao. Cần ràng buộc theo dự án trong policy và RPC, kiểm tra lại trên staging. Giám sát đọc được dữ liệu chi tiết của cả hai dự án theo ma trận quyền hiện tại, cần xác nhận phạm vi này.
- Trước khi dùng dữ liệu thật, cần thay OTP mẫu bằng Supabase Auth và duyệt quyền Storage. Bản sửa dùng `NEXT_PUBLIC_SITE_REPORTS_BUCKET` cho kho riêng tư, chưa tạo bucket. API AI còn dùng Replicate, chưa nối RunPod. QR còn dùng JWT_SECRET với giá trị dự phòng trong mã. Chưa xác minh các luồng dịch vụ thật.
- ESLint bỏ qua tài sản mẫu của skill bên thứ ba trong .claude/skills/**/assets. Lệnh `python scripts/sync-ai-config.py --check` báo AGENTS.md khác bản sinh tự động. Giữ nguyên file điều phối đã được yêu cầu.
