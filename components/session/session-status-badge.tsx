import { Badge } from '@/components/ui/badge';
import type { Enums } from '@/lib/database.types';
import { isSessionStale } from '@/lib/utils';

export function SessionStatusBadge({
  status,
  startedAt,
}: {
  status: Enums<'session_status'>;
  startedAt: string;
}) {
  if (status === 'ended') {
    return null;
  }

  if (status === 'in_progress' && !isSessionStale(startedAt)) {
    return <Badge variant='secondary'>In progress</Badge>;
  }

  return <Badge variant='destructive'>Didn&apos;t connect</Badge>;
}
