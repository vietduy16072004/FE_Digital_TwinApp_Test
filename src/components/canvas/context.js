export function monitorContext(container, onFailure) {
  const events = ['webglcontextlost', 'webglcontextcreationerror'];
  function handle(event) {
    event.preventDefault();
    onFailure();
  }
  for (const type of events) container.addEventListener(type, handle, true);
  return () => {
    for (const type of events) container.removeEventListener(type, handle, true);
  };
}
