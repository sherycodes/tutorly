import {
  MIN_SUMMARY_SECONDS,
  MIN_SUMMARY_USER_LINES,
  STALE_AFTER_MS,
  SUMMARY_WAIT_MS,
} from './constants';
import { Session, TranscriptLine } from './types';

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

export function getNextMonthStart(now = new Date()) {
  return new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1),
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

export const dayFormatter = new Intl.DateTimeFormat('en', {
  dateStyle: 'long',
});

export function isSessionStale(startedAt: string, now = Date.now()) {
  return now - new Date(startedAt).getTime() > STALE_AFTER_MS;
}

export function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function shouldSummarize({
  durationSeconds,
  transcript,
}: {
  durationSeconds: number;
  transcript: TranscriptLine[];
}) {
  const userLinesCount = transcript.filter(
    (line) => line.role === 'user',
  ).length;

  return (
    durationSeconds >= MIN_SUMMARY_SECONDS &&
    userLinesCount >= MIN_SUMMARY_USER_LINES
  );
}

export function isSummaryPending({
  session,
  now = Date.now(),
}: {
  session: Session;
  now?: number;
}) {
  const { durationSeconds, endedAt, status, summary, transcript } = session;
  if (summary || status !== 'ended' || !endedAt) return false;

  if (!shouldSummarize({ durationSeconds, transcript })) return false;

  return now - new Date(endedAt).getTime() < SUMMARY_WAIT_MS;
}

export const isPdfFile = (file: File) => /\.pdf$/i.test(file.name);
export const isTextFile = (file: File) => /\.(txt|md)$/i.test(file.name);
