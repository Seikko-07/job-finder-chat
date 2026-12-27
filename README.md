# Job Finder Chat

Ask in plain words and find remote jobs that accept people in your country. Built with [AI Connect](https://github.com/tensorpass/aiconnect).

**Try it: https://job-finder-chat.vercel.app**

A visitor gets 3 free answers a day from TensorPass's free models. After that, answers run on the visitor's own AI account, so the site owner pays nothing for them.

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
3. The server searches two public job APIs, Remotive and Himalayas, and joins the results (`lib/feed.ts`, `lib/findJobs.ts`). If one is down, the other still answers.
4. The AI answers using only the jobs the tool returned (`lib/prompt.ts`).

## A problem I solved

The search tool first had a yes/no field. A smaller free AI model sent `<value#283feabd> true` for it, so the call was refused. The tool now takes plain text only and `cleanValue` in `lib/jobs.ts` removes stray markup. Tests cover it.

## Limits

The search reads job titles and categories, not full descriptions, so check the requirements on the job page.

Jobs come from [Remotive](https://remotive.com) and [Himalayas](https://himalayas.app).
