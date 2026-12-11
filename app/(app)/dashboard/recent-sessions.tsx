import { SessionStatusBadge } from '@/components/session/session-status-badge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { SUBJECT_OPTIONS } from '@/lib/constants';
import { dateFormatter, formatDuration, getOptionLabel } from '@/lib/utils';
import Link from 'next/link';
import { connection } from 'next/server';
import { getRecentSessions } from '../sessions/queries';

export async function RecentSessions() {
  await connection();
  const sessions = await getRecentSessions();

  if (sessions.length === 0) {
    return (
      <div className='flex flex-col items-center gap-3 rounded-xl border border-dashed p-10 text-center'>
        <p className='font-medium'>No sessions yet</p>
        <p className='text-sm text-muted-foreground'>
          Your first lesson is one click away. Pick a tutor and start talking.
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
    <ul className='grid gap-4 md:grid-cols-3'>
      {sessions.map((session) => (
        <li
          key={session.id}
          className='relative flex flex-col gap-3 rounded-xl border p-4 transition-colors hover:bg-muted/50'
        >
          <div className='flex flex-wrap items-center gap-2'>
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

          <div className='space-y-1'>
            <Link
              href={`/sessions/${session.id}`}
              className='line-clamp-1 font-medium after:absolute after:inset-0'
            >
              {session.companion_name}
            </Link>
            <p className='text-sm text-muted-foreground'>
              {dateFormatter.format(new Date(session.started_at))} ·{' '}
              {formatDuration(session.duration_seconds)}
            </p>
          </div>

          <p className='line-clamp-3 text-sm text-muted-foreground'>
            {session.summary ?? 'No summary for this session.'}
          </p>
        </li>
      ))}
    </ul>
  );
}
