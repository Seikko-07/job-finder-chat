// The page: the chat, then the newest jobs open to Ghana, so there is something to read before the first question.

import { getJobs } from '../lib/feed.ts';
import { searchJobs } from '../lib/jobs.ts';
import type { Job } from '../lib/jobs.ts';
import { JobChat } from './JobChat.tsx';
import { JobList } from './JobList.tsx';

export const dynamic = 'force-dynamic';

export default async function Page() {
  let jobs: Job[] | null = null;
  try {
    jobs = searchJobs(await getJobs(), { country: 'Ghana', hideSenior: true, limit: 8 });
  } catch (error) {
    console.error(error);
  }
  return (
    <main>
      <section className="intro">
        <div className="intro-text">
          <h1>Find remote work that accepts your country</h1>
          <p>Many remote jobs only hire in a few places. Say what you do and where you live, and see the ones you can
            apply for.</p>
        </div>
        <JobChat />
      </section>
      <section className="latest">
        <h2>New and open to Ghana</h2>
        {jobs === null ? <p className="notice">The job board is not answering. Refresh the page in a few minutes.</p> : null}
        {jobs?.length === 0 ? <p className="notice">No new jobs are open to Ghana today. Ask the chat for another country.</p> : null}
        {jobs?.length ? <JobList jobs={jobs} /> : null}
      </section>
      <footer>Jobs come from <a href="https://remotive.com">Remotive</a>. Check the requirements on each job page
        before you apply.</footer>
    </main>
  );
}
