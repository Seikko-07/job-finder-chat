# Job Finder Chat

Ask in plain words and find remote jobs that accept people in your country. Built with [AI Connect](https://github.com/tensorpass/aiconnect), so each answer runs on the visitor's own AI account.

## Run it

You need Node.js 22.18 or later.

```bash
npm install
npm run dev
```

Open http://localhost:3000. `npm test` runs the tests.

Optional: a free AI Connect site key gives visitors a few answers without an account. Put it in a file named `.env.local`:

```
NEXT_PUBLIC_TENSORPASS_SITE_KEY=tpk_...
```

## How it works

1. The visitor asks a question in the chat (`app/JobChat.tsx`).
2. Their AI calls the `search_jobs` tool on this site's MCP server (`app/api/mcp/route.ts`, `lib/mcpServer.ts`).
3. The server searches jobs from Remotive's public API, saved for 6 hours (`lib/feed.ts`, `lib/jobs.ts`).
4. The AI answers using only the jobs the tool returned (`lib/prompt.ts`).

## Limits

The search reads job titles and categories, not full descriptions, so check the requirements on the job page.

Jobs come from [Remotive](https://remotive.com). The first version was written with help from Claude Opus 5.6.
