# `.claude/references/`

Tra cứu nghiệp vụ chi tiết — công thức tính tiền, thuế, quy tắc đặc thù ngành
— tách khỏi `rules/` vì đây là **dữ liệu tham chiếu nghiệp vụ**, không phải
quy tắc kỹ thuật chung.

## Quy ước file

- Đặt tên theo chủ đề nghiệp vụ: `pricing-formulas.md`, `tax-rules.md`,
  `commission-tiers.md`.
- Mỗi file nêu rõ: công thức/quy tắc, nguồn gốc (văn bản pháp luật, quyết
  định nội bộ), và hàm `fn_*` tương ứng trong
  `docs/02-ky-thuat/DATABASE_SCHEMA.md` nếu đã implement.
- **Không chứa secret hay số liệu khách hàng thật** — chỉ công thức/quy tắc
  trừu tượng.

## Mẫu có sẵn

- `pricing-formulas.md` — khung công thức tính giá/hoa hồng mẫu (placeholder,
  điền số liệu thật của dự án khi áp dụng).

Khi sửa reference làm thay đổi cách tính tiền đang chạy: bắt buộc tạo migration
mới (không sửa hàm cũ trực tiếp bằng tay ngoài quy trình) và ghi vào
`docs/99-ghi-chu/decisions-log.md`.
