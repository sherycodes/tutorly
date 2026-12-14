import { Button } from '@/components/ui/button';
import { createClient } from '@/lib/supabase/server';
import Link from 'next/link';
import { connection } from 'next/server';
import { UserMenu } from './user-menu';

export async function HomeNav() {
  await connection();

  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;

  if (!claims) {
    return (
      <nav className='flex items-center gap-2'>
        <Button
          variant='ghost'
          nativeButton={false}
          render={<Link href='/sign-in' />}
        >
          Sign in
        </Button>
        <Button nativeButton={false} render={<Link href='/sign-up' />}>
          Get started
        </Button>
      </nav>
    );
  }

  const metadata = claims.user_metadata ?? {};
  const name: string = metadata.full_name || claims.email || 'You';
  const avatarUrl: string | undefined = metadata.avatar_url;

  return <UserMenu name={name} email={claims.email} avatarUrl={avatarUrl} />;
}
