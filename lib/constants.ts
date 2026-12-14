import {
  AudioLines,
  Bookmark,
  CreditCard,
  FileText,
  LayoutDashboard,
  Library,
  Mic,
  Sparkles,
  TrendingUp,
} from 'lucide-react';

export const STALE_AFTER_MS = 60 * 60 * 1000;

export const MIN_SUMMARY_SECONDS = 60;
export const MIN_SUMMARY_USER_LINES = 3;
export const SUMMARY_WAIT_MS = 2 * 60 * 1000;
export const DOCUMENTS_BUCKET = 'companion-documents';
export const MAX_PDF_BYTES = 5 * 1024 * 1024;
export const MAX_TEXT_LENGTH = 50_000;
export const MAX_FILE_BYTES = 200_000;

export const RECENT_SESSIONS_LIMIT = 3;

export const PRO_STATUSES = ['active', 'trialing', 'past_due'];

export const NAV_LINKS = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/companions', label: 'Library', icon: Library },
  { href: '/companions/mine', label: 'My companions', icon: Sparkles },
  { href: '/companions/bookmarked', label: 'Bookmarks', icon: Bookmark },
  { href: '/sessions', label: 'Sessions', icon: AudioLines },
  { href: '/billing', label: 'Billing', icon: CreditCard },
];

export const SUBJECTS = [
  'maths',
  'science',
  'language',
  'history',
  'coding',
  'economics',
] as const;
export const VOICES = ['male', 'female'] as const;
export const TEACHING_STYLES = ['formal', 'casual'] as const;
export const DURATIONS = [5, 10, 15, 20, 30, 45, 60] as const;

export const PLAN_LIMITS = {
  free: { companions: 3, voiceMinutes: 15 },
  pro: { companions: Infinity, voiceMinutes: 300 },
} as const;

export const PLAN_DETAILS = {
  free: {
    name: 'Free',
    price: 0,
    description: 'Try Tutorly and learn a little every week.',
  },
  pro: {
    name: 'Pro',
    price: 10,
    description: 'For students who study with Tutorly every day.',
  },
} as const;

export const SUBJECT_OPTIONS = SUBJECTS.map((value) => ({
  value,
  label: value.charAt(0).toUpperCase() + value.slice(1),
}));

export const TEACHING_STYLE_OPTIONS = TEACHING_STYLES.map((value) => ({
  value,
  label: value.charAt(0).toUpperCase() + value.slice(1),
}));

export const VOICE_OPTIONS = VOICES.map((value) => ({
  value,
  label: value.charAt(0).toUpperCase() + value.slice(1),
}));

export const DURATION_OPTIONS = DURATIONS.map((value) => ({
  value,
  label: `${value} minutes`,
}));

export const HOME_STEPS = [
  {
    title: 'Create a companion',
    description:
      'Pick a subject and topic, then choose how your tutor sounds and teaches.',
  },
  {
    title: 'Add your notes',
    description:
      'Paste lesson notes or upload a PDF. Your tutor teaches from them.',
  },
  {
    title: 'Talk it through',
    description:
      'Start a voice session, ask anything, and get a summary when you finish.',
  },
];

export const HOME_FEATURES = [
  {
    icon: Mic,
    title: 'Real voice conversations',
    description:
      'Speak naturally and get answers back in real time, like a private lesson.',
  },
  {
    icon: FileText,
    title: 'Learns from your notes',
    description:
      'Upload PDFs or paste notes. The tutor searches them while you talk.',
  },
  {
    icon: Sparkles,
    title: 'Summary after every session',
    description:
      'A short recap and the key points, ready a few seconds after you hang up.',
  },
  {
    icon: TrendingUp,
    title: 'See your progress',
    description:
      'Every session and its transcript in one place, with your minutes left.',
  },
];
