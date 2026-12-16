export function viewportCommand(event) {
  if (event.defaultPrevented || event.repeat || event.isComposing ||
      event.ctrlKey || event.metaKey || event.altKey || event.shiftKey ||
      event.target?.isContentEditable || event.target?.closest?.('input, textarea, select, [role="textbox"], [role="dialog"]')) return;
  return { g: 'translate', r: 'rotate', f: 'focus', escape: 'clear' }[event.key.toLowerCase()];
}
