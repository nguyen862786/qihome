<!-- ⚠️ TỰ SINH từ .claude/skills/new-feature-rollout.md — không sửa tay. -->
<!-- Chạy `python scripts/sync-ai-config.py` để cập nhật sau khi sửa nguồn. -->

# Skill: Rollout tính năng mới (end-to-end)

**Dùng khi:** cần đưa một tính năng mới từ ý tưởng tới production, đi qua đủ
các vai trò trong `.claude/agents/`.

## Input cần có

- Mô tả ngắn tính năng, nhóm người dùng liên quan (xem `CLAUDE.md` mục 0).
- Phase hiện tại trong `.claude/plans/` mà tính năng này thuộc về.

## Các bước

1. **PM** (`.claude/agents/project-manager.md`): viết đặc tả vào
   `docs/03-san-pham/`, xác nhận thuộc Phase đang active.
2. **Kỹ sư** (`software-engineer.md`): tra `FEATURES_AND_API.md`, phân định
   UI vs nghiệp vụ lõi, viết code + migration mới (nếu cần), cập nhật
   `FEATURES_AND_API.md`/`DATABASE_SCHEMA.md`.
3. **QA** (`qa-test-engineer.md`): kiểm thử theo checklist trong file vai trò,
   xác nhận RLS/quyền đúng, báo lỗi về lại kỹ sư nếu có.
4. **DevOps** (`devops-engineer.md`): chuẩn bị deploy theo thứ tự an toàn
   (code đọc được dữ liệu cũ+mới trước, migration sau), xác nhận secrets đúng
   chỗ.
5. Sau khi deploy: PM viết bàn giao vào `docs/handoff/` nếu đây là mốc kết
   thúc một phần Phase; ghi `docs/99-ghi-chu/CHANGELOG.md`.

## Kết quả đầu ra mong đợi

- Code đã merge, build sạch, test pass.
- `FEATURES_AND_API.md`, `DATABASE_SCHEMA.md` khớp với code thật.
- `CHANGELOG.md` có dòng mới; `decisions-log.md` có quyết định đáng chú ý (nếu có).

## Kiểm chứng

- Chạy lại `python scripts/sync-ai-config.py` nếu bước nào động vào `.claude/`.
- Đối chiếu checklist trong `qa-test-engineer.md` đã tick đủ.
