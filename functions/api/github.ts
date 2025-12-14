interface Env {
  GITHUB_TOKEN: string;
}

interface ContributionDay {
  contributionCount: number;
  date: string;
}

interface ContributionWeek {
  contributionDays: ContributionDay[];
}

interface Repository {
  name: string;
  url: string;
  createdAt: string;
  isPrivate: boolean;
  stargazerCount: number;
  defaultBranchRef: {
    target: {
      history: {
        totalCount: number;
      };
    };
  } | null;
}

interface LanguageEdge {
  size: number;
  node: {
    name: string;
    color: string | null;
  };
}

interface GraphQLResponse {
  data?: {
    user: {
      login: string;
      name: string | null;
      avatarUrl: string;
      contributionsCollection: {
        contributionCalendar: {
          totalContributions: number;
          weeks: ContributionWeek[];
        };
        commitContributionsByRepository: {
          repository: {
            name: string;
            url: string;
            isPrivate: boolean;
            languages: {
              edges: LanguageEdge[];
            } | null;
          };
          contributions: {
            totalCount: number;
          };
        }[];
      };
      repositories: {
        nodes: Repository[];
        totalCount: number;
      };
    } | null;
  };
  errors?: { message: string }[];
}

export interface LanguageBreakdown {
  name: string;
  percentage: number;
  color: string;
}

