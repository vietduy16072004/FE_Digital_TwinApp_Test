export function meshTransform(element) {
  const { position, rotation } = element.transform ?? {};
  return {
    position: [position?.x ?? element.posX ?? 0, position?.y ?? element.posY ?? 0, position?.z ?? element.posZ ?? 0],
    rotation: [rotation?.x ?? element.rotX ?? 0, rotation?.y ?? element.rotY ?? 0, rotation?.z ?? element.rotZ ?? 0],
  };
}

export function transformInputs(element) {
  const { position, rotation } = meshTransform(element);
  return [...position, ...rotation.map(angle => angle * 180 / Math.PI)]
    .map(value => String(Number(Number(value).toFixed(6))));
}

export function parseTransform(values, element) {
  if (values.length !== 6 || values.some(value => !value.trim() || !Number.isFinite(Number(value)))) return null;
  const initial = transformInputs(element);
  const { position, rotation } = meshTransform(element);
  const original = [...position, ...rotation];
  const numbers = values.map((value, i) => {
    if (value === initial[i]) return Number(original[i]);
    return i < 3 ? Number(value) : Number(value) * (Math.PI / 180);
  });
  return { position: numbers.slice(0, 3), rotation: numbers.slice(3) };
}
