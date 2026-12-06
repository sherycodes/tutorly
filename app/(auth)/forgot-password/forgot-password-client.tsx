'use client';

import { AuthHeader } from '@/components/auth/auth-header';
import { ForgotPasswordForm } from '@/components/forms/forgot-password';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { MailCheck } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

export function ForgotPasswordClient() {
  const [sentTo, setSentTo] = useState<string>();

  return (
    <Card className='w-full max-w-sm'>
      <CardHeader>
        {sentTo ? (
          <AuthHeader
            icon={<MailCheck className='size-6' />}
            title='Check your email'
            description={
              <>
                If an account exists for{' '}
                <span className='font-medium text-foreground'>{sentTo}</span>,
                we sent a link to reset your password. It expires in 1 hour.
              </>
            }
          />
        ) : (
          <AuthHeader
            title='Forgot your password?'
            description='Enter your email and we’ll send you a link to reset it.'
          />
        )}
      </CardHeader>
      <CardContent>
        {sentTo ? (
          <Button
            variant='outline'
            className='w-full'
            nativeButton={false}
            render={<Link href='/sign-in' />}
          >
            Back to sign in
          </Button>
        ) : (
          <ForgotPasswordForm onSuccess={setSentTo} />
        )}
      </CardContent>
    </Card>
  );
}
