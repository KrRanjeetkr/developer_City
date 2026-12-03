import { mapDeveloperToBuildingMetrics } from "@/lib/buildingMapper";
import { outwardSpiralGenerator } from "@/lib/cityGrid";
import type { DeveloperBuildingDTO } from "@/types/city";

interface SeedProfileTemplate {
  username: string;
  name: string;
  bio: string;
  totalContributions: number;
  publicRepos: number;
  totalStars: number;
  followers: number;
  topLanguage: string;
  activeRepo?: string;
  activeLanguage?: string;
}

const FEATURED_DEVELOPERS: SeedProfileTemplate[] = [
  {
    username: "torvalds",
    name: "Linus Torvalds",
    bio: "Creator of Linux and Git. Keeping the kernel compiling.",
    totalContributions: 6420,
    publicRepos: 8,
    totalStars: 189400,
    followers: 228000,
    topLanguage: "C",
  },
  {
    username: "octocat",
    name: "The Octocat",
    bio: "GitHub mascot & open-source city landmark.",
    totalContributions: 3421,
    publicRepos: 12,
    totalStars: 14500,
    followers: 17200,
    topLanguage: "TypeScript",
  },
  {
    username: "coder_jane",
    name: "Jane Chen",
    bio: "Building voxel engines, WebGPU shaders, and developer tooling.",
    totalContributions: 5480,
    publicRepos: 64,
    totalStars: 12800,
    followers: 8900,
    topLanguage: "Rust",
    activeRepo: "voxel-engine",
    activeLanguage: "Rust",
  },
  {
    username: "cyber_developer",
    name: "Alex Mercer",
    bio: "Full-stack systems architect exploring isometric WebGL worlds.",
    totalContributions: 2632,
    publicRepos: 47,
    totalStars: 4125,
    followers: 2450,
    topLanguage: "TypeScript",
    activeRepo: "git-city-core",
    activeLanguage: "TypeScript",
  },
  {
    username: "gaearon",
    name: "Dan Abramov",
    bio: "Working on React, UI architectures, and developer experience.",
    totalContributions: 4890,
    publicRepos: 268,
    totalStars: 98500,
    followers: 91200,
    topLanguage: "JavaScript",
  },
  {
    username: "sindresorhus",
    name: "Sindre Sorhus",
    bio: "Full-Time Open-Sourcerer. Swift & TypeScript creator.",
    totalContributions: 8140,
    publicRepos: 1120,
    totalStars: 245000,
    followers: 71500,
    topLanguage: "TypeScript",
    activeRepo: "ky",
    activeLanguage: "TypeScript",
  },
  {
    username: "yyx990803",
    name: "Evan You",
    bio: "Creator of Vue.js and Vite.",
    totalContributions: 5320,
    publicRepos: 196,
    totalStars: 132000,
    followers: 99400,
    topLanguage: "TypeScript",
  },
  {
    username: "rauchg",
    name: "Guillermo Rauch",
    bio: "CEO at Vercel. Next.js, Socket.IO, and edge rendering.",
    totalContributions: 4120,
    publicRepos: 142,
    totalStars: 48200,
    followers: 39100,
    topLanguage: "TypeScript",
  },
  {
    username: "antfu",
    name: "Anthony Fu",
    bio: "A fanatical open sourceror working on Vite, Nuxt, Vitest, Slidev.",
    totalContributions: 7650,
    publicRepos: 410,
    totalStars: 78500,
    followers: 38200,
    topLanguage: "TypeScript",
  },
  {
    username: "mrdoob",
    name: "Ricardo Cabello",
    bio: "Creator of Three.js and WebGL pioneer.",
    totalContributions: 3890,
    publicRepos: 67,
    totalStars: 105400,
    followers: 24900,
    topLanguage: "JavaScript",
  },
  {
    username: "rich-harris",
    name: "Rich Harris",
    bio: "Creator of Svelte and Rollup.",
    totalContributions: 3740,
    publicRepos: 162,
    totalStars: 82300,
    followers: 31400,
    topLanguage: "JavaScript",
  },
  {
    username: "shadcn",
    name: "shadcn",
    bio: "Designing composable UI primitives and open design systems.",
    totalContributions: 3560,
    publicRepos: 49,
    totalStars: 86700,
    followers: 34200,
    topLanguage: "TypeScript",
  },
  {
    username: "dtolnay",
    name: "David Tolnay",
    bio: "Rust library author — serde, anyhow, thiserror, syn.",
    totalContributions: 6210,
    publicRepos: 84,
    totalStars: 49100,
    followers: 11200,
    topLanguage: "Rust",
  },
  {
    username: "BurntSushi",
    name: "Andrew Gallant",
    bio: "Author of ripgrep and regex crates in Rust.",
    totalContributions: 4410,
    publicRepos: 93,
    totalStars: 61800,
    followers: 14700,
    topLanguage: "Rust",
  },
  {
    username: "tiangolo",
    name: "Sebastián Ramírez",
    bio: "Creator of FastAPI, Typer, and SQLModel.",
    totalContributions: 5190,
    publicRepos: 74,
    totalStars: 94200,
    followers: 32500,
    topLanguage: "Python",
  },
  {
    username: "karpathy",
    name: "Andrej Karpathy",
    bio: "Neural networks, nanoGPT, llm.c, and AI education.",
    totalContributions: 2890,
    publicRepos: 48,
    totalStars: 164000,
    followers: 108000,
    topLanguage: "Python",
    activeRepo: "llm.c",
    activeLanguage: "Python",
  },
  {
    username: "kelseyhightower",
    name: "Kelsey Hightower",
    bio: "Minimalist distributed systems, Go, and Kubernetes advocacy.",
    totalContributions: 1940,
    publicRepos: 68,
    totalStars: 31400,
    followers: 39800,
    topLanguage: "Go",
  },
  {
    username: "mitchellh",
    name: "Mitchell Hashimoto",
    bio: "Co-founder of HashiCorp, creator of Ghostty & Vagrant.",
    totalContributions: 4680,
    publicRepos: 158,
    totalStars: 41200,
    followers: 27400,
    topLanguage: "Go",
  },
  {
    username: "dev_alex",
    name: "Alex Rivera",
    bio: "Distributed telemetry & cloud-native observability tools.",
    totalContributions: 1680,
    publicRepos: 38,
    totalStars: 920,
    followers: 610,
    topLanguage: "Go",
  },
  {
    username: "jake_rust",
    name: "Jake Takahashi",
    bio: "Zero-copy parsers & async networking in Rust.",
    totalContributions: 2340,
    publicRepos: 29,
    totalStars: 1840,
    followers: 790,
    topLanguage: "Rust",
  },
  {
    username: "elena_py",
    name: "Elena Rostova",
    bio: "Data pipelines, PyTorch kernels, and geospatial compute.",
    totalContributions: 1420,
    publicRepos: 42,
    totalStars: 1120,
    followers: 540,
    topLanguage: "Python",
  },
  {
    username: "marcus_kt",
    name: "Marcus Lindqvist",
    bio: "Kotlin Multiplatform and Compose UI engineer.",
    totalContributions: 980,
    publicRepos: 33,
    totalStars: 480,
    followers: 310,
    topLanguage: "Kotlin",
  },
  {
    username: "sofia_swift",
    name: "Sofia Alvarez",
    bio: "Metal shaders and macOS/iOS graphics developer.",
    totalContributions: 1210,
    publicRepos: 27,
    totalStars: 760,
    followers: 420,
    topLanguage: "Swift",
  },
  {
    username: "viktor_cpp",
    name: "Viktor Novak",
    bio: "Real-time raytracing, physics engines, and C++23.",
    totalContributions: 3110,
    publicRepos: 35,
    totalStars: 3250,
    followers: 1340,
    topLanguage: "C++",
  },
];

