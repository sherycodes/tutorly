import { Logo } from '@/components/shared/logo';
import { Button } from '@/components/ui/button';
import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Page not found · Tutorly',
};

export default function NotFound() {
  return (
    <main className='flex flex-1 flex-col items-center justify-center gap-6 bg-muted/40 p-4 text-center'>
      <Logo />
      <div className='space-y-2'>
        <p className='font-heading text-6xl font-semibold text-primary'>404</p>
        <h1 className='font-heading text-2xl font-semibold tracking-tight'>
          This page doesn&apos;t exist
        </h1>
        <p className='max-w-sm text-muted-foreground'>
          The link may be broken, or the page was moved or deleted.
        </p>
      </div>
      <div className='flex flex-wrap justify-center gap-2'>
        <Button nativeButton={false} render={<Link href='/dashboard' />}>
          Go to dashboard
        </Button>
        <Button
          variant='outline'
          nativeButton={false}
          render={<Link href='/' />}
        >
          Home page
        </Button>
      </div>
    </main>
  );
}
