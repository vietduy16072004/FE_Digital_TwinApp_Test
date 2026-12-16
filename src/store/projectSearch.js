function fold(value) {
  return String(value ?? '').normalize('NFD').replace(/\p{M}/gu, '')
    .toLowerCase().replaceAll('đ', 'd');
}

export function visibleProjects(projects, query, sort) {
  const words = fold(query).trim().split(/\s+/);
  const matches = projects.filter(project => {
    const text = fold([project.name, project.description, project.id].join(' '));
    return words.every(word => text.includes(word));
  });
  if (sort === 'name') {
    return matches.sort((a, b) => String(a.name ?? '').localeCompare(b.name ?? '', 'vi', { numeric: true }));
  }
  if (sort === 'newest' || sort === 'oldest') {
    return matches.sort((a, b) => {
      const left = Date.parse(a.createdAt);
      const right = Date.parse(b.createdAt);
      if (isNaN(left) || isNaN(right)) return Number(isNaN(left)) - Number(isNaN(right));
      return sort === 'newest' ? right - left : left - right;
    });
  }
  return matches;
}
