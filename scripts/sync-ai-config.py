#!/usr/bin/env python3
"""
sync-ai-config.py
==================

Đọc nội dung trong `.claude/` (Single Source of Truth) và sinh ra các bản cấu
hình tương đương cho các công cụ AI agent khác:

  .claude/  ──▶  AGENTS.md            (Codex, Antigravity)
            ──▶  .agents/rules/       (Antigravity)
            ──▶  .agents/skills/      (Antigravity)
            ──▶  .codex/agents/*.toml (Codex — một file mỗi vai trò)
            ──▶  .codex/workspace-manifest.toml (metadata Workspace, chỉ để tra cứu)

`.codex/config.toml` là cấu hình THẬT của Codex Desktop/CLI: script KHÔNG ghi và
KHÔNG dọn file đó (bảng [project]/[agents]/[rules] tự đặt trong đó làm Codex Desktop
báo lỗi). Riêng bản config.toml cũ do chính script này sinh sẽ được xoá một lần.

KHÔNG sửa tay AGENTS.md, .agents/, các file TỰ SINH trong .codex/ — mọi thay đổi
đi qua `.claude/` rồi chạy lại script. Xem `.claude/rules/agent/multi-agent.md`.
Trên Windows nên chạy với UTF-8:  $env:PYTHONUTF8 = "1"; python scripts/sync-ai-config.py

Usage:
    python scripts/sync-ai-config.py [--check]

    --check   Không ghi file; chỉ báo lỗi (exit code != 0) nếu output sẽ khác
              với những gì đang có trên đĩa. Dùng trong CI để phát hiện
              trường hợp `.claude/` đã sửa mà quên chạy sync.
"""

from __future__ import annotations

import argparse
import re
import sys
from dataclasses import dataclass, field
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CLAUDE_DIR = ROOT / ".claude"
AGENTS_OUT_DIR = ROOT / ".agents"
CODEX_OUT_DIR = ROOT / ".codex"
AGENTS_MD_PATH = ROOT / "AGENTS.md"
CODEX_MANIFEST_PATH = CODEX_OUT_DIR / "workspace-manifest.toml"
# Cấu hình thật của Codex — không bao giờ ghi/dọn; chỉ xoá bản cũ do script này sinh.
CODEX_USER_CONFIG = CODEX_OUT_DIR / "config.toml"
LEGACY_CONFIG_MARKER = "TỰ SINH bởi scripts/sync-ai-config.py"

SYNC_BEGIN = "<!-- SYNC:BEGIN -->"
SYNC_END = "<!-- SYNC:END -->"


# ── Thu thập dữ liệu nguồn từ .claude/ ──────────────────────────

@dataclass
class SourceDoc:
    """Một file Markdown nguồn trong .claude/, kèm metadata suy ra từ đường dẫn."""
    rel_path: Path
    content: str

    @property
    def slug(self) -> str:
        return self.rel_path.stem

    @property
    def title(self) -> str:
        # Dòng tiêu đề đầu tiên dạng "# ..." nếu có, không thì dùng slug.
        for line in self.content.splitlines():
            line = line.strip()
            if line.startswith("# "):
                return line[2:].strip()
        return self.slug.replace("-", " ").title()


@dataclass
class ClaudeConfig:
    rules: list[SourceDoc] = field(default_factory=list)
    agents: list[SourceDoc] = field(default_factory=list)
    commands: list[SourceDoc] = field(default_factory=list)
    hooks: list[SourceDoc] = field(default_factory=list)
    policies: list[SourceDoc] = field(default_factory=list)
    skills: list[SourceDoc] = field(default_factory=list)
    references: list[SourceDoc] = field(default_factory=list)


def _load_docs(dir_path: Path) -> list[SourceDoc]:
    if not dir_path.exists():
        return []
    return [
        SourceDoc(rel_path=p.relative_to(dir_path), content=p.read_text(encoding="utf-8"))
        for p in sorted(dir_path.rglob("*.md")) if p.name.upper() != "README.MD"
    ]


def load_claude_config() -> ClaudeConfig:
    if not CLAUDE_DIR.exists():
        raise SystemExit(f"Không tìm thấy thư mục nguồn sự thật: {CLAUDE_DIR}")
    kinds = ("rules", "agents", "commands", "hooks", "policies", "skills", "references")
    return ClaudeConfig(**{k: _load_docs(CLAUDE_DIR / k) for k in kinds})


# ── Sinh nội dung ───────────────────────────────────────────────

