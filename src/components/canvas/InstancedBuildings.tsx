"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { ThreeEvent, useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import { gridToWorld } from "@/lib/cityGrid";
import { createPixelFacadeTextures } from "@/lib/pixelTextures";
import { useCityStore } from "@/store/useCityStore";

const TEMP_OBJ = new THREE.Object3D();
const TEMP_COLOR = new THREE.Color();
const WHITE = new THREE.Color("#ffffff");

export function InstancedBuildings() {
  const buildings = useCityStore((s) => s.buildings);
  const selectedBuildingId = useCityStore((s) => s.selectedBuildingId);
  const hoveredBuildingId = useCityStore((s) => s.hoveredBuildingId);
  const languageFilter = useCityStore((s) => s.languageFilter);
  const selectBuilding = useCityStore((s) => s.selectBuilding);
  const setHoveredBuilding = useCityStore((s) => s.setHoveredBuilding);

  const bodyMeshRef = useRef<THREE.InstancedMesh>(null);
  const crownMeshRef = useRef<THREE.InstancedMesh>(null);
  const selectedRingRef = useRef<THREE.Mesh>(null);

  const capacity = useMemo(
    () => Math.max(512, Math.ceil((buildings.length + 64) / 128) * 128),
    [buildings.length]
  );

  const textures = useMemo(() => {
    if (typeof document === "undefined") return null;
    return createPixelFacadeTextures();
  }, []);

  useEffect(() => {
    return () => {
      textures?.map.dispose();
      textures?.emissiveMap.dispose();
    };
  }, [textures]);

  // Populate instanced matrices and colors whenever buildings, filter, or selection changes
  useEffect(() => {
    const bodyMesh = bodyMeshRef.current;
    const crownMesh = crownMeshRef.current;
    if (!bodyMesh || !crownMesh) return;

    bodyMesh.count = buildings.length;
    crownMesh.count = buildings.length;

    for (let i = 0; i < buildings.length; i++) {
      const b = buildings[i];
      const { x, z } = gridToWorld(b.gridX, b.gridZ);

      // Main pixel-art tower body
      TEMP_OBJ.position.set(x, b.buildingHeight / 2, z);
      TEMP_OBJ.rotation.set(0, 0, 0);
      TEMP_OBJ.scale.set(b.buildingWidth, b.buildingHeight, b.buildingWidth);
      TEMP_OBJ.updateMatrix();
      bodyMesh.setMatrixAt(i, TEMP_OBJ.matrix);

      // Glowing rooftop crown / spire base for tall structures
      const isTall = b.buildingHeight >= 14;
      const crownHeight = isTall ? Math.min(2.2, b.buildingHeight * 0.08) : 0.001;
      const crownWidth = isTall ? b.buildingWidth * 0.62 : 0.001;
      TEMP_OBJ.position.set(x, b.buildingHeight + crownHeight / 2, z);
      TEMP_OBJ.scale.set(crownWidth, crownHeight, crownWidth);
      TEMP_OBJ.updateMatrix();
      crownMesh.setMatrixAt(i, TEMP_OBJ.matrix);

      // Compute instance color tint from languageColor
      TEMP_COLOR.set(b.languageColor);
      const isSelected = b.id === selectedBuildingId;
      const isHovered = b.id === hoveredBuildingId;
      const matchesFilter =
        !languageFilter ||
        b.topLanguage.toLowerCase() === languageFilter.toLowerCase();

      if (isSelected || isHovered) {
        TEMP_COLOR.lerp(WHITE, 0.35);
      } else if (!matchesFilter) {
        TEMP_COLOR.multiplyScalar(0.16);
      } else {
        // Blend slightly toward neutral slate so window textures pop cleanly
        TEMP_COLOR.lerp(WHITE, 0.12);
      }

      bodyMesh.setColorAt(i, TEMP_COLOR);
      crownMesh.setColorAt(
        i,
        matchesFilter ? TEMP_COLOR.clone().lerp(WHITE, 0.25) : TEMP_COLOR
      );
    }

    bodyMesh.instanceMatrix.needsUpdate = true;
    crownMesh.instanceMatrix.needsUpdate = true;
    if (bodyMesh.instanceColor) bodyMesh.instanceColor.needsUpdate = true;
    if (crownMesh.instanceColor) crownMesh.instanceColor.needsUpdate = true;
    bodyMesh.computeBoundingSphere();
    crownMesh.computeBoundingSphere();
  }, [buildings, selectedBuildingId, hoveredBuildingId, languageFilter]);

  useFrame(({ clock }) => {
    if (selectedRingRef.current) {
      const s = 1 + Math.sin(clock.getElapsedTime() * 4) * 0.08;
      selectedRingRef.current.scale.set(s, s, 1);
    }
  });

  const handlePointerMove = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    if (e.instanceId === undefined) return;
    const building = buildings[e.instanceId];
    if (building && building.id !== hoveredBuildingId) {
      setHoveredBuilding(building.id);
    }
    document.body.style.cursor = "pointer";
  };

  const handlePointerOut = () => {
    setHoveredBuilding(null);
    document.body.style.cursor = "auto";
  };

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (e.instanceId === undefined) return;
    const building = buildings[e.instanceId];
    if (building) {
      selectBuilding(building.id, true);
    }
  };

  const hoveredBuilding = useMemo(
    () => buildings.find((b) => b.id === hoveredBuildingId) ?? null,
    [buildings, hoveredBuildingId]
  );

  const selectedBuilding = useMemo(
    () => buildings.find((b) => b.id === selectedBuildingId) ?? null,
    [buildings, selectedBuildingId]
  );

  const selectedPos = useMemo(() => {
    if (!selectedBuilding) return null;
    return gridToWorld(selectedBuilding.gridX, selectedBuilding.gridZ);
  }, [selectedBuilding]);

  const hoveredPos = useMemo(() => {
    if (!hoveredBuilding) return null;
    return gridToWorld(hoveredBuilding.gridX, hoveredBuilding.gridZ);
  }, [hoveredBuilding]);

  return (
    <group>
      {/* Main Instanced Buildings Mesh (1 draw call) */}
      <instancedMesh
        ref={bodyMeshRef}
        args={[undefined, undefined, capacity]}
        castShadow
        receiveShadow
        frustumCulled={false}
        onPointerMove={handlePointerMove}
        onPointerOut={handlePointerOut}
        onClick={handleClick}
      >
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial
          map={textures?.map ?? null}
          emissiveMap={textures?.emissiveMap ?? null}
          emissive="#ffffff"
          emissiveIntensity={1.15}
          roughness={0.55}
          metalness={0.28}
        />
      </instancedMesh>

      {/* Instanced Neon Rooftop Crowns (1 draw call) */}
      <instancedMesh
        ref={crownMeshRef}
        args={[undefined, undefined, capacity]}
        frustumCulled={false}
      >
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial
          emissive="#38bdf8"
          emissiveIntensity={1.5}
          roughness={0.3}
          metalness={0.6}
          toneMapped={false}
        />
      </instancedMesh>

      {/* Selected Building Neon Base & Wireframe Highlight */}
      {selectedBuilding && selectedPos && (
        <group position={[selectedPos.x, 0, selectedPos.z]}>
          <mesh
            position={[0, selectedBuilding.buildingHeight / 2, 0]}
            scale={[
              selectedBuilding.buildingWidth + 0.18,
              selectedBuilding.buildingHeight + 0.18,
              selectedBuilding.buildingWidth + 0.18,
            ]}
          >
            <boxGeometry args={[1, 1, 1]} />
            <meshBasicMaterial
              color="#22d3ee"
              wireframe
              transparent
              opacity={0.75}
            />
          </mesh>
          <mesh
            ref={selectedRingRef}
            rotation={[-Math.PI / 2, 0, 0]}
            position={[0, 0.08, 0]}
          >
            <ringGeometry
              args={[
                selectedBuilding.buildingWidth * 0.78,
                selectedBuilding.buildingWidth * 0.98,
                32,
              ]}
            />
            <meshBasicMaterial
              color="#22d3ee"
              transparent
              opacity={0.9}
              toneMapped={false}
            />
          </mesh>
        </group>
      )}

      {/* Floating Hover Tooltip */}
      {hoveredBuilding && hoveredPos && (
        <Html
          position={[
            hoveredPos.x,
            hoveredBuilding.buildingHeight + 2.4,
            hoveredPos.z,
          ]}
          center
          distanceFactor={55}
          style={{ pointerEvents: "none" }}
        >
          <div className="flex items-center gap-2.5 rounded-lg border border-cyan-400/50 bg-slate-950/95 px-3 py-2 text-xs text-slate-100 shadow-[0_0_24px_rgba(34,211,238,0.35)] backdrop-blur-md whitespace-nowrap">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={hoveredBuilding.avatarUrl}
              alt={hoveredBuilding.username}
              className="h-7 w-7 rounded-md border border-cyan-400/40 object-cover"
            />
            <div>
              <div className="flex items-center gap-1.5 font-mono font-semibold text-cyan-300">
                <span>@{hoveredBuilding.username}</span>
                <span
                  className="inline-block h-2 w-2 rounded-full"
                  style={{ backgroundColor: hoveredBuilding.languageColor }}
                />
              </div>
              <div className="font-mono text-[11px] text-slate-300">
                Commits: {hoveredBuilding.totalContributions.toLocaleString()} ·{" "}
                <span className="text-slate-400">
                  {hoveredBuilding.topLanguage}
                </span>
              </div>
            </div>
          </div>
        </Html>
      )}
    </group>
  );
}
