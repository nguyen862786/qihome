# `.claude/rules/`

Quy chuẩn bắt buộc, áp dụng như nhau cho Claude Code, Codex và Antigravity.

- `agent/multi-agent.md` — điều phối nhiều agent trên cùng repo (SSOT, phân
  vùng, giao tiếp qua file).
- `agent/token.md` — tối ưu context/token khi đọc tài liệu và điều tra.
- `code/folder-structure.md` — giới hạn 300 dòng/file, tách UI vs RPC/Backend.
- `code/naming-conventions.md` — quy ước đặt tên file, DB, TypeScript, vai trò.
- `docs/asset-placement.md` — nơi đặt hình ảnh/sơ đồ cho tài liệu.
- `docs/docs-placement.md` — chọn đúng tầng `docs/0X-...` cho từng loại tài liệu.
- `docs/roadmap-sync.md` — đồng bộ tài liệu ↔ code ↔ roadmap ↔ cấu hình đa agent.

**Sửa ở đây, không sửa trong `.agents/` hay `.codex/`** — hai thư mục đó là
bản sinh tự động (xem `.claude/rules/agent/multi-agent.md` mục 1).
