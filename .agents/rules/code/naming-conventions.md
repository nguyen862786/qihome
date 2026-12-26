<!-- ⚠️ TỰ SINH từ .claude/rules/code\naming-conventions.md — không sửa tay. -->
<!-- Chạy `python scripts/sync-ai-config.py` để cập nhật sau khi sửa nguồn. -->

# Quy tắc đặt tên

## File & thư mục

| Loại | Quy ước | Ví dụ |
|---|---|---|
| Thư mục | `kebab-case` | `apps/customer-portal/`, `lib/order-pricing/` |
| Component React | `PascalCase.tsx` | `OrderSummaryCard.tsx` |
| Hook | `useCamelCase.ts` | `useOrderList.ts` |
| Lib/tiện ích thuần | `kebab-case.ts` | `format-currency.ts` |
| Edge Function | `kebab-case/index.ts` + `handler.ts` | `functions/create-order/handler.ts` |
| Migration SQL | `YYYYMMDDHHmmss_mo_ta_ngan.sql` | `20261205080000_add_wallet_hold.sql` |
| Test | tên giống file nguồn + `.test.ts` | `format-currency.test.ts` |

## Database

- Bảng: số nhiều, `snake_case` — `orders`, `wallet_transactions`.
- Cột khóa ngoại: `{bảng_số_ít}_id` — `tenant_id`, `order_id`.
- Hàm RPC nghiệp vụ: tiền tố `fn_` + động từ + danh từ —
  `fn_create_order`, `fn_approve_withdrawal`.
- Hàm lõi không gọi trực tiếp từ client (chỉ gọi nội bộ qua wrapper kiểm
  quyền): hậu tố `_core` — `fn_create_order_core`.
- Trigger guard chặn cột nhạy cảm: tiền tố `trg_00_guard_` để chạy trước các
  trigger khác theo thứ tự alphabet.
- Enum: số ít, `snake_case` — `order_status`, giá trị dạng `pending`,
  `completed` (không viết hoa).

## TypeScript

- Type/Interface: `PascalCase` — `OrderSummary`, `WalletBalance`.
- Type sinh tự động từ DB (CLI): giữ nguyên tên sinh ra, không gõ tay, không
  đổi tên thủ công (để tránh lệch khi regenerate).
- Biến/hàm: `camelCase`. Hằng số toàn cục: `UPPER_SNAKE_CASE`.
- Props component: hậu tố `Props` — `OrderSummaryCardProps`.

## Vai trò & agent (`.claude/agents/`)

- Tên file = slug vai trò, `kebab-case.md` — `project-manager.md`,
  `qa-test-engineer.md`.
- Không dùng tên riêng người/công cụ cụ thể trong tên file vai trò — vai trò
  phải trung lập với agent nào thực thi (Claude, Codex, Antigravity).

## Nhất quán ngôn ngữ

- Tên biến/hàm/bảng: **tiếng Anh**, kể cả khi tài liệu mô tả bằng tiếng Việt.
- Comment/tài liệu: tiếng Việt là mặc định cho dự án này trừ khi
  `CLAUDE.md` mục 0 ghi khác.
