'use client';

import { AuthHeader } from '@/components/auth/auth-header';
import { CheckEmail } from '@/components/auth/check-email';
import { AuthDivider, GoogleButton } from '@/components/auth/google-button';
import { SignInForm } from '@/components/forms/sign-in';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Suspense, useState } from 'react';

export function SignInClient() {
  const [sentTo, setSentTo] = useState<string>();

  if (sentTo) {
    return (
      <CheckEmail
        email={sentTo}
        onUseDifferentEmail={() => setSentTo(undefined)}
      />
    );
  }

  return (
    <Card className='w-full max-w-sm'>
      <CardHeader>
        <AuthHeader
          title='Welcome back'
          description='Sign in to continue your lessons.'
        />
      </CardHeader>
      <CardContent className='space-y-4'>
        <Suspense fallback={<div className='h-80' />}>
          <GoogleButton />
          <AuthDivider />
          <SignInForm onResent={setSentTo} />
        </Suspense>
      </CardContent>
    </Card>
  );
}
