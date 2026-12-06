import { AppSidebar } from '@/components/shared/app-sidebar';
import { Logo } from '@/components/shared/logo';
import { UserNav } from '@/components/shared/user-nav';
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from '@/components/ui/sidebar';
import { Suspense } from 'react';

function AppLayout({ children }: LayoutProps<'/'>) {
  return (
    <SidebarProvider>
      <AppSidebar
        footer={
          <Suspense
            fallback={<div className='h-12 animate-pulse rounded-lg bg-muted' />}
          >
            <UserNav />
          </Suspense>
        }
      />
      <SidebarInset>
        <header className='sticky top-0 z-10 flex h-14 items-center gap-3 border-b bg-background px-4'>
          <SidebarTrigger />
          <Logo className='md:hidden' />
        </header>
        <div className='mx-auto w-full max-w-6xl flex-1 p-4 sm:p-8'>
          {children}
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}

export default AppLayout;
