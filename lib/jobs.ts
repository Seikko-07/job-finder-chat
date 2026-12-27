// Turns the Remotive feed into short job records and searches them. Nothing here touches the network, so every rule
// can be tested on its own.

export interface Job {
  id: number;
  title: string;
  company: string;
  location: string;
  pay: string;
  posted: string;
  category: string;
  url: string;
}

export interface JobSearch {
  keywords?: string;
  country?: string;
  hideSenior?: boolean;
  limit?: number;
}

const SENIOR = /\b(senior|sr|lead|staff|principal|head|director|manager|vp|chief)\b/i;
const OPEN_TO_ALL = /\b(worldwide|anywhere|global)\b/i;
const AFRICA = ['ghana', 'nigeria', 'kenya', 'south africa', 'egypt', 'rwanda', 'uganda', 'tanzania', 'ethiopia',
  'senegal', 'morocco', 'cameroon', 'ivory coast', 'zambia', 'zimbabwe', 'botswana', 'tunisia', 'togo', 'benin'];

const text = (value: unknown) => (typeof value === 'string' ? value.trim() : '');

// Keeps the fields the chat needs and drops an entry with no title or with a link that is not Remotive's.
export function readFeed(data: unknown): Job[] {
  const list = (data as { jobs?: unknown } | null)?.jobs;
  if (!Array.isArray(list)) {
    throw new Error('The job feed did not have the expected format.');
  }
  return list.flatMap((item: Record<string, unknown>) => {
    const title = text(item.title);
    const url = text(item.url);
    if (!title || !url.startsWith('https://remotive.com/')) {
      return [];
    }
    return [{
      id: Number(item.id),
      title,
      company: text(item.company_name),
      location: text(item.candidate_required_location) || 'Not stated',
      pay: text(item.salary) || 'Not stated',
      posted: text(item.publication_date).slice(0, 10),
      category: text(item.category),
      url,
    }];
  });
}

// "Front-end", "front end" and "frontend" are the same word to a job seeker.
function words(value: string): string[] {
  return value.toLowerCase()
    .replace(/front[\s-]end/g, 'frontend')
    .replace(/back[\s-]end/g, 'backend')
    .replace(/full[\s-]stack/g, 'fullstack')
    .split(/[^\p{L}\p{N}+#]+/u)
    .filter(Boolean);
}

export function isOpenTo(location: string, country: string): boolean {
  const place = location.toLowerCase();
  const wanted = country.trim().toLowerCase();
  if (!wanted || OPEN_TO_ALL.test(place) || place.includes(wanted)) {
    return true;
  }
  // "South Africa" names one country, not the continent.
  const regions = place.replaceAll('south africa', '');
  return AFRICA.includes(wanted) && /\b(africa|emea)\b/.test(regions);
}

// A word in the title counts three times as much as one in the category. The newest job wins a tie.
export function searchJobs(jobs: Job[], search: JobSearch): Job[] {
  const wanted = words(search.keywords ?? '');
  const score = (job: Job) => {
    const title = words(job.title);
    const category = words(job.category);
    return wanted.reduce((sum, word) => sum + (title.includes(word) ? 3 : 0) + (category.includes(word) ? 1 : 0), 0);
  };
  return jobs
    .filter((job) => !search.hideSenior || !SENIOR.test(job.title))
    .filter((job) => isOpenTo(job.location, search.country ?? ''))
    .map((job) => ({ job, points: score(job) }))
    .filter(({ points }) => wanted.length === 0 || points > 0)
    .sort((a, b) => b.points - a.points || b.job.posted.localeCompare(a.job.posted))
    .slice(0, search.limit ?? 5)
    .map(({ job }) => job);
}