export interface GitHubRecapResponse {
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

// Estimate world ranking based on contribution count
// Based on GitHub statistics: ~100M users, ~10M active, distribution is highly skewed
function estimateWorldRankingPercent(contributions: number): number | null {
  if (contributions === 0) return null;

  // Rough distribution based on GitHub data analysis:
  // Top 0.1%: 5000+ contributions
  // Top 1%: 2000+ contributions
  // Top 5%: 1000+ contributions
  // Top 10%: 500+ contributions
  // Top 20%: 200+ contributions
  // Top 50%: 50+ contributions
  if (contributions >= 5000) return 0.1;
  if (contributions >= 2000) return 1;
  if (contributions >= 1000) return 5;
  if (contributions >= 500) return 10;
  if (contributions >= 200) return 20;
  if (contributions >= 100) return 30;
  if (contributions >= 50) return 50;
  return null;
}

const GITHUB_GRAPHQL_API = 'https://api.github.com/graphql';

const query = `
query($username: String!, $from: DateTime!, $to: DateTime!) {
  user(login: $username) {
    login
    name
    avatarUrl
    contributionsCollection(from: $from, to: $to) {
      contributionCalendar {
        totalContributions
        weeks {
          contributionDays {
            contributionCount
            date
          }
        }
      }
      commitContributionsByRepository(maxRepositories: 100) {
        repository {
          name
          url
          isPrivate
          languages(first: 10, orderBy: {field: SIZE, direction: DESC}) {
            edges {
              size
              node {
                name
                color
              }
            }
          }
        }
        contributions {
          totalCount
        }
      }
    }
    repositories(first: 100, ownerAffiliations: OWNER, orderBy: {field: STARGAZERS, direction: DESC}, privacy: PUBLIC) {
      totalCount
      nodes {
        name
        url
        createdAt
        isPrivate
        stargazerCount
      }
    }
  }
}
`;

export const onRequestGet: PagesFunction<Env> = async (context) => {
  const url = new URL(context.request.url);
  const username = url.searchParams.get('username');

  if (!username) {
    return new Response(JSON.stringify({ error: 'username is required' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const token = context.env.GITHUB_TOKEN;
  if (!token) {
    return new Response(JSON.stringify({ error: 'GitHub token not configured' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const from = '2025-01-01T00:00:00Z';
  const to = '2025-12-31T23:59:59Z';

  try {
    const response = await fetch(GITHUB_GRAPHQL_API, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'User-Agent': 'GitHub-Recap-App',
      },
      body: JSON.stringify({
        query,
        variables: { username, from, to },
      }),
    });

    if (!response.ok) {
      throw new Error(`GitHub API error: ${response.status}`);
    }

    const result: GraphQLResponse = await response.json();

    if (result.errors) {
      throw new Error(result.errors[0].message);
    }

    if (!result.data?.user) {
      return new Response(JSON.stringify({ error: `User "${username}" not found` }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const user = result.data.user;

    // 2025年に作成されたリポジトリをカウント
    const repositoriesCreatedIn2025 = user.repositories.nodes.filter((repo) => {
      const createdYear = new Date(repo.createdAt).getFullYear();
      return createdYear === 2025 && !repo.isPrivate;
    }).length;

    // パブリックリポジトリへのコミットのみをフィルタし、トップ5を取得
    const publicCommits = user.contributionsCollection.commitContributionsByRepository
      .filter((item) => !item.repository.isPrivate)
      .map((item) => ({
        name: item.repository.name,
        url: item.repository.url,
        commits: item.contributions.totalCount,
      }))
      .sort((a, b) => b.commits - a.commits)
      .slice(0, 5);

    // パブリックリポジトリへの総コミット数
    const totalCommits = user.contributionsCollection.commitContributionsByRepository
      .filter((item) => !item.repository.isPrivate)
      .reduce((sum, item) => sum + item.contributions.totalCount, 0);

    // 全パブリックリポジトリの総Star数
    const totalStarsReceived = user.repositories.nodes.reduce(
      (sum, repo) => sum + repo.stargazerCount,
      0
    );

    // 1日で最もコントリビューションした日を取得
    const allDays = user.contributionsCollection.contributionCalendar.weeks.flatMap(
      (week) => week.contributionDays
    );
    const bestDay = allDays.reduce(
      (best, day) => (day.contributionCount > best.contributionCount ? day : best),
      { date: '', contributionCount: 0 }
    );

    // 平日 vs 休日のコントリビューション集計
    let weekdayContributions = 0;
    let weekendContributions = 0;
    for (const day of allDays) {
      const dayOfWeek = new Date(day.date).getDay();
      if (dayOfWeek === 0 || dayOfWeek === 6) {
        weekendContributions += day.contributionCount;
      } else {
        weekdayContributions += day.contributionCount;
      }
    }
    const dominantType: 'weekday' | 'weekend' | 'equal' =
      weekdayContributions > weekendContributions ? 'weekday' :
      weekendContributions > weekdayContributions ? 'weekend' : 'equal';

    // 言語の集計（パブリックリポジトリのみ、コミット数で重み付け）
    const languageMap = new Map<string, { size: number; color: string }>();
    for (const item of user.contributionsCollection.commitContributionsByRepository) {
      if (item.repository.isPrivate || !item.repository.languages?.edges) continue;
      const commitWeight = item.contributions.totalCount;
      for (const edge of item.repository.languages.edges) {
        const existing = languageMap.get(edge.node.name);
        const weightedSize = edge.size * commitWeight;
        if (existing) {
          existing.size += weightedSize;
        } else {
          languageMap.set(edge.node.name, {
            size: weightedSize,
            color: edge.node.color || '#8b8b8b',
          });
        }
      }
    }

    const totalLanguageSize = Array.from(languageMap.values()).reduce((sum, l) => sum + l.size, 0);
    const languages: LanguageBreakdown[] = Array.from(languageMap.entries())
      .map(([name, { size, color }]) => ({
        name,
        percentage: totalLanguageSize > 0 ? Math.round((size / totalLanguageSize) * 100) : 0,
        color,
      }))
      .sort((a, b) => b.percentage - a.percentage)
      .slice(0, 5);

    const totalContributions = user.contributionsCollection.contributionCalendar.totalContributions;

    // 週ごとの活動量を集計
    const weeklyActivity = user.contributionsCollection.contributionCalendar.weeks.map(
      (week) => week.contributionDays.reduce((sum, day) => sum + day.contributionCount, 0)
    );

    // 最長ストリークを計算
    let longestStreak = { days: 0, startDate: '', endDate: '' };
    let currentStreak = { days: 0, startDate: '', endDate: '' };

    for (const day of allDays) {
      if (day.contributionCount > 0) {
        if (currentStreak.days === 0) {
          currentStreak.startDate = day.date;
        }
        currentStreak.days++;
        currentStreak.endDate = day.date;

        if (currentStreak.days > longestStreak.days) {
          longestStreak = { ...currentStreak };
        }
      } else {
        currentStreak = { days: 0, startDate: '', endDate: '' };
      }
    }

    const recap: GitHubRecapResponse = {
      user: {
        login: user.login,
        name: user.name,
        avatarUrl: user.avatarUrl,
      },
      year: 2025,
      totalContributions,
      totalCommits,
      totalStarsReceived,
      repositoriesCreatedIn2025,
      topRepositories: publicCommits,
      bestDay: {
        date: bestDay.date,
        contributions: bestDay.contributionCount,
      },
      languages,
      weekdayVsWeekend: {
        weekdayContributions,
        weekendContributions,
        dominantType,
      },
      weeklyActivity,
      worldRankingPercent: estimateWorldRankingPercent(totalContributions),
      longestStreak,
    };

    return new Response(JSON.stringify(recap), {
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
