# Hook: pre-migration-check

**Kích hoạt khi:** agent chuẩn bị tạo mới hoặc chỉnh sửa file trong `supabase/migrations/`.

**Điều kiện bắt buộc trước khi thực thi:**

1. Timestamp của file mới (`YYYYMMDDHHmmss_*.sql`) phải **lớn hơn** file cuối cùng hiện có trong `supabase/migrations/` — tuyệt đối không sửa đè các file `20260712000000`..`20260712000002`.
2. Toàn bộ câu lệnh DDL phải **idempotent**: dùng `CREATE TABLE IF NOT EXISTS`, `ADD COLUMN IF NOT EXISTS`, `CREATE OR REPLACE FUNCTION`, `DROP POLICY IF EXISTS`, `DROP TRIGGER IF EXISTS` hoặc khối `DO $$ ... $$`.
3. Mọi bảng mới (`logistics_tracking`, `oppein_catalog`, ...) bắt buộc bật `ENABLE ROW LEVEL SECURITY` và định nghĩa rõ policy theo vai trò (`public.get_user_role()`).
4. Sau khi viết migration, bắt buộc cập nhật đồng bộ:
   - `src/types/database.types.js` & `src/lib/dbService.js`
   - `docs/02-ky-thuat/DATABASE_SCHEMA.md`
   - `docs/02-ky-thuat/FEATURES_AND_API.md`

**Nếu bất kỳ điều kiện nào chưa thoả:** dừng lại và khắc phục đủ trước khi viết code giao diện.
