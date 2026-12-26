# 🏛️ QiHome.vn — Nền Tảng Công Nghệ Thiết Kế AI, Số Hóa Chuỗi Cung Ứng & Hệ Sinh Thái Đối Tác Chiến Lược OPPEIN (V2.0)

**QiHome.vn** là nền tảng công nghệ thiết kế AI và số hóa chuỗi cung ứng xuyên biên giới, kết nối trực tiếp năng lực sản xuất của Tập đoàn Nội thất May đo số 1 Thế giới **OPPEIN** (**6 đại tổ hợp nhà máy thông minh AI > 3.000.000m²** tại Quảng Châu, Vũ Hán, Thanh Viên, Vô Tích, Thành Đô, Thiên Tân — dây chuyền **HOMAG Đức**, tiêu chuẩn **Formaldehyde ≤ 9mg/100g**, **bảo hành 5 năm**) với **5 trụ cột B2B2C** tại Việt Nam:

1. **Cư dân Vinhomes & Gia chủ toàn quốc** (`/`, `/ai-studio`, `/dashboard/client`)
2. **Kiến trúc sư & Công ty Thiết kế** (`/dashboard/architect`)
3. **Công ty Xây dựng & Đội lắp đặt chuẩn hóa** (`/dashboard/architect`, `/dashboard/subcontractor`)
4. **Hệ thống Đại lý & Showroom Nhượng quyền các Tỉnh** (`/dashboard/showroom`, `/dashboard/sales`)
5. **Nhà máy OPPEIN (Trung Quốc) & Ban Điều hành / Logistics** (`/dashboard/admin`, `/dashboard/site-manager`, `/dashboard/accounting`, `/warehouse`)

---

## 📂 Kiến Trúc Thư Mục (Chuẩn `starter-blueprint`)

*   [`CLAUDE.md`](CLAUDE.md) / [`AGENTS.md`](AGENTS.md): Điểm vào điều hướng cho Claude Code, Codex & Antigravity.
*   [`.claude/`](.claude/README.md): **Single Source of Truth (SSOT)** cho rules, agents, policies, hooks, skills, references, plans (tự sinh `.agents/` & `.codex/` qua `npm run sync:ai`).
*   [`docs/`](docs/README.md): Hệ thống tài liệu phân tầng `01-tong-quan` → `99-ghi-chu`:
    *   [`docs/01-tong-quan/Context.md`](docs/01-tong-quan/Context.md) — Bối cảnh & Mô hình kinh doanh OPPEIN V2.0.
    *   [`docs/02-ky-thuat/ARCHITECTURE.md`](docs/02-ky-thuat/ARCHITECTURE.md) — Kiến trúc tổng thể & Sơ đồ chuỗi cung ứng Container.
    *   [`docs/02-ky-thuat/DATABASE_SCHEMA.md`](docs/02-ky-thuat/DATABASE_SCHEMA.md) — ERD, bảng `oppein_catalog`, `logistics_tracking` & RLS 7 vai trò.
    *   [`docs/02-ky-thuat/FEATURES_AND_API.md`](docs/02-ky-thuat/FEATURES_AND_API.md) — Bản đồ Tính năng ↔ Route ↔ Code ↔ DB.
    *   [`docs/04-van-hanh/deploy-checklist.md`](docs/04-van-hanh/deploy-checklist.md) — Hướng dẫn kiểm thử Local & Merge `main` lên Vercel.
*   `supabase/migrations/`: Lịch sử migration PostgreSQL & RLS (bao gồm bản nâng cấp V2.0 `20261226000003_oppein_ecosystem_v2.sql`).
*   `src/`: Mã nguồn Next.js 16 App Router tách biệt rõ `app/`, `components/`, `data/`, `lib/`, `types/`.

---

## 🚀 Khởi Chạy Nhanh Tại Local

```bash
npm install
npm run dev
```

Mở [http://localhost:3000](http://localhost:3000). Hệ thống hỗ trợ đầy đủ cả **Live Supabase Mode** (khi cấu hình `.env.local`) lẫn **Sandbox Fallback Mode** (trải nghiệm ngay toàn bộ 7 vai trò tại `/login` và tra cứu hợp đồng mẫu `HĐ-HAUNGHIA-001` / `123456` tại `/dashboard/client`).
