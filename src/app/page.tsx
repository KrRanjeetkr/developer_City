"use client";

import { useEffect } from "react";
import dynamic from "next/dynamic";
import { BottomControls } from "@/components/hud/BottomControls";
import { CityStatsSidebar } from "@/components/hud/CityStatsSidebar";
import { DeveloperInspector } from "@/components/hud/DeveloperInspector";
import { PulseSetupModal } from "@/components/hud/PulseSetupModal";
import { TopNavbar } from "@/components/hud/TopNavbar";
import { useCityStore } from "@/store/useCityStore";

const CityCanvas = dynamic(
  () => import("@/components/canvas/CityCanvas").then((mod) => mod.CityCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-screen w-screen items-center justify-center bg-[#060913] font-mono text-sm text-cyan-300">
        INITIALIZING GIT CITY METROPOLIS...
      </div>
    ),
  }
);

export default function HomePage() {
  const fetchCity = useCityStore((s) => s.fetchCity);
  const fetchActivePulses = useCityStore((s) => s.fetchActivePulses);
  const isLoadingCity = useCityStore((s) => s.isLoadingCity);

  useEffect(() => {
    void fetchCity();

    const interval = setInterval(() => {
      void fetchActivePulses();
    }, 15_000);

    return () => clearInterval(interval);
  }, [fetchCity, fetchActivePulses]);

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#060913]">
      <CityCanvas />

      <TopNavbar />
      <CityStatsSidebar />
      <DeveloperInspector />
      <BottomControls />
      <PulseSetupModal />

      {isLoadingCity && (
        <div className="pointer-events-none fixed inset-x-0 top-20 z-20 flex justify-center">
          <div className="rounded-full border border-cyan-500/30 bg-slate-950/90 px-4 py-1.5 font-mono text-xs text-cyan-300 shadow-lg backdrop-blur-md">
            Loading developer skyline...
          </div>
        </div>
      )}
    </main>
  );
}
