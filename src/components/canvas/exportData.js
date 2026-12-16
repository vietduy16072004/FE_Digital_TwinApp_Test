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
      ...meshTransform(item),
    })),
  };
}
