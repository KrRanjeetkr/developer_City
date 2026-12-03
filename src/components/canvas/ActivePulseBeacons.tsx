"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import { gridToWorld } from "@/lib/cityGrid";
import { useCityStore } from "@/store/useCityStore";
import type { DeveloperBuildingDTO } from "@/types/city";

const PULSE_WINDOW_MS = 5 * 60 * 1000;

interface SingleBeaconProps {
  building: DeveloperBuildingDTO;
  onSelect: (id: string) => void;
}

function PulseBeaconItem({ building, onSelect }: SingleBeaconProps) {
  const beamRef = useRef<THREE.Mesh>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);

  const { x, z } = useMemo(
    () => gridToWorld(building.gridX, building.gridZ),
    [building.gridX, building.gridZ]
  );

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();

    if (beamRef.current) {
      const mat = beamRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = 0.24 + Math.sin(t * 3.5) * 0.1;
      const scaleXZ = 1 + Math.sin(t * 4) * 0.12;
      beamRef.current.scale.set(scaleXZ, 1, scaleXZ);
    }

    if (ring1Ref.current) {
      const phase1 = (t * 0.65) % 1;
      const s1 = 1 + phase1 * 3.2;
      ring1Ref.current.scale.set(s1, s1, 1);
      (ring1Ref.current.material as THREE.MeshBasicMaterial).opacity =
        (1 - phase1) * 0.75;
    }

    if (ring2Ref.current) {
      const phase2 = (t * 0.65 + 0.5) % 1;
      const s2 = 1 + phase2 * 3.2;
      ring2Ref.current.scale.set(s2, s2, 1);
      (ring2Ref.current.material as THREE.MeshBasicMaterial).opacity =
        (1 - phase2) * 0.75;
    }
  });

  const beamHeight = 28;
  const baseRadius = Math.max(1.1, building.buildingWidth * 0.65);

  return (
    <group position={[x, 0, z]}>
      {/* Vertical Neon Laser Sky-Beam */}
      <mesh
        ref={beamRef}
        position={[0, building.buildingHeight + beamHeight / 2, 0]}
      >
        <cylinderGeometry args={[0.14, 0.42, beamHeight, 12, 1, true]} />
        <meshBasicMaterial
          color="#22d3ee"
          transparent
          opacity={0.3}
          side={THREE.DoubleSide}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>

      {/* Rooftop Glowing Beacon Core */}
      <mesh position={[0, building.buildingHeight + 0.5, 0]}>
        <octahedronGeometry args={[0.45, 0]} />
        <meshBasicMaterial color="#34d399" toneMapped={false} />
      </mesh>

      {/* Expanding Ground Radar Wave 1 */}
      <mesh
        ref={ring1Ref}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.12, 0]}
      >
        <ringGeometry args={[baseRadius, baseRadius + 0.25, 36]} />
        <meshBasicMaterial
          color="#22d3ee"
          transparent
          opacity={0.75}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>

      {/* Expanding Ground Radar Wave 2 */}
      <mesh
        ref={ring2Ref}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.12, 0]}
      >
        <ringGeometry args={[baseRadius, baseRadius + 0.25, 36]} />
        <meshBasicMaterial
          color="#a855f7"
          transparent
          opacity={0.75}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>

      {/* Floating PULSE LIVE Badge */}
      <Html
        position={[0, building.buildingHeight + 4.4, 0]}
        center
        distanceFactor={62}
      >
        <button
          type="button"
          onClick={() => onSelect(building.id)}
          className="group flex flex-col gap-1 rounded-lg border border-emerald-400/50 bg-slate-950/90 px-2.5 py-1.5 text-left shadow-[0_0_20px_rgba(16,185,129,0.35)] backdrop-blur-md transition hover:border-cyan-300"
        >
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 animate-ping rounded-full bg-emerald-400" />
            <span className="font-mono text-[11px] font-bold text-white">
              @{building.username}
            </span>
            <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 font-mono text-[9px] font-semibold tracking-wider text-emerald-300 border border-emerald-400/30">
              PULSE LIVE
            </span>
          </div>
          {(building.activeRepo || building.activeLanguage) && (
            <div className="flex items-center gap-1.5 font-mono text-[10px] text-cyan-200">
              <span className="inline-block h-1.5 w-1.5 rounded-sm bg-cyan-400" />
              <span className="truncate max-w-[135px]">
                {building.activeRepo ?? "workspace"}
              </span>
              {building.activeLanguage && (
                <span className="text-slate-400">
                  ({building.activeLanguage})
                </span>
              )}
            </div>
          )}
        </button>
      </Html>
    </group>
  );
}

export function ActivePulseBeacons() {
  const buildings = useCityStore((s) => s.buildings);
  const selectBuilding = useCityStore((s) => s.selectBuilding);
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNowMs(Date.now()), 15_000);
    return () => clearInterval(timer);
  }, []);

  const activeBuildings = useMemo(() => {
    return buildings.filter((b) => {
      if (!b.lastPulseAt) return false;
      const ts = Date.parse(b.lastPulseAt);
      return !Number.isNaN(ts) && nowMs - ts <= PULSE_WINDOW_MS;
    });
  }, [buildings, nowMs]);

  return (
    <group>
      {activeBuildings.map((b) => (
        <PulseBeaconItem
          key={b.id}
          building={b}
          onSelect={(id) => selectBuilding(id, true)}
        />
      ))}
    </group>
  );
}
