import { KnowledgeSection } from '@/components/companions/knowledge-section';
import { BookmarkButton } from '@/components/shared/bookmark-button';
import { ConfirmDeleteButton } from '@/components/shared/confirm-delete-button';
import { KnowledgeSectionSkeleton } from '@/components/skeletons/knowledge-section';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  DURATION_OPTIONS,
  SUBJECT_OPTIONS,
  TEACHING_STYLE_OPTIONS,
  VOICE_OPTIONS,
} from '@/lib/constants';
import { createClient } from '@/lib/supabase/server';
import { getOptionLabel } from '@/lib/utils';
import { Mic, Pencil } from 'lucide-react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { Suspense } from 'react';
import { deleteCompanion } from '../actions';
import { getCompanion } from '../queries';

export async function CompanionDetails({ id }: { id: string }) {
  await connection();
  const companion = await getCompanion(id);
  if (!companion) notFound();

  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const isOwner = data?.claims.sub === companion.user_id;

  const details = [
    { label: 'Voice', value: getOptionLabel(VOICE_OPTIONS, companion.voice) },
    {
      label: 'Teaching style',
      value: getOptionLabel(TEACHING_STYLE_OPTIONS, companion.style),
    },
    {
      label: 'Session length',
      value: getOptionLabel(DURATION_OPTIONS, companion.duration_minutes),
    },
  ];

  return (
    <div className='space-y-6'>
      <div className='space-y-3'>
        <div className='flex flex-wrap items-center gap-2'>
          <Badge>{getOptionLabel(SUBJECT_OPTIONS, companion.subject)}</Badge>
          {isOwner && (
            <Badge variant='outline'>
              {companion.is_public ? 'Public' : 'Private'}
            </Badge>
          )}
        </div>
        <div className='flex items-start justify-between gap-4'>
          <h1 className='font-heading text-3xl font-semibold tracking-tight'>
            {companion.name}
          </h1>
          <div className='flex shrink-0 items-center gap-2'>
            <BookmarkButton
              companionId={companion.id}
              isBookmarked={companion.bookmarks.length > 0}
            />
            {isOwner && (
              <>
                <Button
                  variant='outline'
                  nativeButton={false}
                  render={<Link href={`/companions/${companion.id}/edit`} />}
                  size='icon'
                  aria-label='Edit companion'
                >
                  <Pencil />
                </Button>
                <ConfirmDeleteButton
                  action={deleteCompanion.bind(null, companion.id)}
                  title={`Delete ${companion.name}?`}
                  description="This companion, its notes and everyone's bookmarks of it will be removed. This can't be undone."
                  label='Delete companion'
                />
              </>
            )}
          </div>
        </div>
        <p className='text-muted-foreground'>{companion.topic}</p>
      </div>

      <Card>
        <CardContent>
          <dl className='grid gap-4 sm:grid-cols-3'>
            {details.map((detail) => (
              <div key={detail.label}>
                <dt className='text-sm text-muted-foreground'>
                  {detail.label}
                </dt>
                <dd className='font-medium'>{detail.value}</dd>
              </div>
            ))}
          </dl>
        </CardContent>
      </Card>

      <Button
        nativeButton={false}
        render={<Link href={`/companions/${companion.id}/session`} />}
      >
        <Mic />
        Start session
      </Button>

      {isOwner && (
        <Suspense fallback={<KnowledgeSectionSkeleton />}>
          <KnowledgeSection companionId={companion.id} />
        </Suspense>
      )}
    </div>
  );
}
