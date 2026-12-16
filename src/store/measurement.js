import { create } from 'zustand';
import { Vector3 } from 'three';

export function measurement(points) {
  if (points.length !== 2) return null;
  return new Vector3(...points[0]).distanceTo(new Vector3(...points[1]));
}

export const useMeasure = create((set, get) => ({
  mode: '', points: [],
  start: mode => set({ mode, points: [] }),
  pick: point => {
    const { points, mode } = get();
    if (!mode) return false;
    const limit = 2;
    set({ points: [...(points.length >= limit ? [] : points), point.toArray()] });
    return true;
  },
}));
