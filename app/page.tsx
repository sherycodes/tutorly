import { PlanCard } from '@/components/billing/plan-card';
import { HomeNav } from '@/components/shared/home-nav';
import { Logo } from '@/components/shared/logo';
import { HomeNavSkeleton } from '@/components/skeletons/home-nav';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { HOME_FEATURES, HOME_STEPS } from '@/lib/constants';
import { ArrowRight, BookOpenText } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';

export const metadata: Metadata = {
  title: 'Tutorly · Learn anything by talking with your AI tutor',
  description:
    'Create a voice tutor for any subject, give it your class notes, and get a summary after every session.',
};

export default function HomePage() {
  return (
    <div className='flex flex-1 flex-col'>
      <header className='border-b'>
        <div className='mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4'>
          <Logo />
          <Suspense fallback={<HomeNavSkeleton />}>
            <HomeNav />
          </Suspense>
        </div>
      </header>

      <main className='flex-1'>
        <section className='mx-auto flex max-w-3xl flex-col items-center gap-6 px-4 py-20 text-center sm:py-28'>
          <Badge variant='secondary'>
            <BookOpenText />
            Your AI voice tutor
          </Badge>
          <h1 className='font-heading text-4xl font-semibold tracking-tight sm:text-6xl'>
            Learn anything by talking it through
          </h1>
          <p className='max-w-xl text-lg text-muted-foreground'>
            Create a tutor for any subject, give it your class notes, and learn
            in a real conversation. After each session you get a summary of what
            you covered.
          </p>
          <div className='flex flex-wrap justify-center gap-3'>
            <Button
              size='lg'
              nativeButton={false}
              render={<Link href='/sign-up' />}
            >
              Start learning free
              <ArrowRight />
            </Button>
            <Button
              size='lg'
              variant='outline'
              nativeButton={false}
              render={<Link href='/dashboard' />}
            >
              I have an account
            </Button>
          </div>
          <p className='text-sm text-muted-foreground'>
            Free plan included. No card needed.
          </p>
        </section>

        <section className='border-y bg-muted/40'>
          <div className='mx-auto max-w-6xl space-y-10 px-4 py-16'>
            <div className='space-y-2 text-center'>
              <h2 className='font-heading text-3xl font-semibold tracking-tight'>
                How it works
              </h2>
              <p className='text-muted-foreground'>
                From a blank page to your first lesson in a couple of minutes.
              </p>
            </div>
            <ol className='grid gap-4 md:grid-cols-3'>
              {HOME_STEPS.map((step, index) => (
                <li key={step.title}>
                  <Card className='h-full'>
                    <CardContent className='space-y-3'>
                      <span className='flex size-9 items-center justify-center rounded-full bg-primary font-heading font-semibold text-primary-foreground'>
                        {index + 1}
                      </span>
                      <h3 className='font-heading text-lg font-semibold'>
                        {step.title}
                      </h3>
                      <p className='text-sm text-muted-foreground'>
                        {step.description}
                      </p>
                    </CardContent>
                  </Card>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className='mx-auto max-w-6xl space-y-10 px-4 py-16'>
          <div className='space-y-2 text-center'>
            <h2 className='font-heading text-3xl font-semibold tracking-tight'>
              Everything you need to study by voice
            </h2>
            <p className='text-muted-foreground'>
              Built for students who learn better by explaining and asking.
            </p>
          </div>
          <div className='grid gap-4 sm:grid-cols-2'>
            {HOME_FEATURES.map(({ icon: Icon, title, description }) => (
              <Card key={title}>
                <CardContent className='flex gap-4'>
                  <span className='flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary'>
                    <Icon className='size-5' />
                  </span>
                  <div className='space-y-1'>
                    <h3 className='font-heading font-semibold'>{title}</h3>
                    <p className='text-sm text-muted-foreground'>
                      {description}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        <section className='border-t bg-muted/40'>
          <div className='mx-auto max-w-4xl space-y-10 px-4 py-16'>
            <div className='space-y-2 text-center'>
              <h2 className='font-heading text-3xl font-semibold tracking-tight'>
                Simple pricing
              </h2>
              <p className='text-muted-foreground'>
                Start free. Upgrade when you study every day.
              </p>
            </div>
            <div className='grid gap-4 md:grid-cols-2'>
              <PlanCard plan='free' isCurrent={false}>
                <Button
                  variant='outline'
                  className='w-full'
                  nativeButton={false}
                  render={<Link href='/sign-up' />}
                >
                  Start free
                </Button>
              </PlanCard>
              <PlanCard plan='pro' isCurrent={false}>
                <Button
                  className='w-full'
                  nativeButton={false}
                  render={<Link href='/billing' />}
                >
                  Get Pro
                </Button>
              </PlanCard>
            </div>
          </div>
        </section>
      </main>

      <footer className='border-t'>
        <div className='mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-sm text-muted-foreground sm:flex-row'>
          <Logo />
          <p>Built with Next.js, Supabase, Vapi, Stripe and Gemini.</p>
          <Link href='/privacy' className='hover:text-foreground'>
            Privacy
          </Link>
        </div>
      </footer>
    </div>
  );
}
