<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Environment Variables Rule
- Whenever `.env` is updated with new or changed environment variables, always update `.env.example` with the corresponding keys (without secrets).

## TickTick Timeblocking Rule
- Whenever creating or updating TickTick tasks with a duration/timeblock (`startDate != dueDate`), use TickTick's internal **API v2** (`POST https://api.ticktick.com/api/v2/batch/task` with the `t` session cookie) rather than OpenAPI v1 / MCP `update_task`, because OpenAPI v1 overwrites `startDate` to match `dueDate`.


