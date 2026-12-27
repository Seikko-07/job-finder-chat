import assert from 'node:assert/strict';
import { test } from 'node:test';
import { answerSearch, isOpenTo, readFeed, searchJobs } from './jobs.ts';

const entry = (id: number, title: string, place: string, more = {}) => ({
  id, title, company_name: 'Acme', candidate_required_location: place, category: 'Software Development',
  publication_date: `2026-12-${10 + id}T10:00:00`, url: `https://remotive.com/remote-jobs/${id}`, ...more,
});
const jobs = readFeed({ jobs: [
  entry(1, 'Senior React Developer', 'Worldwide'),
  entry(2, 'Front-End Developer (React)', 'Africa, Europe', { salary: '$40k' }),
  entry(3, 'React Engineer', 'USA'),
  entry(4, 'Product Designer', 'Worldwide', { category: 'Design' }),
] });
const ids = (search: Parameters<typeof searchJobs>[1]) => searchJobs(jobs, search).map(({ id }) => id);

test('missing pay reads Not stated', () => {
  assert.deepEqual(jobs.map(({ pay }) => pay), ['Not stated', '$40k', 'Not stated', 'Not stated']);
});
test('an entry whose link is not on Remotive is dropped', () => {
  assert.deepEqual(readFeed({ jobs: [entry(9, 'X', 'USA', { url: 'https://evil.example/' })] }), []);
});
test('a feed in another format is an error, not an empty list', () => {
  assert.throws(() => readFeed({ message: 'blocked' }));
});
test('a junior in Ghana sees only jobs open to them', () => {
  assert.deepEqual(ids({ keywords: 'react', country: 'Ghana', hideSenior: true }), [2]);
});
test('frontend finds Front-End', () => assert.deepEqual(ids({ keywords: 'frontend' }), [2]));
test('no match gives an empty list', () => assert.deepEqual(ids({ keywords: 'plumber' }), []));
test('South Africa is a country, not the continent', () => {
  assert.equal(isOpenTo('South Africa', 'Ghana'), false);
  assert.equal(isOpenTo('EMEA', 'Ghana'), true);
});
test('filler words do not match a title', () => {
  const office = readFeed({ jobs: [entry(5, 'Remote Office Assistant', 'Worldwide')] });
  assert.deepEqual(searchJobs(office, { keywords: 'remote react jobs' }), []);
});
test('when nothing matches, other open jobs come back apart', () => {
  const { matches, alsoOpen } = answerSearch(jobs, { keywords: 'junior plumber', country: 'Ghana' });
  assert.deepEqual(matches, []);
  assert.deepEqual(alsoOpen.map(({ id }) => id), [4, 2]);
});
