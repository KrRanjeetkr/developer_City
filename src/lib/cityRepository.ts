import crypto from "crypto";
import type { DeveloperBuilding } from "@prisma/client";
import { coordKey, findNextAvailableGridCoord } from "@/lib/cityGrid";
import type { FetchedGitHubDeveloper } from "@/lib/github";
import { prisma } from "@/lib/prisma";
import { getSeededBuildings } from "@/lib/seedData";
import type {
  ActivePulseInfo,
  BuildingTier,
  CityStats,
  DeveloperBuildingDTO,
  LanguageBreakdownItem,
} from "@/types/city";

const PULSE_WINDOW_MS = 5 * 60 * 1000;

interface MemoryState {
  buildings: DeveloperBuildingDTO[];
  pulseKeys: Map<string, string>; // pulseApiKey -> username
}

const globalForCityMemory = globalThis as unknown as {
  __gitCityMemory?: MemoryState;
};

function getMemoryState(): MemoryState {
  if (!globalForCityMemory.__gitCityMemory) {
    const initial = getSeededBuildings().map((b) => ({ ...b }));
    const pulseKeys = new Map<string, string>();
    // Pre-register a demo Pulse key so users can test pulse-watcher immediately
    pulseKeys.set("gc_demo_cyber_developer", "cyber_developer");
    globalForCityMemory.__gitCityMemory = {
      buildings: initial,
      pulseKeys,
    };
  }
  return globalForCityMemory.__gitCityMemory;
}

function toDTO(record: DeveloperBuilding): DeveloperBuildingDTO {
  return {
    id: record.id,
    githubId: record.githubId,
    username: record.username,
    name: record.name,
    avatarUrl: record.avatarUrl,
    bio: record.bio,
    totalContributions: record.totalContributions,
    publicRepos: record.publicRepos,
    totalStars: record.totalStars,
    followers: record.followers,
    topLanguage: record.topLanguage,
    languageColor: record.languageColor,
    gridX: record.gridX,
    gridZ: record.gridZ,
    buildingHeight: record.buildingHeight,
    buildingWidth: record.buildingWidth,
    buildingTier: record.buildingTier as BuildingTier,
    lastPulseAt: record.lastPulseAt ? record.lastPulseAt.toISOString() : null,
    activeRepo: record.activeRepo,
    activeLanguage: record.activeLanguage,
    updatedAt: record.updatedAt.toISOString(),
    createdAt: record.createdAt.toISOString(),
  };
}

export function isPulseActive(lastPulseAt: string | null, nowMs = Date.now()): boolean {
  if (!lastPulseAt) return false;
  const ts = Date.parse(lastPulseAt);
  return !Number.isNaN(ts) && nowMs - ts <= PULSE_WINDOW_MS;
}

export function computeCityStats(
  buildings: DeveloperBuildingDTO[],
  source: "database" | "seed-fallback"
): CityStats {
  const nowMs = Date.now();
  let combinedContributions = 0;
  let activeLiveCoders = 0;
  let totalStars = 0;
  const langCounts = new Map<string, { color: string; count: number }>();

  for (const b of buildings) {
    combinedContributions += b.totalContributions;
    totalStars += b.totalStars;
    if (isPulseActive(b.lastPulseAt, nowMs)) {
      activeLiveCoders += 1;
    }
    const existing = langCounts.get(b.topLanguage);
    if (existing) {
      existing.count += 1;
    } else {
      langCounts.set(b.topLanguage, { color: b.languageColor, count: 1 });
    }
  }

  const topLanguages: LanguageBreakdownItem[] = Array.from(langCounts.entries())
    .map(([language, info]) => ({
      language,
      color: info.color,
      count: info.count,
    }))
    .sort((a, b) => b.count - a.count);

  return {
    totalBuildings: buildings.length,
    combinedContributions,
    activeLiveCoders,
    totalStars,
    topLanguages,
    source,
  };
}

async function isDatabaseAvailable(): Promise<boolean> {
  if (!process.env.DATABASE_URL) return false;
  try {
    await prisma.developerBuilding.count();
    return true;
  } catch {
    return false;
  }
}

