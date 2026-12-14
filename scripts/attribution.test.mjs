import assert from 'node:assert/strict';
import test from 'node:test';
import { getAttribution } from './attribution.mjs';

const pr = {
  number: 11, merged_at: '2026-12-14', user: { login: 'contributor' },
  base: { ref: 'main', repo: { full_name: 'EdVenty/awesome-internships-asia' } },
};

test('credits the merged PR targeting main', async () => {
  const result = await getAttribution('abc', async () => [
    { ...pr, number: 9, merged_at: null },
    { ...pr, number: 10, base: { ...pr.base, ref: 'dev' } },
    pr,
  ]);
  assert.deepEqual(result, { name: 'contributor', profile: true, pull: 11 });
});

test('direct commits credit the author even if the committer differs', async () => {
  const result = await getAttribution('abc', async path => path === 'abc/pulls' ? [] : {
    author: { login: 'writer' }, committer: { login: 'maintainer' },
  });
  assert.deepEqual(result, { name: 'writer', profile: true, sha: 'abc' });
});
