// The MCP server: the one tool the visitor's AI can call. The jobs come in as a function, so a test can pass its own.

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { answerSearch } from './jobs.ts';
import type { Job } from './jobs.ts';

const answer = (text: string, isError = false) => ({ content: [{ type: 'text' as const, text }], isError });

export function createJobServer(loadJobs: () => Promise<Job[]>): McpServer {
  const server = new McpServer({ name: 'job-finder', version: '0.1.0' });
  server.registerTool('search_jobs', {
    title: 'Search remote jobs',
    description: 'Search current remote jobs from Remotive. Returns JSON. "matches" holds the jobs that fit. When it '
      + 'is empty, "alsoOpen" holds other jobs that accept the country but are not what the person asked for.',
    // Every field is plain text on purpose. A yes/no field failed with a smaller free model, which wrapped the value
    // in markup, so the call was refused before it reached this server. cleanValue tidies the text here instead.
    inputSchema: {
      keywords: z.string().optional().describe('The role or skill only, such as "react" or "product designer".'),
      country: z.string().optional().describe('The country the person lives in, such as "Ghana".'),
      level: z.string().optional().describe('"junior" for someone at the start of a career. Leave out for any level.'),
    },
    annotations: { readOnlyHint: true, openWorldHint: true },
  }, async (search) => {
    try {
      return answer(JSON.stringify(answerSearch(await loadJobs(), search)));
    } catch {
      return answer('The job board is not answering right now. Ask the person to try again later.', true);
    }
  });
  return server;
}
