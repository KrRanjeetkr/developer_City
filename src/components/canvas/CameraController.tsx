"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { MapControls } from "@react-three/drei";
import type { MapControls as MapControlsImpl } from "three-stdlib";
import { useCityStore } from "@/store/useCityStore";

const DESIRED_TARGET = new THREE.Vector3();
const DESIRED_CAM_POS = new THREE.Vector3();

export function CameraController() {
  const controlsRef = useRef<MapControlsImpl>(null);
  const isAnimatingRef = useRef(false);

  const cameraTarget = useCityStore((s) => s.cameraTarget);
  const cameraMode = useCityStore((s) => s.cameraMode);
  const autoRotate = useCityStore((s) => s.autoRotate);
  const zoomStepTrigger = useCityStore((s) => s.zoomStepTrigger);

  const { camera } = useThree();

  // Trigger smooth camera fly-to whenever target or 2D/3D mode changes
  useEffect(() => {
    DESIRED_TARGET.set(cameraTarget.x, cameraTarget.y, cameraTarget.z);

    if (cameraMode === "2d") {
      const height = Math.max(40, cameraTarget.distance * 1.45);
      DESIRED_CAM_POS.set(
        cameraTarget.x,
        cameraTarget.y + height,
        cameraTarget.z + 0.01
      );
    } else {
      const d = cameraTarget.distance * 0.72;
      DESIRED_CAM_POS.set(
        cameraTarget.x + d,
        cameraTarget.y + d * 0.88,
        cameraTarget.z + d
      );
    }

    isAnimatingRef.current = true;
  }, [cameraTarget, cameraMode]);

  // Handle bottom-dock +/- zoom button clicks
  useEffect(() => {
    if (zoomStepTrigger.version === 0) return;
    const controls = controlsRef.current;
    if (!controls) return;

    const offset = camera.position.clone().sub(controls.target);
    const factor = zoomStepTrigger.delta < 0 ? 0.78 : 1.28;
    const nextLength = THREE.MathUtils.clamp(
      offset.length() * factor,
      10,
      200
    );
    offset.setLength(nextLength);
    camera.position.copy(controls.target).add(offset);
    controls.update();
  }, [zoomStepTrigger, camera]);

  useFrame((_, delta) => {
    const controls = controlsRef.current;
    if (!controls) return;

    if (isAnimatingRef.current) {
      const alpha = 1 - Math.exp(-5.5 * Math.min(delta, 0.05));
      controls.target.lerp(DESIRED_TARGET, alpha);
      camera.position.lerp(DESIRED_CAM_POS, alpha);

      if (
        controls.target.distanceTo(DESIRED_TARGET) < 0.08 &&
        camera.position.distanceTo(DESIRED_CAM_POS) < 0.15
      ) {
        controls.target.copy(DESIRED_TARGET);
        camera.position.copy(DESIRED_CAM_POS);
        isAnimatingRef.current = false;
      }
    }

    controls.update();
  });

  return (
    <MapControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.08}
      maxPolarAngle={cameraMode === "2d" ? 0.12 : Math.PI / 2.15}
      minPolarAngle={cameraMode === "2d" ? 0.01 : 0.15}
      minDistance={8}
      maxDistance={220}
      autoRotate={autoRotate}
      autoRotateSpeed={0.7}
      onStart={() => {
        // Yield immediately when user manually drags or orbits
        isAnimatingRef.current = false;
      }}
    />
  );
}
