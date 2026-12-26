<!-- ⚠️ TỰ SINH từ .claude/rules/agent\multi-agent.md — không sửa tay. -->
<!-- Chạy `python scripts/sync-ai-config.py` để cập nhật sau khi sửa nguồn. -->

# Quy tắc điều phối Multi-Agent (Claude Code / Codex / Antigravity)

> Mục tiêu: nhiều AI agent (và nhiều con người) có thể làm việc trên cùng repo
> mà không giẫm chân nhau, không "mỗi agent một luật", và không drift tài liệu.

## 1. Single Source of Truth (SSOT)

- **`.claude/` là nơi duy nhất được sửa tay** cho mọi quy tắc, vai trò, policy,
  hook, skill, reference dùng chung giữa các agent.
- `CLAUDE.md` ở gốc là điểm vào cho Claude Code — chỉ điều hướng, không chứa
  luật gốc (luật gốc nằm trong `.claude/rules/`).
- `AGENTS.md`, `.agents/`, `.codex/` là **build artifact** — sinh ra bởi
  `scripts/sync-ai-config.py`. Cấm sửa tay ba thứ này. Nếu agent nào đó đã sửa
  tay, coi như lỗi và chạy lại sync để ghi đè.
- Mọi PR/commit thay đổi `.claude/` phải chạy lại `python scripts/sync-ai-config.py`
  trong cùng commit để `.agents/`, `.codex/`, `AGENTS.md` không bị lệch.

## 2. Vai trò agent là hợp đồng, không phải gợi ý

- 4 vai trò chuẩn nằm ở `.claude/agents/`: `project-manager`, `software-engineer`,
  `qa-test-engineer`, `devops-engineer`.
- Khi một agent (Claude subagent, Codex session, Antigravity agent) được giao
  nhiệm vụ khớp với một vai trò, nó phải đọc file vai trò đó trước khi bắt đầu
  và tuân thủ phạm vi quyền hạn (scope) được ghi trong đó.
- Một agent **không tự ý đổi vai trò giữa chừng** (vd. từ QA nhảy sang sửa kiến
  trúc) mà không có yêu cầu rõ ràng từ người điều phối.

## 3. Phân vùng để tránh xung đột

- Mỗi agent nên làm việc trên một nhánh (branch) hoặc một tập file rõ ràng
  được giao trong `.claude/plans/phase-*.md`.
- Trước khi sửa file, agent kiểm tra file đó có đang "active" bởi tác vụ khác
  không (quy ước: ghi chú vào `docs/99-ghi-chu/decisions-log.md` hoặc hệ thống
  quản lý task ngoài repo nếu có).
- Khi hai agent cần sửa cùng một vùng (vd. `supabase/migrations/`), mặc định
  **chỉ một agent giữ quyền ghi tại một thời điểm** — agent còn lại chờ hoặc
  làm việc trên bản sao/nhánh riêng rồi merge.

## 4. Giao tiếp giữa các agent qua file, không qua bộ nhớ ngầm

- Agent không được giả định agent khác "nhớ" điều gì đó không có trong repo.
  Mọi quyết định, trạng thái, bàn giao phải được ghi lại:
  - Quyết định kỹ thuật/nghiệp vụ → `docs/99-ghi-chu/decisions-log.md`.
  - Thay đổi đã triển khai → `docs/99-ghi-chu/CHANGELOG.md`.
  - Bàn giao giữa các phase/đội/agent → `docs/handoff/`.
- Khi một agent dừng giữa chừng một tác vụ nhiều bước, nó phải để lại trạng
  thái rõ ràng (file tạm, TODO, hoặc cập nhật plan) để agent kế tiếp — dù là
  Claude Code, Codex hay Antigravity — tiếp tục được mà không cần đoán.

## 5. Không agent nào được tự quyết định vượt phạm vi

- Giới hạn phạm vi theo `.claude/plans/phase-*.md` đang active, áp dụng như
  nhau cho mọi agent.
- Thao tác không đảo ngược được (xóa dữ liệu thật, migration production, gửi
  tiền/thông báo thật, xóa nhánh, force-push) **luôn cần con người phê duyệt**,
  bất kể agent nào đề xuất. Xem `.claude/policies/`.

## 6. Khi agent khác nhau cho kết quả khác nhau

- Nếu Claude Code, Codex và Antigravity đưa ra đề xuất khác nhau cho cùng một
  vấn đề kỹ thuật, không agent nào "thắng" mặc định — vấn đề được đưa về con
  người quyết định và ghi lý do vào `decisions-log.md`.
- Không agent nào được âm thầm sửa lại `.claude/rules/` để hợp thức hóa cách
  làm riêng của mình.