def render_agents_md_body(cfg: ClaudeConfig) -> str:
    lines = [
        "## Nguồn sự thật: `.claude/`", "",
        "Mọi quy tắc, vai trò, policy dưới đây được đọc trực tiếp từ `.claude/` "
        "— sửa ở đó, không sửa ở đây.", "",
    ]
    sections = [  # (tiêu đề, danh sách, cách hiển thị 1 dòng, dòng khi rỗng)
        ("Vai trò agent (`.claude/agents/`)", cfg.agents,
         lambda d: f"- **{d.title}** — `.claude/agents/{d.rel_path}`", "_(chưa có vai trò nào được định nghĩa)_"),
        ("Quy tắc bắt buộc (`.claude/rules/`)", cfg.rules,
         lambda d: f"- `{d.rel_path}` — {d.title}", "_(chưa có quy tắc nào)_"),
        ("Chính sách bắt buộc (`.claude/policies/`)", cfg.policies,
         lambda d: f"- `{d.rel_path}` — {d.title}", "_(chưa có policy nào)_"),
        ("Lệnh dùng chung (`.claude/commands/`)", cfg.commands,
         lambda d: f"- `/{d.slug}` — xem `.claude/commands/{d.rel_path}`", "_(chưa có command nào)_"),
        ("Skill (`.claude/skills/`)", cfg.skills,
         lambda d: f"- `{d.rel_path}` — {d.title}", "_(chưa có skill nào)_"),
    ]
    for title, docs, fmt, empty in sections:
        lines += [f"## {title}", ""] + ([fmt(d) for d in docs] or [empty]) + [""]
    return "\n".join(lines).rstrip() + "\n"


def render_agents_md(cfg: ClaudeConfig) -> str:
    """Cập nhật vùng SYNC:BEGIN...SYNC:END trong AGENTS.md hiện có (nếu có),
    hoặc tạo file mới nếu chưa tồn tại."""
    body = render_agents_md_body(cfg)
    block = f"{SYNC_BEGIN}\n{body}{SYNC_END}"

    if AGENTS_MD_PATH.exists():
        current = AGENTS_MD_PATH.read_text(encoding="utf-8")
        pattern = re.compile(
            re.escape(SYNC_BEGIN) + r".*?" + re.escape(SYNC_END), re.DOTALL
        )
        if pattern.search(current):
            return pattern.sub(lambda _: block, current)
        # Không có marker sẵn — gắn thêm vào cuối file.
        return current.rstrip() + "\n\n" + block + "\n"

    header = (
        "# AGENTS.md — ⚠️ FILE TỰ SINH, KHÔNG SỬA TAY\n\n"
        "> Sinh tự động bởi `scripts/sync-ai-config.py` từ `.claude/`. "
        "Sửa nội dung trong `.claude/` rồi chạy lại script, đừng sửa file này.\n\n"
    )
    return header + block + "\n"


def render_agent_toml(doc: SourceDoc) -> str:
    """Chuyển một file vai trò .claude/agents/<slug>.md thành .codex/agents/<slug>.toml."""
    # Thoát các ký tự đặc biệt cho TOML basic string (dùng triple-quote để đơn giản).
    body = doc.content.replace('"""', '\\"\\"\\"')
    return (
        f'# ⚠️ TỰ SINH từ .claude/agents/{doc.rel_path} — không sửa tay.\n'
        f'# Chạy `python scripts/sync-ai-config.py` để cập nhật sau khi sửa nguồn.\n\n'
        f'name = "{doc.slug}"\n'
        f'source = ".claude/agents/{doc.rel_path.as_posix()}"\n\n'
        f'instructions = """\n{body.rstrip()}\n"""\n'
    )


def render_codex_manifest(cfg: ClaudeConfig) -> str:
    """Metadata Workspace cho người/agent tra cứu — Codex KHÔNG đọc file này."""
    agent_refs = ", ".join(f'"{doc.slug}"' for doc in cfg.agents)
    rule_paths = "\n".join(
        f'  "{doc.rel_path.as_posix()}",' for doc in cfg.rules
    )
    return (
        "# ⚠️ TỰ SINH bởi scripts/sync-ai-config.py từ .claude/ — không sửa tay.\n"
        "# Manifest tra cứu (không phải cấu hình Codex). Cấu hình thật: .codex/config.toml.\n\n"
        '[project]\n'
        f'agents_entrypoint = "AGENTS.md"\n\n'
        "[agents]\n"
        f"available = [{agent_refs}]\n\n"
        "[rules]\n"
        "source_dir = \".claude/rules\"\n"
        "files = [\n"
        f"{rule_paths}\n"
        "]\n"
    )


def render_agents_copy(kind: str, doc: SourceDoc) -> str:
    """Bản chép .claude/<kind>/<file> sang .agents/<kind>/ (kind = rules | skills)."""
    return (
        f"<!-- ⚠️ TỰ SINH từ .claude/{kind}/{doc.rel_path} — không sửa tay. -->\n"
        f"<!-- Chạy `python scripts/sync-ai-config.py` để cập nhật sau khi sửa nguồn. -->\n\n"
        f"{doc.content}"
    )


