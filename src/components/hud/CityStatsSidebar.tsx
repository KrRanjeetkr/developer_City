"use client";

import { useMemo } from "react";
import {
  Activity,
  Building2,
  ChevronLeft,
  ChevronRight,
  Code2,
  FilterX,
  GitCommitHorizontal,
  Radio,
} from "lucide-react";
import { useCityStore } from "@/store/useCityStore";

const FIVE_MIN_MS = 5 * 60 * 1000;

export function CityStatsSidebar() {
  const buildings = useCityStore((s) => s.buildings);
  const stats = useCityStore((s) => s.stats);
  const languageFilter = useCityStore((s) => s.languageFilter);
  const setLanguageFilter = useCityStore((s) => s.setLanguageFilter);
  const selectBuilding = useCityStore((s) => s.selectBuilding);
  const selectedBuildingId = useCityStore((s) => s.selectedBuildingId);
  const isCollapsed = useCityStore((s) => s.isSidebarCollapsed);
  const setCollapsed = useCityStore((s) => s.setSidebarCollapsed);

  const recentFeed = useMemo(() => {
    const now = Date.now();
    return [...buildings]
      .sort((a, b) => {
        const aLive =
          a.lastPulseAt && now - Date.parse(a.lastPulseAt) <= FIVE_MIN_MS
            ? 1
            : 0;
        const bLive =
          b.lastPulseAt && now - Date.parse(b.lastPulseAt) <= FIVE_MIN_MS
            ? 1
            : 0;
        if (aLive !== bLive) return bLive - aLive;
        return Date.parse(b.updatedAt) - Date.parse(a.updatedAt);
      })
      .slice(0, 8);
  }, [buildings]);

  if (isCollapsed) {
    return (
      <button
        type="button"
        onClick={() => setCollapsed(false)}
        className="fixed left-4 top-24 z-20 flex items-center gap-1.5 rounded-lg border border-cyan-500/30 bg-slate-950/85 px-3 py-2 font-mono text-xs text-cyan-300 shadow-lg backdrop-blur-md transition hover:border-cyan-400"
      >
        <ChevronRight className="h-4 w-4" />
        <span>CITY STATS</span>
      </button>
    );
  }

  return (
    <aside className="fixed left-4 top-24 z-20 flex max-h-[calc(100vh-11rem)] w-72 flex-col gap-3 overflow-y-auto rounded-xl border border-cyan-500/20 bg-slate-950/80 p-3.5 text-slate-100 shadow-[0_8px_32px_rgba(0,0,0,0.65)] backdrop-blur-md">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-cyan-500/15 pb-2">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-cyan-400 shadow-[0_0_8px_#22d3ee]" />
          <h2 className="font-mono text-xs font-bold tracking-widest text-cyan-300">
            CITY STATS
          </h2>
        </div>
        <button
          type="button"
          onClick={() => setCollapsed(true)}
          className="rounded p-1 text-slate-400 transition hover:bg-slate-800 hover:text-white"
          title="Collapse sidebar"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
      </div>

      {/* Aggregate Counters */}
      <div className="grid grid-cols-1 gap-2">
        <div className="rounded-lg border border-slate-800/90 bg-slate-900/60 px-3 py-2">
          <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
            <span>TOTAL BUILDINGS</span>
            <Building2 className="h-3.5 w-3.5 text-cyan-400" />
          </div>
          <div className="mt-0.5 font-mono text-xl font-bold text-white">
            {(stats?.totalBuildings ?? buildings.length).toLocaleString()}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-lg border border-slate-800/90 bg-slate-900/60 px-2.5 py-2">
            <div className="flex items-center justify-between font-mono text-[10px] text-slate-400">
              <span>COMMITS</span>
              <GitCommitHorizontal className="h-3 w-3 text-purple-400" />
            </div>
            <div className="mt-0.5 font-mono text-sm font-bold text-purple-200">
              {(stats?.combinedContributions ?? 0).toLocaleString()}
            </div>
          </div>

          <div className="rounded-lg border border-emerald-500/20 bg-emerald-950/20 px-2.5 py-2">
            <div className="flex items-center justify-between font-mono text-[10px] text-emerald-300/80">
              <span>LIVE CODERS</span>
              <Radio className="h-3 w-3 animate-pulse text-emerald-400" />
            </div>
            <div className="mt-0.5 font-mono text-sm font-bold text-emerald-300">
              {stats?.activeLiveCoders ?? 0}
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Language Legend */}
      <div className="border-t border-cyan-500/15 pt-2.5">
        <div className="mb-2 flex items-center justify-between">
          <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold tracking-wider text-slate-300">
            <Code2 className="h-3.5 w-3.5 text-cyan-400" />
            <span>LANGUAGE DISTRICTS</span>
          </div>
          {languageFilter && (
            <button
              type="button"
              onClick={() => setLanguageFilter(null)}
              className="flex items-center gap-1 rounded bg-cyan-500/15 px-1.5 py-0.5 font-mono text-[10px] text-cyan-300 hover:bg-cyan-500/25"
            >
              <FilterX className="h-3 w-3" />
              Clear
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(stats?.topLanguages ?? []).slice(0, 10).map((lang) => {
            const active =
              languageFilter?.toLowerCase() === lang.language.toLowerCase();
            return (
              <button
                key={lang.language}
                type="button"
                onClick={() => setLanguageFilter(lang.language)}
                className={`flex items-center gap-1.5 rounded-md border px-2 py-1 font-mono text-[11px] transition ${
                  active
                    ? "border-cyan-400 bg-cyan-500/20 text-white shadow-[0_0_10px_rgba(34,211,238,0.25)]"
                    : "border-slate-800 bg-slate-900/60 text-slate-300 hover:border-slate-600"
                }`}
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: lang.color }}
                />
                <span>{lang.language}</span>
                <span className="text-[10px] text-slate-500">{lang.count}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Recent & Live Activity Feed */}
      <div className="border-t border-cyan-500/15 pt-2.5">
        <div className="mb-2 flex items-center gap-1.5 font-mono text-[11px] font-semibold tracking-wider text-slate-300">
          <Activity className="h-3.5 w-3.5 text-emerald-400" />
          <span>RECENT & LIVE ACTIVITY</span>
        </div>

        <div className="flex flex-col gap-1.5">
          {recentFeed.map((b) => {
            const isLive =
              b.lastPulseAt &&
              Date.now() - Date.parse(b.lastPulseAt) <= FIVE_MIN_MS;
            const isSelected = b.id === selectedBuildingId;

            return (
              <button
                key={b.id}
                type="button"
                onClick={() => selectBuilding(b.id, true)}
                className={`flex items-center justify-between rounded-lg border px-2.5 py-1.5 text-left transition ${
                  isSelected
                    ? "border-cyan-400/70 bg-cyan-500/15"
                    : "border-slate-800/80 bg-slate-900/50 hover:border-cyan-500/40 hover:bg-slate-900"
                }`}
              >
                <div className="flex min-w-0 items-center gap-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={b.avatarUrl}
                    alt={b.username}
                    className="h-6 w-6 shrink-0 rounded-md border border-slate-700 object-cover"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 truncate font-mono text-xs font-semibold text-slate-100">
                      <span className="truncate">@{b.username}</span>
                      {isLive && (
                        <span className="h-1.5 w-1.5 shrink-0 animate-ping rounded-full bg-emerald-400" />
                      )}
                    </div>
                    <div className="truncate font-mono text-[10px] text-slate-400">
                      {isLive
                        ? `live in ${b.activeRepo ?? "workspace"}`
                        : `${b.totalContributions.toLocaleString()} commits · ${b.topLanguage}`}
                    </div>
                  </div>
                </div>
                <span
                  className="ml-2 h-2 w-2 shrink-0 rounded-full"
                  style={{ backgroundColor: b.languageColor }}
                />
              </button>
            );
          })}
        </div>
      </div>

      {stats?.source === "seed-fallback" && (
        <div className="rounded-md border border-cyan-500/15 bg-slate-900/50 px-2.5 py-1.5 font-mono text-[10px] text-slate-400">
          Running on 250-building instant city seed. Add{" "}
          <code className="text-cyan-300">DATABASE_URL</code> for PostgreSQL persistence.
        </div>
      )}
    </aside>
  );
}
