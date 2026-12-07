import { SessionStatusBadge } from '@/components/session/session-status-badge';
import { TranscriptLines } from '@/components/session/transcript-lines';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { SUBJECT_OPTIONS } from '@/lib/constants';
import { dateFormatter, formatDuration, getOptionLabel } from '@/lib/utils';
import { transcriptSchema } from '@/lib/validations';
import { ArrowLeft, Mic } from 'lucide-react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { getSessionDetails } from '../queries';

export async function SessionDetails({ id }: { id: string }) {
  await connection();
  const session = await getSessionDetails(id);
  if (!session) notFound();

  const lines = transcriptSchema.parse(session.transcript ?? []);

  return (
    <div className='space-y-6'>
      <div className='space-y-3'>
        <Link
          href='/sessions'
          className='inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground'
        >
          <ArrowLeft className='size-4' />
          All sessions
        </Link>

        <div className='flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between'>
          <div className='space-y-2'>
            <div className='flex flex-wrap items-center gap-2'>
              {session.companions && (
                <Badge>
                  {getOptionLabel(SUBJECT_OPTIONS, session.companions.subject)}
                </Badge>
              )}
              <SessionStatusBadge
                status={session.status}
                startedAt={session.started_at}
              />
            </div>
            <h1 className='font-heading text-3xl font-semibold tracking-tight'>
              {session.companion_name}
            </h1>
            <p className='text-muted-foreground'>
              {dateFormatter.format(new Date(session.started_at))} ·{' '}
              {formatDuration(session.duration_seconds ?? 0)}
            </p>
          </div>

          {session.companions && (
            <Button
              nativeButton={false}
              render={
                <Link href={`/companions/${session.companions.id}/session`} />
              }
            >
              <Mic />
              Talk again
            </Button>
          )}
        </div>
      </div>

      {session.summary && (
        <section className='space-y-2 rounded-xl border p-4'>
          <h2 className='font-heading font-semibold'>Summary</h2>
          <p className='text-sm text-muted-foreground'>{session.summary}</p>
        </section>
      )}

      <section className='space-y-3'>
        <h2 className='font-heading font-semibold'>Transcript</h2>
        {lines.length > 0 ? (
          <div className='space-y-3 rounded-xl border p-4'>
            <TranscriptLines lines={lines} />
          </div>
        ) : (
          <p className='rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground'>
            No transcript was saved for this session.
          </p>
        )}
      </section>
    </div>
  );
}
