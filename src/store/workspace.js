const key = 'wisdom_dt_workspace';
const dashboard = { view: 'projects', project: null };

function projectSummary(project) {
  const id = project?.id;
  const valid = typeof id === 'string' ? id.trim().length > 0 : Number.isSafeInteger(id) && id > 0;
  if (!valid) return null;
  return { id, name: typeof project.name === 'string' ? project.name : '' };
}

export function restoreWorkspace(userId) {
  if (!userId) return dashboard;
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (saved?.userId !== userId) return dashboard;
    if (saved.view === 'profile') return { view: 'profile', project: null };
    const project = projectSummary(saved.project);
    if (project && ['members', 'editor'].includes(saved.view)) {
      return { view: saved.view, project };
    }
  } catch {
    // A stale or unavailable cache must never block sign-in.
  }
  return dashboard;
}

export function rememberWorkspace(userId, view, project) {
  try {
    localStorage.removeItem('wisdom_dt_member_proj');
    localStorage.removeItem('wisdom_dt_view');
    if (!userId || view === 'projects') {
      localStorage.removeItem(key);
      return;
    }
    localStorage.setItem(key, JSON.stringify({
      userId, view, project: view === 'profile' ? null : projectSummary(project),
    }));
  } catch {
    // Navigation remains available when the browser disallows storage.
  }
}
