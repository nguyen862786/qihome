# CLAUDE.md — Hiến Pháp & Điểm Vào Điều Hướng `QiHome.vn` (OPPEIN Strategic Ecosystem V2.0)

> File này là **bản đồ điều hướng chiến lược & kỹ thuật** cho Claude Code. **Nguồn sự thật duy nhất (Single Source of Truth) về quy tắc đa agent nằm tại [`.claude/`](.claude/README.md)**.
>
> Codex và Antigravity đọc [`AGENTS.md`](AGENTS.md), `.agents/` và `.codex/` — là các bản **tự sinh** từ `.claude/` thông qua `npm run sync:ai` (`python scripts/sync-ai-config.py`). Tuyệt đối không sửa tay các bản tự sinh đó.

---

## 0. Dự án này là gì — Định vị Chiến lược V2.0 (OPPEIN Pivot)

**QiHome.vn** là **Nền tảng Công nghệ Thiết kế AI, Số hóa Chuỗi cung ứng & Hệ sinh thái Đối tác Chiến lược của OPPEIN tại Việt Nam** — kết nối trực tiếp năng lực sản xuất của Tập đoàn Nội thất May đo số 1 Thế giới **OPPEIN** (hệ thống nhà máy thông minh AI > **3.000.000m²** tại **Quảng Châu, Vũ Hán, Thanh Viên, Vô Tích, Thành Đô, Thiên Tân**) với thị trường bất động sản Việt Nam.

### Thay đổi lõi vận hành (Operational Core Pivot)
- **Mô hình cũ (Đã loại bỏ):** Mua ván lẻ tự gia công tại xưởng địa phương / Quản lý thợ mộc đóng thủ công dễ sai lệch kích thước và phát sinh vật tư.
- **Mô hình V2.0 (Chuẩn OPPEIN Global):**
  **Thiết kế AI & Kéo-thả 3D SKU thật OPPEIN → Khóa bản vẽ BOM/CAD tự động truyền sang Nhà máy AI OPPEIN → Gia công HOMAG Đức & Đóng kiện Flat-pack nguyên thùng/khung gỗ dán mã QR từng module → Nhập khẩu nguyên Container xuyên biên giới về Việt Nam → Quét QR mở kiện & Lắp ráp chuẩn xác từng milimet tại công trình.**

### 3 Giá trị cốt lõi bất biến
1. **Chuẩn mực sản xuất toàn cầu:** Dây chuyền thiết bị sản xuất nhập khẩu từ **Đức (HOMAG)**, cốt gỗ đạt chuẩn an toàn sức khỏe khắt khe **Formaldehyde ≤ 9mg/100g**, bảo hành chính hãng **5 năm**.
2. **Thư viện 3D/AI thật 100% mã SKU OPPEIN:** Đồng bộ trực tiếp danh mục `oppein_catalog` (Tủ bếp 5 hệ thống `kitchen_5_systems`, Hệ tủ áo `wardrobe`, Cửa nội thất `interior_door`, Phòng tắm `bathroom`, Phụ kiện thông minh `smart_accessory`) — xuất kép **Bảng báo giá (BOQ)** và **Hồ sơ kỹ thuật sản xuất (BOM/CAD Spec)**.
3. **Minh bạch hóa hành trình Container xuyên biên giới:** Theo dõi thời gian thực 5 chặng từ nhà máy OPPEIN Trung Quốc → đóng kiện Container → thông quan hải quan → kho trung chuyển Việt Nam → quét QR từng kiện lắp ráp hoàn thiện tại căn hộ.

### Mạng lưới kết nối B2B2C (5 Trụ cột & Phân hệ người dùng)

