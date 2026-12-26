# CLAUDE.md — Bản Đồ Điều Hướng `QiHome.vn` (OPPEIN Strategic Ecosystem V2.0)

> File này là **bản đồ điều hướng kiến trúc & nghiệp vụ** cho Claude Code. **Nguồn sự thật duy nhất (Single Source of Truth) về quy tắc đa agent nằm tại [`.claude/`](.claude/README.md)**.
>
> Codex và Antigravity đọc [`AGENTS.md`](AGENTS.md), `.agents/` và `.codex/` — là các bản **tự sinh** từ `.claude/` thông qua `npm run sync:ai` (`python scripts/sync-ai-config.py`). Không sửa tay các bản tự sinh đó.

---

## 0. Tổng quan dự án — Định vị V2.0

**QiHome.vn** là **Nền tảng Nội thất May đo & Chuỗi Cung ứng Số** tại Việt Nam — kết nối trực tiếp gia chủ, kiến trúc sư và hệ thống đại lý showroom với tiêu chuẩn sản xuất nhà máy thông minh của **OPPEIN** (thành lập từ năm 1994, vận hành 5 tổ hợp sản xuất thông minh tổng diện tích > **3.000.000 m²**, hiện diện tại **130+ quốc gia** với hơn **8.700 showroom**).

### Mô hình vận hành chuẩn hóa
- **Mô hình cũ (Đã dừng):** Mua ván lẻ gia công tại xưởng nhỏ lẻ / quản lý thợ mộc đóng thủ công tại chỗ.
- **Mô hình V2.0 (Chuẩn hóa chuỗi cung ứng):**
  **Thiết kế 3D trên dữ liệu sản phẩm thật OPPEIN → Khóa thông số BOM/CAD truyền sang hệ thống nhà máy → Gia công tự động trên dây chuyền chuẩn Đức, đóng kiện Flat-pack nguyên thùng dán mã QR từng module → Nhập khẩu theo Container về Việt Nam → Kiểm đếm QR & lắp ráp đồng bộ tại công trình.**

### 3 Tiêu chuẩn nền tảng
1. **Tiêu chuẩn kỹ thuật & an toàn châu Âu:** Gia công trên dây chuyền tự động hóa chuẩn Đức (HOMAG), cốt ván đạt mức phát thải **Formaldehyde ≤ 9mg/100g**, chính sách **bảo hành chính hãng 5 năm**.
2. **Thư viện 3D/CAD đồng bộ mã SKU thực tế (`oppein_catalog`):** Bao gồm Tủ bếp đồng bộ 5 hệ thống (`kitchen_5_systems`), Hệ tủ áo (`wardrobe`), Cửa nội thất (`interior_door`), Nội thất phòng tắm (`bathroom`) và Phụ kiện thông minh (`smart_accessory`) — hỗ trợ xuất đồng thời **Bảng dự toán (BOQ)** và **Hồ sơ kỹ thuật sản xuất (BOM/CAD Spec)**.
3. **Truy xuất hành trình đơn hàng xuyên biên giới (`logistics_tracking`):** Theo dõi minh bạch 5 chặng từ khóa bản vẽ → sản xuất tại nhà máy → đóng kiện Container → thông quan về kho Việt Nam → quét QR mở kiện lắp ráp tại công trình.

### Cấu trúc 3 Trụ cột Dịch vụ & Phân hệ Người dùng

| # | Trụ cột / Phân hệ | Vai trò DB (`profiles.role`) | Nghiệp vụ chính | Route / Khu vực |
|---|---|---|---|---|
| 1 | **Dịch vụ Bán lẻ Trọn gói (B2C)** | Khách hàng / Hợp đồng | Đội ngũ kỹ sư QiHome khảo sát, thiết kế 3D, nhập khẩu nguyên kiện từ nhà máy và lắp ráp hoàn thiện; hỗ trợ gói giải pháp cư dân theo từng khu đô thị | `/`, `/ai-studio`, `/dashboard/client` |
| 2 | **Cổng Kiến trúc sư & Công ty Thiết kế** | `architect_partner` | Tài khoản B2B truy cập thư viện 3D/CAD OPPEIN để thiết kế/render trực tiếp, gửi đơn đặt hàng OEM/ODM, nhận báo giá đối tác và theo dõi chiết khấu | `/dashboard/architect`, `/ai-studio` |
| 3 | **Cổng Đại lý & Showroom Tỉnh** | `showroom_partner`, `sales` | Quản lý khách hàng địa phương, sử dụng chung AI Studio, đặt bộ mẫu trưng bày và theo dõi lịch Container ghép chuyến về tỉnh | `/dashboard/showroom`, `/dashboard/sales` |
| 4 | **Điều hành, Kỹ thuật Hiện trường & Kho vận** | `admin`, `accounting`, `site_manager`, `subcontractor` | Quản trị danh mục SKU, kiểm soát định mức BOM, giám sát QC lắp ráp, quét mã QR giao nhận kiện hàng và đối soát tài chính | `/dashboard/admin`, `/dashboard/accounting`, `/dashboard/site-manager`, `/dashboard/subcontractor`, `/warehouse` |

