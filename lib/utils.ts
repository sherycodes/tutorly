import { STALE_AFTER_MS } from './constants';

export { cn } from 'cn';

export const getSafeRedirect = (
  next?: string | null,
  fallback = '/dashboard',
) => {
  if (
    !next ||
    !next.startsWith('/') ||
    next.startsWith('//') ||
    next.startsWith('/\\')
  ) {
    return fallback;
  }
  return next;
};

export function getOptionLabel<T extends string | number>(
  options: readonly { value: T; label: string }[],
  value: T,
) {
  return (
    options.find((option) => option.value === value)?.label ?? String(value)
  );
}

export function getActiveHref(pathname: string, hrefs: readonly string[]) {
  return hrefs
    .filter((href) => pathname === href || pathname.startsWith(`${href}/`))
    .sort((a, b) => b.length - a.length)[0];
}

export function getMonthStart(now = new Date()) {
  return new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1),
  ).toISOString();
}

export function formatDuration(totalSeconds: number) {
  const seconds = Math.max(0, Math.round(totalSeconds));
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;

  if (minutes === 0) {
    return `${rest}s`;
  }

  return rest === 0 ? `${minutes}m` : `${minutes}m ${rest}s`;
}

export const dateFormatter = new Intl.DateTimeFormat('en', {
  dateStyle: 'medium',
  timeStyle: 'short',
});

export function isSessionStale(startedAt: string, now = Date.now()) {
  return now - new Date(startedAt).getTime() > STALE_AFTER_MS;
}

export function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024).toFixed(1)} KB`;
}
