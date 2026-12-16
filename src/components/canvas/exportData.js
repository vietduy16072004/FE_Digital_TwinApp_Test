import { meshTransform } from '../elements/meshTransform.js';

export function download(name, blob) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 60000);
}

function cell(text) {
  const value = String(text ?? '');
  const safe = /^\s*[=+@-]|^[\t\r\n]/.test(value) ? "'" + value : value;
  return '"' + safe.replaceAll('"', '""') + '"';
}

export function csv(elements) {
  const rows = elements.map(item => {
    const { position, rotation } = meshTransform(item);
    const state = item.transformError ? 'unsaved' : item.savingTransform ? 'pending' : 'saved';
    return [cell(item.id), cell(item.name), cell(item.type), ...position.map(Number),
      ...rotation.map(r => Number(r) * 180 / Math.PI), state].join(',');
  });
  return '\uFEFFid,name,type,x,y,z,rx_deg,ry_deg,rz_deg,status\r\n' + rows.join('\r\n');
}

export function snapshot(projectId, elements) {
  return {
    version: 1, projectId,
    elements: elements.map(item => ({
      id: item.id, name: item.name ?? '', type: item.type,
      position: meshTransform(item).position.map(Number), rotation: meshTransform(item).rotation.map(Number),
    })),
  };
}

export function compare(previous, current) {
  function index(scene) {
    if (scene.version !== 1 || !Array.isArray(scene.elements) ||
        !current.projectId || scene.projectId !== current.projectId) throw Error('Invalid scene');
    const items = new Map();
    for (const item of scene.elements) {
      const id = String(item.id);
      if (!(Number.isSafeInteger(item.id) || (typeof item.id === 'string' && id.trim())) ||
          items.has(id) || ![item.position, item.rotation].every(v =>
            Array.isArray(v) && v.length === 3 && v.every(Number.isFinite))) throw Error('Invalid component');
      items.set(id, item);
    }
    return items;
  }
  const before = index(previous);
  const after = index(current);
  const changes = { added: [], removed: [], moved: [], rotated: [], renamed: [], retyped: [] };
  for (const [id, item] of after) {
    const old = before.get(id);
    if (!old) changes.added.push(id);
    else {
      if (item.name !== old.name) changes.renamed.push(id);
      if (item.type !== old.type) changes.retyped.push(id);
      if (item.position.some((v, i) => v !== old.position[i])) changes.moved.push(id);
      if (item.rotation.some((v, i) => v !== old.rotation[i])) changes.rotated.push(id);
    }
  }
  for (const id of before.keys()) if (!after.has(id)) changes.removed.push(id);
  return changes;
}
