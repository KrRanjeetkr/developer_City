export const GRID_STEP = 3.2;
export const AVENUE_GAP = 2.5;
export const BLOCK_SIZE = 6;

export interface GridCoord {
  gridX: number;
  gridZ: number;
}

export function coordKey(gridX: number, gridZ: number): string {
  return `${gridX},${gridZ}`;
}

/**
 * Computes avenue offset for a grid coordinate so wide glowing avenues appear
 * every 6 blocks along X and Z, keeping (0, 0) centered in the downtown block.
 */
function avenueOffset(index: number): number {
  if (index === 0) return 0;
  const bands = Math.floor((Math.abs(index) + 3) / BLOCK_SIZE);
  return Math.sign(index) * bands * AVENUE_GAP;
}

/**
 * Maps discrete integer grid coordinates (gridX, gridZ) to 3D world coordinates.
 */
export function gridToWorld(gridX: number, gridZ: number): { x: number; z: number } {
  return {
    x: gridX * GRID_STEP + avenueOffset(gridX),
    z: gridZ * GRID_STEP + avenueOffset(gridZ),
  };
}

/**
 * Returns world-space positions of the main glowing avenues up to `maxGridRadius`.
 */
export function getAvenueWorldPositions(maxGridRadius = 18): number[] {
  const positions: number[] = [];
  // Avenue boundaries occur between index (6k + 2) and (6k + 3), and symmetrically on negative side
  for (let band = 1; band * BLOCK_SIZE - 3 <= maxGridRadius; band++) {
    const innerIndex = band * BLOCK_SIZE - 4;
    const outerIndex = band * BLOCK_SIZE - 3;
    const innerPos = innerIndex * GRID_STEP + avenueOffset(innerIndex);
    const outerPos = outerIndex * GRID_STEP + avenueOffset(outerIndex);
    const center = (innerPos + outerPos) / 2;
    positions.push(center, -center);
  }
  return positions.sort((a, b) => a - b);
}

/**
 * Generates coordinates in a deterministic outward rectangular spiral starting at (0, 0).
 */
export function* outwardSpiralGenerator(): Generator<GridCoord> {
  let x = 0;
  let z = 0;
  yield { gridX: x, gridZ: z };

  let stepSize = 1;
  while (true) {
    // Move +X
    for (let i = 0; i < stepSize; i++) {
      x += 1;
      yield { gridX: x, gridZ: z };
    }
    // Move +Z
    for (let i = 0; i < stepSize; i++) {
      z += 1;
      yield { gridX: x, gridZ: z };
    }
    stepSize += 1;
    // Move -X
    for (let i = 0; i < stepSize; i++) {
      x -= 1;
      yield { gridX: x, gridZ: z };
    }
    // Move -Z
    for (let i = 0; i < stepSize; i++) {
      z -= 1;
      yield { gridX: x, gridZ: z };
    }
    stepSize += 1;
  }
}

/**
 * Finds the first unoccupied (gridX, gridZ) coordinate along the outward spiral.
 */
export function findNextAvailableGridCoord(occupiedKeys: Set<string>): GridCoord {
  for (const coord of outwardSpiralGenerator()) {
    const key = coordKey(coord.gridX, coord.gridZ);
    if (!occupiedKeys.has(key)) {
      return coord;
    }
  }
  return { gridX: 0, gridZ: 0 };
}
