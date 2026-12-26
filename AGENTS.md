# AGENTS.md — QUY TẮC PHỐI HỢP 3 AI (QIHOME.VN — OPPEIN V2.0)

## 1. Phân vai & phạm vi thư mục được phép chỉnh sửa
- **Claude (Backend & Architecture):** `/supabase/**`, `/lib/**`, `/app/api/**`, `CLAUDE.md`, `Context.md`, `Database_Schema.md`, `API_Endpoints.md`.
- **Codex (Frontend & UI/UX Refactor):** `/app/**/page.tsx`, `/components/**`, `/public/**`, `styles/**`. (Trong lúc Claude/Antigravity hết credit, Codex tạm gánh trước các việc UI không phụ thuộc migration mới và chuẩn bị khung file để Claude/Antigravity nối tiếp khi có credit).
- **Antigravity (QA, Test & Scripts):** `/tests/**`, `/scripts/**`, rà soát responsive/build/lint và kiểm thử RLS trước khi merge nhánh `main`.

## 2. Quy tắc bắt buộc
1. Luôn đọc `CLAUDE.md` trước khi sửa và cập nhật `[x]` kèm ghi chú ngắn trong `tasks/queue.md` sau mỗi đầu việc.
2. Giữ giọng văn B2B/B2C chuyên nghiệp, điềm đạm; loại bỏ từ ngữ PR phóng đại ("đế chế", "cách mạng", "số 1 tuyệt đối").
3. Không đặt dòng tài trợ 6% Vinhomes ở Hero Section trang chủ; chỉ hiển thị trong Gói giải pháp cư dân / Giỏ hàng BOQ.
4. AI Studio gọi RunPod (`RTX A6000 48GB` / `RTX 4090 24GB` qua Cloud GPU On-demand) bằng biến môi trường `RUNPOD_ENDPOINT_ID` và `RUNPOD_API_KEY`, tuyệt đối không hardcode API key.
5. Không tự ý xóa dữ liệu hoặc bảng Supabase cũ khi chưa có xác nhận từ chủ dự án.
