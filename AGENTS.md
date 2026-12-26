<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

<!-- SYNC:BEGIN -->
## Nguồn sự thật: `.claude/`

Mọi quy tắc, vai trò, policy dưới đây được đọc trực tiếp từ `.claude/` — sửa ở đó, không sửa ở đây.

## Vai trò agent (`.claude/agents/`)

- **Vai trò: DevOps Engineer** — `.claude/agents/devops-engineer.md`
- **Vai trò: Project Manager (PM)** — `.claude/agents/project-manager.md`
- **Vai trò: QA / Test Engineer** — `.claude/agents/qa-test-engineer.md`
- **Vai trò: Software Engineer** — `.claude/agents/software-engineer.md`

## Quy tắc bắt buộc (`.claude/rules/`)

- `agent\multi-agent.md` — Quy tắc điều phối Multi-Agent (Claude Code / Codex / Antigravity)
- `agent\token.md` — Quy tắc tối ưu Context & Token
- `code\folder-structure.md` — Quy tắc cấu trúc thư mục — Modular Single-Repo Next.js + Supabase (`QiHome.vn`)
- `code\naming-conventions.md` — Quy tắc đặt tên
- `docs\asset-placement.md` — Quy tắc đặt tài sản (asset) tài liệu
- `docs\docs-placement.md` — Quy tắc đặt tài liệu vào đúng tầng `docs/`
- `docs\roadmap-sync.md` — Quy tắc đồng bộ tài liệu ↔ roadmap/code tự động

## Chính sách bắt buộc (`.claude/policies/`)

- `approval-required.md` — Policy: Thao tác cần phê duyệt người thật

## Lệnh dùng chung (`.claude/commands/`)

- `/sync-docs` — xem `.claude/commands/sync-docs.md`

## Skill (`.claude/skills/`)

