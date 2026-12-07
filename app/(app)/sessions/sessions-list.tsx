import { SessionStatusBadge } from '@/components/session/session-status-badge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { SUBJECT_OPTIONS } from '@/lib/constants';
import { dateFormatter, formatDuration, getOptionLabel } from '@/lib/utils';
import { Mic } from 'lucide-react';
import Link from 'next/link';
import { connection } from 'next/server';
import { getSessions } from './queries';

export async function SessionsList() {
  await connection();
  const sessions = await getSessions();

  if (sessions.length === 0) {
    return (
      <div className='flex flex-col items-center gap-3 rounded-xl border border-dashed p-10 text-center'>
        <p className='font-medium'>No sessions yet</p>
        <p className='text-sm text-muted-foreground'>
          Pick a companion and start talking. Your lessons show up here.
        </p>
        <Button
          variant='outline'
          nativeButton={false}
          render={<Link href='/companions' />}
        >
          Browse the library
        </Button>
      </div>
    );
  }

  return (
    <ul className='divide-y rounded-xl border'>
      {sessions.map((session) => (
        <li
          key={session.id}
          className='relative flex flex-col gap-3 p-4 transition-colors hover:bg-muted/50 sm:flex-row sm:items-center sm:justify-between'
        >
          <div className='min-w-0 space-y-1'>
            <div className='flex flex-wrap items-center gap-2'>
              <Link
                href={`/sessions/${session.id}`}
                className='truncate font-medium after:absolute after:inset-0'
              >
                {session.companion_name}
              </Link>
              {session.companions && (
                <Badge variant='outline'>
                  {getOptionLabel(SUBJECT_OPTIONS, session.companions.subject)}
                </Badge>
              )}
              <SessionStatusBadge
                status={session.status}
                startedAt={session.started_at}
              />
            </div>
            <p className='text-sm text-muted-foreground'>
              {dateFormatter.format(new Date(session.started_at))} ·{' '}
              {formatDuration(session.duration_seconds ?? 0)}
            </p>
          </div>

          {session.companions && (
            <Button
              variant='outline'
              size='sm'
              className='relative z-10'
              nativeButton={false}
              render={
                <Link href={`/companions/${session.companions.id}/session`} />
              }
            >
              <Mic />
              Talk again
            </Button>
          )}
        </li>
      ))}
    </ul>
  );
}
