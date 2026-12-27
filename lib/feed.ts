// Fetches the jobs from Remotive's public API. Remotive asks for at most 4 requests a day, so the short records are
// kept for 6 hours. JOBS_FEED_URL points the app at another address for a test.

import { unstable_cache } from 'next/cache.js';
import { readFeed } from './jobs.ts';

const FEED_URL = process.env.JOBS_FEED_URL ?? 'https://remotive.com/api/remote-jobs';
const SIX_HOURS = 6 * 60 * 60;

export const getJobs = unstable_cache(async () => {
  const response = await fetch(FEED_URL, { cache: 'no-store', signal: AbortSignal.timeout(20_000) });
  if (!response.ok) {
    throw new Error(`The job feed answered ${response.status}.`);
  }
  return readFeed(await response.json());
}, ['remotive-jobs'], { revalidate: SIX_HOURS });
