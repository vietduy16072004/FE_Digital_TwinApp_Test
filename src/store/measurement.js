import { create } from 'zustand';
import { Vector3 } from 'three';

export function measurement(points, mode = 'distance') {
  if (mode === 'angle') {
    if (points.length !== 3) return null;
    const [a, b, c] = points.map(point => new Vector3(...point));
    a.sub(b);
    c.sub(b);
    if (!a.lengthSq() || !c.lengthSq()) return null;
    return a.angleTo(c) * 180 / Math.PI;
  }
  if (points.length !== 2) return null;
  return new Vector3(...points[0]).distanceTo(new Vector3(...points[1]));
}

export const useMeasure = create((set, get) => ({
  mode: '', points: [],
  start: mode => set({ mode, points: [] }),
  pick: point => {
    const { points, mode } = get();
    if (!mode) return false;
    const limit = mode === 'angle' ? 3 : 2;
    set({ points: [...(points.length >= limit ? [] : points), point.toArray()] });
    return true;
  },
}));
