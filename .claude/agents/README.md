# `.claude/agents/` — Vai trò Agent

4 vai trò chuẩn, dùng chung cho Claude Code, Codex và Antigravity:

| File | Vai trò | Khi nào dùng |
|---|---|---|
| `project-manager.md` | PM | Lập kế hoạch, spec, theo dõi roadmap, bàn giao |
| `software-engineer.md` | Kỹ sư phần mềm | Viết/sửa code, migration mới, Edge Function |
| `qa-test-engineer.md` | QA/Test | Kiểm thử, xác minh RLS/bảo mật, duyệt "xong" |
| `devops-engineer.md` | DevOps | CI/CD, deploy, secrets, đồng bộ cấu hình đa agent |

Xem nguyên tắc chung về phối hợp nhiều agent tại
[`../rules/agent/multi-agent.md`](../rules/agent/multi-agent.md).

Thêm vai trò mới: tạo file `kebab-case.md` theo cùng khuôn (Mục tiêu / Phạm vi
quyền hạn / Việc cần làm / Bàn giao), rồi chạy `python scripts/sync-ai-config.py`
để vai trò mới cũng được sinh vào `.agents/` và `.codex/agents/*.toml`.
