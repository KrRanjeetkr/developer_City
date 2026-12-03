"use client";

import { create } from "zustand";
import { gridToWorld } from "@/lib/cityGrid";
import type {
  ActivePulseInfo,
  CityApiResponse,
  CityStats,
  DeveloperBuildingDTO,
} from "@/types/city";

export type CameraMode = "3d" | "2d";

export interface CameraTargetState {
  x: number;
  y: number;
  z: number;
  distance: number;
  version: number;
}

interface CityStoreState {
  buildings: DeveloperBuildingDTO[];
  stats: CityStats | null;
  activePulses: ActivePulseInfo[];
  selectedBuildingId: string | null;
  hoveredBuildingId: string | null;
  languageFilter: string | null;
  cameraMode: CameraMode;
  autoRotate: boolean;
  cameraTarget: CameraTargetState;
  zoomStepTrigger: { delta: number; version: number };
  isLoadingCity: boolean;
  isSearching: boolean;
  searchError: string | null;
  isPulseModalOpen: boolean;
  isSidebarCollapsed: boolean;

  fetchCity: () => Promise<void>;
  fetchActivePulses: () => Promise<void>;
  searchAndAddDeveloper: (username: string) => Promise<DeveloperBuildingDTO | null>;
  selectBuilding: (id: string | null, flyTo?: boolean) => void;
  setHoveredBuilding: (id: string | null) => void;
  setLanguageFilter: (language: string | null) => void;
  setCameraMode: (mode: CameraMode) => void;
  toggleCameraMode: () => void;
  toggleAutoRotate: () => void;
  triggerZoom: (delta: number) => void;
  resetCamera: () => void;
  focusOnBuilding: (building: DeveloperBuildingDTO) => void;
  setPulseModalOpen: (open: boolean) => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  clearSearchError: () => void;
}

const DEFAULT_CAMERA_TARGET: CameraTargetState = {
  x: 0,
  y: 2,
  z: 0,
  distance: 64,
  version: 0,
};

export const useCityStore = create<CityStoreState>((set, get) => ({
  buildings: [],
  stats: null,
  activePulses: [],
  selectedBuildingId: null,
  hoveredBuildingId: null,
  languageFilter: null,
  cameraMode: "3d",
  autoRotate: false,
  cameraTarget: DEFAULT_CAMERA_TARGET,
  zoomStepTrigger: { delta: 0, version: 0 },
  isLoadingCity: true,
  isSearching: false,
  searchError: null,
  isPulseModalOpen: false,
  isSidebarCollapsed: false,

  fetchCity: async () => {
    set({ isLoadingCity: true });
    try {
      const res = await fetch("/api/city", { cache: "no-store" });
      if (!res.ok) throw new Error("Failed to load city data");
      const data = (await res.json()) as CityApiResponse;
      set({
        buildings: data.buildings,
        stats: data.stats,
        isLoadingCity: false,
      });
    } catch (err) {
      console.error("[useCityStore.fetchCity]", err);
      set({ isLoadingCity: false });
    }
  },

  fetchActivePulses: async () => {
    try {
      const res = await fetch("/api/pulse", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as { pulses: ActivePulseInfo[] };
      const pulses = data.pulses ?? [];
      const pulseByUsername = new Map(
        pulses.map((p) => [p.username.toLowerCase(), p])
      );

      set((state) => ({
        activePulses: pulses,
        buildings: state.buildings.map((b) => {
          const match = pulseByUsername.get(b.username.toLowerCase());
          if (!match) return b;
          return {
            ...b,
            lastPulseAt: match.lastPulseAt,
            activeRepo: match.activeRepo,
            activeLanguage: match.activeLanguage,
          };
        }),
        stats: state.stats
          ? { ...state.stats, activeLiveCoders: pulses.length }
          : state.stats,
      }));
    } catch {
      // Non-fatal background polling error
    }
  },

  searchAndAddDeveloper: async (rawUsername: string) => {
    const username = rawUsername.trim().replace(/^@/, "");
    if (!username) return null;

    set({ isSearching: true, searchError: null });
    try {
      const res = await fetch("/api/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username }),
      });

      const payload = (await res.json()) as {
        building?: DeveloperBuildingDTO;
        error?: string;
      };

      if (!res.ok || !payload.building) {
        set({
          isSearching: false,
          searchError: payload.error ?? "Developer not found on GitHub.",
        });
        return null;
      }

      const building = payload.building;
      set((state) => {
        const exists = state.buildings.some((b) => b.id === building.id || b.username.toLowerCase() === building.username.toLowerCase());
        const nextBuildings = exists
          ? state.buildings.map((b) =>
              b.username.toLowerCase() === building.username.toLowerCase()
                ? building
                : b
            )
          : [...state.buildings, building];

        return {
          buildings: nextBuildings,
          selectedBuildingId: building.id,
          isSearching: false,
          searchError: null,
        };
      });

      get().focusOnBuilding(building);
      // Refresh aggregate city stats
      void get().fetchCity();
      return building;
    } catch (err) {
      set({
        isSearching: false,
        searchError:
          err instanceof Error ? err.message : "Network error while searching.",
      });
      return null;
    }
  },

  selectBuilding: (id, flyTo = true) => {
    set({ selectedBuildingId: id });
    if (id && flyTo) {
      const found = get().buildings.find((b) => b.id === id);
      if (found) {
        get().focusOnBuilding(found);
      }
    }
  },

  setHoveredBuilding: (id) => set({ hoveredBuildingId: id }),

  setLanguageFilter: (language) =>
    set((state) => ({
      languageFilter: state.languageFilter === language ? null : language,
    })),

  setCameraMode: (mode) =>
    set((state) => ({
      cameraMode: mode,
      cameraTarget: {
        ...state.cameraTarget,
        version: state.cameraTarget.version + 1,
      },
    })),

  toggleCameraMode: () => {
    const nextMode: CameraMode = get().cameraMode === "3d" ? "2d" : "3d";
    get().setCameraMode(nextMode);
  },

  toggleAutoRotate: () => set((state) => ({ autoRotate: !state.autoRotate })),

  triggerZoom: (delta) =>
    set((state) => ({
      zoomStepTrigger: {
        delta,
        version: state.zoomStepTrigger.version + 1,
      },
    })),

  resetCamera: () =>
    set((state) => ({
      selectedBuildingId: null,
      cameraMode: "3d",
      cameraTarget: {
        x: 0,
        y: 2,
        z: 0,
        distance: 64,
        version: state.cameraTarget.version + 1,
      },
    })),

  focusOnBuilding: (building) => {
    const { x, z } = gridToWorld(building.gridX, building.gridZ);
    const focusY = Math.min(building.buildingHeight * 0.45, 16);
    const distance = Math.max(18, Math.min(44, building.buildingHeight * 1.4 + 14));
    set((state) => ({
      cameraTarget: {
        x,
        y: focusY,
        z,
        distance,
        version: state.cameraTarget.version + 1,
      },
    }));
  },

  setPulseModalOpen: (open) => set({ isPulseModalOpen: open }),
  setSidebarCollapsed: (collapsed) => set({ isSidebarCollapsed: collapsed }),
  clearSearchError: () => set({ searchError: null }),
}));
