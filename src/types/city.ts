export type BuildingTier =
  | "COTTAGE"
  | "APARTMENT"
  | "TOWER"
  | "SKYSCRAPER"
  | "MEGASTRUCTURE";

export interface DeveloperBuildingDTO {
  id: string;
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
  gridX: number;
  gridZ: number;
  buildingHeight: number;
  buildingWidth: number;
  buildingTier: BuildingTier;
  lastPulseAt: string | null;
  activeRepo: string | null;
  activeLanguage: string | null;
  updatedAt: string;
  createdAt: string;
}

export interface LanguageBreakdownItem {
  language: string;
  color: string;
  count: number;
}

export interface CityStats {
  totalBuildings: number;
  combinedContributions: number;
  activeLiveCoders: number;
  totalStars: number;
  topLanguages: LanguageBreakdownItem[];
  source: "database" | "seed-fallback";
}

export interface CityApiResponse {
  buildings: DeveloperBuildingDTO[];
  stats: CityStats;
}

export interface ActivePulseInfo {
  id: string;
  username: string;
  avatarUrl: string;
  gridX: number;
  gridZ: number;
  buildingHeight: number;
  buildingWidth: number;
  languageColor: string;
  activeRepo: string | null;
  activeLanguage: string | null;
  lastPulseAt: string;
}
