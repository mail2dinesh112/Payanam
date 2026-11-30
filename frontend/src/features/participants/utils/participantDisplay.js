export function initials(name) {
  return (name || '?')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase();
}

export function ageLabel(member) {
  if (member.age === null || member.age === undefined) return 'Age not set';

  const group =
    member.is_adult === true
      ? 'Adult'
      : member.is_adult === false
        ? 'Child'
        : '';

  return `${member.age} yrs${group ? ` · ${group}` : ''}`;
}
