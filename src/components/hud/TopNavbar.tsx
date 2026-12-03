"use client";

import { useEffect, useState } from "react";
import { signIn, signOut, useSession } from "next-auth/react";
import {
  Activity,
  Github,
  Loader2,
  LogOut,
  Search,
  X,
} from "lucide-react";
import { useCityStore } from "@/store/useCityStore";

export function TopNavbar() {
  const [query, setQuery] = useState("");
  const [oauthConfigured, setOauthConfigured] = useState(true);
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  const { data: session, status } = useSession();

  const isSearching = useCityStore((s) => s.isSearching);
  const searchError = useCityStore((s) => s.searchError);
  const searchAndAddDeveloper = useCityStore((s) => s.searchAndAddDeveloper);
  const clearSearchError = useCityStore((s) => s.clearSearchError);
  const setPulseModalOpen = useCityStore((s) => s.setPulseModalOpen);
  const resetCamera = useCityStore((s) => s.resetCamera);

  useEffect(() => {
    fetch("/api/user/key")
      .then((r) => r.json())
      .then((data: { oauthConfigured?: boolean }) => {
        if (typeof data.oauthConfigured === "boolean") {
          setOauthConfigured(data.oauthConfigured);
        }
      })
      .catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim() || isSearching) return;
    await searchAndAddDeveloper(query);
  };

  const handleConnectGitHub = () => {
    if (!oauthConfigured) {
      setAuthNotice(
        "GitHub OAuth keys are not set in .env — opening Pulse Setup in Demo Mode."
      );
      setPulseModalOpen(true);
      setTimeout(() => setAuthNotice(null), 5000);
      return;
    }
    void signIn("github");
  };

  const sessionUsername =
    (session?.user as { username?: string } | undefined)?.username ??
    session?.user?.name;

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-30 flex flex-col gap-2 px-4 pt-3 sm:px-6">
      <div className="pointer-events-auto flex flex-wrap items-center justify-between gap-3 rounded-xl border border-cyan-500/20 bg-slate-950/80 px-4 py-2.5 shadow-[0_8px_32px_rgba(0,0,0,0.6)] backdrop-blur-md">
        {/* Pixel-Art Brand Badge */}
        <button
          type="button"
          onClick={resetCamera}
          className="flex items-center gap-3 text-left transition hover:opacity-90"
          title="Return to Downtown (0,0)"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-cyan-400/40 bg-slate-900 shadow-[0_0_16px_rgba(34,211,238,0.25)]">
            <svg
              viewBox="0 0 16 16"
              className="h-6 w-6"
              shapeRendering="crispEdges"
              aria-hidden="true"
            >
              <rect x="1" y="7" width="3" height="8" fill="#3178c6" />
              <rect x="2" y="9" width="1" height="1" fill="#fde047" />
              <rect x="2" y="11" width="1" height="1" fill="#67e8f9" />
              <rect x="5" y="3" width="4" height="12" fill="#22d3ee" />
              <rect x="6" y="1" width="2" height="2" fill="#34d399" />
              <rect x="6" y="5" width="1" height="1" fill="#fde047" />
              <rect x="7" y="7" width="1" height="1" fill="#fde047" />
              <rect x="6" y="10" width="1" height="1" fill="#ffffff" />
              <rect x="10" y="5" width="4" height="10" fill="#a855f7" />
              <rect x="11" y="7" width="1" height="1" fill="#fde047" />
              <rect x="12" y="9" width="1" height="1" fill="#67e8f9" />
            </svg>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-base font-extrabold tracking-widest text-white">
                GIT CITY
              </span>
              <span className="hidden rounded border border-cyan-400/30 bg-cyan-500/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-cyan-300 sm:inline-block">
                3D METROPOLIS
              </span>
            </div>
            <p className="hidden font-mono text-[10px] text-slate-400 md:block">
              LIVE GITHUB DEVELOPER SKYLINE
            </p>
          </div>
        </button>

        {/* Center Search Input */}
        <form
          onSubmit={handleSubmit}
          className="relative order-3 w-full md:order-2 md:max-w-md lg:max-w-lg"
        >
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-cyan-400/70" />
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              if (searchError) clearSearchError();
            }}
            placeholder="Search GitHub username (e.g. torvalds, gaearon, sindresorhus)..."
            className="w-full rounded-lg border border-cyan-500/25 bg-slate-900/80 py-2 pl-9 pr-24 font-mono text-xs text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-400/50"
          />
          {query && !isSearching && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                clearSearchError();
              }}
              className="absolute right-16 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-200"
              aria-label="Clear search"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
          <button
            type="submit"
            disabled={isSearching || !query.trim()}
            className="absolute right-1.5 top-1/2 flex -translate-y-1/2 items-center gap-1 rounded-md bg-cyan-500/20 px-2.5 py-1 font-mono text-[11px] font-semibold text-cyan-300 transition hover:bg-cyan-500/30 disabled:opacity-40"
          >
            {isSearching ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              "LOCATE"
            )}
          </button>
        </form>

        {/* Right Actions */}
        <div className="order-2 flex items-center gap-2 md:order-3">
          <button
            type="button"
            onClick={() => setPulseModalOpen(true)}
            className="flex items-center gap-1.5 rounded-lg border border-emerald-500/35 bg-emerald-500/10 px-3 py-1.5 font-mono text-xs font-semibold text-emerald-300 transition hover:border-emerald-400 hover:bg-emerald-500/20"
          >
            <Activity className="h-3.5 w-3.5 animate-pulse" />
            <span>Pulse Setup</span>
          </button>

          {status === "authenticated" && session?.user ? (
            <div className="flex items-center gap-2 rounded-lg border border-cyan-500/30 bg-slate-900/90 px-2.5 py-1">
              {session.user.image && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={session.user.image}
                  alt={sessionUsername ?? "GitHub user"}
                  className="h-6 w-6 rounded-full border border-cyan-400/40"
                />
              )}
              <span className="hidden font-mono text-xs text-cyan-200 sm:inline">
                @{sessionUsername}
              </span>
              <button
                type="button"
                onClick={() => void signOut()}
                className="p-1 text-slate-400 transition hover:text-rose-400"
                title="Disconnect GitHub"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleConnectGitHub}
              className="flex items-center gap-1.5 rounded-lg border border-cyan-400/40 bg-cyan-500/15 px-3 py-1.5 font-mono text-xs font-semibold text-cyan-200 shadow-[0_0_16px_rgba(34,211,238,0.18)] transition hover:border-cyan-300 hover:bg-cyan-500/25"
            >
              <Github className="h-3.5 w-3.5" />
              <span>Connect GitHub</span>
            </button>
          )}
        </div>
      </div>

      {/* Inline Search Error / Auth Notice Toast */}
      {(searchError || authNotice) && (
        <div className="pointer-events-auto mx-auto flex items-center gap-2 rounded-lg border border-amber-400/40 bg-slate-950/90 px-3.5 py-2 font-mono text-xs text-amber-200 shadow-lg backdrop-blur-md">
          <span>{searchError ?? authNotice}</span>
          <button
            type="button"
            onClick={() => {
              clearSearchError();
              setAuthNotice(null);
            }}
            className="text-slate-400 hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </header>
  );
}
