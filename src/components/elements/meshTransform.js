export function meshTransform(element) {
  const { position, rotation } = element.transform ?? {};
  return {
    position: [position?.x ?? element.posX ?? 0, position?.y ?? element.posY ?? 0, position?.z ?? element.posZ ?? 0],
    rotation: [rotation?.x ?? element.rotX ?? 0, rotation?.y ?? element.rotY ?? 0, rotation?.z ?? element.rotZ ?? 0],
  };
}