export async function getAllBuildingsWithStats(): Promise<{
  buildings: DeveloperBuildingDTO[];
  stats: CityStats;
}> {
  if (await isDatabaseAvailable()) {
    let rows = await prisma.developerBuilding.findMany({
      orderBy: { createdAt: "asc" },
    });

    // Auto-seed DB on first run if empty
    if (rows.length === 0) {
      const seeded = getSeededBuildings();
      await prisma.developerBuilding.createMany({
        data: seeded.map((b) => ({
          githubId: b.githubId,
          username: b.username,
          name: b.name,
          avatarUrl: b.avatarUrl,
          bio: b.bio,
          totalContributions: b.totalContributions,
          publicRepos: b.publicRepos,
          totalStars: b.totalStars,
          followers: b.followers,
          topLanguage: b.topLanguage,
          languageColor: b.languageColor,
          gridX: b.gridX,
          gridZ: b.gridZ,
          buildingHeight: b.buildingHeight,
          buildingWidth: b.buildingWidth,
          buildingTier: b.buildingTier,
          lastPulseAt: b.lastPulseAt ? new Date(b.lastPulseAt) : null,
          activeRepo: b.activeRepo,
          activeLanguage: b.activeLanguage,
        })),
        skipDuplicates: true,
      });
      rows = await prisma.developerBuilding.findMany({
        orderBy: { createdAt: "asc" },
      });
    }

    const buildings = rows.map(toDTO);
    return {
      buildings,
      stats: computeCityStats(buildings, "database"),
    };
  }

  const mem = getMemoryState();
  return {
    buildings: mem.buildings,
    stats: computeCityStats(mem.buildings, "seed-fallback"),
  };
}

export async function upsertDeveloperBuilding(
  dev: FetchedGitHubDeveloper
): Promise<DeveloperBuildingDTO> {
  if (await isDatabaseAvailable()) {
    const existing = await prisma.developerBuilding.findFirst({
      where: {
        OR: [
          { githubId: dev.githubId },
          { username: { equals: dev.username, mode: "insensitive" } },
        ],
      },
    });

    if (existing) {
      const updated = await prisma.developerBuilding.update({
        where: { id: existing.id },
        data: {
          username: dev.username,
          name: dev.name,
          avatarUrl: dev.avatarUrl,
          bio: dev.bio,
          totalContributions: dev.totalContributions,
          publicRepos: dev.publicRepos,
          totalStars: dev.totalStars,
          followers: dev.followers,
          topLanguage: dev.topLanguage,
          languageColor: dev.languageColor,
          buildingHeight: dev.buildingHeight,
          buildingWidth: dev.buildingWidth,
          buildingTier: dev.buildingTier,
        },
      });
      return toDTO(updated);
    }

    const coords = await prisma.developerBuilding.findMany({
      select: { gridX: true, gridZ: true },
    });
    const occupied = new Set(coords.map((c) => coordKey(c.gridX, c.gridZ)));
    const nextCoord = findNextAvailableGridCoord(occupied);

    const created = await prisma.developerBuilding.create({
      data: {
        githubId: dev.githubId,
        username: dev.username,
        name: dev.name,
        avatarUrl: dev.avatarUrl,
        bio: dev.bio,
        totalContributions: dev.totalContributions,
        publicRepos: dev.publicRepos,
        totalStars: dev.totalStars,
        followers: dev.followers,
        topLanguage: dev.topLanguage,
        languageColor: dev.languageColor,
        gridX: nextCoord.gridX,
        gridZ: nextCoord.gridZ,
        buildingHeight: dev.buildingHeight,
        buildingWidth: dev.buildingWidth,
        buildingTier: dev.buildingTier,
      },
    });
    return toDTO(created);
  }

  // Fallback in-memory upsert
  const mem = getMemoryState();
  const existingIdx = mem.buildings.findIndex(
    (b) =>
      b.username.toLowerCase() === dev.username.toLowerCase() ||
      b.githubId === dev.githubId
  );

  const now = new Date().toISOString();
  if (existingIdx >= 0) {
    const updated: DeveloperBuildingDTO = {
      ...mem.buildings[existingIdx],
      username: dev.username,
      name: dev.name,
      avatarUrl: dev.avatarUrl,
      bio: dev.bio,
      totalContributions: dev.totalContributions,
      publicRepos: dev.publicRepos,
      totalStars: dev.totalStars,
      followers: dev.followers,
      topLanguage: dev.topLanguage,
      languageColor: dev.languageColor,
      buildingHeight: dev.buildingHeight,
      buildingWidth: dev.buildingWidth,
      buildingTier: dev.buildingTier as BuildingTier,
      updatedAt: now,
    };
    mem.buildings[existingIdx] = updated;
    return updated;
  }

  const occupied = new Set(
    mem.buildings.map((b) => coordKey(b.gridX, b.gridZ))
  );
  const nextCoord = findNextAvailableGridCoord(occupied);
  const created: DeveloperBuildingDTO = {
    id: `live-${Date.now()}`,
    githubId: dev.githubId,
    username: dev.username,
    name: dev.name,
    avatarUrl: dev.avatarUrl,
    bio: dev.bio,
    totalContributions: dev.totalContributions,
    publicRepos: dev.publicRepos,
    totalStars: dev.totalStars,
    followers: dev.followers,
    topLanguage: dev.topLanguage,
    languageColor: dev.languageColor,
    gridX: nextCoord.gridX,
    gridZ: nextCoord.gridZ,
    buildingHeight: dev.buildingHeight,
    buildingWidth: dev.buildingWidth,
    buildingTier: dev.buildingTier as BuildingTier,
    lastPulseAt: null,
    activeRepo: null,
    activeLanguage: null,
    updatedAt: now,
    createdAt: now,
  };
  mem.buildings.push(created);
  return created;
}

