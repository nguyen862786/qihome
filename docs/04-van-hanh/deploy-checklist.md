# 🚀 RUNBOOK KIỂM THỬ LOCAL & DEPLOY VERCEL (`QiHome.vn` V2.0)

Quy trình chuẩn trước khi merge code lên nhánh `main` để kích hoạt tự động deploy lên **Vercel** và đồng bộ **Supabase**.

## Bước 1 — Kiểm tra Cấu hình AI & Biên dịch tại Local

```bash
# 1. Đảm bảo .agents/, .codex/, AGENTS.md đồng bộ 100% với .claude/
python scripts/sync-ai-config.py --check

# 2. Kiểm tra build Production Next.js 16
npm run build

# 3. Khởi chạy server local kiểm tra trực quan các cổng B2B2C
npm run dev
```

Mở trình duyệt tại `http://localhost:3000` và rà soát 5 điểm chạm cốt lõi:
1. `http://localhost:3000/` — Hero Section OPPEIN V2.0, bộ lọc 5 hệ sản phẩm `oppein_catalog` & Giỏ hàng trừ 6% Vinhomes.
2. `http://localhost:3000/ai-studio` — Chọn SKU thật OPPEIN, render AI & bấm xuất kép **BOQ (.csv)** + **BOM/CAD Spec (.json)**.
3. `http://localhost:3000/dashboard/client` — Đăng nhập mã HĐ demo `HĐ-HAUNGHIA-001` / `123456`, kiểm tra **Cross-Border Container Tracking Timeline** 5 giai đoạn & nút mô phỏng quét kiện QR.
4. `http://localhost:3000/dashboard/showroom` — Cổng Đại lý / Showroom Tỉnh (quản lý khách địa phương, lịch Container về tỉnh, đặt bộ mẫu trưng bày).
5. `http://localhost:3000/dashboard/architect` — Cổng Kiến trúc sư / Công ty Nội thất (kho thư viện 3D/CAD OPPEIN, đẩy đơn OEM/ODM & theo dõi chiết khấu).

## Bước 2 — Cập nhật Supabase Database (Nếu dùng Live Supabase)

1. Mở **Supabase Dashboard → SQL Editor** của dự án.
2. Chạy nội dung file `supabase/migrations/20261226000003_oppein_ecosystem_v2.sql` (hoặc chạy `supabase db push` qua CLI).
3. *(Tùy chọn cho môi trường Staging/Demo)* Chạy `supabase/seed.sql` để nạp tài khoản đối tác mẫu và vận đơn Container mẫu.

## Bước 3 — Merge lên Nhánh `main` & Deploy Vercel

```bash
git status
git checkout -b feat/oppein-ecosystem-v2
git add .
git commit -m "feat(v2): pivot QiHome.vn to OPPEIN Strategic Ecosystem & starter-blueprint structure"

# Merge vào nhánh main để đẩy lên Vercel
git checkout main
git merge feat/oppein-ecosystem-v2
git push origin main
```

Trên **Vercel Project Settings → Environment Variables**, đảm bảo các biến sau được cấu hình đúng phân quyền:
- `NEXT_PUBLIC_SUPABASE_URL` *(Public)*
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` *(Public — chỉ khóa anon)*
- `SUPABASE_SERVICE_ROLE_KEY` *(Server-only — tuyệt đối không có tiền tố `NEXT_PUBLIC_`)*
- `REPLICATE_API_TOKEN` *(Server-only)*
- `JWT_SECRET_KEY` *(Server-only, tối thiểu 32 ký tự)*