# ── Ghi / so sánh file ──────────────────────────────────────────

@dataclass
class PlannedWrite:
    path: Path
    content: str


def plan_writes(cfg: ClaudeConfig) -> list[PlannedWrite]:
    writes = [PlannedWrite(AGENTS_MD_PATH, render_agents_md(cfg))]
    for kind, docs in (("rules", cfg.rules), ("skills", cfg.skills)):
        writes += [PlannedWrite(AGENTS_OUT_DIR / kind / d.rel_path, render_agents_copy(kind, d)) for d in docs]
    writes += [PlannedWrite(CODEX_OUT_DIR / "agents" / f"{d.slug}.toml", render_agent_toml(d)) for d in cfg.agents]
    writes.append(PlannedWrite(CODEX_MANIFEST_PATH, render_codex_manifest(cfg)))
    return writes


def existing_generated_files() -> set[Path]:
    """Toàn bộ file hiện có trong .agents/ và .codex/ (để dọn file mồ côi)."""
    found: set[Path] = set()
    for base in (AGENTS_OUT_DIR, CODEX_OUT_DIR):
        if base.exists():
            found.update(p for p in base.rglob("*") if p.is_file())
    found.discard(CODEX_USER_CONFIG)  # cấu hình thật của Codex — không dọn
    return found


def legacy_codex_config() -> Path | None:
    """config.toml cũ do script này sinh (có bảng tự định nghĩa gây lỗi Codex Desktop)."""
    if not CODEX_USER_CONFIG.exists():
        return None
    head = CODEX_USER_CONFIG.read_text(encoding="utf-8", errors="replace")[:300]
    return CODEX_USER_CONFIG if LEGACY_CONFIG_MARKER in head else None


def apply_writes(writes: list[PlannedWrite], check_only: bool) -> bool:
    """Trả về True nếu mọi thứ đã khớp (hoặc đã ghi thành công); False nếu
    --check phát hiện khác biệt."""
    planned_paths = {w.path for w in writes}
    stale = existing_generated_files() - planned_paths
    changed = False
    for write in writes:
        current = write.path.read_text(encoding="utf-8") if write.path.exists() else None
        if current == write.content:
            continue
        changed = True
        if check_only:
            print(f"[DIFF] {write.path.relative_to(ROOT)} cần cập nhật")
            continue
        write.path.parent.mkdir(parents=True, exist_ok=True)
        write.path.write_text(write.content, encoding="utf-8")
        print(f"[WRITE] {write.path.relative_to(ROOT)}")

    legacy = legacy_codex_config()
    if legacy is not None:
        changed = True
        if check_only:
            print(f"[STALE] {legacy.relative_to(ROOT)} là bản tự sinh cũ, cần xoá")
        else:
            legacy.unlink()
            print(f"[REMOVE] {legacy.relative_to(ROOT)} (bản tự sinh cũ — gây lỗi Codex Desktop)")

    for path in sorted(stale):
        changed = True
        if check_only:
            print(f"[STALE] {path.relative_to(ROOT)} không còn nguồn tương ứng")
            continue
        path.unlink()
        print(f"[REMOVE] {path.relative_to(ROOT)} (không còn nguồn tương ứng trong .claude/)")

    return not changed if check_only else True


# ── Entry point ─────────────────────────────────────────────────

def main() -> int:
    for stream in (sys.stdout, sys.stderr):  # tránh UnicodeEncodeError trên console cp1252
        if hasattr(stream, "reconfigure"):
            stream.reconfigure(encoding="utf-8", errors="replace")
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true",
                        help="Chỉ kiểm tra, không ghi file. Exit code != 0 nếu .agents//.codex/ lệch với .claude/.")
    args = parser.parse_args()

    cfg = load_claude_config()
    ok = apply_writes(plan_writes(cfg), check_only=args.check)

    if args.check:
        if ok:
            print("OK — .agents/, .codex/, AGENTS.md đã đồng bộ với .claude/.")
            return 0
        print("LỆCH — .claude/ đã thay đổi nhưng chưa chạy "
              "`python scripts/sync-ai-config.py`. Chạy lại script rồi commit.")
        return 1

    print(
        f"\nĐã đồng bộ {len(cfg.agents)} vai trò, {len(cfg.rules)} quy tắc, "
        f"{len(cfg.policies)} policy, {len(cfg.commands)} command, "
        f"{len(cfg.skills)} skill từ .claude/ sang AGENTS.md / .agents/ / .codex/."
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
