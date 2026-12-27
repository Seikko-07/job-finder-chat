// Asks both job boards and joins their answers. If one board is down, the other still answers. The boards come in as
// functions, so a test can pass its own.

import { searchJobs } from './jobs.ts';
import type { Job, JobAnswer, JobSearch } from './jobs.ts';

export interface JobBoards {
  // Every current Remotive job, searched here.
  remotive: () => Promise<Job[]>;
  // Himalayas searches on its own side, and has already checked the country and the level.
  himalayas: (search: JobSearch) => Promise<Job[]>;
}

const sameJob = (job: Job) => `${job.title}|${job.company}`.toLowerCase();

export async function findJobs(boards: JobBoards, search: JobSearch): Promise<JobAnswer> {
  const limit = search.limit ?? 5;
  const [remotive, himalayas] = await Promise.allSettled([boards.remotive(), boards.himalayas(search)]);
  if (remotive.status === 'rejected' && himalayas.status === 'rejected') {
    throw new AggregateError([remotive.reason, himalayas.reason], 'No job board answered.');
  }
  for (const board of [remotive, himalayas]) {
    if (board.status === 'rejected') {
      console.error(board.reason);
    }
  }
  const all = remotive.status === 'fulfilled' ? remotive.value : [];
  const found = himalayas.status === 'fulfilled' ? himalayas.value : [];
  // The title check also drops a "Senior" or "Chief" job that a company filed under a lower level.
  const suitable = searchJobs(found, { hideSenior: search.hideSenior, limit: found.length });
  const order = new Map(found.map((job, index) => [job.id, index]));
  suitable.sort((a, b) => order.get(a.id)! - order.get(b.id)!);

  const seen = new Set<string>();
  const matches = [...searchJobs(all, { ...search, limit: 2 }), ...suitable].filter((job) => {
    const key = sameJob(job);
    return !seen.has(key) && Boolean(seen.add(key));
  }).slice(0, limit);
  const alsoOpen = matches.length === 0 ? searchJobs(all, { ...search, keywords: '', limit: 3 }) : [];
  return { matches, alsoOpen };
}
