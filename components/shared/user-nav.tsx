import { signOut } from '@/app/(auth)/actions';
import { Button } from '@/components/ui/button';
import { createClient } from '@/lib/supabase/server';
import { LogOut } from 'lucide-react';
import { connection } from 'next/server';

export async function UserNav() {
  await connection();

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  const name = user.user_metadata.full_name || user.email || 'You';

  return (
    <div className='flex items-center gap-3 rounded-lg p-2'>
      <span className='flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-medium text-primary'>
        {name.charAt(0).toUpperCase()}
      </span>
      <div className='min-w-0 flex-1'>
        <p className='truncate text-sm font-medium'>{name}</p>
        <p className='truncate text-xs text-muted-foreground'>{user.email}</p>
      </div>
      <form action={signOut}>
        <Button type='submit' variant='ghost' size='icon' aria-label='Sign out'>
          <LogOut />
        </Button>
      </form>
    </div>
  );
}
