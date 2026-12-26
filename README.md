# QiHome.vn — Nền Tảng Nội Thất May Đo & Chuỗi Cung Ứng Số (OPPEIN Strategic Ecosystem V2.0)

**QiHome.vn** kết nối trực tiếp gia chủ, kiến trúc sư và hệ thống đại lý showroom tại Việt Nam với tiêu chuẩn sản xuất nhà máy thông minh của **OPPEIN** (thành lập năm 1994 · 5 tổ hợp nhà máy > 3.000.000 m² · dây chuyền tự động hóa chuẩn Đức · tiêu chuẩn an toàn **Formaldehyde ≤ 9mg/100g** · **bảo hành 5 năm**).

---

## Ba Trụ Cột Dịch Vụ

1. **Dịch vụ Bán lẻ Trọn gói (B2C):** Khảo sát, thiết kế 3D trên dữ liệu sản phẩm thật, nhập khẩu nguyên kiện Flat-pack dán mã QR và lắp ráp hoàn thiện tại nhà (`/`, `/ai-studio`, `/dashboard/client`).
2. **Cổng Kiến trúc sư & Công ty Thiết kế (`/dashboard/architect`):** Thư viện 3D/CAD OPPEIN, xuất hồ sơ kỹ thuật BOM/CAD, đặt đơn OEM/ODM và đối soát chiết khấu B2B.
3. **Cổng Đại lý & Showroom Tỉnh (`/dashboard/showroom`):** Quản lý khách hàng địa phương, sử dụng chung AI Studio, đặt bộ mẫu trưng bày và theo dõi lịch Container về tỉnh.

---

## Cấu Trúc Dự Án (Chuẩn `starter-blueprint`)

*   [`CLAUDE.md`](CLAUDE.md) / [`AGENTS.md`](AGENTS.md) — Bản đồ điều hướng cho Claude Code, Codex & Antigravity.
*   [`.claude/`](.claude/README.md) — Single Source of Truth (tự sinh `.agents/` & `.codex/` qua `npm run sync:ai`).
*   [`docs/`](docs/README.md) — Tài liệu phân tầng `01-tong-quan` → `99-ghi-chu` ([Context.md](docs/01-tong-quan/Context.md), [ARCHITECTURE.md](docs/02-ky-thuat/ARCHITECTURE.md), [DATABASE_SCHEMA.md](docs/02-ky-thuat/DATABASE_SCHEMA.md), [FEATURES_AND_API.md](docs/02-ky-thuat/FEATURES_AND_API.md)).
*   `public/images/oppein/` — Bộ hình ảnh thực tế showroom & hệ sản phẩm OPPEIN lưu cục bộ.
*   `supabase/migrations/` — Lịch sử schema PostgreSQL & RLS 7 vai trò.

## Khởi Chạy Local

```bash
npm install
npm run dev
```
