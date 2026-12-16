import { Plane, Vector3 } from 'three';
export function sectionPlane(axis, coordinate) {
  const index = ['X','Y','Z'].indexOf(axis);
  if (index < 0 || !Number.isFinite(coordinate)) return null;
  return new Plane(new Vector3().setComponent(index, -1), coordinate);
}
