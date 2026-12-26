# `.claude/` — Nguồn Sự Thật Duy Nhất (Single Source of Truth)

Mọi quy tắc, vai trò agent, policy, hook, skill, tham chiếu nghiệp vụ dùng
chung giữa **Claude Code**, **Codex** và **Antigravity** sống ở đây và **chỉ
được sửa ở đây**.

```
.claude/
├── rules/         # Quy chuẩn bắt buộc — xem rules/README.md
├── agents/        # Vai trò: project-manager, software-engineer, qa-test-engineer, devops-engineer
├── commands/      # Slash-command dùng chung giữa các agent
├── hooks/         # Hook chạy quanh tool-call (pre/post)
├── policies/      # Chính sách bắt buộc (an toàn, phạm vi, phê duyệt)
├── skills/        # Quy trình đóng gói, tái sử dụng được
├── references/    # Tra cứu nghiệp vụ: công thức tiền, thuế, quy tắc đặc thù ngành
└── plans/         # Kế hoạch theo Phase: phase-1-*.md, phase-2-*.md...
```

## Vì sao SSOT quan trọng

Ba công cụ AI agent khác nhau (Claude Code, Codex, Antigravity) đọc cấu hình
theo quy ước khác nhau — `CLAUDE.md`, `AGENTS.md`, `.codex/*.toml`. Nếu mỗi
công cụ có một bộ luật riêng được viết tay, chúng **sẽ drift** (lệch nhau) sau
vài lần sửa. Giải pháp: viết luật **một lần** ở `.claude/`, rồi sinh tự động
các định dạng còn lại bằng [`scripts/sync-ai-config.py`](../scripts/sync-ai-config.py).

## Quy trình thay đổi

1. Sửa file trong `.claude/rules/`, `.claude/agents/`, `.claude/policies/`,
   `.claude/skills/`, `.claude/commands/`, hoặc `.claude/hooks/`.
2. Chạy:
   ```bash
   python scripts/sync-ai-config.py
   ```
3. Kiểm tra `AGENTS.md`, `.agents/`, `.codex/` đã cập nhật đúng.
4. Commit tất cả cùng lúc (file nguồn trong `.claude/` + file sinh ra).

**Không bao giờ sửa tay** `AGENTS.md`, `.agents/`, hoặc `.codex/` — xem
[`rules/agent/multi-agent.md`](rules/agent/multi-agent.md).
