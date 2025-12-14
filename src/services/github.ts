const GITHUB_API_BASE = 'https://api.github.com';

export interface GitHubUser {
  login: string;
  id: number;
  avatar_url: string;
  html_url: string;
  name: string | null;
  company: string | null;
  blog: string | null;
  location: string | null;
  bio: string | null;
  public_repos: number;
  public_gists: number;
  followers: number;
  following: number;
  created_at: string;
}

export interface LanguageBreakdown {
  name: string;
  percentage: number;
  color: string;
}

export interface GitHubRecap {
  user: {
    login: string;
    name: string | null;
    avatarUrl: string;
  };
  year: number;
  totalContributions: number;
  totalCommits: number;
  totalStarsReceived: number;
  repositoriesCreatedIn2025: number;
  topRepositories: {
    name: string;
    url: string;
    commits: number;
  }[];
  bestDay: {
    date: string;
    contributions: number;
  };
  languages: LanguageBreakdown[];
  weekdayVsWeekend: {
    weekdayContributions: number;
    weekendContributions: number;
    dominantType: 'weekday' | 'weekend' | 'equal';
  };
  weeklyActivity: number[];
  worldRankingPercent: number | null;
  longestStreak: {
    days: number;
    startDate: string;
    endDate: string;
  };
}

export async function fetchGitHubUser(username: string): Promise<GitHubUser> {
  const response = await fetch(`${GITHUB_API_BASE}/users/${username}`);

  if (!response.ok) {
    if (response.status === 404) {
      throw new Error(`User "${username}" not found`);
    }
    throw new Error(`GitHub API error: ${response.status}`);
  }

  return response.json();
}

export async function fetchGitHubRecap(username: string): Promise<GitHubRecap> {
  const response = await fetch(`/api/github?username=${encodeURIComponent(username)}`);

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || `API error: ${response.status}`);
  }

  return response.json();
}
