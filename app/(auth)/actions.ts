'use server';

import { createClient } from '@/lib/supabase/server';
import type { ActionState } from '@/lib/types';
import { getSafeRedirect } from '@/lib/utils';
import {
  ForgotPasswordInput,
  forgotPasswordSchema,
  ResetPasswordInput,
  resetPasswordSchema,
  SignInInput,
  signInSchema,
  signUpSchema,
  type SignUpInput,
} from '@/lib/validations';
import { revalidatePath } from 'next/cache';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import z from 'zod';

export const signUp = async (values: SignUpInput): Promise<ActionState> => {
  const parsed = signUpSchema.safeParse(values);

  if (!parsed.success) {
    const fieldErrors = z.flattenError(parsed.error).fieldErrors;
    return { fieldErrors };
  }

  const { fullName, email, password } = parsed.data;
  const origin = (await headers()).get('origin');

  const supabase = await createClient();

  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName,
      },
      emailRedirectTo: `${origin}/auth/callback`,
    },
  });

  if (error) {
    return { error: error.message };
  }

  return {
    message: 'Check your email to confirm your account.',
  };
};

export const signIn = async (
  values: SignInInput,
  next?: string | null,
): Promise<ActionState> => {
  const parsed = signInSchema.safeParse(values);

  if (!parsed.success) {
    const fieldErrors = z.flattenError(parsed.error).fieldErrors;
    return { fieldErrors };
  }

  const supabase = await createClient();

  const { error } = await supabase.auth.signInWithPassword(parsed.data);

  if (error) {
    if (error.code === 'email_not_confirmed') {
      return {
        error: 'Please confirm your email first.',
        code: error.code,
      };
    }

    if (error.code === 'invalid_credentials') {
      return {
        error: 'Incorrect email or password.',
        code: error.code,
      };
    }

    return { error: 'Something went wrong. Please try again.' };
  }

  revalidatePath('/', 'layout');
  redirect(getSafeRedirect(next));
};

export const signInWithGoogle = async (
  next?: string | null,
): Promise<ActionState> => {
  const origin = (await headers()).get('origin');
  const redirectTo = `${origin}/auth/callback?next=${encodeURIComponent(getSafeRedirect(next))}`;

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo },
  });

  if (error || !data.url) {
    console.error('Google sign-in failed:', error?.message);
    return { error: 'Could not start Google sign-in. Please try again.' };
  }

  redirect(data.url);
};

export const signOut = async () => {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath('/', 'layout');
  redirect('/sign-in');
};

export const requestPasswordReset = async (
  values: ForgotPasswordInput,
): Promise<ActionState> => {
  const parsed = forgotPasswordSchema.safeParse(values);
  if (!parsed.success) {
    const fieldErrors = z.flattenError(parsed.error).fieldErrors;
    return { fieldErrors };
  }

  const origin = (await headers()).get('origin');
  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(
    parsed.data.email,
    {
      redirectTo: `${origin}/auth/callback?next=/reset-password`,
    },
  );

  if (error) {
    return { error: 'Could not send the email. Please try again in a minute.' };
  }

  return { message: 'Reset link sent.' };
};

export const updatedPassword = async (
  values: ResetPasswordInput,
): Promise<ActionState> => {
  const parsed = resetPasswordSchema.safeParse(values);

  if (!parsed.success) {
    const fieldErrors = z.flattenError(parsed.error).fieldErrors;
    return { fieldErrors };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({
    password: parsed.data.password,
  });

  if (error) {
    if (error.code === 'same_password') {
      return {
        error: 'Your new password must be different from your old one.',
      };
    }

    return { error: 'Could not update your password. Please try again.' };
  }

  revalidatePath('/', 'layout');
  redirect('/dashboard');
};

export const resendConfirmation = async (
  email: string,
): Promise<ActionState> => {
  const parsed = z.email().safeParse(email);

  if (!parsed.success) {
    return { error: 'Please provide a valid email address.' };
  }

  const origin = (await headers()).get('origin');

  const supabase = await createClient();

  const { error } = await supabase.auth.resend({
    type: 'signup',
    email: parsed.data,
    options: {
      emailRedirectTo: `${origin}/auth/callback`,
    },
  });

  if (error) {
    return { error: error.message };
  }

  return { message: 'We sent you a new link.' };
};
