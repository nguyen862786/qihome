<!-- ⚠️ TỰ SINH từ .claude/rules/docs\asset-placement.md — không sửa tay. -->
<!-- Chạy `python scripts/sync-ai-config.py` để cập nhật sau khi sửa nguồn. -->

# Quy tắc đặt tài sản (asset) tài liệu

> Áp dụng cho hình ảnh, sơ đồ, file đính kèm dùng trong `docs/`.

## 1. Vị trí

- Mọi asset đi kèm một file tài liệu nằm trong thư mục con `assets/` cạnh file
  đó: `docs/03-san-pham/assets/checkout-flow.png` cho
  `docs/03-san-pham/checkout-flow.md`.
- Asset dùng chung nhiều tài liệu (logo, icon hệ thống) → `docs/06-design/assets/`.
- Không nhúng ảnh base64 trực tiếp vào Markdown — luôn dùng file riêng + link
  tương đối.

## 2. Định dạng & kích thước

- Sơ đồ: ưu tiên `.svg` (vector, nhẹ, dễ diff) hoặc nguồn `.mmd`/`.drawio` kèm
  bản xuất `.png` để xem nhanh trên GitHub.
- Ảnh chụp màn hình: `.png`, nén trước khi commit, không quá ~1 MB/ảnh.
- Không commit file nguồn thiết kế nặng (`.fig`, `.psd`, `.ai`) vào repo —
  dùng link tới công cụ thiết kế (Figma, Canva) trong `docs/06-design/`.

## 3. Đặt tên

- `kebab-case`, mô tả nội dung, có tiền tố ngày nếu là bản chụp theo thời điểm:
  `2026-12-05-admin-dashboard-v2.png`.
- Sơ đồ kiến trúc cập nhật theo phiên bản ghi hậu tố `-v2`, `-v3`... và xoá
  bản cũ khi không còn tham chiếu ở đâu (tránh rác asset mồ côi).

## 4. Tham chiếu

- Mọi asset phải được tham chiếu từ ít nhất một file Markdown trong `docs/`.
  Asset không còn được tham chiếu → xoá trong lần dọn dẹp gần nhất
  (`docs/99-ghi-chu/CHANGELOG.md` ghi lại việc dọn).
