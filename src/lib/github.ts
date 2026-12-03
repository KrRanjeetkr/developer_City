import { mapDeveloperToBuildingMetrics } from "@/lib/buildingMapper";

export interface FetchedGitHubDeveloper {
  githubId: string;
  username: string;
  name: string | null;
  avatarUrl: string;
  bio: string | null;
  totalContributions: number;
  publicRepos: number;
  totalStars: number;
  followers: number;
  topLanguage: string;
  languageColor: string;
  buildingHeight: number;
  buildingWidth: number;
  buildingTier: string;
}

const GITHUB_GRAPHQL_QUERY = `
  query GetDeveloperCityProfile($login: String!) {
    user(login: $login) {
      id
      login
      name
      avatarUrl
      bio
      followers {
        totalCount
      }
      contributionsCollection {
        contributionCalendar {
          totalContributions
        }
      }
      repositories(
        first: 50
        ownerAffiliations: OWNER
        isFork: false
        orderBy: { field: STARGAZERS, direction: DESC }
      ) {
        totalCount
        nodes {
          stargazerCount
          primaryLanguage {
            name
            color
          }
        }
      }
    }
  }
`;

interface GraphQLRepoNode {
  stargazerCount: number;
  primaryLanguage: {
    name: string;
    color: string | null;
  } | null;
}

interface GraphQLUserResponse {
  data?: {
    user?: {
      id: string;
      login: string;
      name: string | null;
      avatarUrl: string;
      bio: string | null;
      followers: { totalCount: number };
      contributionsCollection: {
        contributionCalendar: {
          totalContributions: number;
        };
      };
      repositories: {
        totalCount: number;
        nodes: GraphQLRepoNode[];
      };
    } | null;
  };
  errors?: Array<{ message: string; type?: string }>;
}

function determineTopLanguage(
  repos: Array<{ stars: number; language: string | null }>
): string {
  const scores = new Map<string, number>();

  for (const repo of repos) {
    if (!repo.language) continue;
    // Weight by repository presence + star significance
    const weight = 1 + Math.log10(repo.stars + 1) * 2;
    scores.set(repo.language, (scores.get(repo.language) ?? 0) + weight);
  }

  let bestLang = "TypeScript";
  let bestScore = -1;
  for (const [lang, score] of scores.entries()) {
    if (score > bestScore) {
      bestScore = score;
      bestLang = lang;
    }
  }
  return bestLang;
}

async function fetchViaGraphQL(
  username: string,
  token: string
): Promise<FetchedGitHubDeveloper | null> {
  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      "User-Agent": "Git-City-App",
    },
    body: JSON.stringify({
      query: GITHUB_GRAPHQL_QUERY,
      variables: { login: username },
    }),
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`GitHub GraphQL error: ${res.status}`);
  }

  const json = (await res.json()) as GraphQLUserResponse;
  if (json.errors?.length && !json.data?.user) {
    const notFound = json.errors.some((e) => e.type === "NOT_FOUND");
    if (notFound) return null;
    throw new Error(json.errors[0].message);
  }

  const user = json.data?.user;
  if (!user) return null;

  const nodes = user.repositories?.nodes ?? [];
  const totalStars = nodes.reduce((acc, n) => acc + (n.stargazerCount ?? 0), 0);
  const topLanguage = determineTopLanguage(
    nodes.map((n) => ({
      stars: n.stargazerCount ?? 0,
      language: n.primaryLanguage?.name ?? null,
    }))
  );

  const totalContributions =
    user.contributionsCollection?.contributionCalendar?.totalContributions ?? 0;

  const metrics = mapDeveloperToBuildingMetrics(
    totalContributions,
    totalStars,
    topLanguage
  );

  return {
    githubId: user.id,
    username: user.login,
    name: user.name,
    avatarUrl: user.avatarUrl,
    bio: user.bio,
    totalContributions,
    publicRepos: user.repositories?.totalCount ?? 0,
    totalStars,
    followers: user.followers?.totalCount ?? 0,
    topLanguage,
    ...metrics,
  };
}

interface RestUserResponse {
  id: number;
  node_id?: string;
  login: string;
  name: string | null;
  avatar_url: string;
  bio: string | null;
  public_repos: number;
  followers: number;
}

interface RestRepoResponse {
  stargazers_count: number;
  language: string | null;
  fork: boolean;
}

async function fetchViaRestFallback(
  username: string
): Promise<FetchedGitHubDeveloper | null> {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "Git-City-App",
  };

  const userRes = await fetch(
    `https://api.github.com/users/${encodeURIComponent(username)}`,
    { headers, cache: "no-store" }
  );

  if (userRes.status === 404) return null;
  if (!userRes.ok) {
    throw new Error(`GitHub REST API error (${userRes.status})`);
  }

  const user = (await userRes.json()) as RestUserResponse;

  let repos: RestRepoResponse[] = [];
  try {
    const reposRes = await fetch(
      `https://api.github.com/users/${encodeURIComponent(username)}/repos?per_page=50&sort=updated`,
      { headers, cache: "no-store" }
    );
    if (reposRes.ok) {
      repos = (await reposRes.json()) as RestRepoResponse[];
    }
  } catch {
    repos = [];
  }

  const ownRepos = repos.filter((r) => !r.fork);
  const totalStars = ownRepos.reduce(
    (sum, r) => sum + (r.stargazers_count ?? 0),
    0
  );
  const topLanguage = determineTopLanguage(
    ownRepos.map((r) => ({
      stars: r.stargazers_count ?? 0,
      language: r.language,
    }))
  );

  // GitHub REST API does not expose annual contribution graph totals without auth;
  // estimate realistically from public repos, stars, and followers.
  const estimatedContributions = Math.max(
    40,
    Math.round(
      user.public_repos * 28 +
        Math.sqrt(totalStars + 1) * 35 +
        Math.sqrt(user.followers + 1) * 18
    )
  );

  const metrics = mapDeveloperToBuildingMetrics(
    estimatedContributions,
    totalStars,
    topLanguage
  );

  return {
    githubId: user.node_id ?? String(user.id),
    username: user.login,
    name: user.name,
    avatarUrl: user.avatar_url,
    bio: user.bio,
    totalContributions: estimatedContributions,
    publicRepos: user.public_repos ?? 0,
    totalStars,
    followers: user.followers ?? 0,
    topLanguage,
    ...metrics,
  };
}

/**
 * Fetches a GitHub developer profile using GraphQL v4 when GITHUB_TOKEN is present,
 * falling back gracefully to the public REST API when unauthenticated.
 */
export async function fetchGitHubDeveloper(
  rawUsername: string
): Promise<FetchedGitHubDeveloper | null> {
  const username = rawUsername.trim().replace(/^@/, "");
  if (!username) return null;

  const token = process.env.GITHUB_TOKEN?.trim();
  if (token) {
    try {
      return await fetchViaGraphQL(username, token);
    } catch (err) {
      console.warn(
        "[GitHub GraphQL] Falling back to REST API:",
        err instanceof Error ? err.message : err
      );
    }
  }

  return fetchViaRestFallback(username);
}
