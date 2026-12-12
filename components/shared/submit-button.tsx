'use client';

import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';
import type { ComponentProps } from 'react';
import { useFormStatus } from 'react-dom';

export function SubmitButton({
  children,
  disabled,
  ...props
}: Omit<ComponentProps<typeof Button>, 'type'>) {
  const { pending } = useFormStatus();

  return (
    <Button type='submit' disabled={pending || disabled} {...props}>
      {pending && <Loader2 className='animate-spin' />}
      {children}
    </Button>
  );
}
