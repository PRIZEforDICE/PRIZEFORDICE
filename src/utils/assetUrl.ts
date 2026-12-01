/**
 * Resolves root-relative public or bundled asset URLs against Vite's BASE_URL
 * so images/videos work both at root `/` (Node/Vercel/Cloud Run) and subpath
 * deployments like GitHub Pages (`/PRIZE_FORDICE/`).
 */
export function resolveAppAssetUrl(src?: string | null): string {
  if (!src) return '';
  const trimmed = src.trim();
  if (!trimmed) return '';
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('data:') ||
    trimmed.startsWith('blob:') ||
    trimmed.startsWith('//')
  ) {
    return trimmed;
  }

  const rawBase = import.meta.env.BASE_URL || '/';
  const normalizedBase = rawBase === '/' ? '' : rawBase.replace(/\/+$/, '');
  if (!normalizedBase) return trimmed;

  if (trimmed === normalizedBase || trimmed.startsWith(`${normalizedBase}/`)) {
    return trimmed;
  }
  if (trimmed.startsWith('/')) {
    return `${normalizedBase}${trimmed}`;
  }
  return `${normalizedBase}/${trimmed}`;
}
