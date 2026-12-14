'use client';

import Link from 'next/link';
import { useEffect } from 'react';
import './globals.css';

export default function GlobalError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang='en'>
      <body className='flex min-h-dvh items-center justify-center bg-muted/40 p-4 font-sans antialiased'>
        <title>Something went wrong · Tutorly</title>
        <main className='w-full max-w-sm space-y-4 rounded-xl border bg-background p-6 text-center'>
          <h1 className='text-xl font-semibold'>Something went wrong</h1>
          <p className='text-sm text-muted-foreground'>
            Tutorly hit an unexpected error. Please try again, or come back in a
            few minutes.
          </p>
          <div className='flex flex-col gap-2'>
            <button
              type='button'
              onClick={() => retry()}
              className='h-9 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground'
            >
              Try again
            </button>
            <Link
              href='/'
              className='h-9 rounded-lg border px-4 text-sm font-medium leading-9'
            >
              Go to the home page
            </Link>
          </div>
        </main>
      </body>
    </html>
  );
}
