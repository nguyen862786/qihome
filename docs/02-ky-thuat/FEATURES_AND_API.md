# FEATURES_AND_API.md — Bản Đồ Tính Năng ↔ Route ↔ Code ↔ API ↔ Database (`QiHome.vn` V2.0)

> **Tra cứu bắt buộc đầu tiên** trước khi sửa bất kỳ lỗi hoặc phát triển tính năng mới nào (theo `CLAUDE.md` mục 1).
> **Cập nhật lần cuối:** 2026-12-26 (OPPEIN Strategic Ecosystem V2.0).

---

## PHẦN A — Giao Diện Công Khai & Thiết Kế AI (B2C & B2B2C Entry)

### A1. Trang chủ Storefront & Hệ sinh thái OPPEIN V2.0
| Mục | Chi tiết |
|---|---|
| **Route** | `/` |
| **File Frontend** | `src/app/page.js` → `src/components/home/HeroSection.js`, `src/components/home/OppeinStrategicSection.js` |
| **Logic / Data** | `src/lib/dbService.js` (`dbFetchOppeinCatalog`), `src/data/oppeinCatalog.js` |
| **Tính năng chính** | Hero chuẩn hóa giọng văn B2B/B2C quốc tế, 3 Trụ cột Dịch vụ (Bán lẻ B2C · Cổng KTS · Cổng Showroom Tỉnh), khối **Đối tác Sản xuất Chiến lược: OPPEIN** (4 chỉ số & gallery showroom thực tế tại `/public/images/oppein/`), bộ lọc 5 hệ sản phẩm `oppein_catalog` và Giỏ hàng BOQ (tùy chọn động gói cư dân khu đô thị 6%) |
| **Database** | **R:** `oppein_catalog` (fallback `materials_catalog` / Sandbox) · **C:** `projects`, `bom_materials`, `logistics_tracking`, `commissions` |

### A2. AI Interior Studio Workspace (OPPEIN 3D SKU & Xuất kép BOQ + BOM/CAD)
| Mục | Chi tiết |
|---|---|
| **Route** | `/ai-studio` |
| **File Frontend** | `src/app/ai-studio/page.js` → `src/components/ai-studio/BoqBomDualPanel.js` |
| **Logic / Helpers** | `src/lib/exportSpecs.js` (`downloadBoqCsv`, `downloadBomCadJson`), `src/data/oppeinCatalog.js` |
| **API nội bộ** | `POST /api/ai/render` (`src/app/api/ai/render/route.js`) |
| **Tính năng chính** | Chọn mặt bằng căn hộ Vinhomes + chọn trực tiếp SKU thật từ `oppein_catalog` + chỉ định cụm nhà máy OPPEIN, render phối cảnh 3D 2K và **xuất kép Bảng báo giá (BOQ)** + **File thông số sản xuất (BOM/CAD Spec)** gửi thẳng nhà máy, tự tạo vận đơn `logistics_tracking` |
| **Database** | **R:** `oppein_catalog` · **C:** `projects`, `bom_materials`, `logistics_tracking` (`design_locked`), `commissions` |

### A3. Cổng Đăng nhập OTP & Sandbox Multi-Role Switcher (7 Vai trò)
| Mục | Chi tiết |
|---|---|
| **Route** | `/login` và `/dashboard` (router định tuyến tự động theo `role`) |
| **File Frontend** | `src/app/login/page.js`, `src/app/dashboard/page.js` |
| **Database** | **R:** `profiles` (`admin`, `accounting`, `site_manager`, `subcontractor`, `sales`, `showroom_partner`, `architect_partner`) |

---

## PHẦN B — Hệ Thống Cổng Nghiệp Vụ 5 Trụ Cột B2B2C (`/dashboard/*`)