export async function findCachedBuildingByUsername(
  username: string
): Promise<DeveloperBuildingDTO | null> {
  const clean = username.trim().replace(/^@/, "");
  if (!clean) return null;

  if (await isDatabaseAvailable()) {
    const found = await prisma.developerBuilding.findFirst({
      where: { username: { equals: clean, mode: "insensitive" } },
    });
    return found ? toDTO(found) : null;
  }

  const mem = getMemoryState();
  return (
    mem.buildings.find((b) => b.username.toLowerCase() === clean.toLowerCase()) ??
    null
  );
}

export async function recordPulseHeartbeat(
  pulseApiKey: string,
  activeRepo: string | null,
  activeLanguage: string | null
): Promise<DeveloperBuildingDTO | null> {
  const nowDate = new Date();
  const nowIso = nowDate.toISOString();

  if (await isDatabaseAvailable()) {
    const existing = await prisma.developerBuilding.findUnique({
      where: { pulseApiKey },
    });
    if (!existing) return null;

    const updated = await prisma.developerBuilding.update({
      where: { id: existing.id },
      data: {
        lastPulseAt: nowDate,
        activeRepo: activeRepo ?? existing.activeRepo ?? "workspace",
        activeLanguage: activeLanguage ?? existing.topLanguage,
      },
    });
    return toDTO(updated);
  }

  const mem = getMemoryState();
  const username = mem.pulseKeys.get(pulseApiKey);
  if (!username) return null;

  const idx = mem.buildings.findIndex(
    (b) => b.username.toLowerCase() === username.toLowerCase()
  );
  if (idx < 0) return null;

  const updated: DeveloperBuildingDTO = {
    ...mem.buildings[idx],
    lastPulseAt: nowIso,
    activeRepo: activeRepo ?? mem.buildings[idx].activeRepo ?? "workspace",
    activeLanguage: activeLanguage ?? mem.buildings[idx].topLanguage,
    updatedAt: nowIso,
  };
  mem.buildings[idx] = updated;
  return updated;
}

export async function getActivePulseCoders(): Promise<ActivePulseInfo[]> {
  const cutoff = new Date(Date.now() - PULSE_WINDOW_MS);

  if (await isDatabaseAvailable()) {
    const active = await prisma.developerBuilding.findMany({
      where: {
        lastPulseAt: { gte: cutoff },
      },
      orderBy: { lastPulseAt: "desc" },
    });

    return active.map((b) => ({
      id: b.id,
      username: b.username,
      avatarUrl: b.avatarUrl,
      gridX: b.gridX,
      gridZ: b.gridZ,
      buildingHeight: b.buildingHeight,
      buildingWidth: b.buildingWidth,
      languageColor: b.languageColor,
      activeRepo: b.activeRepo,
      activeLanguage: b.activeLanguage,
      lastPulseAt: b.lastPulseAt!.toISOString(),
    }));
  }

  const mem = getMemoryState();
  const nowMs = Date.now();
  return mem.buildings
    .filter((b) => isPulseActive(b.lastPulseAt, nowMs))
    .map((b) => ({
      id: b.id,
      username: b.username,
      avatarUrl: b.avatarUrl,
      gridX: b.gridX,
      gridZ: b.gridZ,
      buildingHeight: b.buildingHeight,
      buildingWidth: b.buildingWidth,
      languageColor: b.languageColor,
      activeRepo: b.activeRepo,
      activeLanguage: b.activeLanguage,
      lastPulseAt: b.lastPulseAt!,
    }));
}

export async function generateOrRotatePulseKey(
  username: string
): Promise<{ pulseApiKey: string; building: DeveloperBuildingDTO } | null> {
  const newKey = `gc_${crypto.randomBytes(20).toString("hex")}`;

  if (await isDatabaseAvailable()) {
    const existing = await prisma.developerBuilding.findFirst({
      where: { username: { equals: username, mode: "insensitive" } },
    });
    if (!existing) return null;

    const updated = await prisma.developerBuilding.update({
      where: { id: existing.id },
      data: { pulseApiKey: newKey },
    });
    return { pulseApiKey: newKey, building: toDTO(updated) };
  }

  const mem = getMemoryState();
  const target = mem.buildings.find(
    (b) => b.username.toLowerCase() === username.toLowerCase()
  );
  if (!target) return null;

  // Remove any old key mapped to this username
  for (const [k, u] of mem.pulseKeys.entries()) {
    if (u.toLowerCase() === username.toLowerCase()) {
      mem.pulseKeys.delete(k);
    }
  }
  mem.pulseKeys.set(newKey, target.username);
  return { pulseApiKey: newKey, building: target };
}
