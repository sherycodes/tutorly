import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  SUBJECT_OPTIONS,
  TEACHING_STYLE_OPTIONS,
  VOICE_OPTIONS,
} from '@/lib/constants';
import type { Tables } from '@/lib/database.types';
import { getOptionLabel } from '@/lib/utils';
import { Bookmark } from 'lucide-react';
import Link from 'next/link';

export function CompanionCard({
  companion,
}: {
  companion: Tables<'companions'>;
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
          <Button
            size='icon'
            variant='ghost'
            aria-label='Bookmark'
            className='relative z-10'
          >
            <Bookmark className='size-5' />
          </Button>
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
