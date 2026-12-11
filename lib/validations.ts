import { z } from 'zod';
import { SUBJECTS, TEACHING_STYLES, VOICES } from './constants';

export const signUpSchema = z.object({
  fullName: z.string().trim().min(2, 'Please enter your name'),
  email: z.email('Please enter a valid email'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

export const signInSchema = z.object({
  email: z.email('Please enter a valid email'),
  password: z.string().min(1, 'Please enter your password'),
});

export const forgotPasswordSchema = z.object({
  email: z.email('Please enter a valid email'),
});

export const resetPasswordSchema = z
  .object({
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const companionSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .max(50, 'Name must be at most 50 characters'),
  topic: z
    .string()
    .trim()
    .min(2, 'Topic must be at least 2 characters')
    .max(200, 'Topic must be at most 200 characters'),
  subject: z.enum(SUBJECTS, 'Please choose a subject'),
  voice: z.enum(VOICES, 'Please choose a voice'),
  style: z.enum(TEACHING_STYLES, 'Please choose a teaching style'),
  durationMinutes: z
    .int()
    .min(5, 'Sessions must be at least 5 minutes')
    .max(60, 'Sessions can be at most 60 minutes'),
  isPublic: z.boolean(),
});

export const companionFiltersSchema = z.object({
  q: z.string().trim().max(100).catch(''),
  subject: z.enum(SUBJECTS).optional().catch(undefined),
});

export const transcriptSchema = z
  .array(
    z.object({
      role: z.enum(['user', 'assistant']),
      text: z.string(),
    }),
  )
  .catch([]);

export const documentSchema = z.object({
  name: z.string().trim().min(1, 'Give your notes a name').max(100),
  text: z
    .string()
    .trim()
    .min(50, 'Add at least a few sentences')
    .max(50_000, 'Notes can be up to 50,000 characters'),
});

export const sessionSummarySchema = z.object({
  summary: z.string().trim().min(1).max(600),
  keyPoints: z.array(z.string().trim().min(1).max(200)).min(1).max(5),
});

export type DocumentInput = z.infer<typeof documentSchema>;
export type SignUpInput = z.infer<typeof signUpSchema>;
export type SignInInput = z.infer<typeof signInSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
export type CompanionInput = z.infer<typeof companionSchema>;
export type CompanionFilters = z.infer<typeof companionFiltersSchema>;
export type SessionSummary = z.infer<typeof sessionSummarySchema>;