const FIRST_NAMES = [
  "Aria", "Liam", "Maya", "Noah", "Zoe", "Ethan", "Chloe", "Lucas",
  "Nora", "Kai", "Iris", "Owen", "Hana", "Milo", "Sora", "Leo",
  "Freya", "Theo", "Yuna", "Axel", "Clara", "Julian", "Rina", "Soren",
];

const LAST_NAMES = [
  "Vance", "Kowalski", "Patel", "Nakamura", "Silva", "Berg", "Okafor",
  "Moreau", "Kim", "Fischer", "Rossi", "Park", "Santos", "Lind",
  "Ito", "Solberg", "Almeida", "Weber", "Cho", "Novak",
];

const HANDLES = [
  "pixel", "synth", "byte", "voxel", "neon", "kernel", "mesh", "flux",
  "orbit", "pulse", "node", "stack", "shard", "grid", "vector", "cipher",
  "delta", "hyper", "nova", "quantum", "matrix", "chrome", "spark", "forge",
];

const LANGUAGES = [
  "TypeScript",
  "JavaScript",
  "Python",
  "Rust",
  "Go",
  "Java",
  "Kotlin",
  "C++",
  "C#",
  "Swift",
];

const BIO_TOPICS = [
  "Open-source contributor building resilient developer tools.",
  "Crafting low-latency backends and crisp web interfaces.",
  "Exploring 3D graphics, shaders, and creative coding.",
  "Distributed systems, compilers, and high-throughput APIs.",
  "Automating workflows and shipping clean, typed software.",
  "Machine learning tooling, CLI apps, and observability.",
];

