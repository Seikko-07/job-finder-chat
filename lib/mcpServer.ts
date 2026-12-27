// The MCP server: the one tool the visitor's AI can call. The jobs come in as a function, so a test can pass its own.

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { searchJobs } from './jobs.ts';
import type { Job } from './jobs.ts';

const answer = (text: string, isError = false) => ({ content: [{ type: 'text' as const, text }], isError });

export function createJobServer(loadJobs: () => Promise<Job[]>): McpServer {
  const server = new McpServer({ name: 'job-finder', version: '0.1.0' });
  server.registerTool('search_jobs', {
    title: 'Search remote jobs',
    description: 'Search current remote jobs from Remotive. Returns JSON with title, company, location, pay, posted '
      + 'date and url. An empty list means nothing matched: try fewer keywords.',
    inputSchema: {
      keywords: z.string().max(100).optional().describe('Role or skill words, such as "react" or "product designer".'),
      country: z.string().max(60).optional().describe('The country the person lives in, such as "Ghana".'),
      hideSenior: z.boolean().optional().describe('True for someone at the start of a career.'),
      limit: z.number().int().min(1).max(10).optional().describe('How many jobs to return. 5 if left out.'),
    },
    annotations: { readOnlyHint: true, openWorldHint: true },
  }, async (search) => {
    try {
      return answer(JSON.stringify(searchJobs(await loadJobs(), search)));
    } catch {
      return answer('The job board is not answering right now. Ask the person to try again later.', true);
    }
  });
  return server;
}