---

## 1. Quy trình bắt buộc trước khi sửa file

1. **Tra [`docs/02-ky-thuat/FEATURES_AND_API.md`](docs/02-ky-thuat/FEATURES_AND_API.md) đầu tiên** để xác định chính xác *Tính năng ↔ Route ↔ Component ↔ `dbService` ↔ API ↔ Bảng Supabase*.
2. Đọc bối cảnh nghiệp vụ tại [`docs/01-tong-quan/Context.md`](docs/01-tong-quan/Context.md) (bản tham chiếu gốc: [`Context.md`](Context.md)).
3. Đọc quy chuẩn cấu trúc code tại [`.claude/rules/code/folder-structure.md`](.claude/rules/code/folder-structure.md) và [`naming-conventions.md`](.claude/rules/code/naming-conventions.md).
4. Động vào **công thức dự toán BOQ, gói cư dân hoặc chiết khấu đối tác B2B** → đọc [`.claude/references/pricing-formulas.md`](.claude/references/pricing-formulas.md).
5. Động vào **schema Supabase / RLS** → đọc [`docs/02-ky-thuat/DATABASE_SCHEMA.md`](docs/02-ky-thuat/DATABASE_SCHEMA.md) và tuân thủ [`.claude/hooks/pre-migration-check.md`](.claude/hooks/pre-migration-check.md) (không sửa đè migration cũ).

### 1.1. Giọng văn giao diện & tài liệu (Tone & Voice Guardrail)
- Duy trì ngôn ngữ **chuyên nghiệp, khách quan, điềm đạm, chuẩn mực B2B/B2C quốc tế**.
- **Không sử dụng** các từ ngữ PR phóng đại (*"đế chế"*, *"cách mạng"*, *"số 1 tuyệt đối"*, *"không thể tin nổi"*, *"vũ khí tối thượng"*...).
- Thông tin ưu đãi khu đô thị (như gói cư dân Vinhomes 6%) chỉ hiển thị tinh gọn dưới dạng tùy chọn trong **Giỏ hàng BOQ** hoặc mục giải pháp cư dân, không đặt làm thông điệp chính trên Hero trang chủ.

---

## 2. Cấu trúc thư mục dự án (Chuẩn `starter-blueprint`)

```
QiHome.vn/
├── CLAUDE.md                  # Điểm vào điều hướng cho Claude Code
├── AGENTS.md                  # TỰ SINH — điểm vào cho Codex & Antigravity
├── Context.md                 # Tóm tắt bối cảnh chiến lược & mô hình vận hành V2.0
├── .claude/                   # ★ NGUỒN SỰ THẬT DUY NHẤT (rules, agents, commands, hooks, policies, skills, references, plans)
├── .agents/  .codex/          # TỰ SINH từ .claude/ qua scripts/sync-ai-config.py
├── docs/                      # Tài liệu phân tầng 01-tong-quan .. 99-ghi-chu + handoff
├── scripts/sync-ai-config.py  # Script đồng bộ cấu hình AI đa agent
├── supabase/                  # migrations/ (append-only, idempotent) & seed.sql
├── src/
│   ├── app/                   # Next.js 16 App Router (Storefront, AI Studio, 7 Portals, API Routes)
│   ├── components/            # Component modular ≤ 300 dòng (home/, logistics/, ai-studio/)
│   ├── data/                  # oppeinCatalog.js (SKU thật, thông số nhà máy, mẫu vận đơn)
│   ├── lib/                   # dbService.js, supabase.js, exportSpecs.js, qrToken.js
│   └── types/                 # database.types.js
└── public/images/oppein/      # Hình ảnh showroom & sản phẩm thực tế OPPEIN lưu cục bộ
```

---

## 3. Lệnh phát triển & Kiểm chứng

```bash
npm install
npm run dev
npm run build                  # Bắt buộc chạy sạch trước khi merge main
npm run sync:ai                # Đồng bộ .claude/ -> AGENTS.md, .agents/, .codex/
```
