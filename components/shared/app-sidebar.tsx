'use client';

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@/components/ui/sidebar';
import { NAV_LINKS } from '@/lib/constants';
import { getActiveHref } from '@/lib/utils';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Suspense } from 'react';
import { Logo } from './logo';

function NavMenu({ activeHref }: { activeHref?: string }) {
  const { setOpenMobile } = useSidebar();

  return (
    <SidebarMenu>
      {NAV_LINKS.map(({ href, label, icon: Icon }) => (
        <SidebarMenuItem key={href}>
          <SidebarMenuButton
            isActive={href === activeHref}
            render={<Link href={href} onClick={() => setOpenMobile(false)} />}
          >
            <Icon />
            <span>{label}</span>
          </SidebarMenuButton>
        </SidebarMenuItem>
      ))}
    </SidebarMenu>
  );
}

function ActiveNavMenu() {
  const pathname = usePathname();
  const activeHref = getActiveHref(
    pathname,
    NAV_LINKS.map((link) => link.href),
  );

  return <NavMenu activeHref={activeHref} />;
}

export function AppSidebar({ footer }: { footer: React.ReactNode }) {
  return (
    <Sidebar>
      <SidebarHeader className='p-4'>
        <Logo />
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <Suspense fallback={<NavMenu />}>
              <ActiveNavMenu />
            </Suspense>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>{footer}</SidebarFooter>
    </Sidebar>
  );
}