| # | Trụ cột B2B2C | Vai trò DB (`profiles.role`) | Làm gì trong hệ thống | Route / Khu vực |
|---|---|---|---|---|
| 1 | **Khách hàng cuối** (Cư dân Vinhomes & Gia chủ toàn quốc) | Khách thành viên / Hợp đồng | Tự thiết kế AI 3D, hưởng trợ giá 6% Vinhomes & vay tín chấp Techcombank, theo dõi **Cross-Border Container Tracking** 5 chặng | `/`, `/ai-studio`, `/dashboard/client` |
| 2 | **Kiến trúc sư & Công ty Thiết kế** | `architect_partner` | Truy cập kho thư viện 3D/CAD OPPEIN thật 100% SKU, đẩy đơn đặt hàng OEM/ODM gửi nhà máy, theo dõi chiết khấu B2B (10–15%) | `/dashboard/architect`, `/ai-studio` |
| 3 | **Công ty Xây dựng & Trang trí Nội thất** | `architect_partner` / `subcontractor` | Đặt gia công OEM/ODM số lượng lớn qua QiHome; đội lắp đặt hiện trường quét QR mở kiện Flat-pack & báo cáo GPS nghiệm thu | `/dashboard/architect`, `/dashboard/subcontractor`, `/warehouse` |
| 4 | **Hệ thống Đại lý & Showroom Nhượng quyền Tỉnh** | `showroom_partner`, `sales` | Quản lý khách hàng địa phương, theo dõi lịch Container ghép chuyến về tỉnh, đặt bộ mẫu trưng bày Showroom (Display Sample Kits) | `/dashboard/showroom`, `/dashboard/sales` |
| 5 | **Nhà máy OPPEIN (TQ) & Ban Điều hành / Logistics** | `admin`, `accounting`, `site_manager` | Tiếp nhận file BOM/CAD tự động, cập nhật hành trình Container xuyên biên giới, giám sát QC lắp ráp milimet & đối soát tài chính | `/dashboard/admin`, `/dashboard/admin/products`, `/dashboard/site-manager`, `/dashboard/accounting` |

---

## 1. Quy trình bắt buộc trước khi sửa file

1. **Tra [`docs/02-ky-thuat/FEATURES_AND_API.md`](docs/02-ky-thuat/FEATURES_AND_API.md) TRƯỚC TIÊN** để xác định chính xác *Tính năng ↔ Route ↔ Component ↔ `dbService` ↔ API ↔ Bảng Supabase*.
2. Đọc bối cảnh chiến lược & ràng buộc vận hành tại [`docs/01-tong-quan/Context.md`](docs/01-tong-quan/Context.md) (bản tham chiếu gốc: [`Context.md`](Context.md)).
3. Đọc quy chuẩn cấu trúc code tại [`.claude/rules/code/folder-structure.md`](.claude/rules/code/folder-structure.md) và [`naming-conventions.md`](.claude/rules/code/naming-conventions.md).
4. Động vào **giá BOQ, trợ giá Vinhomes 6%, hoa hồng Sales hoặc chiết khấu KTS/Showroom** → đọc [`.claude/references/pricing-formulas.md`](.claude/references/pricing-formulas.md).
5. Động vào **schema Supabase / RLS** → đọc [`docs/02-ky-thuat/DATABASE_SCHEMA.md`](docs/02-ky-thuat/DATABASE_SCHEMA.md) và tuân thủ [`.claude/hooks/pre-migration-check.md`](.claude/hooks/pre-migration-check.md) (tuyệt đối không sửa migration cũ đã ban hành).
6. Kiểm tra phạm vi Phase tại [`.claude/plans/phase-2-oppein-ecosystem.md`](.claude/plans/phase-2-oppein-ecosystem.md).

### 1.1. Tự động đồng bộ tài liệu & cấu hình AI
- Bất kỳ thay đổi nào về route, component lớn, API route, bảng DB hoặc policy RLS đều **bắt buộc** cập nhật [`docs/02-ky-thuat/FEATURES_AND_API.md`](docs/02-ky-thuat/FEATURES_AND_API.md) và/hoặc [`docs/02-ky-thuat/DATABASE_SCHEMA.md`](docs/02-ky-thuat/DATABASE_SCHEMA.md) kèm [`docs/99-ghi-chu/CHANGELOG.md`](docs/99-ghi-chu/CHANGELOG.md) trước khi báo hoàn thành.
- Sau khi sửa bất kỳ file nào trong `.claude/`, chạy `npm run sync:ai` (`python scripts/sync-ai-config.py`) để cập nhật `AGENTS.md`, `.agents/`, `.codex/`.

### 1.2. Bảo mật & Dữ liệu nhạy cảm (Không ngoại lệ)
- Không commit `.env*` chứa khóa thật; `SUPABASE_SERVICE_ROLE_KEY`, `REPLICATE_API_TOKEN`, `JWT_SECRET_KEY` chỉ được đọc ở phía Server (`src/app/api/**` hoặc `getSupabaseAdmin()`).
- Mọi bảng mới trên Supabase bắt buộc bật **Row Level Security (RLS)** theo ma trận vai trò.
- Bảng `audit_logs` là bất biến (trigger chặn `UPDATE`/`DELETE`).

---

## 2. Cấu trúc thư mục dự án (Chuẩn `starter-blueprint` — Single-Repo Vercel Ready)

