import { createRandom } from '../util/random.js';
import { computeStreak } from './streak.js';
import type { ContributionDay, ProfileData } from './types.js';

/**
 * Deterministic sample data. Used for previews, tests and when no token is
 * available, so the generator never produces broken output.
 */
export function sampleProfile(login: string, name?: string): ProfileData {
  const rand = createRandom(login);
  const calendar: ContributionDay[] = [];
  const end = Date.UTC(2026, 11, 12);
  for (let i = 370; i >= 0; i--) {
    const date = new Date(end - i * 86_400_000).toISOString().slice(0, 10);
    const weekday = new Date(date).getUTCDay();
    const busy = weekday === 0 || weekday === 6 ? 0.45 : 0.78;
    const wave = 0.5 + 0.5 * Math.sin(i / 24);
    calendar.push({ date, count: rand() < busy ? Math.round(rand() * 9 * wave + 1) : 0 });
  }
  const contributions = calendar.reduce((s, d) => s + d.count, 0);
  return {
    login,
    name: name ?? login,
    bio: '',
    location: '',
    createdYear: 2021,
    followers: 128,
    publicRepos: 24,
    totalStars: 342,
    totalForks: 57,
    commits: Math.round(contributions * 0.78),
    prs: 86,
    issues: 41,
    reviews: 37,
    contributedTo: 19,
    contributions,
    calendar,
    streak: computeStreak(calendar),
    languages: [
      { name: 'Java', color: '#b07219', size: 420, percent: 38.2 },
      { name: 'TypeScript', color: '#3178c6', size: 260, percent: 23.6 },
      { name: 'Lua', color: '#000080', size: 180, percent: 16.4 },
      { name: 'JavaScript', color: '#f1e05a', size: 120, percent: 10.9 },
      { name: 'Python', color: '#3572A5', size: 70, percent: 6.4 },
      { name: 'Shell', color: '#89e051', size: 50, percent: 4.5 },
    ],
    repos: [
      {
        name: 'profile-forge',
        nameWithOwner: `${login}/profile-forge`,
        owner: login,
        description: 'Forge a stunning, self-hosted GitHub profile README from a single YAML file.',
        url: `https://github.com/${login}/profile-forge`,
        stars: 128,
        forks: 14,
        language: { name: 'TypeScript', color: '#3178c6' },
        topics: ['github-profile', 'svg', 'readme'],
        isArchived: false,
        isFork: false,
      },
      {
        name: 'server-core',
        nameWithOwner: `${login}/server-core`,
        owner: login,
        description: 'Modular, async-first core framework for high-performance game servers.',
        url: `https://github.com/${login}/server-core`,
        stars: 76,
        forks: 9,
        language: { name: 'Java', color: '#b07219' },
        topics: ['paper', 'framework'],
        isArchived: false,
        isFork: false,
      },
      {
        name: 'fivem-toolkit',
        nameWithOwner: `${login}/fivem-toolkit`,
        owner: login,
        description: 'Secure, server-authoritative building blocks for FiveM resources.',
        url: `https://github.com/${login}/fivem-toolkit`,
        stars: 54,
        forks: 11,
        language: { name: 'Lua', color: '#000080' },
        topics: ['fivem', 'lua'],
        isArchived: false,
        isFork: false,
      },
      {
        name: 'discord-ops',
        nameWithOwner: `${login}/discord-ops`,
        owner: login,
        description: 'Ticketing, moderation and logging bot built on discord.js.',
        url: `https://github.com/${login}/discord-ops`,
        stars: 31,
        forks: 6,
        language: { name: 'JavaScript', color: '#f1e05a' },
        topics: ['discord', 'bot'],
        isArchived: false,
        isFork: false,
      },
    ],
    sample: true,
  };
}
