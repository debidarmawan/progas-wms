<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# progas-wms — Agent Notes

Frontend dashboard for Progas WMS (cylinder gas warehouse management). Next.js 16.2.6 (App Router), React 19.2, Tailwind v4.

## Project rules (read before coding)

The authoritative rules live in `.clinerules/` (Cline reads this directory natively). They are mirrored under `.agents/` for other AI agents/tools:

- `.clinerules/coding.md` — Coding standards (structure, list-page pattern, API/errors, UI/styling, naming, types, auth).
- `.clinerules/testing.md` — Test requirements (current gates, manual checklist, recommended setup).
- `.clinerules/architecture.md` — Structural decisions (App Router, data flow, auth/proxy, navigation, extension checklist).
- `.clinerules/ponytail.md` — Scope discipline: smallest complete change, no unrequested code.
- `.clinerules/caveman.md` — Reply style: ultra-compressed caveman phrasing in prose; code blocks stay unchanged.

When you change a rule, edit the file in `.clinerules/` (the `.agents/` copies are symlinks to it).

**Read `../progas-docs/` before making non-trivial changes.** It has the full architecture, module inventory, and business flow so you don't need to explore the whole workspace to get oriented:

- `../progas-docs/01-architecture.md` — frontend page structure, `usePaginatedList` pattern, `apiRequest` client behavior (auto token refresh)
- `../progas-docs/02-modules-api.md` — every backend module/endpoint this app consumes, and current sidebar navigation
- `../progas-docs/03-business-flow.md` — current (as-is) business flow, including the cylinder status lifecycle
- `../progas-docs/04-roadmap.md` — planned PO → SO → DO → Trip flow (NOT yet implemented in the UI)

## Critical facts (avoid re-deriving these by exploring)

- Sales flow today: the "Surat Jalan" (Delivery Order) page creates a DO directly from scanned barcodes — there is NO PO or Sales Order page yet. Don't assume they exist.
- Almost every list page follows the same pattern: `useState` for search/filters → `useCallback` fetcher → `usePaginatedList(fetcher, search, extraParams?)` → `DataTable`. Follow this pattern for new list pages instead of inventing a new one.
- Auth token lives in cookies (`lib/auth/session.ts`); `lib/api/client.ts` auto-refreshes on 401 and redirects to `/login` if refresh fails — don't add manual token handling in page components.

## Business flow changes

Any change to sales/delivery business logic or navigation structure MUST be reflected in `../progas-docs/03-business-flow.md` and `../progas-docs/02-modules-api.md`, and logged in `../progas-docs/CHANGELOG.md`.

<!-- antislop:start -->
## antislop
For UI, copy, people, mobile layout, code comments, or a pixel clone from a reference, read these installed skill files directly (use these paths even if a same-named global skill exists):
- Core filter, UI, copy, or code comments: `antislop`: `.agents/skills/antislop/SKILL.md`
- UI / visual: `antislop-ui`: `.agents/skills/antislop-ui/SKILL.md`
- Mobile / responsive: `antislop-layoutmobile`: `.agents/skills/antislop-layoutmobile/SKILL.md`
- Code comments: `antislop-code`: `.agents/skills/antislop-code/SKILL.md`
- Pixel clone or measured design spec: `antislop-pixel`: `.agents/skills/antislop-pixel/SKILL.md`
- Copy & text: `antislop-copywriting`: `.agents/skills/antislop-copywriting/SKILL.md`
- People: `antislop-human`: `.agents/skills/antislop-human/SKILL.md`
Before starting UI, web, copy, or code comment work, follow the core's "Two Usage Modes" section in strict order: explicit session instruction first, then global preference, then ask. A session instruction always wins. For a resolved mode, say `antislop active: <mode> (session override).` or `antislop active: <mode> (global preference).` once before presenting findings or making edits, using the actual mode and source. Acknowledging the user's request without naming the source does not replace this notice. For a task with no UI, copy, interface, or comment surface, do not load or apply antislop and do not ask the mode question.
Only an explicit choice of antislop during or after selects a session mode. A request to review, audit, or avoid file edits does not select a mode; read the global preference in that case. Another skill's mode does not select antislop's mode.
If the mode is unresolved, ask during/after and end the response; wait for the answer before any UI review, planning, or concept. For read-only tasks, put the active-mode notice only at the start of the final answer, never in progress messages. For editing tasks, announce before the first edit and omit it from the final answer.
To update antislop later: `npx antislop-ai --update`, or run `npx antislop-ai` and pick Overwrite them.
<!-- antislop:end -->
