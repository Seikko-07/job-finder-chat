// Fetches jobs from the two boards' public APIs. Remotive asks for at most 4 requests a day, so its short records are
// kept for 6 hours. A Himalayas search is kept for 1 hour.

import { unstable_cache } from 'next/cache.js';
import { findJobs } from './findJobs.ts';
import { himalayasUrl, readHimalayas } from './himalayas.ts';
import { readFeed } from './jobs.ts';
import type { JobSearch } from './jobs.ts';

const HOUR = 60 * 60;

async function getJson(url: string): Promise<unknown> {
  const response = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(15_000) });
  if (!response.ok) {
    throw new Error(`${new URL(url).host} answered ${response.status}.`);
  }
  return response.json();
}

const remotive = unstable_cache(
  async () => readFeed(await getJson('https://remotive.com/api/remote-jobs')),
  ['remotive-jobs-2'], { revalidate: 6 * HOUR },
);

// The address is the cache key, so the same search within the hour asks Himalayas once.
const himalayasPage = unstable_cache(
  async (url: string) => readHimalayas(await getJson(url)),
  ['himalayas-search'], { revalidate: HOUR },
);

export const getJobs = (search: JobSearch) => findJobs({
  remotive,
  himalayas: (wanted) => himalayasPage(himalayasUrl(wanted)),
}, search);
