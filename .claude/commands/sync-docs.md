# /sync-docs

Rà soát các thay đổi code gần đây (route, API, Edge Function, bảng, RPC, RLS)
và cập nhật tài liệu tương ứng.

## Các bước

1. Chạy `git diff` (hoặc so với commit cơ sở được chỉ định) để liệt kê file
   đã thay đổi.
2. Với mỗi thay đổi thuộc nhóm ở `.claude/rules/docs/roadmap-sync.md` mục 1,
   xác định mục cần cập nhật trong:
   - `docs/02-ky-thuat/FEATURES_AND_API.md`
   - `docs/02-ky-thuat/DATABASE_SCHEMA.md`
3. Cập nhật các mục đó — giữ đúng định dạng bảng/danh sách hiện có, không
   viết lại toàn bộ file nếu chỉ cần sửa một mục.
4. Thêm dòng vào `docs/99-ghi-chu/CHANGELOG.md` mô tả thay đổi.
5. Nếu có quyết định kỹ thuật/nghiệp vụ đáng chú ý trong thay đổi → thêm vào
   `docs/99-ghi-chu/decisions-log.md`.
6. Báo cáo lại: file nào đã cập nhật, file nào xác nhận không cần đổi.
