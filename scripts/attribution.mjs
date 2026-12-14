import { execFileSync } from 'node:child_process';
import { repositoryUrl } from '../src/lib/repository.js';

const repository = new URL(repositoryUrl).pathname.slice(1);

export async function getAttribution(sha, request) {
  const pulls = await request(sha + '/pulls');
  const merged = pulls?.filter(pr => pr.merged_at && pr.base.ref === 'main' &&
    pr.base.repo.full_name === repository);
  const pr = merged?.find(pr => pr.merge_commit_sha === sha) ?? merged?.[0];
  if (pr?.user?.login) return { name: pr.user.login, profile: true, pull: pr.number };

  const commit = await request(sha);
  return { name: commit?.author?.login, sha,
    profile: Boolean(commit?.author?.login) };
}

export async function creditPrograms(programs) {
  const token = process.env.PROGRAM_GITHUB_TOKEN;
  if (!token) return programs;

  const signal = AbortSignal.timeout(30000);
  async function request(path) {
    try {
      const response = await fetch('https://api.github.com/repos/' + repository + '/commits/' + path, {
        headers: { Authorization: 'Bearer ' + token }, signal,
      });
      if (!response.ok) throw new Error('HTTP ' + response.status);
      return await response.json();
    } catch (error) {
      console.warn('Could not fetch attribution for ' + path, error.message);
    }
  }

  const credits = new Map();
  for (const program of programs) {
    const [sha, author] = execFileSync('git', ['log', '-1', '--format=%H%x00%an', '--',
      'data/programs/' + program.id + '.json'], { encoding: 'utf8' }).trim().split('\0');
    if (!sha) continue;
    if (!credits.has(sha) && !signal.aborted) {
      credits.set(sha, await getAttribution(sha, request));
    }
    const credit = credits.get(sha);
    program.attribution = credit?.name ? credit : { name: author, sha };
  }
  return programs;
}
