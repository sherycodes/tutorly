import { BookmarkButton } from '@/components/shared/bookmark-button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import {
  SUBJECT_OPTIONS,
  TEACHING_STYLE_OPTIONS,
  VOICE_OPTIONS,
} from '@/lib/constants';
import type { Tables } from '@/lib/database.types';
import { getOptionLabel } from '@/lib/utils';
import Link from 'next/link';

export async function CompanionCard({
  companion,
}: {
  companion: Tables<'companions'> & { isBookmarked: boolean };
}) {
  const {
    id,
    subject,
    name,
    topic,
    voice,
    duration_minutes,
    style,
    is_public,
    isBookmarked,
  } = companion;

  return (
    <Card className='h-full relative'>
      <CardContent className='space-y-3'>
        <div className='flex items-center gap-2'>
          <Badge>{getOptionLabel(SUBJECT_OPTIONS, subject)}</Badge>
          {!is_public && <Badge variant='outline'>Private</Badge>}
        </div>
        <div className='flex items-start justify-between gap-2'>
          <h2 className='text-lg font-heading font-semibold'>
            <Link
              href={`/companions/${id}`}
              className='after:absolute after:inset-0'
            >
              {name}
            </Link>
          </h2>
          <BookmarkButton companionId={id} isBookmarked={isBookmarked} />
        </div>
        <p className='text-sm text-muted-foreground line-clamp-2'>{topic}</p>
        <p className='text-sm text-muted-foreground'>
          {getOptionLabel(VOICE_OPTIONS, voice)} voice ·{' '}
          {getOptionLabel(TEACHING_STYLE_OPTIONS, style)} · {duration_minutes}{' '}
          min
        </p>
      </CardContent>
    </Card>
  );
}
