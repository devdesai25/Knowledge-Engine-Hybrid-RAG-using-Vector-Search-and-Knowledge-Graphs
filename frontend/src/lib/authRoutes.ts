export function workspacePath(path: string | null) {
  const normalized = path?.replace(/\/+$/, '').toLowerCase();
  if (normalized === '/documents') return '/documents';
  if (normalized === '/research' || normalized === '/chat') return '/research';
  return null;
}

export function authPath(page: '/login' | '/signup', destination: string | null, expired = false) {
  const params = new URLSearchParams();
  const path = workspacePath(destination);
  if (path) params.set('next', path);
  if (expired) params.set('expired', '1');
  const query = params.toString();
  return query ? page + '?' + query : page;
}
