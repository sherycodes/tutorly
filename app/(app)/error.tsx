'use client';

import { Button } from '@/components/ui/button';
import { useEffect } from 'react';

export default function AppError({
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
    <div className='flex flex-col items-center gap-3 rounded-xl border border-dashed p-10 text-center'>
      <p className='font-medium'>Something went wrong</p>
      <p className='text-sm text-muted-foreground'>
        Please try again. If it keeps happening, come back in a few minutes.
      </p>
      <Button variant='outline' onClick={() => retry()}>
        Try again
      </Button>
    </div>
  );
}
