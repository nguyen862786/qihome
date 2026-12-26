# Policy: Thao tác cần phê duyệt người thật

Danh sách dưới đây **luôn** cần một người thật xác nhận rõ ràng trước khi bất
kỳ agent nào (Claude Code, Codex, Antigravity) thực thi — bất kể agent đó tự
tin đến đâu về mức độ an toàn của thao tác:

- Chạy migration lên môi trường production.
- Xoá dữ liệu thật (bản ghi, bảng, bucket lưu trữ).
- Gửi tiền thật (chuyển khoản, hoàn tiền, duyệt lệnh rút) hoặc gửi thông báo
  thật (SMS/email/push) tới người dùng thật.
- `git push --force`, xoá nhánh, xoá release/tag.
- Xoay vòng (rotate) hoặc thu hồi khoá/API key đang dùng trong production.
- Thay đổi quyền truy cập hạ tầng (IAM, Secrets, quyền DB) ảnh hưởng tới môi
  trường đang chạy thật.
- Mở rộng phạm vi công việc ra ngoài `.claude/plans/phase-*.md` đang active.

## Cách yêu cầu phê duyệt

Agent trình bày: (1) hành động cụ thể sẽ làm, (2) vì sao cần, (3) điều gì xảy
ra nếu không làm — rồi dừng lại chờ xác nhận. Không tự suy luận "chắc người
dùng đồng ý" từ ngữ cảnh gián tiếp.