```
QiHome.vn/
├── CLAUDE.md                  # Điểm vào điều hướng cho Claude Code
├── AGENTS.md                  # TỰ SINH — điểm vào cho Codex & Antigravity
├── Context.md                 # Tóm tắt điều hành & liên kết nhanh bối cảnh V2.0
├── .claude/                   # ★ NGUỒN SỰ THẬT DUY NHẤT (rules, agents, commands, hooks, policies, skills, references, plans)
├── .agents/  .codex/          # TỰ SINH từ .claude/ qua scripts/sync-ai-config.py
├── docs/                      # Tài liệu phân tầng đánh số chuẩn starter-blueprint
│   ├── 01-tong-quan/          # Context.md (đầy đủ), legacy-specs/ (lưu trữ đặc tả V1)
│   ├── 02-ky-thuat/           # ARCHITECTURE.md, DATABASE_SCHEMA.md, FEATURES_AND_API.md, API_Endpoints.md, ai-tool-config.md
│   ├── 03-san-pham/           # Đặc tả sản phẩm & Portal B2B2C
│   ├── 04-van-hanh/           # qaqc-checklist.md, deploy-checklist.md
│   ├── 05-mau/                # Mẫu tài liệu dùng lại
│   ├── 06-design/             # Design system, reference-renders/, ui-references/
│   ├── 99-ghi-chu/            # CHANGELOG.md, decisions-log.md
│   └── handoff/               # Tài liệu bàn giao các Phase
├── scripts/
│   └── sync-ai-config.py      # Đồng bộ cấu hình đa agent
├── supabase/
│   ├── migrations/            # Lịch sử schema PostgreSQL & RLS (append-only, idempotent)
│   └── seed.sql               # Bộ dữ liệu mẫu V2.0 (7 vai trò, oppein_catalog, logistics_tracking)
├── src/
│   ├── app/                   # Next.js 16 App Router (Storefront, AI Studio, Client/Showroom/Architect/Admin Portals, API Routes)
│   ├── components/            # Component modular ≤ 300 dòng (home/, logistics/, ai-studio/)
│   ├── data/                  # Dữ liệu chuẩn OPPEIN SKU, 6 nhà máy & fallback Sandbox
│   ├── lib/                   # dbService.js, supabase.js, exportSpecs.js (BOQ + BOM/CAD), qrToken.js
│   └── types/                 # database.types.js (định nghĩa kiểu & enum khớp migrations)
└── public/images/             # Hình ảnh phối cảnh & showroom phục vụ web
```

---

## 3. Lệnh phát triển & Kiểm chứng

```bash
npm install                    # Cài đặt dependencies
npm run dev                    # Chạy môi trường phát triển tại http://localhost:3000
npm run build                  # Kiểm tra biên dịch Production Next.js 16 (bắt buộc trước khi merge main)
npm run lint                   # Kiểm tra chuẩn mã nguồn ESLint 9
npm run sync:ai                # Đồng bộ .claude/ -> AGENTS.md, .agents/, .codex/
python scripts/sync-ai-config.py --check   # Kiểm tra đồng bộ cấu hình AI (CI check)
```

---

## 4. Liên kết nhanh tài liệu cốt lõi

- **Bối cảnh & Mô hình kinh doanh V2.0:** [`docs/01-tong-quan/Context.md`](docs/01-tong-quan/Context.md) · [`Context.md`](Context.md)
- **Kiến trúc tổng thể & Luồng Container:** [`docs/02-ky-thuat/ARCHITECTURE.md`](docs/02-ky-thuat/ARCHITECTURE.md)
- **Sơ đồ Database & Ma trận RLS V2.0:** [`docs/02-ky-thuat/DATABASE_SCHEMA.md`](docs/02-ky-thuat/DATABASE_SCHEMA.md) · [`Database_Schema.md`](Database_Schema.md)
- **Bản đồ Tính năng ↔ Route ↔ Code ↔ DB:** [`docs/02-ky-thuat/FEATURES_AND_API.md`](docs/02-ky-thuat/FEATURES_AND_API.md)
- **Đặc tả Tích hợp Hệ thống & API Endpoints:** [`docs/02-ky-thuat/API_Endpoints.md`](docs/02-ky-thuat/API_Endpoints.md) · [`API_Endpoints.md`](API_Endpoints.md)
- **Checklist QA/QC Lắp ráp OPPEIN & Deploy Vercel:** [`docs/04-van-hanh/qaqc-checklist.md`](docs/04-van-hanh/qaqc-checklist.md) · [`docs/04-van-hanh/deploy-checklist.md`](docs/04-van-hanh/deploy-checklist.md)
- **Nhật ký thay đổi & Quyết định kiến trúc:** [`docs/99-ghi-chu/CHANGELOG.md`](docs/99-ghi-chu/CHANGELOG.md) · [`docs/99-ghi-chu/decisions-log.md`](docs/99-ghi-chu/decisions-log.md)
