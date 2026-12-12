export interface LanguageShare {
  name: string;
  color: string;
  size: number;
  /** 0..100 */
  percent: number;
}

export interface RepoData {
  nameWithOwner: string;
  name: string;
  owner: string;
  description: string;
  url: string;
  stars: number;
  forks: number;
  language?: { name: string; color: string };
  topics: string[];
  isArchived: boolean;
  isFork: boolean;
}

export interface ContributionDay {
  date: string;
  count: number;
}

export interface ProfileData {
  login: string;
  name: string;
  bio: string;
  location: string;
  avatarDataUri?: string;
  createdYear: number;
  followers: number;
  publicRepos: number;
  totalStars: number;
  totalForks: number;
  commits: number;
  prs: number;
  issues: number;
  reviews: number;
  contributedTo: number;
  contributions: number;
  calendar: ContributionDay[];
  streak: { current: number; longest: number };
  languages: LanguageShare[];
  repos: RepoData[];
  /** True when the data is sample data (no token / offline / preview). */
  sample: boolean;
}