### B1. Cổng Khách Hàng & Truy Xuất Container Xuyên Biên Giới
| Mục | Chi tiết |
|---|---|
| **Route** | `/dashboard/client` |
| **File Frontend** | `src/app/dashboard/client/page.js` → `src/components/logistics/ContainerTrackingTimeline.js` |
| **Logic / Data** | `src/lib/dbService.js` (`dbFetchLogisticsByProject`, `dbScanContainerPackage`) |
| **Tính năng chính** | **Cross-Border Container Tracking Timeline** 5 giai đoạn (`design_locked` → `factory_production` → `container_loading` → `customs_vietnam` → `site_assembly`), hiển thị nhà máy OPPEIN xuất xứ, mã Container, ETD/ETA, ngày hẹn lắp đặt, tiến độ quét QR kiện Flat-pack (`scanned_packages / packing_list_count`), nhật ký ảnh QC, tiến độ đóng tiền 3 đợt & chat KTS |
| **Database** | **R:** `projects`, `logistics_tracking`, `site_reports` · **U:** `logistics_tracking` (qua RPC/service) |

### B2. Cổng Đại Lý & Showroom Nhượng Quyền Tỉnh *(Mới V2.0)*
| Mục | Chi tiết |
|---|---|
| **Route** | `/dashboard/showroom` |
| **File Frontend** | `src/app/dashboard/showroom/page.js` → `src/components/logistics/ContainerTrackingTimeline.js` |
| **Logic / Data** | `src/lib/dbService.js` (`dbFetchShowroomOverview`, `dbCreateDisplaySampleOrder`), `src/data/oppeinCatalog.js` |
| **Tính năng chính** | Quản lý danh sách khách hàng & dự án địa phương theo tỉnh/thành, theo dõi lịch tàu & Container OPPEIN ghép chuyến về kho tỉnh, đặt hàng nhanh **Bộ mẫu trưng bày Showroom (Display Sample Kits)** với chiết khấu đại lý nhượng quyền |
| **Database** | **R:** `projects`, `logistics_tracking`, `oppein_catalog` · **C:** `projects`, `logistics_tracking` |

### B3. Cổng Kiến Trúc Sư & Công Ty Nội Thất Liên Kết *(Mới V2.0)*
| Mục | Chi tiết |
|---|---|
| **Route** | `/dashboard/architect` |
| **File Frontend** | `src/app/dashboard/architect/page.js` |
| **Logic / Data** | `src/lib/dbService.js` (`dbFetchOppeinCatalog`, `dbSubmitArchitectOemOrder`), `src/lib/exportSpecs.js` |
| **Tính năng chính** | Kho thư viện **3D/CAD/BIM OPPEIN thật 100% mã SKU** (lọc theo 5 hệ sản phẩm, tải file `cad_3d_url`), biểu mẫu đẩy đơn gia công **OEM/ODM Flat-pack** gửi thẳng nhà máy OPPEIN kèm xuất BOM/CAD Spec, bảng theo dõi doanh số & bậc chiết khấu KTS (10% – 15%) |
| **Database** | **R:** `oppein_catalog`, `projects`, `commissions` · **C:** `projects`, `bom_materials`, `logistics_tracking`, `commissions` |

