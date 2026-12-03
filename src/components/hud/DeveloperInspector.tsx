"use client";

import { useMemo } from "react";
import {
  Building,
  Crosshair,
  ExternalLink,
  FolderGit2,
  GitCommitHorizontal,
  MapPin,
  Radio,
  Star,
  Users,
  X,
} from "lucide-react";
import { useCityStore } from "@/store/useCityStore";

const FIVE_MIN_MS = 5 * 60 * 1000;

const TIER_STYLES: Record<string, string> = {
  MEGASTRUCTURE:
    "border-fuchsia-400/50 bg-fuchsia-500/15 text-fuchsia-200",
  SKYSCRAPER: "border-cyan-400/50 bg-cyan-500/15 text-cyan-200",
  TOWER: "border-blue-400/50 bg-blue-500/15 text-blue-200",
  APARTMENT: "border-amber-400/50 bg-amber-500/15 text-amber-200",
  COTTAGE: "border-slate-500/50 bg-slate-700/30 text-slate-300",
};

export function DeveloperInspector() {
  const buildings = useCityStore((s) => s.buildings);
  const selectedBuildingId = useCityStore((s) => s.selectedBuildingId);
  const selectBuilding = useCityStore((s) => s.selectBuilding);
  const focusOnBuilding = useCityStore((s) => s.focusOnBuilding);

  const building = useMemo(
    () => buildings.find((b) => b.id === selectedBuildingId) ?? null,
    [buildings, selectedBuildingId]
  );

  if (!building) return null;

  const isLive =
    building.lastPulseAt !== null &&
    Date.now() - Date.parse(building.lastPulseAt) <= FIVE_MIN_MS;

  return (
    <aside className="fixed right-4 top-24 z-20 flex max-h-[calc(100vh-11rem)] w-80 flex-col gap-3 overflow-y-auto rounded-xl border border-cyan-500/25 bg-slate-950/85 p-4 text-slate-100 shadow-[0_8px_36px_rgba(0,0,0,0.75)] backdrop-blur-md">
      {/* Header */}
      <div className="flex items-start justify-between gap-2 border-b border-cyan-500/15 pb-3">
        <div>
          <span className="font-mono text-[10px] font-semibold tracking-widest text-cyan-400">
            CURRENT SELECTION
          </span>
          <h2 className="font-mono text-sm font-bold text-white">
            @{building.username}
          </h2>
        </div>
        <button
          type="button"
          onClick={() => selectBuilding(null, false)}
          className="rounded-md p-1 text-slate-400 transition hover:bg-slate-800 hover:text-white"
          aria-label="Close inspector"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Profile Header */}
      <div className="flex items-center gap-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={building.avatarUrl}
          alt={building.username}
          className="h-14 w-14 rounded-xl border border-cyan-400/40 object-cover shadow-[0_0_16px_rgba(34,211,238,0.2)]"
        />
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-semibold text-white">
            {building.name ?? building.username}
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-1.5">
            <span
              className={`rounded border px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                TIER_STYLES[building.buildingTier] ?? TIER_STYLES.COTTAGE
              }`}
            >
              {building.buildingTier}
            </span>
            <span className="flex items-center gap-1 rounded border border-slate-700 bg-slate-900 px-1.5 py-0.5 font-mono text-[10px] text-slate-300">
              <MapPin className="h-2.5 w-2.5 text-cyan-400" />
              ({building.gridX}, {building.gridZ})
            </span>
          </div>
        </div>
      </div>

      {building.bio && (
        <p className="rounded-lg border border-slate-800 bg-slate-900/50 px-3 py-2 text-xs leading-relaxed text-slate-300">
          {building.bio}
        </p>
      )}

      {/* Live Pulse Status */}
      <div
        className={`flex items-center gap-2 rounded-lg border px-3 py-2 font-mono text-xs ${
          isLive
            ? "border-emerald-400/45 bg-emerald-500/10 text-emerald-200"
            : "border-slate-800 bg-slate-900/60 text-slate-400"
        }`}
      >
        <Radio
          className={`h-3.5 w-3.5 shrink-0 ${
            isLive ? "animate-pulse text-emerald-400" : "text-slate-500"
          }`}
        />
        {isLive ? (
          <span className="truncate">
            CODING LIVE IN{" "}
            <strong className="text-emerald-300">
              {building.activeRepo ?? "workspace"}
            </strong>
          </span>
        ) : (
          <span>Pulse Status: Offline</span>
        )}
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 gap-2">
        <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-2.5">
          <div className="flex items-center gap-1.5 font-mono text-[10px] text-slate-400">
            <GitCommitHorizontal className="h-3 w-3 text-cyan-400" />
            <span>CONTRIBUTIONS</span>
          </div>
          <div className="mt-1 font-mono text-base font-bold text-white">
            {building.totalContributions.toLocaleString()}
          </div>
        </div>

        <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-2.5">
          <div className="flex items-center gap-1.5 font-mono text-[10px] text-slate-400">
            <Star className="h-3 w-3 text-amber-400" />
            <span>TOTAL STARS</span>
          </div>
          <div className="mt-1 font-mono text-base font-bold text-amber-200">
            {building.totalStars.toLocaleString()}
          </div>
        </div>

        <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-2.5">
          <div className="flex items-center gap-1.5 font-mono text-[10px] text-slate-400">
            <FolderGit2 className="h-3 w-3 text-purple-400" />
            <span>PUBLIC REPOS</span>
          </div>
          <div className="mt-1 font-mono text-base font-bold text-white">
            {building.publicRepos.toLocaleString()}
          </div>
        </div>

        <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-2.5">
          <div className="flex items-center gap-1.5 font-mono text-[10px] text-slate-400">
            <Users className="h-3 w-3 text-emerald-400" />
            <span>FOLLOWERS</span>
          </div>
          <div className="mt-1 font-mono text-base font-bold text-white">
            {building.followers.toLocaleString()}
          </div>
        </div>
      </div>

      {/* Building Dimensions & Top Language */}
      <div className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900/60 px-3 py-2 font-mono text-xs">
        <div className="flex items-center gap-2">
          <span
            className="h-3 w-3 rounded-full"
            style={{ backgroundColor: building.languageColor }}
          />
          <span className="text-slate-200">{building.topLanguage}</span>
        </div>
        <div className="flex items-center gap-1 text-[11px] text-slate-400">
          <Building className="h-3 w-3 text-cyan-400" />
          <span>
            {building.buildingWidth.toFixed(1)}w ×{" "}
            {building.buildingHeight.toFixed(1)}h
          </span>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-2 pt-1">
        <button
          type="button"
          onClick={() => focusOnBuilding(building)}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-3 py-2 font-mono text-xs font-semibold text-cyan-200 transition hover:bg-cyan-500/25"
        >
          <Crosshair className="h-3.5 w-3.5" />
          <span>Center Camera</span>
        </button>

        <a
          href={`https://github.com/${encodeURIComponent(building.username)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-600 bg-slate-800/80 px-3 py-2 font-mono text-xs font-semibold text-white transition hover:border-cyan-400 hover:bg-slate-800"
        >
          <span>Open GitHub</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>
    </aside>
  );
}
