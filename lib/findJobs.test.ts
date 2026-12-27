import assert from 'node:assert/strict';
import { mock, test } from 'node:test';
import { findJobs } from './findJobs.ts';
import { himalayasUrl, readHimalayas } from './himalayas.ts';
import type { Job } from './jobs.ts';

const NOW = Date.parse('2026-12-27T00:00:00Z');
const item = (title: string, more = {}) => ({
  title, companyName: 'Acme', seniority: ['Mid-level'], locationRestrictions: [], minSalary: null, maxSalary: null,
  currency: null, salaryPeriod: 'annual', parentCategories: ['Developer'], pubDate: 1797916814, expiryDate: 1801242534,
  guid: title, applicationLink: `https://himalayas.app/companies/acme/jobs/${title.length}?utm_source=api`, ...more,
});
const read = (...items: object[]) => readHimalayas({ jobs: items }, NOW);
const remotiveJob = (title: string): Job => ({ ...read(item(title))[0], id: `r-${title}`, source: 'Remotive' });
const titles = (jobs: Job[]) => jobs.map(({ title }) => title);

test('the address carries the role, the country and the level', () => {
  const url = new URL(himalayasUrl({ keywords: 'junior react jobs', country: 'Ghana', hideSenior: true }));
  assert.deepEqual(Object.fromEntries(url.searchParams),
    { q: 'react', country: 'Ghana', seniority: 'Entry-level,Mid-level' });
});
test('pay shows its currency and period, and a missing one reads Not stated', () => {
  assert.deepEqual(read(
    item('A', { minSalary: 35, maxSalary: 50, currency: 'USD', salaryPeriod: 'hourly' }),
    item('BB', { minSalary: 120000, maxSalary: 120000, currency: 'USD' }),
    item('CCC', { minSalary: 50 }),
  ).map(({ pay }) => pay), ['USD 35 – 50 an hour', 'USD 120,000 a year', 'Not stated']);
});
test('an expired job is dropped and the apply link stays as it came', () => {
  const jobs = read(item('Old', { expiryDate: 1700000000 }), item('New'));
  assert.deepEqual(titles(jobs), ['New']);
  assert.match(jobs[0].url, /utm_source=api$/);
});
test('both boards are joined, repeats and senior titles are dropped', async () => {
  const { matches } = await findJobs({
    remotive: async () => [remotiveJob('React Developer')],
    himalayas: async () => read(item('React Developer'), item('Chief React Officer'), item('Frontend Engineer')),
  }, { keywords: 'react', country: 'Ghana', hideSenior: true });
  assert.deepEqual(titles(matches), ['React Developer', 'Frontend Engineer']);
});
test('one board down still gives an answer, both down is an error', async () => {
  mock.method(console, 'error', () => {});
  const down = async () => { throw new Error('down'); };
  const { matches } = await findJobs({ remotive: down, himalayas: async () => read(item('React Developer')) }, {});
  assert.deepEqual(titles(matches), ['React Developer']);
  await assert.rejects(findJobs({ remotive: down, himalayas: down }, {}));
});
test('when nothing matches, other open jobs come back apart', async () => {
  const { matches, alsoOpen } = await findJobs(
    { remotive: async () => [remotiveJob('Writer')], himalayas: async () => [] }, { keywords: 'plumber' });
  assert.deepEqual([titles(matches), titles(alsoOpen)], [[], ['Writer']]);
});
