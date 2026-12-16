export function gatewayUrl(value) {
  const base = value?.trim() || 'http://localhost:3000/api';
  if (/[?#\\]/.test(base)) throw new Error('Invalid VITE_API_BASE_URL path');
  if (/^\/(?!\/)/.test(base)) return base.replace(/\/+$/, '') || '/';
  const url = new URL(base);
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.search || url.hash) {
    throw new Error('VITE_API_BASE_URL must be an HTTP(S) base URL or an absolute path');
  }
  return url.href.replace(/\/+$/, '');
}
