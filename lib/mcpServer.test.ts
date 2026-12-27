import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { createJobServer } from './mcpServer.ts';
import type { Job } from './jobs.ts';

const job: Job = { id: 1, title: 'React Developer', company: 'Acme', location: 'Worldwide', pay: 'Not stated',
  posted: '2026-12-20', category: 'Software Development', url: 'https://remotive.com/remote-jobs/1' };

async function call(load: () => Promise<Job[]>) {
  const [a, b] = InMemoryTransport.createLinkedPair();
  const client = new Client({ name: 'test', version: '1' });
  await createJobServer(load).connect(a);
  await client.connect(b);
  const result = await client.callTool({ name: 'search_jobs', arguments: { keywords: 'react', country: 'Ghana' } });
  return { isError: Boolean(result.isError), text: (result.content as { text: string }[])[0].text };
}

test('the tool returns the matching jobs', async () => {
  assert.deepEqual(JSON.parse((await call(async () => [job])).text), [job]);
});
test('a feed that fails gives the AI a clear error', async () => {
  const result = await call(async () => { throw new Error('down'); });
  assert.equal(result.isError, true);
  assert.match(result.text, /try again later/);
});
