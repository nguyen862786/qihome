# Cấu Hình Công Cụ AI Đa Agent (`ai-tool-config.md`)

Dự án **QiHome.vn** sử dụng kiến trúc **Single Source of Truth (SSOT)** từ `starter-blueprint` để đồng bộ quy tắc làm việc giữa **Claude Code**, **Codex** và **Antigravity**.

| Công cụ | Điểm vào đọc tự động | Nguồn sinh |
|---|---|---|
| **Claude Code** | `CLAUDE.md` + `.claude/**` | Nguồn gốc SSOT (sửa trực tiếp tại `.claude/`) |
| **Antigravity** | `AGENTS.md` + `.agents/rules/**` + `.agents/skills/**` | Tự sinh qua `python scripts/sync-ai-config.py` |
| **OpenAI Codex** | `AGENTS.md` + `.codex/agents/*.toml` | Tự sinh qua `python scripts/sync-ai-config.py` |

## Quy tắc vận hành

1. Khi sửa bất kỳ quy tắc, vai trò hoặc skill nào trong `.claude/`, chạy lệnh:
   ```bash
   npm run sync:ai
   ```
2. Kiểm tra tính toàn vẹn trước khi commit:
   ```bash
   python scripts/sync-ai-config.py --check
   ```
3. Git Remote chính thức: `https://github.com/nguyen862786/qihome.git` (nhánh `main` kết nối Vercel Production).
