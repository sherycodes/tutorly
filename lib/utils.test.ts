import { describe, expect, it } from 'vitest';
import { DURATION_OPTIONS, NAV_LINKS, SUBJECT_OPTIONS } from './constants';
import {
  formatDuration,
  getActiveHref,
  getOptionLabel,
  getSafeRedirect,
  isSessionStale,
} from './utils';

describe('getSafeRedirect', () => {
  it('returns a path on this site', () => {
    expect(getSafeRedirect('/companions/123')).toBe('/companions/123');
  });

  it('keeps the query string of a path on this site', () => {
    expect(getSafeRedirect('/companions?subject=math')).toBe('/companions?subject=math');
  });

  it('falls back to /dashboard when next is missing or empty', () => {
    expect(getSafeRedirect(null)).toBe('/dashboard');
    expect(getSafeRedirect(undefined)).toBe('/dashboard');
    expect(getSafeRedirect('')).toBe('/dashboard');
  });

  it('blocks a full URL to another site', () => {
    expect(getSafeRedirect('https://evil.com')).toBe('/dashboard');
  });

  it('blocks a path without a leading slash', () => {
    expect(getSafeRedirect('dashboard')).toBe('/dashboard');
  });

  it('blocks a protocol-relative URL starting with //', () => {
    expect(getSafeRedirect('//evil.com')).toBe('/dashboard');
  });

  it('blocks a URL starting with /\\ that browsers treat as //', () => {
    expect(getSafeRedirect('/\\evil.com')).toBe('/dashboard');
  });

  it('uses a custom fallback when one is given', () => {
    expect(getSafeRedirect(null, '/sign-in')).toBe('/sign-in');
    expect(getSafeRedirect('https://evil.com', '/sign-in')).toBe('/sign-in');
  });
});

describe('getOptionLabel', () => {
  it('returns the label of a matching option', () => {
    expect(getOptionLabel(SUBJECT_OPTIONS, 'science')).toBe('Science');
  });

  it('works with number values', () => {
    expect(getOptionLabel(DURATION_OPTIONS, 15)).toBe('15 minutes');
  });

  it('falls back to the raw value when no option matches', () => {
    expect(getOptionLabel(DURATION_OPTIONS, 25)).toBe('25');
  });
});

describe('getActiveHref', () => {
  const hrefs = NAV_LINKS.map((link) => link.href);

  it('matches a page exactly', () => {
    expect(getActiveHref('/dashboard', hrefs)).toBe('/dashboard');
  });

  it('keeps the library active on a companion detail page', () => {
    expect(getActiveHref('/companions/abc-123', hrefs)).toBe('/companions');
  });

  it('picks the most specific link when several match', () => {
    expect(getActiveHref('/companions/mine', hrefs)).toBe('/companions/mine');
    expect(getActiveHref('/companions/bookmarked', hrefs)).toBe(
      '/companions/bookmarked',
    );
  });

  it('does not match a link that only shares the same start', () => {
    expect(getActiveHref('/companionship', hrefs)).toBeUndefined();
  });

  it('returns undefined for a page outside the nav', () => {
    expect(getActiveHref('/settings', hrefs)).toBeUndefined();
  });
});

describe('formatDuration', () => {
  it('shows only seconds under a minute', () => {
    expect(formatDuration(0)).toBe('0s');
    expect(formatDuration(45)).toBe('45s');
  });

  it('shows minutes and seconds', () => {
    expect(formatDuration(252)).toBe('4m 12s');
  });

  it('drops the seconds on a whole minute', () => {
    expect(formatDuration(300)).toBe('5m');
  });

  it('rounds and never goes below zero', () => {
    expect(formatDuration(59.6)).toBe('1m');
    expect(formatDuration(-5)).toBe('0s');
  });
});

describe('isSessionStale', () => {
  const startedAt = '2026-12-07T10:00:00.000Z';
  const start = new Date(startedAt).getTime();

  it('is fresh within an hour of the start', () => {
    expect(isSessionStale(startedAt, start + 59 * 60 * 1000)).toBe(false);
  });

  it('is stale after an hour', () => {
    expect(isSessionStale(startedAt, start + 61 * 60 * 1000)).toBe(true);
  });
});
