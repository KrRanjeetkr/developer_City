import * as THREE from "three";

export interface PixelFacadeTextures {
  map: THREE.CanvasTexture;
  emissiveMap: THREE.CanvasTexture;
}

/**
 * Generates crisp 64x128 pixel-art facade textures using an offscreen HTML5 Canvas
 * with NearestFilter so voxel buildings keep razor-sharp retro pixel windows.
 */
export function createPixelFacadeTextures(): PixelFacadeTextures {
  const width = 64;
  const height = 128;

  const albedoCanvas = document.createElement("canvas");
  albedoCanvas.width = width;
  albedoCanvas.height = height;
  const ctx = albedoCanvas.getContext("2d")!;

  const emissiveCanvas = document.createElement("canvas");
  emissiveCanvas.width = width;
  emissiveCanvas.height = height;
  const eCtx = emissiveCanvas.getContext("2d")!;

  // Base dark cybernetic concrete/metal facade
  ctx.fillStyle = "#161f33";
  ctx.fillRect(0, 0, width, height);

  eCtx.fillStyle = "#000000";
  eCtx.fillRect(0, 0, width, height);

  // Rooftop & base trim bands
  ctx.fillStyle = "#283757";
  ctx.fillRect(0, 0, width, 4);
  ctx.fillRect(0, height - 6, width, 6);

  // Neon rooftop beacon stripe
  eCtx.fillStyle = "#38bdf8";
  eCtx.fillRect(2, 1, width - 4, 2);
  ctx.fillStyle = "#7dd3fc";
  ctx.fillRect(2, 1, width - 4, 2);

  // Vertical mullion ribs
  ctx.fillStyle = "#0d1322";
  for (let x = 0; x < width; x += 8) {
    ctx.fillRect(x, 4, 2, height - 10);
  }

  // Deterministic pseudo-random helper for consistent retro window lights
  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  // Draw pixel-art windows row by row
  for (let y = 7; y < height - 10; y += 6) {
    // Horizontal floor band
    ctx.fillStyle = "#1d2a44";
    ctx.fillRect(0, y + 4, width, 2);

    for (let x = 3; x < width - 4; x += 8) {
      const r = rand();
      // Window frame
      ctx.fillStyle = "#0a0f1d";
      ctx.fillRect(x - 1, y - 1, 6, 5);

      if (r > 0.62) {
        // Warm amber/yellow lit window
        ctx.fillStyle = "#fde047";
        ctx.fillRect(x, y, 4, 3);
        eCtx.fillStyle = "#facc15";
        eCtx.fillRect(x, y, 4, 3);
      } else if (r > 0.36) {
        // Cool cyan lit window
        ctx.fillStyle = "#67e8f9";
        ctx.fillRect(x, y, 4, 3);
        eCtx.fillStyle = "#22d3ee";
        eCtx.fillRect(x, y, 4, 3);
      } else if (r > 0.24) {
        // Soft white office light
        ctx.fillStyle = "#e2e8f0";
        ctx.fillRect(x, y, 4, 3);
        eCtx.fillStyle = "#cbd5e1";
        eCtx.fillRect(x, y, 4, 3);
      } else {
        // Unlit dark glass
        ctx.fillStyle = "#10192b";
        ctx.fillRect(x, y, 4, 3);
      }
    }
  }

  const map = new THREE.CanvasTexture(albedoCanvas);
  map.magFilter = THREE.NearestFilter;
  map.minFilter = THREE.NearestFilter;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;
  map.needsUpdate = true;

  const emissiveMap = new THREE.CanvasTexture(emissiveCanvas);
  emissiveMap.magFilter = THREE.NearestFilter;
  emissiveMap.minFilter = THREE.NearestFilter;
  emissiveMap.wrapS = THREE.RepeatWrapping;
  emissiveMap.wrapT = THREE.RepeatWrapping;
  emissiveMap.colorSpace = THREE.SRGBColorSpace;
  emissiveMap.needsUpdate = true;

  return { map, emissiveMap };
}
