const palette = new Map([['BOX', '#10b981'], ['CYLINDER', '#eab308'], ['CONE', '#db2777']]);

export function appearance(mode, type, selected) {
  const base = mode === 'type' ? palette.get(type) : null;
  return { wireframe: mode === 'wire', color: selected ? '#3b82f6' : base ?? '#94a3b8' };
}
