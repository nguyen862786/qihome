# ARCHITECTURE.md — Kiến Trúc Tổng Thể `QiHome.vn` (OPPEIN Strategic Ecosystem V2.0)

> **Cập nhật lần cuối:** 2026-12-26 · **Kiến trúc:** Modular Single-Repo Next.js 16 + Supabase PostgreSQL (RLS) + Vercel CI/CD, quản trị đa agent theo chuẩn `starter-blueprint`.

---

## 1. Tổng Quan Tech Stack

| Lớp | Công nghệ | Vai trò trong Hệ sinh thái QiHome x OPPEIN |
|---|---|---|
| **Web Framework** | Next.js 16.2 (App Router, React 19) | Hợp nhất Storefront, AI Studio, 7 Cổng Portal B2B2C và Server API Routes trong 1 deployment Vercel |
| **Styling & UI** | Tailwind CSS v4 + Custom Luxury Tokens | Tông màu Warm Ivory & Champagne Gold (`#faf8f5` / `#c49a62`) cho B2C/B2B Portals & Dark Command cho Kho |
| **Database & Auth** | Supabase (PostgreSQL + RLS) | Quản trị 7 vai trò B2B2C, danh mục `oppein_catalog`, chuỗi cung ứng `logistics_tracking` & `audit_logs` bất biến |
| **AI & CAD Engine** | Replicate SDXL + OPPEIN 3D/SKU Mapper | Render phối cảnh 2K và xuất kép **BOQ (Báo giá)** + **BOM/CAD Spec (Lệnh sản xuất gửi nhà máy OPPEIN)** |
| **QR Security** | `jose` (JWT HS256, TTL 60 phút) | Chống gian lận xuất kho và xác thực mở kiện Flat-pack tại công trình |
| **Multi-Agent SSOT** | `.claude/` + `scripts/sync-ai-config.py` | Đồng bộ quy tắc tự động sang `AGENTS.md`, `.agents/`, `.codex/` cho Claude Code, Codex, Antigravity |
| **Hosting & CI/CD** | GitHub (`nguyen862786/qihome.git`) → Vercel | Auto-deploy Production khi merge vào nhánh `main` |

---

## 2. Sơ Đồ Luồng Dữ Liệu B2B2C 5 Trụ Cột & Chuỗi Cung Ứng Container OPPEIN

```mermaid
flowchart TB
    subgraph Pillars["5 Trụ cột Người dùng B2B2C"]
        P1["1. Cư dân Vinhomes & Gia chủ"]
        P2["2. Kiến trúc sư & Công ty Thiết kế"]
        P3["3. Công ty Xây dựng & Đội lắp đặt"]
        P4["4. Đại lý & Showroom Tỉnh"]
        P5["5. Nhà máy AI OPPEIN & Logistics"]
    end

    subgraph Portals["QiHome.vn Web Platform (Next.js 16)"]
        UI_HOME["Storefront & AI Studio\n(/, /ai-studio)"]
        UI_CLIENT["Client Portal\n(/dashboard/client)"]
        UI_ARC["Architect OEM/ODM Portal\n(/dashboard/architect)"]
        UI_SHW["Showroom Partner Portal\n(/dashboard/showroom)"]
        UI_OPS["Admin / QC / Accounting / Warehouse\n(/dashboard/admin, /warehouse)"]
    end

    subgraph Core["Tầng Dịch vụ & Xuất Kép"]
        SVC["dbService.js + exportSpecs.js\n(Live Supabase + Sandbox Fallback)"]
        DUAL["Dual Output:\n1. Báo giá BOQ (Trừ 6% Vin)\n2. Hồ sơ kỹ thuật BOM/CAD Spec"]
    end

    subgraph DB["Supabase PostgreSQL (RLS 7 Vai trò)"]
        T_CAT[("oppein_catalog\n3D/CAD · <=9mg/100g · BH 5 năm")]
        T_PRJ[("projects & bom_materials")]
        T_LOG[("logistics_tracking\n5 giai đoạn Container & QR kiện")]
    end

    P1 --> UI_HOME
    P1 --> UI_CLIENT
    P2 --> UI_ARC
    P3 --> UI_ARC
    P3 --> UI_OPS
    P4 --> UI_SHW
    P5 --> UI_OPS

    UI_HOME --> SVC
    UI_CLIENT --> SVC
    UI_ARC --> SVC
    UI_SHW --> SVC
    UI_OPS --> SVC

    UI_HOME --> DUAL
    UI_ARC --> DUAL

    SVC --> T_CAT
    SVC --> T_PRJ
    SVC --> T_LOG
```

---

## 3. Luồng Nghiệp Vụ Chuẩn Từ Thiết Kế AI Đến Lắp Ráp Căn Hộ

1. **Thiết kế & Chọn SKU 3D:** Gia chủ hoặc Kiến trúc sư cấu hình mặt bằng trên `/ai-studio` hoặc `/dashboard/architect`, chọn trực tiếp module thuộc 5 hệ sản phẩm từ `oppein_catalog`.
2. **Xuất kép & Khóa hợp đồng (`design_locked`):** Hệ thống sinh đồng thời **BOQ thương mại** (áp dụng trợ giá 6% Vinhomes + tín chấp Techcombank) và **File BOM/CAD Spec** chỉ định 1 trong 6 đại nhà máy OPPEIN (`Quảng Châu`, `Vũ Hán`, `Thanh Viên`, `Vô Tích`, `Thành Đô`, `Thiên Tân`).
3. **Sản xuất HOMAG & Đóng Container (`factory_production` → `container_loading`):** Nhà máy OPPEIN gia công tự động, đóng kiện Flat-pack khung gỗ dán mã QR từng module, gán `container_code`, `packing_list_count` và `etd_china`.
4. **Thông quan xuyên biên giới (`customs_vietnam`):** Lô hàng cập cảng/kho trung chuyển Việt Nam hoặc chuyển thẳng về Showroom tỉnh theo lịch `eta_vietnam`.
5. **Quét QR Mở Kiện & Lắp Ráp Milimet (`site_assembly`):** Đội kỹ thuật lắp đặt quét mã QR từng kiện tại căn hộ (`scanned_packages / packing_list_count`), Giám sát QC nghiệm thu checklist điện tử và bàn giao bảo hành 5 năm.
