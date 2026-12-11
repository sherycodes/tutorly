import { getProfile } from '@/app/(app)/dashboard/queries';
import { connection } from 'next/server';

export async function Welcome() {
  await connection();
  const profile = await getProfile();

  const firstName = profile?.full_name?.trim().split(' ')[0];

  return (
    <div className='space-y-1'>
      <h1 className='font-heading text-3xl font-semibold tracking-tight'>
        Welcome back{firstName ? `, ${firstName}` : ''}
      </h1>
      <p className='text-muted-foreground'>
        Pick up where you left off or start something new.
      </p>
    </div>
  );
}
