import { Logo } from '@/components/shared/logo';
import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'Privacy policy · Tutorly',
  description: 'What Tutorly stores, why, and who helps run it.',
};

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className='space-y-3'>
      <h2 className='font-heading text-xl font-semibold'>{title}</h2>
      <div className='space-y-3 text-muted-foreground'>{children}</div>
    </section>
  );
}

export default function PrivacyPage() {
  return (
    <div className='flex flex-1 flex-col'>
      <header className='border-b'>
        <div className='mx-auto flex h-16 w-full max-w-3xl items-center px-4'>
          <Logo />
        </div>
      </header>

      <main className='mx-auto w-full max-w-3xl flex-1 space-y-10 px-4 py-12'>
        <div className='space-y-2'>
          <h1 className='font-heading text-4xl font-semibold tracking-tight'>
            Privacy policy
          </h1>
          <p className='text-sm text-muted-foreground'>
            Last updated: December 14, 2026
          </p>
        </div>

        <div className='rounded-xl border border-dashed bg-muted/40 p-4 text-sm'>
          Tutorly is a portfolio project, built to show how a full SaaS app
          works. It is not a commercial service. Payments run in Stripe test
          mode, so no real money is ever charged. Please don&apos;t upload
          anything sensitive.
        </div>

        <Section title='What we store'>
          <ul className='list-disc space-y-2 pl-5'>
            <li>
              <span className='font-medium text-foreground'>Account:</span> your
              name and email address, from email sign-up or Google sign-in.
            </li>
            <li>
              <span className='font-medium text-foreground'>Your content:</span>{' '}
              the companions you create, the notes and PDFs you add, and the
              transcripts and summaries of your voice sessions.
            </li>
            <li>
              <span className='font-medium text-foreground'>Usage:</span> how
              many voice minutes you use each month, and your plan.
            </li>
          </ul>
        </Section>

        <Section title='Why we store it'>
          <p>
            Only to run the app: to sign you in, let your tutor teach from your
            notes, show your session history and summaries, and apply your
            plan&apos;s limits. We don&apos;t sell your data, show ads, or use
            it for anything else.
          </p>
        </Section>

        <Section title='Services that help run Tutorly'>
          <ul className='list-disc space-y-2 pl-5'>
            <li>
              <span className='font-medium text-foreground'>Supabase</span> for
              the database, sign-in and private file storage.
            </li>
            <li>
              <span className='font-medium text-foreground'>Vapi</span> for the
              voice calls.
            </li>
            <li>
              <span className='font-medium text-foreground'>Google Gemini</span>{' '}
              to search your notes and write session summaries.
            </li>
            <li>
              <span className='font-medium text-foreground'>Stripe</span> for
              test payments. Card details go straight to Stripe and never reach
              Tutorly.
            </li>
            <li>
              <span className='font-medium text-foreground'>Vercel</span> to
              host the app.
            </li>
          </ul>
        </Section>

        <Section title='Your files'>
          <p>
            Uploaded PDFs are kept in private storage that only your account can
            open. Other people who use a public companion get the tutor&apos;s
            answers, but they can never download your files.
          </p>
        </Section>

        <Section title='Deleting your data'>
          <p>
            You can delete your notes, PDFs and companions at any time from the
            app, and their files are removed with them. To delete your whole
            account, get in touch and it will be removed.
          </p>
        </Section>

        <Section title='Contact'>
          <p>
            Questions about this policy? Reach out through{' '}
            <a
              href='https://github.com/sherycodes'
              className='font-medium text-foreground underline underline-offset-4'
            >
              GitHub
            </a>
            .
          </p>
        </Section>

        <Link
          href='/'
          className='inline-block text-sm font-medium text-primary underline underline-offset-4'
        >
          Back to Tutorly
        </Link>
      </main>
    </div>
  );
}
