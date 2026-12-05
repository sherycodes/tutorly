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
