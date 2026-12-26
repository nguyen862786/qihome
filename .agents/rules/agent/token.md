<!-- ⚠️ TỰ SINH từ .claude/rules/agent\token.md — không sửa tay. -->
<!-- Chạy `python scripts/sync-ai-config.py` để cập nhật sau khi sửa nguồn. -->

# Quy tắc tối ưu Context & Token

> Mục tiêu: agent đọc đúng-đủ, không đọc thừa, không làm nổ context window;
> giữ hiệu quả chi phí khi vận hành nhiều agent song song.

## 1. Đọc theo nhu cầu, không đọc toàn bộ repo

- Không `cat`/đọc toàn bộ `docs/` hay toàn bộ `supabase/migrations/` "cho chắc".
  Dùng bảng ánh xạ trong `docs/02-ky-thuat/FEATURES_AND_API.md` để xác định
  đúng file cần đọc trước.
- Khi cần tra cứu DB, đọc đúng phần liên quan trong
  `docs/02-ky-thuat/DATABASE_SCHEMA.md` (mục ERD/bảng/RPC cụ thể), không đọc
  nguyên file nếu có mục lục.
- Với file lớn (> 300 dòng), đọc theo đoạn (offset/limit) thay vì toàn bộ,
  trừ khi nhiệm vụ thực sự yêu cầu hiểu toàn bộ file.

## 2. Tóm tắt trước khi mang sang bước sau

- Khi một agent hoàn thành một bước điều tra dài (tìm kiếm, đọc nhiều file),
  nó tóm tắt kết quả thành vài dòng trước khi tiếp tục, thay vì giữ nguyên
  toàn bộ nội dung đã đọc trong ngữ cảnh.
- Dùng subagent/fork cho việc điều tra một lần (tìm file, chạy tìm kiếm rộng)
  khi kết quả trung gian không cần giữ lại — chỉ mang về kết luận.

## 3. Tài liệu phải súc tích để rẻ khi đọc lại

- `docs/02-ky-thuat/FEATURES_AND_API.md` và `DATABASE_SCHEMA.md` ưu tiên dạng
  bảng/danh sách thay vì văn xuôi dài — vừa dễ agent tra cứu nhanh, vừa tốn ít
  token hơn mỗi lần đọc.
- Tránh lặp lại thông tin giữa nhiều file tài liệu; dùng liên kết thay vì copy.
- File quy tắc (`.claude/rules/**`) giữ dưới ~150 dòng mỗi file; nếu dài hơn,
  tách thành nhiều file theo chủ đề con.

## 4. Giới hạn phạm vi tool-call

- Agent không lặp lại tìm kiếm đã có kết quả trong cùng phiên; nếu quy tắc
  `code/folder-structure.md` đã xác định vị trí file, không cần dò lại bằng
  grep/find diện rộng.
- Khi gọi agent con (subagent) để làm một việc hẹp, agent điều phối chỉ truyền
  đúng ngữ cảnh cần thiết (đường dẫn file, yêu cầu cụ thể), không dán nguyên
  lịch sử hội thoại.

## 5. Chi phí & ngân sách

- Với tác vụ lớn (refactor diện rộng, sinh nhiều file), agent nên báo trước
  ước lượng quy mô (số file, số bước) trước khi thực thi toàn bộ, để người
  vận hành có thể dừng sớm nếu vượt ngân sách token/thời gian dự kiến.
- Ưu tiên sửa có mục tiêu (diff nhỏ, đúng chỗ) hơn là viết lại toàn bộ file
  khi chỉ cần thay đổi cục bộ — vừa an toàn hơn, vừa rẻ hơn.
