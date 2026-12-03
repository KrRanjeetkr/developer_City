"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { getAvenueWorldPositions } from "@/lib/cityGrid";

interface TrafficPacket {
  axis: "x" | "z";
  avenuePos: number;
  laneOffset: number;
  progress: number;
  speed: number;
  direction: 1 | -1;
  color: THREE.Color;
}

const ROAD_SPAN = 190;
const PACKET_COUNT = 120;
const TEMP_OBJ = new THREE.Object3D();

export function CityEnvironment() {
  const trafficMeshRef = useRef<THREE.InstancedMesh>(null);

  const avenues = useMemo(() => getAvenueWorldPositions(20), []);

  const packets = useMemo<TrafficPacket[]>(() => {
    const list: TrafficPacket[] = [];
    const safeAvenues = avenues.length > 0 ? avenues : [-9.25, 9.25];
    const cyan = new THREE.Color("#22d3ee");
    const amber = new THREE.Color("#f59e0b");
    const purple = new THREE.Color("#a855f7");

    for (let i = 0; i < PACKET_COUNT; i++) {
      const axis: "x" | "z" = i % 2 === 0 ? "x" : "z";
      const avenuePos = safeAvenues[i % safeAvenues.length];
      const direction: 1 | -1 = i % 3 === 0 ? -1 : 1;
      const laneOffset = direction * 0.45;
      const progress = (i / PACKET_COUNT) * ROAD_SPAN - ROAD_SPAN / 2;
      const speed = 7 + (i % 5) * 2.4;
      const color = i % 5 === 0 ? amber : axis === "x" ? cyan : purple;

      list.push({
        axis,
        avenuePos,
        laneOffset,
        progress,
        speed,
        direction,
        color,
      });
    }
    return list;
  }, [avenues]);

  useEffect(() => {
    const mesh = trafficMeshRef.current;
    if (!mesh) return;
    for (let i = 0; i < packets.length; i++) {
      mesh.setColorAt(i, packets[i].color);
    }
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [packets]);

  useFrame((_, delta) => {
    const mesh = trafficMeshRef.current;
    if (!mesh) return;
    const clampedDelta = Math.min(delta, 0.05);
    const halfSpan = ROAD_SPAN / 2;

    for (let i = 0; i < packets.length; i++) {
      const p = packets[i];
      p.progress += p.speed * p.direction * clampedDelta;
      if (p.progress > halfSpan) p.progress = -halfSpan;
      if (p.progress < -halfSpan) p.progress = halfSpan;

      if (p.axis === "x") {
        TEMP_OBJ.position.set(p.progress, 0.16, p.avenuePos + p.laneOffset);
        TEMP_OBJ.scale.set(0.65, 0.16, 0.22);
      } else {
        TEMP_OBJ.position.set(p.avenuePos + p.laneOffset, 0.16, p.progress);
        TEMP_OBJ.scale.set(0.22, 0.16, 0.65);
      }
      TEMP_OBJ.rotation.set(0, 0, 0);
      TEMP_OBJ.updateMatrix();
      mesh.setMatrixAt(i, TEMP_OBJ.matrix);
    }

    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <group>
      {/* Cybernetic Ground Plane */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.02, 0]}
        receiveShadow
      >
        <planeGeometry args={[420, 420]} />
        <meshStandardMaterial
          color="#050812"
          roughness={0.92}
          metalness={0.15}
        />
      </mesh>

      {/* Crisp Blueprint Grid */}
      <gridHelper
        args={[240, 80, "#164e63", "#0c1b33"]}
        position={[0, 0.01, 0]}
      />

      {/* Glowing Neon Avenues (Commits = Cyan X-Avenues, PRs = Violet Z-Avenues) */}
      {avenues.map((pos) => (
        <group key={`avenue-${pos}`}>
          {/* X-axis avenue */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, pos]}>
            <planeGeometry args={[ROAD_SPAN, 1.85]} />
            <meshBasicMaterial color="#0b172a" />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, pos]}>
            <planeGeometry args={[ROAD_SPAN, 0.16]} />
            <meshBasicMaterial
              color="#06b6d4"
              transparent
              opacity={0.7}
              toneMapped={false}
            />
          </mesh>

          {/* Z-axis avenue */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[pos, 0.03, 0]}>
            <planeGeometry args={[1.85, ROAD_SPAN]} />
            <meshBasicMaterial color="#0b172a" />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[pos, 0.04, 0]}>
            <planeGeometry args={[0.16, ROAD_SPAN]} />
            <meshBasicMaterial
              color="#8b5cf6"
              transparent
              opacity={0.65}
              toneMapped={false}
            />
          </mesh>
        </group>
      ))}

      {/* Downtown Central Origin Glow */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, 0]}>
        <ringGeometry args={[2.1, 2.35, 4]} />
        <meshBasicMaterial
          color="#38bdf8"
          transparent
          opacity={0.45}
          toneMapped={false}
        />
      </mesh>

      {/* Instanced Commit & PR Data Traffic */}
      <instancedMesh
        ref={trafficMeshRef}
        args={[undefined, undefined, PACKET_COUNT]}
        frustumCulled={false}
      >
        <boxGeometry args={[1, 1, 1]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
    </group>
  );
}
