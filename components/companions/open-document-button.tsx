'use client';

import { getDocumentUrl } from '@/app/(app)/companions/actions';
import { Button } from '@/components/ui/button';
import { ExternalLink, Loader2 } from 'lucide-react';
import { useState, useTransition } from 'react';

export function OpenDocumentButton({
  documentId,
  name,
}: {
  documentId: string;
  name: string;
}) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string>();

  const handleOpen = () => {
    setError(undefined);
    const tab = window.open('', '_blank');

    startTransition(async () => {
      const result = await getDocumentUrl(documentId);
      if ('error' in result) {
        tab?.close();
        setError(result.error);
        return;
      }

      if (tab) {
        tab.opener = null;
        tab.location.href = result.url;
      } else {
        window.location.assign(result.url);
      }
    });
  };

  return (
    <div className='flex items-center gap-2'>
      <Button
        type='button'
        variant='ghost'
        size='icon-sm'
        aria-label={`Open ${name}`}
        title='Open PDF'
        disabled={isPending}
        onClick={handleOpen}
      >
        {isPending ? <Loader2 className='animate-spin' /> : <ExternalLink />}
      </Button>
      {error && (
        <span role='alert' className='text-xs text-destructive'>
          {error}
        </span>
      )}
    </div>
  );
}
