export function filterMembers(members, query, role) {
  const term = query.trim().toLowerCase();
  return members.filter(member => member?.userId != null &&
    (!role || member.projectRole === role) && String(member.userId).toLowerCase().includes(term));
}
