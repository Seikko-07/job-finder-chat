// The address the chat calls. It is stateless: each request gets its own server and transport.

import {
  WebStandardStreamableHTTPServerTransport,
} from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js';
import { getJobs } from '../../../lib/feed.ts';
import { createJobServer } from '../../../lib/mcpServer.ts';

export async function POST(request: Request): Promise<Response> {
  const transport = new WebStandardStreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    maxRequestBodySize: 16_384,
  });
  await createJobServer(getJobs).connect(transport);
  return transport.handleRequest(request);
}

const notAllowed = () => Response.json({ error: 'Method not allowed' }, { status: 405, headers: { Allow: 'POST' } });

export const GET = notAllowed;
export const DELETE = notAllowed;
