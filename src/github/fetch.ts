import type { GitHubClient } from './client.js';
import type { ContributionDay, LanguageShare, ProfileData, RepoData } from './types.js';
import { computeStreak } from './streak.js';

const USER_QUERY = /* GraphQL */ `
  query ProfileForge($login: String!, $after: String) {
    user(login: $login) {
      login
      name
      bio
      location
      avatarUrl(size: 240)
      createdAt
      followers {
        totalCount
      }
      pullRequests {
        totalCount
      }
      issues {
        totalCount
      }
      repositoriesContributedTo(
        contributionTypes: [COMMIT, PULL_REQUEST, ISSUE, REPOSITORY]
        includeUserRepositories: false
      ) {
        totalCount
      }
      contributionsCollection {
        totalCommitContributions
        restrictedContributionsCount
        totalPullRequestReviewContributions
        contributionCalendar {
          totalContributions
          weeks {
            contributionDays {
              date
              contributionCount
            }
          }
        }
      }
      repositories(
        first: 100
        after: $after
        ownerAffiliations: OWNER
        privacy: PUBLIC
        orderBy: { field: STARGAZERS, direction: DESC }
      ) {
        totalCount
        pageInfo {
          hasNextPage
          endCursor
        }
        nodes {
          ...Repo
        }
      }
    }
  }
  fragment Repo on Repository {
    name
    nameWithOwner
    owner {
      login
    }
    description
    url
    stargazerCount
    forkCount
    isArchived
    isFork
    primaryLanguage {
      name
      color
    }
    repositoryTopics(first: 6) {
      nodes {
        topic {
          name
        }
      }
    }
    languages(first: 12, orderBy: { field: SIZE, direction: DESC }) {
      edges {
        size
        node {
          name
          color
        }
      }
    }
  }
`;

const REPOS_QUERY = (aliases: { alias: string; owner: string; name: string }[]) => /* GraphQL */ `
  query ProfileForgeRepos {
    ${aliases.map((a) => `${a.alias}: repository(owner: ${JSON.stringify(a.owner)}, name: ${JSON.stringify(a.name)}) { ...Repo }`).join('\n')}
  }
  fragment Repo on Repository {
    name nameWithOwner owner { login } description url stargazerCount forkCount isArchived isFork
    primaryLanguage { name color }
    repositoryTopics(first: 6) { nodes { topic { name } } }
    languages(first: 1) { edges { size node { name color } } }
  }
`;

interface RawRepo {
  name: string;
  nameWithOwner: string;
  owner: { login: string };
  description: string | null;
  url: string;
  stargazerCount: number;
  forkCount: number;
  isArchived: boolean;
  isFork: boolean;
  primaryLanguage: { name: string; color: string | null } | null;
  repositoryTopics: { nodes: { topic: { name: string } }[] };
  languages: { edges: { size: number; node: { name: string; color: string | null } }[] };
}

interface RawUser {
  login: string;
  name: string | null;
  bio: string | null;
  location: string | null;
  avatarUrl: string;
  createdAt: string;
  followers: { totalCount: number };
  pullRequests: { totalCount: number };
  issues: { totalCount: number };
  repositoriesContributedTo: { totalCount: number };
  contributionsCollection: {
    totalCommitContributions: number;
    restrictedContributionsCount: number;
    totalPullRequestReviewContributions: number;
    contributionCalendar: {
      totalContributions: number;
      weeks: { contributionDays: { date: string; contributionCount: number }[] }[];
    };
  };
  repositories: {
    totalCount: number;
    pageInfo: { hasNextPage: boolean; endCursor: string | null };
    nodes: RawRepo[];
  };
}

export function mapRepo(raw: RawRepo): RepoData {
  return {
    name: raw.name,
    nameWithOwner: raw.nameWithOwner,
    owner: raw.owner.login,
    description: raw.description ?? '',
    url: raw.url,
    stars: raw.stargazerCount,
    forks: raw.forkCount,
    isArchived: raw.isArchived,
    isFork: raw.isFork,
    topics: raw.repositoryTopics.nodes.map((n) => n.topic.name),
    language: raw.primaryLanguage
      ? { name: raw.primaryLanguage.name, color: raw.primaryLanguage.color ?? '#8b949e' }
      : undefined,
  };
}

export function aggregateLanguages(
  repos: RawRepo[],
  options: { count: number; exclude: string[]; includeForks: boolean },
): LanguageShare[] {
  const excluded = new Set(options.exclude.map((l) => l.toLowerCase()));
  const totals = new Map<string, { color: string; size: number }>();
  for (const repo of repos) {
    if (repo.isFork && !options.includeForks) continue;
    for (const edge of repo.languages.edges) {
      if (excluded.has(edge.node.name.toLowerCase())) continue;
      const entry = totals.get(edge.node.name) ?? { color: edge.node.color ?? '#8b949e', size: 0 };
      entry.size += edge.size;
      totals.set(edge.node.name, entry);
    }
  }
  const sorted = [...totals.entries()].sort((a, b) => b[1].size - a[1].size);
  const top = sorted.slice(0, options.count);
  const total = top.reduce((sum, [, v]) => sum + v.size, 0) || 1;
  return top.map(([name, v]) => ({
    name,
    color: v.color,
    size: v.size,
    percent: Math.round((v.size / total) * 1000) / 10,
  }));
}

