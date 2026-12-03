"use client";

import { useMemo, useState } from "react";
import { signIn, useSession } from "next-auth/react";
import {
  Activity,
  Check,
  Copy,
  Github,
  KeyRound,
  Loader2,
  Terminal,
  X,
} from "lucide-react";
import { useCityStore } from "@/store/useCityStore";

export function PulseSetupModal() {
  const isOpen = useCityStore((s) => s.isPulseModalOpen);
  const setOpen = useCityStore((s) => s.setPulseModalOpen);
  const buildings = useCityStore((s) => s.buildings);
  const selectedBuildingId = useCityStore((s) => s.selectedBuildingId);
  const fetchActivePulses = useCityStore((s) => s.fetchActivePulses);

  const { data: session } = useSession();

  const [generatedKey, setGeneratedKey] = useState<string | null>(null);
  const [targetUsername, setTargetUsername] = useState<string>("cyber_developer");
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const selectedBuilding = useMemo(
    () => buildings.find((b) => b.id === selectedBuildingId) ?? null,
    [buildings, selectedBuildingId]
  );

  const sessionUsername = (
    session?.user as { username?: string } | undefined
  )?.username;

  if (!isOpen) return null;

  const effectiveUsername =
    sessionUsername ?? selectedBuilding?.username ?? targetUsername;

  const activeKey = generatedKey ?? "gc_demo_cyber_developer";
  const origin =
    typeof window !== "undefined"
      ? window.location.origin
      : "http://localhost:3000";

  const curlCmd = `curl -X POST ${origin}/api/pulse \\
  -H "Authorization: Bearer ${activeKey}" \\
  -H "Content-Type: application/json" \\
  -d '{"activeRepo":"git-city","activeLanguage":"TypeScript"}'`;

  const watcherCmd = `PULSE_API_KEY=${activeKey} GIT_CITY_URL=${origin} node pulse-watcher/index.js`;

  const handleGenerateKey = async () => {
    setIsGenerating(true);
    setError(null);
    try {
      const res = await fetch("/api/user/key", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ demoUsername: effectiveUsername }),
      });

      const data = (await res.json()) as {
        pulseApiKey?: string;
        username?: string;
        error?: string;
      };

      if (!res.ok || !data.pulseApiKey) {
        setError(data.error ?? "Failed to generate Pulse API key.");
      } else {
        setGeneratedKey(data.pulseApiKey);
        if (data.username) setTargetUsername(data.username);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Request failed.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleTestHeartbeat = async () => {
    setError(null);
    try {
      const res = await fetch("/api/pulse", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${activeKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          activeRepo: "git-city",
          activeLanguage: "TypeScript",
        }),
      });
      if (!res.ok) {
        const d = (await res.json()) as { error?: string };
        setError(d.error ?? "Heartbeat failed.");
        return;
      }
      await fetchActivePulses();
      setCopiedId("pinged");
      setTimeout(() => setCopiedId(null), 2500);
    } catch {
      setError("Failed to send test heartbeat.");
    }
  };

  const copyText = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-xl rounded-2xl border border-cyan-500/30 bg-slate-950/95 p-6 text-slate-100 shadow-[0_0_50px_rgba(34,211,238,0.2)]">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-cyan-500/20 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-emerald-400/40 bg-emerald-500/15">
              <Activity className="h-5 w-5 text-emerald-400" />
            </div>
            <div>
              <h2 className="font-mono text-base font-bold text-white">
                PULSE LIVE BEACON SETUP
              </h2>
              <p className="font-mono text-xs text-slate-400">
                Stream real-time coding activity to your rooftop radar in Git City
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Key Generation Section */}
        <div className="mt-4 space-y-4">
          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-mono text-xs">
                <span className="text-slate-400">Target Building: </span>
                <span className="font-bold text-cyan-300">
                  @{effectiveUsername}
                </span>
              </div>

              <div className="flex items-center gap-2">
                {!sessionUsername && (
                  <button
                    type="button"
                    onClick={() => void signIn("github")}
                    className="flex items-center gap-1 rounded-md border border-slate-700 bg-slate-800 px-2.5 py-1 font-mono text-[11px] text-slate-200 hover:border-cyan-400"
                  >
                    <Github className="h-3 w-3" />
                    <span>GitHub Login</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleGenerateKey}
                  disabled={isGenerating}
                  className="flex items-center gap-1.5 rounded-md bg-cyan-500/20 px-3 py-1 font-mono text-xs font-semibold text-cyan-200 border border-cyan-400/40 transition hover:bg-cyan-500/30 disabled:opacity-50"
                >
                  {isGenerating ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <KeyRound className="h-3.5 w-3.5" />
                  )}
                  <span>
                    {generatedKey ? "Rotate API Key" : "Generate API Key"}
                  </span>
                </button>
              </div>
            </div>

            <div className="mt-2.5 flex items-center justify-between gap-2 rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 font-mono text-xs">
              <code className="truncate text-emerald-300">{activeKey}</code>
              <button
                type="button"
                onClick={() => copyText("key", activeKey)}
                className="flex shrink-0 items-center gap-1 text-slate-400 hover:text-white"
              >
                {copiedId === "key" ? (
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
          </div>

          {error && (
            <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 font-mono text-xs text-rose-200">
              {error}
            </div>
          )}

          {/* Option 1: Standalone Watcher */}
          <div>
            <div className="mb-1.5 flex items-center justify-between font-mono text-xs text-slate-300">
              <span className="flex items-center gap-1.5 font-semibold">
                <Terminal className="h-3.5 w-3.5 text-cyan-400" />
                <span>1. Run Local File Watcher</span>
              </span>
              <button
                type="button"
                onClick={() => copyText("watcher", watcherCmd)}
                className="flex items-center gap-1 text-[11px] text-cyan-300 hover:text-cyan-200"
              >
                {copiedId === "watcher" ? (
                  <>
                    <Check className="h-3 w-3" /> Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" /> Copy
                  </>
                )}
              </button>
            </div>
            <pre className="overflow-x-auto rounded-lg border border-slate-800 bg-slate-900/90 p-3 font-mono text-[11px] text-cyan-200">
              {watcherCmd}
            </pre>
          </div>

          {/* Option 2: cURL Heartbeat */}
          <div>
            <div className="mb-1.5 flex items-center justify-between font-mono text-xs text-slate-300">
              <span className="font-semibold">2. Or Send Manual Heartbeat</span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleTestHeartbeat}
                  className="rounded border border-emerald-400/40 bg-emerald-500/15 px-2 py-0.5 text-[11px] text-emerald-300 hover:bg-emerald-500/25"
                >
                  {copiedId === "pinged" ? "Beacon Lit!" : "Send Test Ping"}
                </button>
                <button
                  type="button"
                  onClick={() => copyText("curl", curlCmd)}
                  className="flex items-center gap-1 text-[11px] text-cyan-300 hover:text-cyan-200"
                >
                  {copiedId === "curl" ? (
                    <>
                      <Check className="h-3 w-3" /> Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" /> Copy
                    </>
                  )}
                </button>
              </div>
            </div>
            <pre className="overflow-x-auto rounded-lg border border-slate-800 bg-slate-900/90 p-3 font-mono text-[11px] text-slate-300">
              {curlCmd}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
