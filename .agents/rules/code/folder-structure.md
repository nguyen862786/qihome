<!-- ⚠️ TỰ SINH từ .claude/rules/code\folder-structure.md — không sửa tay. -->
<!-- Chạy `python scripts/sync-ai-config.py` để cập nhật sau khi sửa nguồn. -->

# Quy tắc cấu trúc thư mục — Modular Single-Repo Next.js + Supabase (`QiHome.vn`)

> Áp dụng thống nhất cho Claude Code, Codex và Antigravity. Dự án giữ **1 repo Git duy nhất** ở thư mục gốc (`github.com/nguyen862786/qihome.git`, nhánh `main`) để tương thích deploy trực tiếp lên **Vercel**, đồng thời áp dụng đầy đủ kỷ luật ranh giới Backend/Frontend và quản trị đa agent của `starter-blueprint`.

## 0. Mô hình tổng quan

```
QiHome.vn/
├── CLAUDE.md                  # Điểm vào điều hướng cho Claude Code (SSOT tại .claude/)
├── AGENTS.md                  # TỰ SINH bởi scripts/sync-ai-config.py (Codex / Antigravity)
├── Context.md                 # Bản chỉ mục & tổng quan chiến lược OPPEIN Ecosystem V2.0 (đồng bộ docs/01-tong-quan/Context.md)
├── .claude/                   # ★ NGUỒN SỰ THẬT DUY NHẤT (rules, agents, commands, hooks, policies, skills, references, plans)
├── .agents/  .codex/          # TỰ SINH từ .claude/
├── docs/                      # Tài liệu phân tầng chuẩn starter-blueprint (01..99 + handoff)
│   ├── 01-tong-quan/          # Context.md, mô hình B2B2C OPPEIN, legacy-specs/
│   ├── 02-ky-thuat/           # ARCHITECTURE.md, DATABASE_SCHEMA.md, FEATURES_AND_API.md, API_Endpoints.md, ai-tool-config.md
│   ├── 03-san-pham/           # Đặc tả tính năng các Portal
│   ├── 04-van-hanh/           # qaqc-checklist.md, deploy-checklist.md
│   ├── 05-mau/                # Mẫu tài liệu chuẩn
│   ├── 06-design/             # Design system, reference-renders/, ui-references/
│   ├── 99-ghi-chu/            # CHANGELOG.md, decisions-log.md
│   └── handoff/               # Tài liệu bàn giao theo Phase
├── scripts/
│   └── sync-ai-config.py      # Đồng bộ .claude/ → AGENTS.md, .agents/, .codex/
├── supabase/                  # ★ VÙNG BACKEND & DATABASE
│   ├── migrations/            # Bất biến, chỉ thêm mới (YYYYMMDDHHmmss_*.sql), idempotent
│   └── seed.sql               # Dữ liệu mẫu Sandbox & OPPEIN Catalog / Container Tracking
├── src/                       # ★ VÙNG FRONTEND & ROUTE HANDLERS (Next.js 16 App Router)
│   ├── app/                   # Pages & Server API Routes (/api/*)
│   ├── components/            # Component giao diện tái sử dụng (home/, logistics/, ai-studio/, portals/)
│   ├── data/                  # Dữ liệu chuẩn hoá & fallback Sandbox (oppeinCatalog.js)
│   ├── lib/                   # Tầng dịch vụ DB (dbService.js), Supabase client, xuất BOQ/BOM (exportSpecs.js), JWT QR
│   └── types/                 # Định nghĩa schema & hằng số kiểu dữ liệu đồng bộ từ migrations
└── public/images/             # Tài sản hình ảnh tĩnh phục vụ runtime web
```

## 1. Ranh giới cứng — Phân vùng trách nhiệm

| Loại tác vụ | Được phép chạm | Không được chạm |
|---|---|---|
| **UI / Giao diện thuần** | `src/app/**` (trừ `/api`), `src/components/**`, `public/**` | `supabase/migrations/**` |
| **Nghiệp vụ lõi / Database / RLS** | `supabase/migrations/**`, `supabase/seed.sql`, `src/types/**`, `src/lib/dbService.js`, `src/app/api/**` | Không sửa trực tiếp migration cũ đã chạy |
| **Tài liệu & Quản trị AI** | `.claude/**`, `docs/**`, `CLAUDE.md`, `Context.md` | Không sửa tay `AGENTS.md`, `.agents/**`, `.codex/**` |

## 2. Giới hạn kích thước file & Tổ chức module

- **Mọi file mã nguồn mới tạo không vượt quá 300 dòng.** Khi một trang trong `src/app/**/page.js` phình lớn, bắt buộc tách phần hiển thị con ra `src/components/<domain>/` và logic dữ liệu ra `src/lib/`.
- Component UI ưu tiên gọi dữ liệu thông qua `src/lib/dbService.js` (có sẵn cơ chế fallback Sandbox an toàn khi chưa cấu hình biến môi trường Supabase Live).
- `supabase/migrations/` là **bất biến (append-only)**: tuyệt đối không sửa file SQL có timestamp cũ; mọi thay đổi schema/RLS phải tạo migration mới dùng `IF NOT EXISTS`, `CREATE OR REPLACE FUNCTION`, `DROP POLICY IF EXISTS`.

## 3. Quy trình đồng bộ Schema → Code → Docs

Khi có thay đổi cơ sở dữ liệu:
1. Tạo file migration mới trong `supabase/migrations/` với timestamp tăng dần.
2. Cập nhật `src/types/database.types.js` và `src/lib/dbService.js` khớp 1:1 với cột/ràng buộc mới.
3. Cập nhật `docs/02-ky-thuat/DATABASE_SCHEMA.md` và `docs/02-ky-thuat/FEATURES_AND_API.md` ngay trong cùng tác vụ.
4. Kiểm chứng bằng `npm run build` trước khi báo hoàn thành.
