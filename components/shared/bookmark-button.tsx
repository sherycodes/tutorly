'use client';

import { toggleBookmark } from '@/app/(app)/companions/actions';
import { cn } from 'cn';
import { Bookmark } from 'lucide-react';
import { useOptimistic, useTransition } from 'react';
import { Button } from '../ui/button';

export function BookmarkButton({
  companionId,
  isBookmarked,
}: {
  companionId: string;
  isBookmarked: boolean;
}) {
  const [optimisticBookmarked, setOptimisticBookmarked] =
    useOptimistic(isBookmarked);
  const [isPending, startTransition] = useTransition();

  const handleClick = () => {
    startTransition(async () => {
      setOptimisticBookmarked(!optimisticBookmarked);
      await toggleBookmark(companionId, !optimisticBookmarked);
    });
  };

  return (
    <Button
      type='button'
      size='icon'
      variant='ghost'
      aria-label={optimisticBookmarked ? 'Remove bookmark' : 'Bookmark'}
      aria-pressed={optimisticBookmarked}
      className='relative z-10'
      onClick={handleClick}
      disabled={isPending}
    >
      <Bookmark
        className={cn('size-5', optimisticBookmarked && 'fill-current')}
      />
    </Button>
  );
}
