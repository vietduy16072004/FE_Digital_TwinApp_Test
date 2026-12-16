export function unsaved(elements) {
  return elements.filter(item => item.savingTransform || item.transformError);
}

export function preventLoss(event, elements) {
  if (!unsaved(elements).length) return;
  event.preventDefault();
  event.returnValue = true;
}
