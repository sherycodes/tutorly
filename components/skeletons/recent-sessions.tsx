import { RECENT_SESSIONS_LIMIT } from '@/lib/constants';

export function RecentSessionsSkeleton() {
  return (
    <div className='grid gap-4 md:grid-cols-3'>
      {Array.from({ length: RECENT_SESSIONS_LIMIT }).map((_, index) => (
        <div key={index} className='space-y-3 rounded-xl border p-4'>
          <div className='h-5 w-24 animate-pulse rounded-md bg-muted' />
          <div className='space-y-2'>
            <div className='h-5 w-40 animate-pulse rounded-md bg-muted' />
            <div className='h-4 w-32 animate-pulse rounded-md bg-muted' />
          </div>
          <div className='h-12 animate-pulse rounded-md bg-muted' />
        </div>
      ))}
    </div>
  );
}