function seededRandom(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

let cachedSeedBuildings: DeveloperBuildingDTO[] | null = null;

/**
 * Generates 250 deterministic, realistic GitHub developer buildings arranged in an
 * outward spiral around downtown (0, 0), including active pulsing coders for instant demo.
 */
export function getSeededBuildings(): DeveloperBuildingDTO[] {
  if (cachedSeedBuildings) {
    return cachedSeedBuildings;
  }

  const rand = seededRandom(20260402);
  const spiral = outwardSpiralGenerator();
  const baseTime = Date.now();
  const buildings: DeveloperBuildingDTO[] = [];

  for (let i = 0; i < 250; i++) {
    const coord = spiral.next().value;
    const featured = FEATURED_DEVELOPERS[i];

    let username: string;
    let name: string;
    let bio: string;
    let totalContributions: number;
    let publicRepos: number;
    let totalStars: number;
    let followers: number;
    let topLanguage: string;
    let activeRepo: string | null = null;
    let activeLanguage: string | null = null;
    let lastPulseAt: string | null = null;

    if (featured) {
      username = featured.username;
      name = featured.name;
      bio = featured.bio;
      totalContributions = featured.totalContributions;
      publicRepos = featured.publicRepos;
      totalStars = featured.totalStars;
      followers = featured.followers;
      topLanguage = featured.topLanguage;
      if (featured.activeRepo) {
        activeRepo = featured.activeRepo;
        activeLanguage = featured.activeLanguage ?? featured.topLanguage;
        lastPulseAt = new Date(baseTime - (i + 1) * 20_000).toISOString();
      }
    } else {
      const first = FIRST_NAMES[i % FIRST_NAMES.length];
      const last = LAST_NAMES[(i * 7) % LAST_NAMES.length];
      const handle = HANDLES[(i * 5) % HANDLES.length];
      username = `${handle}_${first.toLowerCase()}${i}`;
      name = `${first} ${last}`;
      bio = BIO_TOPICS[i % BIO_TOPICS.length];
      topLanguage = LANGUAGES[Math.floor(rand() * LANGUAGES.length)];

      // Create realistic skyline tapering outward from downtown while keeping districts varied
      const r = rand();
      const distanceDecay = Math.max(0.25, 1 - i / 360);
      if (r > 0.92) {
        totalContributions = Math.round((4500 + rand() * 3500) * distanceDecay);
        totalStars = Math.round(1200 + rand() * 9000);
      } else if (r > 0.72) {
        totalContributions = Math.round((1600 + rand() * 2400) * distanceDecay);
        totalStars = Math.round(250 + rand() * 1800);
      } else if (r > 0.38) {
        totalContributions = Math.round((350 + rand() * 1100) * distanceDecay);
        totalStars = Math.round(40 + rand() * 320);
      } else {
        totalContributions = Math.round(35 + rand() * 240);
        totalStars = Math.round(2 + rand() * 85);
      }

      publicRepos = Math.max(3, Math.round(8 + rand() * 75));
      followers = Math.max(4, Math.round(Math.sqrt(totalStars + 1) * (3 + rand() * 12)));

      // Mark two additional generated builders as live pulsing for visual energy
      if (i === 34 || i === 58) {
        activeRepo = `${handle}-engine`;
        activeLanguage = topLanguage;
        lastPulseAt = new Date(baseTime - 90_000).toISOString();
      }
    }

    const metrics = mapDeveloperToBuildingMetrics(
      totalContributions,
      totalStars,
      topLanguage
    );

    const createdAt = new Date(baseTime - (250 - i) * 60_000).toISOString();

    buildings.push({
      id: `seed-${i + 1}`,
      githubId: `seed-gh-${i + 1}`,
      username,
      name,
      avatarUrl: `https://avatars.githubusercontent.com/u/${10000 + i}?v=4`,
      bio,
      totalContributions,
      publicRepos,
      totalStars,
      followers,
      topLanguage,
      languageColor: metrics.languageColor,
      gridX: coord.gridX,
      gridZ: coord.gridZ,
      buildingHeight: metrics.buildingHeight,
      buildingWidth: metrics.buildingWidth,
      buildingTier: metrics.buildingTier,
      lastPulseAt,
      activeRepo,
      activeLanguage,
      updatedAt: lastPulseAt ?? createdAt,
      createdAt,
    });
  }

  cachedSeedBuildings = buildings;
  return buildings;
}
