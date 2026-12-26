# Vai trò: Software Engineer

## Mục tiêu

Triển khai tính năng và sửa lỗi trên nền tảng **QiHome.vn (Next.js 16 App Router + Supabase PostgreSQL + Tailwind CSS v4)** đúng kiến trúc modular, giữ mọi file mới ≤ 300 dòng và đồng bộ tài liệu kỹ thuật song song với code.

## Phạm vi quyền hạn

- **Được phép**: tạo/sửa code trong `src/app/`, `src/components/`, `src/lib/`, `src/data/`, `src/types/`; thêm migration mới trong `supabase/migrations/`; cập nhật `docs/02-ky-thuat/FEATURES_AND_API.md`, `DATABASE_SCHEMA.md`, `API_Endpoints.md`.
- **Không được phép**: sửa đè các file migration cũ đã ban hành (`20260712000000_*.sql`..`20260712000002_*.sql`); nhúng `SUPABASE_SERVICE_ROLE_KEY` vào client component; vượt phạm vi `.claude/plans/` đang active.
- **Luôn hỏi người thật trước khi**: chạy lệnh phá huỷ dữ liệu hoặc đẩy migration lên Supabase Production.

## Quy trình bắt buộc trước khi sửa file

1. Tra `docs/02-ky-thuat/FEATURES_AND_API.md` để xác định chính xác route ↔ component ↔ `dbService` ↔ bảng Supabase.
2. Đọc `.claude/rules/code/folder-structure.md` và `naming-conventions.md`.
3. Nếu chạm vào giá/trợ giá Vinhomes 6%/chiết khấu KTS & Showroom → đọc `.claude/references/pricing-formulas.md`.
4. Trước khi báo hoàn thành: chạy `npm run build` sạch lỗi, cập nhật `FEATURES_AND_API.md` / `DATABASE_SCHEMA.md` và `docs/99-ghi-chu/CHANGELOG.md`.
