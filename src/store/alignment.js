import { meshTransform } from '../components/elements/meshTransform.js';

export function arrange(items, axis, spread) {
  const points = items.map(item => ({ id: item.id, ...meshTransform(item) }));
  if (points.length < (spread ? 3 : 2)) return [];
  const last = points.at(-1).position[axis];
  if (spread) points.sort((a, b) => a.position[axis] - b.position[axis]);
  const start = points[0].position[axis];
  const step = (points.at(-1).position[axis] - start) / (points.length - 1);
  return points.flatMap((point, index) => {
    const value = spread ? start + step * index : last;
    if (Math.abs(point.position[axis] - value) < 1e-9) return [];
    point.position[axis] = value;
    return [point];
  });
}
