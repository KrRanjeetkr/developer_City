import type { BuildingTier } from "@/types/city";

export const LANGUAGE_COLORS: Record<string, string> = {
  TypeScript: "#3178c6",
  JavaScript: "#f1e05a",
  Python: "#3572A5",
  Rust: "#dea584",
  Go: "#00ADD8",
  Java: "#b07219",
  Kotlin: "#A97BFF",
  "C++": "#f34b7d",
  "C#": "#178600",
  Swift: "#F05138",
  Ruby: "#701516",
  PHP: "#4F5D95",
  Shell: "#89e051",
  C: "#555555",
};

export const DEFAULT_LANGUAGE_COLOR = "#38bdf8";

export function getLanguageColor(language: string | null | undefined): string {
  if (!language) return DEFAULT_LANGUAGE_COLOR;
  return LANGUAGE_COLORS[language] ?? DEFAULT_LANGUAGE_COLOR;
}

export function calculateBuildingHeight(totalContributions: number): number {
  return Math.min(48, Math.max(1.8, Math.log2(Math.max(0, totalContributions) + 1) * 2.6));
}

export function calculateBuildingWidth(totalStars: number): number {
  if (totalStars >= 1000) return 2.4;
  if (totalStars >= 100) return 1.8;
  return 1.2;
}

export function calculateBuildingTier(totalContributions: number): BuildingTier {
  if (totalContributions >= 5000) return "MEGASTRUCTURE";
  if (totalContributions >= 2000) return "SKYSCRAPER";
  if (totalContributions >= 500) return "TOWER";
  if (totalContributions >= 100) return "APARTMENT";
  return "COTTAGE";
}

export interface BuildingMetrics {
  buildingHeight: number;
  buildingWidth: number;
  buildingTier: BuildingTier;
  languageColor: string;
}

export function mapDeveloperToBuildingMetrics(
  totalContributions: number,
  totalStars: number,
  topLanguage: string
): BuildingMetrics {
  return {
    buildingHeight: Number(calculateBuildingHeight(totalContributions).toFixed(2)),
    buildingWidth: calculateBuildingWidth(totalStars),
    buildingTier: calculateBuildingTier(totalContributions),
    languageColor: getLanguageColor(topLanguage),
  };
}
