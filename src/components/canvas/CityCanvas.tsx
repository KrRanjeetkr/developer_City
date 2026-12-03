"use client";

import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
import { ActivePulseBeacons } from "@/components/canvas/ActivePulseBeacons";
import { CameraController } from "@/components/canvas/CameraController";
import { CityEnvironment } from "@/components/canvas/CityEnvironment";
import { InstancedBuildings } from "@/components/canvas/InstancedBuildings";
import { useCityStore } from "@/store/useCityStore";

export function CityCanvas() {
  const selectBuilding = useCityStore((s) => s.selectBuilding);

  return (
    <div className="absolute inset-0 h-full w-full bg-[#060913]">
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [45, 45, 45], fov: 42, near: 0.5, far: 500 }}
        onPointerMissed={() => selectBuilding(null, false)}
      >
        <color attach="background" args={["#060913"]} />
        <fogExp2 attach="fog" args={["#060913", 0.0065]} />

        {/* Cybernetic Ambient & Key Lighting */}
        <ambientLight intensity={0.55} color="#94a3b8" />
        <hemisphereLight args={["#38bdf8", "#0f172a", 0.65]} />
        <directionalLight
          position={[55, 85, 45]}
          intensity={1.35}
          color="#e0f2fe"
          castShadow
          shadow-mapSize={[2048, 2048]}
          shadow-camera-left={-90}
          shadow-camera-right={90}
          shadow-camera-top={90}
          shadow-camera-bottom={-90}
          shadow-camera-near={10}
          shadow-camera-far={240}
        />
        <directionalLight
          position={[-45, 30, -50]}
          intensity={0.45}
          color="#a855f7"
        />

        <Suspense fallback={null}>
          <CityEnvironment />
          <InstancedBuildings />
          <ActivePulseBeacons />
          <CameraController />

          <EffectComposer>
            <Bloom
              intensity={0.6}
              luminanceThreshold={0.85}
              mipmapBlur
            />
          </EffectComposer>
        </Suspense>
      </Canvas>
    </div>
  );
}
