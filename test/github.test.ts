import { describe, expect, it, vi } from 'vitest';
import { computeStreak } from '../src/github/streak.js';
import { aggregateLanguages, fetchProfile } from '../src/github/fetch.js';
import { GitHubClient } from '../src/github/client.js';

const day = (date: string, count: number) => ({ date, count });

describe('computeStreak', () => {
  it('computes current and longest streaks', () => {
    const days = [
      day('2026-01-01', 1),
      day('2026-01-02', 2),
      day('2026-01-03', 3),
      day('2026-01-04', 0),
      day('2026-01-05', 1),
      day('2026-01-06', 1),
    ];
    expect(computeStreak(days)).toEqual({ current: 2, longest: 3 });
  });
  it('keeps the streak alive when today has no contributions yet', () => {
    expect(
      computeStreak([day('2026-01-01', 1), day('2026-01-02', 1), day('2026-01-03', 0)]),
    ).toEqual({
      current: 2,
      longest: 2,
    });
  });
  it('handles empty input', () => {
    expect(computeStreak([])).toEqual({ current: 0, longest: 0 });
  });
});

const repo = (name: string, langs: [string, number][], extra: Record<string, unknown> = {}) => ({
  name,
  nameWithOwner: `octocat/${name}`,
  owner: { login: 'octocat' },
  description: null,
  url: `https://github.com/octocat/${name}`,
  stargazerCount: 1,
  forkCount: 0,
  isArchived: false,
  isFork: false,
  primaryLanguage: null,
  repositoryTopics: { nodes: [] },
  languages: { edges: langs.map(([n, size]) => ({ size, node: { name: n, color: '#123456' } })) },
  ...extra,
});

describe('aggregateLanguages', () => {
  it('sums, excludes and normalises percentages', () => {
    const result = aggregateLanguages(
      [
        repo('a', [
          ['Java', 300],
          ['HTML', 500],
        ]),
        repo('b', [
          ['Java', 100],
          ['Lua', 100],
        ]),
        repo('f', [['Go', 999]], { isFork: true }),
      ],
      { count: 5, exclude: ['html'], includeForks: false },
    );
    expect(result.map((l) => l.name)).toEqual(['Java', 'Lua']);
    expect(result[0]!.percent).toBe(80);
  });
});

describe('fetchProfile', () => {
  it('maps the GraphQL response and fills featured projects', async () => {
    const user = {
      login: 'octocat',
      name: null,
      bio: 'bio',
      location: 'Earth',
      avatarUrl: 'https://avatars.example/x',
      createdAt: '2015-03-01T00:00:00Z',
      followers: { totalCount: 5 },
      pullRequests: { totalCount: 6 },
      issues: { totalCount: 7 },
      repositoriesContributedTo: { totalCount: 8 },
      contributionsCollection: {
        totalCommitContributions: 10,
        restrictedContributionsCount: 2,
        totalPullRequestReviewContributions: 3,
        contributionCalendar: {
          totalContributions: 42,
          weeks: [
            {
              contributionDays: [day('2026-01-01', 1), day('2026-01-02', 2)].map((d) => ({
                date: d.date,
                contributionCount: d.count,
              })),
            },
          ],
        },
      },
      repositories: {
        totalCount: 3,
        pageInfo: { hasNextPage: false, endCursor: null },
        nodes: [
          repo('octocat', [['Markdown', 1]], { stargazerCount: 50 }),
          repo('big', [['TypeScript', 10]], { stargazerCount: 20 }),
          repo('old', [['C', 10]], { stargazerCount: 10, isArchived: true }),
        ],
      },
    };
    const fetchImpl = vi.fn(async (url: string) => {
      if (url.endsWith('/graphql'))
        return new Response(JSON.stringify({ data: { user } }), { status: 200 });
      return new Response('nope', { status: 404 });
    });
    const client = new GitHubClient({
      token: 't',
      fetchImpl: fetchImpl as unknown as typeof fetch,
      retries: 0,
    });
    const data = await fetchProfile(client, {
      login: 'octocat',
      featured: [],
      autoProjects: 4,
      languages: { count: 5, exclude: [] },
      includeForks: false,
      avatar: true,
    });
    expect(data.name).toBe('octocat');
    expect(data.commits).toBe(12);
    expect(data.totalStars).toBe(80);
    expect(data.contributions).toBe(42);
    expect(data.createdYear).toBe(2015);
    // Profile repo and archived repos are not auto-featured.
    expect(data.repos.map((r) => r.name)).toEqual(['big']);
    expect(data.avatarDataUri).toBeUndefined();
    const [, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit];
    expect((init.headers as Record<string, string>).Authorization).toBe('Bearer t');
  });

  it('retries on server errors', async () => {
    let calls = 0;
    const fetchImpl = vi.fn(async () => {
      calls++;
      if (calls === 1) return new Response('', { status: 502 });
      return new Response(JSON.stringify({ data: { ok: true } }), { status: 200 });
    });
    const client = new GitHubClient({
      token: 't',
      fetchImpl: fetchImpl as unknown as typeof fetch,
      retries: 2,
    });
    vi.useFakeTimers();
    const promise = client.graphql('{ ok }', {});
    await vi.runAllTimersAsync();
    await expect(promise).resolves.toEqual({ ok: true });
    vi.useRealTimers();
    expect(calls).toBe(2);
  });
});
