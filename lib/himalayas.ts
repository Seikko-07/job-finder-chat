// Himalayas' public job search: the address to ask, and a reader that turns its answer into short job records.
// Nothing here touches the network. The rules of their API: https://himalayas.app/api

import { roleWords } from './jobs.ts';
import type { Job, JobSearch } from './jobs.ts';

const SEARCH_URL = 'https://himalayas.app/jobs/api/search';
const PERIODS: Record<string, string> = {
  hourly: 'an hour', weekly: 'a week', fortnightly: 'every two weeks', monthly: 'a month', annual: 'a year',
};

export function himalayasUrl(search: JobSearch): string {
  const url = new URL(SEARCH_URL);
  const role = roleWords(search.keywords ?? '');
  if (role) {
    url.searchParams.set('q', role);
  } else {
    url.searchParams.set('sort', 'recent');
  }
  if (search.country) {
    url.searchParams.set('country', search.country);
  }
  if (search.hideSenior) {
    url.searchParams.set('seniority', 'Entry-level,Mid-level');
  }
  return url.href;
}

const list = (value: unknown): string[] => (Array.isArray(value) ? value.map(String) : []);

function payText(item: Record<string, unknown>): string {
  const amounts = [...new Set([item.minSalary, item.maxSalary].filter((n) => typeof n === 'number' && n > 0))]
    .map((n) => (n as number).toLocaleString('en-US'));
  const period = PERIODS[String(item.salaryPeriod ?? 'annual')];
  // An amount with no currency or no known period could mislead, so it is left out.
  return amounts.length && item.currency && period
    ? `${item.currency} ${amounts.join(' – ')} ${period}` : 'Not stated';
}

// Himalayas lists every country by name. An empty list means the whole world.
function placeText(countries: string[]): string {
  if (countries.length === 0 || countries.length > 150) {
    return 'Worldwide';
  }
  return countries.length <= 3 ? countries.join(', ') : `${countries.length} countries`;
}

export function readHimalayas(data: unknown, now = Date.now()): Job[] {
  const jobs = (data as { jobs?: unknown } | null)?.jobs;
  if (!Array.isArray(jobs)) {
    throw new Error('Himalayas did not answer in the expected format.');
  }
  return jobs.flatMap((item: Record<string, unknown>) => {
    const url = String(item.applicationLink ?? '');
    const expired = typeof item.expiryDate === 'number' && item.expiryDate * 1000 < now;
    if (!item.title || expired || !url.startsWith('https://himalayas.app/')) {
      return [];
    }
    return [{
      id: `himalayas-${item.guid}`,
      source: 'Himalayas' as const,
      title: String(item.title).trim(),
      company: String(item.companyName ?? '').trim(),
      location: placeText(list(item.locationRestrictions)),
      pay: payText(item),
      level: list(item.seniority).join(', ') || 'Not stated',
      posted: typeof item.pubDate === 'number' ? new Date(item.pubDate * 1000).toISOString().slice(0, 10) : '',
      category: list(item.parentCategories).join(', '),
      url,
    }];
  });
}
