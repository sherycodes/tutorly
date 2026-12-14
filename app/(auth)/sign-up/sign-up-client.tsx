'use client';

import { AuthHeader } from '@/components/auth/auth-header';
import { CheckEmail } from '@/components/auth/check-email';
import { AuthDivider, GoogleButton } from '@/components/auth/google-button';
import { SignUpForm } from '@/components/forms/sign-up';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Suspense, useState } from 'react';

export function SignUpClient() {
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
          title='Create your account'
          description='Start learning by talking with your own AI tutor.'
        />
      </CardHeader>
      <CardContent className='space-y-4'>
        <Suspense fallback={<div className='h-9' />}>
          <GoogleButton />
        </Suspense>
        <AuthDivider />
        <SignUpForm onSuccess={setSentTo} />
      </CardContent>
    </Card>
  );
}