- `design-taste-frontend\references\backgrounds.md` — Backgrounds
- `design-taste-frontend\references\cards.md` — Cards
- `design-taste-frontend\references\copy-moves.md` — Copy moves
- `design-taste-frontend\references\copy-registers.md` — Copy registers
- `design-taste-frontend\references\copy-tells.md` — Copy tells
- `design-taste-frontend\references\copy-voice.md` — Copy voice
- `design-taste-frontend\references\copy.md` — Copy
- `design-taste-frontend\references\diagrams.md` — Diagrams
- `design-taste-frontend\references\effects-creative.md` — Effects beyond backgrounds
- `design-taste-frontend\references\effects-objects.md` — Objects and prints (`assets/objects`)
- `design-taste-frontend\references\effects-usage.md` — Effects usage
- `design-taste-frontend\references\gate.md` — The finish gate
- `design-taste-frontend\references\icons.md` — Icons
- `design-taste-frontend\references\layout-v4.md` — Layout: one section per screen, equal edges, heroes, type
- `design-taste-frontend\references\moments.md` — Moments
- `design-taste-frontend\references\motion.md` — Motion
- `design-taste-frontend\references\perf.md` — Performance budget
- `design-taste-frontend\references\photos.md` — Photographs
- `design-taste-frontend\references\scenes.md` — Big scenes
- `design-taste-frontend\references\sections-library.md` — Section library
- `design-taste-frontend\references\sections.md` — Sections
- `design-taste-frontend\references\system.md` — System
- `design-taste-frontend\SKILL.md` — tasteskill 2.5
- `hallmark\references\anatomy.md` — Anatomy
- `hallmark\references\brand-truth.md` — Brand truth: never theme a real brand from memory
- `hallmark\references\comp.md` — Comp before build: composing in pixels before composing in CSS
- `hallmark\references\craft.md` — Craft
- `hallmark\references\dark-mode.md` — Dark mode: parity, never inversion
- `hallmark\references\data-viz.md` — Data viz: charts that read as set, not generated
- `hallmark\references\design-md.md` — design.md: the locked system
- `hallmark\references\direction.md` — Custom: a page of its own
- `hallmark\references\export-formats.md` — Export formats
- `hallmark\references\flow.md` — Flow branches
- `hallmark\references\fonts.md` — Fonts
- `hallmark\references\gates.md` — Gates
- `hallmark\references\genres\atmospheric.md` — Genre: atmospheric
- `hallmark\references\genres\editorial.md` — Genre: editorial (the default)
- `hallmark\references\genres\modern-minimal.md` — Genre: modern-minimal
- `hallmark\references\genres\playful.md` — Genre: playful
- `hallmark\references\imagery.md` — Imagery
- `hallmark\references\interaction-and-states.md` — Interaction and states
- `hallmark\references\layout.md` — Layout
- `hallmark\references\macrostructures\01-bento-grid.md` — 01 Bento Grid
- `hallmark\references\macrostructures\02-long-document.md` — 02 Long Document
- `hallmark\references\macrostructures\03-marquee-hero.md` — 03 Marquee Hero
- `hallmark\references\macrostructures\04-stat-led.md` — 04 Stat Led
- `hallmark\references\macrostructures\05-workbench.md` — 05 Workbench
- `hallmark\references\macrostructures\06-conversational-faq.md` — 06 Conversational Faq
- `hallmark\references\macrostructures\07-manifesto.md` — 07 Manifesto
- `hallmark\references\macrostructures\08-photographic.md` — 08 Photographic
- `hallmark\references\macrostructures\09-quote-led.md` — 09 Quote Led
- `hallmark\references\macrostructures\10-specimen.md` — 10 Specimen
- `hallmark\references\macrostructures\11-catalogue.md` — 11 Catalogue
- `hallmark\references\macrostructures\12-letter.md` — 12 Letter
- `hallmark\references\macrostructures\13-index-first.md` — 13 Index First
- `hallmark\references\macrostructures\14-narrative-workflow.md` — 14 Narrative Workflow
- `hallmark\references\macrostructures\15-split-studio.md` — 15 Split Studio
- `hallmark\references\macrostructures\16-feature-stack.md` — 16 Feature Stack
- `hallmark\references\macrostructures\17-type-specimen.md` — 17 Type Specimen
- `hallmark\references\macrostructures\18-portfolio-grid.md` — 18 Portfolio Grid
- `hallmark\references\macrostructures\19-map-diagram.md` — 19 Map Diagram
- `hallmark\references\macrostructures\20-ecosystem-index.md` — 20 Ecosystem Index
- `hallmark\references\macrostructures\21-component-playground.md` — 21 Component Playground
- `hallmark\references\macrostructures.md` — Macrostructures
- `hallmark\references\microinteractions.md` — Microinteractions
- `hallmark\references\patterns.md` — Patterns
- `hallmark\references\redesign.md` — Redesign
- `hallmark\references\responsive.md` — Responsive
- `hallmark\references\review-finish.md` — Finish review
- `hallmark\references\review-hero.md` — Hero review
- `hallmark\references\scroll-choreography.md` — Scroll choreography: the one earned pattern
- `hallmark\references\texture.md` — Texture and print artifacts: a budgeted vocabulary
- `hallmark\references\themes\almanac.md` — Almanac
- `hallmark\references\themes\arcade.md` — Arcade
- `hallmark\references\themes\atelier.md` — Atelier
- `hallmark\references\themes\bloom.md` — Bloom
- `hallmark\references\themes\blueprint.md` — Blueprint
- `hallmark\references\themes\broadside.md` — Broadside
- `hallmark\references\themes\brutal.md` — Brutal
- `hallmark\references\themes\carnival.md` — Carnival
- `hallmark\references\themes\cobalt.md` — Cobalt
- `hallmark\references\themes\console.md` — Console
- `hallmark\references\themes\coral.md` — Coral
- `hallmark\references\themes\darkroom.md` — Darkroom
- `hallmark\references\themes\dose.md` — Dose
- `hallmark\references\themes\dusk.md` — Dusk
- `hallmark\references\themes\editorial.md` — Editorial
- `hallmark\references\themes\formwork.md` — Formwork
- `hallmark\references\themes\furrow.md` — Furrow
- `hallmark\references\themes\garden.md` — Garden
- `hallmark\references\themes\grid.md` — Grid
- `hallmark\references\themes\halftone.md` — Halftone
- `hallmark\references\themes\hedgerow.md` — Hedgerow
- `hallmark\references\themes\hum.md` — Hum
- `hallmark\references\themes\ink.md` — Ink
- `hallmark\references\themes\kiln.md` — Kiln
- `hallmark\references\themes\loom.md` — Loom
- `hallmark\references\themes\lumen.md` — Lumen
- `hallmark\references\themes\manifesto.md` — Manifesto
- `hallmark\references\themes\midnight.md` — Midnight
- `hallmark\references\themes\newsprint.md` — Newsprint
- `hallmark\references\themes\overprint.md` — Overprint
- `hallmark\references\themes\pasteup.md` — Paste-up
- `hallmark\references\themes\piste.md` — Piste
- `hallmark\references\themes\refract.md` — Refract
- `hallmark\references\themes\ribbon.md` — Ribbon
- `hallmark\references\themes\rim.md` — Rim
- `hallmark\references\themes\riso.md` — Riso
- `hallmark\references\themes\solstice.md` — Solstice
- `hallmark\references\themes\specimen.md` — Specimen
- `hallmark\references\themes\spore.md` — Spore
- `hallmark\references\themes\sport.md` — Sport
- `hallmark\references\themes\squeeze.md` — Squeeze
- `hallmark\references\themes\sticker.md` — Sticker
- `hallmark\references\themes\studio.md` — Studio
- `hallmark\references\themes\terminal.md` — Terminal
- `hallmark\references\themes\terrazzo.md` — Terrazzo
- `hallmark\references\themes\ultraviolet.md` — Ultraviolet
- `hallmark\references\themes\vantage.md` — Vantage
- `hallmark\references\themes\vellum.md` — Vellum
- `hallmark\references\themes\wayfind.md` — Wayfind
- `hallmark\references\themes\werkstatt.md` — Werkstatt
- `hallmark\SKILL.md` — Hallmark
- `logo-design\references\color.md` — Colour
- `logo-design\references\critique.md` — Critiquing a Logo
- `logo-design\references\discovery-brief.md` — Discovery & the Design Brief
- `logo-design\references\identity-system.md` — From Logo to Identity System
- `logo-design\references\library-guide.md` — The Reference Library — Guide & Insights
- `logo-design\references\mark-types.md` — Mark Types — What to Choose and When
- `logo-design\references\presentation-delivery.md` — Presentation, Feedback & Delivery
- `logo-design\references\principles.md` — Logo Design Principles
- `logo-design\references\process.md` — The Design Process in Detail
- `logo-design\references\redesign.md` — Redesign, Refresh & Rebrand
- `logo-design\references\svg-construction.md` — Building Logos in SVG
- `logo-design\references\testing-checklist.md` — Testing Checklist
- `logo-design\references\typography.md` — Typography for Logos
- `logo-design\references\visual-techniques.md` — Visual Techniques & Optical Corrections
- `logo-design\SKILL.md` — Logo Design
- `logo-design\templates\brand-guidelines-template.md` — <Brand> — Logo Guidelines (compact)
- `new-feature-rollout.md` — Skill: Rollout tính năng mới (end-to-end)
- `unslop\references\cjk.md` — Korean, Japanese and Chinese
- `unslop\references\effects.md` — Effects
- `unslop\references\refs.md` — References
- `unslop\references\rtl.md` — Right to left
- `unslop\references\signs.md` — Signs of slop
- `unslop\references\tokens.md` — Tokens
- `unslop\references\visuals.md` — Visuals
- `unslop\SKILL.md` — Unslop
<!-- SYNC:END -->
