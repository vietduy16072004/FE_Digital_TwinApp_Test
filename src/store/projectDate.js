export function displayDate(value) {
  return value && Number.isFinite(Date.parse(value)) ? new Date(value).toLocaleDateString('vi-VN') : '—';
}
