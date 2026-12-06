import { AuthHeader } from '@/components/auth/auth-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { TriangleAlert } from 'lucide-react';
import Link from 'next/link';

export default function AuthErrorPage() {
  return (
    <main className='flex flex-1 items-center justify-center bg-muted/40 p-4'>
      <Card className='w-full max-w-sm'>
        <CardHeader>
          <AuthHeader
            icon={<TriangleAlert className='size-6' />}
            title='This link didn’t work'
            description='It may have expired or already been used, or it was opened in a different browser.'
          />
        </CardHeader>
        <CardContent className='space-y-3'>
          <p className='text-sm text-muted-foreground'>
            If you already confirmed your email, just sign in. Otherwise, sign
            up again to get a new link.
          </p>
          <Button className='w-full' render={<Link href='/sign-in' />}>
            Sign in
          </Button>
          <Button
            variant='outline'
            className='w-full'
            nativeButton={false}
            render={<Link href='/sign-up' />}
          >
            Sign up again
          </Button>
        </CardContent>
      </Card>
    </main>
  );
}
