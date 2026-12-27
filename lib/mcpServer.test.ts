import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { createJobServer } from './mcpServer.ts';
import type { Job } from './jobs.ts';

const job: Job = { id: 1, title: 'React Developer', company: 'Acme', location: 'Worldwide', pay: 'Not stated',
  posted: '2026-12-20', category: 'Software Development', url: 'https://remotive.com/remote-jobs/1' };

async function call(load: () => Promise<Job[]>, args = { keywords: 'react', country: 'Ghana' } as Record<string, string>) {
  const [a, b] = InMemoryTransport.createLinkedPair();
  const client = new Client({ name: 'test', version: '1' });
  await createJobServer(load).connect(a);
  await client.connect(b);
  const { tools } = await client.listTools();
  // A field that is not plain text broke a real free model, so none may come back.
  for (const field of Object.values(tools[0].inputSchema.properties ?? {})) {
    assert.equal((field as { type?: string }).type, 'string');
  }
  const result = await client.callTool({ name: 'search_jobs', arguments: args });
  return { isError: Boolean(result.isError), text: (result.content as { text: string }[])[0].text };
}

test('the tool returns the matching jobs', async () => {
  assert.deepEqual(JSON.parse((await call(async () => [job])).text), { matches: [job], alsoOpen: [] });
});
test('a feed that fails gives the AI a clear error', async () => {
  const result = await call(async () => { throw new Error('down'); });
  assert.equal(result.isError, true);
  assert.match(result.text, /try again later/);
});
test('values wrapped in stray markup still work', async () => {
  const wrap = (value: string) => `<value#283feabd>\n${value}`;
  const senior = { ...job, id: 2, title: 'Senior React Developer' };
  const { text } = await call(async () => [job, senior],
    { keywords: wrap('React'), country: wrap('Ghana'), level: wrap('junior') });
  assert.deepEqual(JSON.parse(text), { matches: [job], alsoOpen: [] });
});
