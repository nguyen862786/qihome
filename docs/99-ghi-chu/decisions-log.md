# Nhật Ký Quyết Định Kiến Trúc & Nghiệp Vụ (Decisions Log)

## 2026-12-26 — Pivot mô hình QiHome.vn sang OPPEIN Strategic Ecosystem V2.0

**Quyết định:** Chuyển đổi lõi vận hành từ mô hình tự mua ván gia công/quản lý thợ mộc thủ công sang **Nền tảng Công nghệ Thiết kế AI, Số hóa Chuỗi cung ứng & Hệ sinh thái Đối tác Chiến lược B2B2C của OPPEIN tại Việt Nam** (nhập khẩu nguyên kiện Flat-pack dán QR theo Container từ 6 cụm nhà máy AI OPPEIN > 3.000.000m², lắp ráp milimet tại công trình).

**Lý do:** Chuẩn hóa chất lượng toàn cầu (dây chuyền HOMAG Đức, Formaldehyde ≤ 9mg/100g, bảo hành 5 năm), triệt tiêu hao hụt vật tư thủ công và mở rộng quy mô mạng lưới B2B2C gồm 5 trụ cột (Cư dân Vinhomes, Kiến trúc sư, Công ty xây dựng OEM/ODM, Đại lý/Showroom tỉnh, Nhà máy OPPEIN & Logistics).

---

## 2026-12-26 — Áp dụng hạ tầng `starter-blueprint` trên nền Single-Repo Next.js gốc

**Quyết định:** Áp dụng trọn bộ cấu trúc quản trị AI đa agent (`.claude/` SSOT → `scripts/sync-ai-config.py` → `AGENTS.md`, `.agents/`, `.codex/`) và phân tầng tài liệu `docs/01-tong-quan`..`99-ghi-chu` của `starter-blueprint`, đồng thời giữ **1 repo Git Next.js 16 ở thư mục gốc** (`src/app`, `src/components`, `src/lib`, `src/data`, `src/types` + `supabase/migrations`).

**Lý do:** Đảm bảo kỷ luật tách biệt UI / Data Service / Database Migrations và giới hạn file mới ≤ 300 dòng, trong khi giữ nguyên tương thích 100% với Git remote `nguyen862786/qihome.git` (nhánh `main`) để deploy thẳng lên Vercel không cần cấu hình lại Root Directory.