export interface FetchOptions {
  login: string;
  featured: string[];
  autoProjects: number;
  languages: { count: number; exclude: string[] };
  includeForks: boolean;
  avatar: boolean;
}

/** Fetches everything needed to render a profile. */
export async function fetchProfile(
  client: GitHubClient,
  options: FetchOptions,
): Promise<ProfileData> {
  const repos: RawRepo[] = [];
  let user: RawUser | undefined;
  let after: string | null = null;
  // Page through owned repositories (capped to keep runs fast for huge accounts).
  for (let page = 0; page < 5; page++) {
    const data: { user: RawUser | null } = await client.graphql(USER_QUERY, {
      login: options.login,
      after,
    });
    if (!data.user) throw new Error(`GitHub user "${options.login}" was not found`);
    user ??= data.user;
    repos.push(...data.user.repositories.nodes);
    if (!data.user.repositories.pageInfo.hasNextPage) break;
    after = data.user.repositories.pageInfo.endCursor;
  }
  if (!user) throw new Error(`GitHub user "${options.login}" was not found`);

  const calendar: ContributionDay[] =
    user.contributionsCollection.contributionCalendar.weeks.flatMap((w) =>
      w.contributionDays.map((d) => ({ date: d.date, count: d.contributionCount })),
    );

  const ownRepos = repos.filter((r) => options.includeForks || !r.isFork);
  const mapped = ownRepos.map(mapRepo);

  // Featured repositories: explicit list first, then top starred to fill up.
  const featured: RepoData[] = [];
  const explicit = options.featured.map((full) => {
    const [owner, name] = full.includes('/') ? full.split('/') : [options.login, full];
    return { owner: owner ?? options.login, name: name ?? full };
  });
  const missing = explicit.filter(
    (e) =>
      !mapped.some((m) => m.nameWithOwner.toLowerCase() === `${e.owner}/${e.name}`.toLowerCase()),
  );
  const external = new Map<string, RepoData>();
  if (missing.length) {
    const aliases = missing.map((m, i) => ({ alias: `r${i}`, ...m }));
    try {
      const data = await client.graphql<Record<string, RawRepo | null>>(REPOS_QUERY(aliases), {});
      for (const a of aliases) {
        const raw = data[a.alias];
        if (raw) external.set(`${a.owner}/${a.name}`.toLowerCase(), mapRepo(raw));
      }
    } catch (err) {
      console.warn(`⚠ Could not load some featured repositories: ${(err as Error).message}`);
    }
  }
  for (const e of explicit) {
    const key = `${e.owner}/${e.name}`.toLowerCase();
    const repo = mapped.find((m) => m.nameWithOwner.toLowerCase() === key) ?? external.get(key);
    if (repo) featured.push(repo);
    else
      console.warn(
        `⚠ Featured repository "${e.owner}/${e.name}" not found or not public, skipping`,
      );
  }
  for (const repo of mapped) {
    if (featured.length >= explicit.length + options.autoProjects) break;
    const isProfileRepo = repo.name.toLowerCase() === options.login.toLowerCase();
    if (
      isProfileRepo ||
      repo.isArchived ||
      featured.some((f) => f.nameWithOwner === repo.nameWithOwner)
    )
      continue;
    featured.push(repo);
  }

  let avatarDataUri: string | undefined;
  if (options.avatar) {
    try {
      avatarDataUri = await client.dataUri(user.avatarUrl);
    } catch {
      avatarDataUri = undefined;
    }
  }

  const cc = user.contributionsCollection;
  return {
    login: user.login,
    name: user.name ?? user.login,
    bio: user.bio ?? '',
    location: user.location ?? '',
    avatarDataUri,
    createdYear: new Date(user.createdAt).getUTCFullYear(),
    followers: user.followers.totalCount,
    publicRepos: user.repositories.totalCount,
    totalStars: ownRepos.reduce((s, r) => s + r.stargazerCount, 0),
    totalForks: ownRepos.reduce((s, r) => s + r.forkCount, 0),
    commits: cc.totalCommitContributions + cc.restrictedContributionsCount,
    prs: user.pullRequests.totalCount,
    issues: user.issues.totalCount,
    reviews: cc.totalPullRequestReviewContributions,
    contributedTo: user.repositoriesContributedTo.totalCount,
    contributions: cc.contributionCalendar.totalContributions,
    calendar,
    streak: computeStreak(calendar),
    languages: aggregateLanguages(repos, {
      ...options.languages,
      includeForks: options.includeForks,
    }),
    repos: featured,
    sample: false,
  };
}
