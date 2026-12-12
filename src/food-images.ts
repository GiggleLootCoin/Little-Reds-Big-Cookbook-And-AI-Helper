export function foodImage(path: string): string {
  const cleanPath = String(path || '').replace(/^\\/+/, '');
  const base = import.meta.env.BASE_URL || '/';
  const basePath = base.endsWith('/') ? base : base + '/';
  return basePath + cleanPath;
}
