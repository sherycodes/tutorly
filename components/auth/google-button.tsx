'use client';

import { signInWithGoogle } from '@/app/(auth)/actions';
import { SubmitButton } from '@/components/shared/submit-button';
import type { ActionState } from '@/lib/types';
import { useSearchParams } from 'next/navigation';
import { useActionState } from 'react';
import { GoogleIcon } from '../icons';

export function GoogleButton() {
  const next = useSearchParams().get('next');
  const [state, formAction] = useActionState<ActionState>(
    () => signInWithGoogle(next),
    undefined,
  );

  return (
    <form action={formAction} className='space-y-2'>
      <SubmitButton variant='outline' className='w-full'>
        <GoogleIcon />
        Continue with Google
      </SubmitButton>
      {state?.error && (
        <p role='alert' className='text-sm text-destructive'>
          {state.error}
        </p>
      )}
    </form>
  );
}

export function AuthDivider() {
  return (
    <div className='flex items-center gap-3 text-xs text-muted-foreground'>
      <span className='h-px flex-1 bg-border' />
      or continue with email
      <span className='h-px flex-1 bg-border' />
    </div>
  );
}
