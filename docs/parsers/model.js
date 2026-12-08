export function filterOptions(project) {
  return [...new Set(project.rows.flatMap(row => String(row[project.filter_key] || '')
    .split(';').map(value => value.trim()).filter(Boolean)))].sort((a, b) => a.localeCompare(b, 'ru'));
}

export function selectRows(project, {query = '', filter = ''} = {}) {
  const needle = query.trim().toLocaleLowerCase('ru');
  return project.rows.filter(row => {
    const options = String(row[project.filter_key] || '').split(';').map(value => value.trim());
    return (!filter || options.includes(filter)) && (!needle || Object.values(row)
      .join(' ').toLocaleLowerCase('ru').includes(needle));
  });
}

export function cellValue(row, field) {
  const value = row[field];
  if (value === null || value === undefined || value === '') return '—';
  if (field === 'per_unit') return new Intl.NumberFormat('ru-RU', {
    minimumFractionDigits: 4, maximumFractionDigits: 4}).format(Number(value));
  if (field === 'date' || field === 'published') {
    const match = String(value).match(/^(\d{4})-(\d{2})-(\d{2})(?: (\d{2}:\d{2}))?/);
    if (match) return `${match[3]}.${match[2]}.${match[1]}${match[4] ? ' · ' + match[4] : ''}`;
  }
  return String(value);
}