### B4. Các Cổng Điều Hành Nội Bộ & Hiện Trường
| Route | File Frontend | Vai trò (`role`) | Nghiệp vụ chính | Bảng DB tương tác |
|---|---|---|---|---|
| `/dashboard/admin` | `src/app/dashboard/admin/page.js` | `admin` | Điều hành tổng thể dòng tiền, sức khỏe dự án, duyệt vượt định mức BOM, chấm điểm đội lắp đặt | **R/U:** `projects`, `material_requests`, `vendor_evaluations`, `commissions` |
| `/dashboard/admin/products` | `src/app/dashboard/admin/products/page.js` | `admin`, `accounting` | Quản trị danh mục `oppein_catalog` (5 hệ OPPEIN, link 3D/CAD, chuẩn Formaldehyde, bảo hành 5 năm, biên lợi nhuận) | **R/C/U/D:** `oppein_catalog` |
| `/dashboard/accounting` | `src/app/dashboard/accounting/page.js` | `accounting` | Sổ cái thu/chi, giải ngân trợ giá Vin 6% & Techcombank, duyệt chi hoa hồng/chiết khấu đối tác | **R/U:** `projects`, `commissions` |
| `/dashboard/site-manager` | `src/app/dashboard/site-manager/page.js` | `site_manager` | Chấm checklist QA/QC điện tử lắp ráp module OPPEIN, ký chữ ký số nghiệm thu | **R/U:** `projects`, `site_reports` |
| `/dashboard/subcontractor` | `src/app/dashboard/subcontractor/page.js` | `subcontractor` | Đội lắp đặt hiện trường: sinh mã QR nhận kiện hàng theo BOM, chụp ảnh tiến độ bắt buộc kèm GPS | **R/C:** `bom_materials`, `material_requests`, `site_reports` |
| `/dashboard/sales` | `src/app/dashboard/sales/page.js` | `sales` | Link Affiliate giới thiệu cư dân, eKYC hợp đồng điện tử, theo dõi hoa hồng 2 đợt (1% + 1%) | **R:** `projects`, `commissions`, `profiles` |
| `/warehouse` | `src/app/warehouse/page.js` | Thủ kho | Quét mã QR JWT 60 phút xác thực giao kiện hàng từ kho trung chuyển & trừ lùi BOM | **R/U/C:** `bom_materials`, `material_requests`, `audit_logs` |

---

## PHẦN C — Danh Sách Server API Routes (`src/app/api/*`)

| Endpoint | File xử lý | Xác thực / Bảo vệ | Nhiệm vụ chính |
|---|---|---|---|
| `POST /api/ai/render` | `src/app/api/ai/render/route.js` | Server-only `REPLICATE_API_TOKEN` + Credit limit | Render phối cảnh 3D 2K (SDXL) kết hợp danh mục `oppein_catalog`, trả về kép danh sách **BOQ** và **BOM/CAD Spec** |
| `POST /api/materials/qr-gen` | `src/app/api/materials/qr-gen/route.js` | JWT HS256 (`JWT_SECRET_KEY`, TTL 60m) | Sinh mã Token QR bảo mật định danh `[projectCode + sku + quantity]` |
| `POST /api/materials/disburse` | `src/app/api/materials/disburse/route.js` | Xác thực chữ ký & hạn JWT 60m | Kiểm tra hạn mức `bom_materials`, cập nhật xuất kiện kho và ghi `audit_logs` bất biến |

---

## PHẦN D — Tra Ngược Theo Bảng Database

| Bảng Supabase | Các file đọc / ghi trong hệ thống |
|---|---|
| `profiles` | `src/lib/dbService.js`, `src/app/login/page.js`, `src/app/dashboard/page.js`, `src/app/dashboard/sales/page.js` |
| `oppein_catalog` | `src/lib/dbService.js`, `src/data/oppeinCatalog.js`, `src/app/page.js`, `src/app/ai-studio/page.js`, `src/app/api/ai/render/route.js`, `src/app/dashboard/architect/page.js`, `src/app/dashboard/showroom/page.js`, `src/app/dashboard/admin/products/page.js` |
| `logistics_tracking` | `src/lib/dbService.js`, `src/components/logistics/ContainerTrackingTimeline.js`, `src/app/dashboard/client/page.js`, `src/app/dashboard/showroom/page.js`, `src/app/ai-studio/page.js`, `src/app/dashboard/architect/page.js` |
| `projects` | `src/lib/dbService.js`, `src/app/page.js`, `src/app/ai-studio/page.js`, `src/app/dashboard/client/page.js`, `src/app/dashboard/showroom/page.js`, `src/app/dashboard/architect/page.js`, `src/app/dashboard/admin/page.js`, `src/app/dashboard/accounting/page.js` |
| `bom_materials` | `src/lib/dbService.js`, `src/app/page.js`, `src/app/ai-studio/page.js`, `src/app/dashboard/architect/page.js`, `src/app/dashboard/subcontractor/page.js`, `src/app/api/materials/disburse/route.js` |
