'use client';

import { signOut } from '@/app/(auth)/actions';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { UserMenuProps } from '@/lib/types';
import { ChevronDown, CreditCard, LayoutDashboard, LogOut } from 'lucide-react';
import Link from 'next/link';
import { useTransition } from 'react';

export function UserMenu({ name, email, avatarUrl }: UserMenuProps) {
  const [isSigningOut, startTransition] = useTransition();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label='Open account menu'
        className='flex items-center gap-2 rounded-full p-1 pr-2 outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring'
      >
        <Avatar>
          {avatarUrl && <AvatarImage src={avatarUrl} alt='' />}
          <AvatarFallback className='bg-primary/10 font-medium text-primary'>
            {name.charAt(0).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        <span className='hidden max-w-40 truncate text-sm font-medium sm:inline'>
          {name}
        </span>
        <ChevronDown className='size-4 text-muted-foreground' />
      </DropdownMenuTrigger>
      <DropdownMenuContent align='end' className='w-56'>
        <div className='px-2 py-1.5'>
          <p className='truncate text-sm font-medium'>{name}</p>
          {email && (
            <p className='truncate text-xs text-muted-foreground'>{email}</p>
          )}
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuItem render={<Link href='/dashboard' />}>
          <LayoutDashboard />
          Dashboard
        </DropdownMenuItem>
        <DropdownMenuItem render={<Link href='/billing' />}>
          <CreditCard />
          Billing
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          variant='destructive'
          disabled={isSigningOut}
          onClick={() => startTransition(() => signOut())}
        >
          <LogOut />
          {isSigningOut ? 'Signing out...' : 'Sign out'}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
