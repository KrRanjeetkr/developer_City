"use client";

import {
  Box,
  Compass,
  Map,
  Orbit,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { useCityStore } from "@/store/useCityStore";

export function BottomControls() {
  const cameraMode = useCityStore((s) => s.cameraMode);
  const autoRotate = useCityStore((s) => s.autoRotate);
  const toggleCameraMode = useCityStore((s) => s.toggleCameraMode);
  const toggleAutoRotate = useCityStore((s) => s.toggleAutoRotate);
  const triggerZoom = useCityStore((s) => s.triggerZoom);
  const resetCamera = useCityStore((s) => s.resetCamera);

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-20 flex justify-center px-4">
      <div className="pointer-events-auto flex flex-wrap items-center gap-1.5 rounded-xl border border-cyan-500/25 bg-slate-950/85 px-3 py-2 shadow-[0_8px_32px_rgba(0,0,0,0.65)] backdrop-blur-md">
        <button
          type="button"
          onClick={() => triggerZoom(-1)}
          className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-mono text-xs text-slate-200 transition hover:bg-slate-800 hover:text-cyan-300"
          title="Zoom In"
        >
          <ZoomIn className="h-3.5 w-3.5 text-cyan-400" />
          <span className="hidden sm:inline">Zoom In</span>
        </button>

        <button
          type="button"
          onClick={() => triggerZoom(1)}
          className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-mono text-xs text-slate-200 transition hover:bg-slate-800 hover:text-cyan-300"
          title="Zoom Out"
        >
          <ZoomOut className="h-3.5 w-3.5 text-cyan-400" />
          <span className="hidden sm:inline">Zoom Out</span>
        </button>

        <div className="h-4 w-px bg-slate-800" />

        <button
          type="button"
          onClick={resetCamera}
          className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-mono text-xs text-slate-200 transition hover:bg-slate-800 hover:text-cyan-300"
          title="Reset Camera to Downtown (0,0)"
        >
          <Compass className="h-3.5 w-3.5 text-cyan-400" />
          <span>Reset View</span>
        </button>

        <button
          type="button"
          onClick={toggleCameraMode}
          className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-mono text-xs transition ${
            cameraMode === "2d"
              ? "bg-cyan-500/20 text-cyan-200 border border-cyan-400/40"
              : "text-slate-200 hover:bg-slate-800 hover:text-cyan-300"
          }`}
          title="Toggle 2D / 3D Camera"
        >
          {cameraMode === "3d" ? (
            <>
              <Map className="h-3.5 w-3.5 text-purple-400" />
              <span>2D / 3D: 3D</span>
            </>
          ) : (
            <>
              <Box className="h-3.5 w-3.5 text-cyan-400" />
              <span>2D / 3D: 2D</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={toggleAutoRotate}
          className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-mono text-xs transition ${
            autoRotate
              ? "border border-emerald-400/40 bg-emerald-500/20 text-emerald-200"
              : "text-slate-200 hover:bg-slate-800 hover:text-cyan-300"
          }`}
          title="Toggle Auto-Rotate Orbit"
        >
          <Orbit
            className={`h-3.5 w-3.5 ${
              autoRotate ? "animate-spin text-emerald-400" : "text-slate-400"
            }`}
          />
          <span>Orbit</span>
        </button>
      </div>
    </div>
  );
}
