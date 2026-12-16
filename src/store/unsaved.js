import { meshTransform } from '../components/elements/meshTransform.js';

export function unsaved(elements) {
  return elements.filter(item => item.savingTransform || item.transformError);
}

export function preventLoss(event, elements) {
  if (!unsaved(elements).length) return;
  event.preventDefault();
  event.returnValue = true;
}

export async function retryFailed(getState) {
  const { sceneId, elements } = getState();
  const queue = elements.filter(item => item.transformError && !item.locked && !item.savingTransform).slice(0, 10);
  const results = [];
  for (const queued of queue) {
    const state = getState();
    if (state.sceneId !== sceneId) break;
    const item = state.elements.find(el => el.id === queued.id);
    if (!item?.transformError || item.locked || item.savingTransform) continue;
    const { position, rotation } = meshTransform(item);
    const saved = await state.updateTransform(item.id, position, rotation);
    results.push({ id: item.id, saved });
  }
  return results;
}
