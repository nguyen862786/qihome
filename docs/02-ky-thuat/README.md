# 02 — Tài liệu Kỹ thuật (`QiHome.vn` V2.0)

Tài liệu kỹ thuật tra cứu bắt buộc trước khi sửa code — luôn đồng bộ 1:1 với mã nguồn thực tế trong `src/` và `supabase/migrations/`.

| File | Nội dung |
|---|---|
| [`ARCHITECTURE.md`](ARCHITECTURE.md) | Kiến trúc tổng thể Next.js 16 + Supabase, sơ đồ luồng B2B2C 5 trụ cột & chuỗi cung ứng Container OPPEIN |
| [`FEATURES_AND_API.md`](FEATURES_AND_API.md) | Bản đồ ánh xạ **Tính năng ↔ Route ↔ Component ↔ `dbService` ↔ API ↔ Bảng DB** |
| [`DATABASE_SCHEMA.md`](DATABASE_SCHEMA.md) | ERD, chi tiết bảng (`profiles`, `projects`, `oppein_catalog`, `logistics_tracking`...), RPC và ma trận quyền RLS 7 vai trò |
| [`API_Endpoints.md`](API_Endpoints.md) | Đặc tả chi tiết các API nội bộ & tích hợp ngoại vi (AI Render + Xuất kép BOQ/BOM CAD, Container Logistics, QR JWT, Techcombank) |
| [`ai-tool-config.md`](ai-tool-config.md) | Cấu hình đồng bộ đa agent (Claude Code, Codex, Antigravity) từ `.claude/` |
