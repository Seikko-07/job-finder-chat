// The list of jobs under the chat. On a wide screen the details line up in columns, so pay and places are easy to
// compare. On a phone each job stacks into one block.

import { formatPay, formatPosted } from '../lib/format.ts';
import type { Job } from '../lib/jobs.ts';

export function JobList({ jobs }: { jobs: Job[] }) {
  return (
    <div className="jobs">
      <div className="job-row job-head" aria-hidden="true">
        <span>Job</span><span>Open to</span><span>Pay</span><span>Posted</span>
      </div>
      <ul>
        {jobs.map((job) => (
          <li key={job.id} className="job-row">
            <div>
              <h3><a href={job.url} target="_blank" rel="noreferrer">{job.title}</a></h3>
              <p className="job-company">{job.company}, on {job.source}</p>
            </div>
            <p><span className="job-label">Open to </span>{job.location}</p>
            <p className={job.pay === 'Not stated' ? 'job-quiet' : 'job-pay'}>
              <span className="job-label">Pay </span>{formatPay(job.pay)}
            </p>
            <p className="job-quiet"><span className="job-label">Posted </span>{formatPosted(job.posted)}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
