import { CompanionCard } from '@/components/companions/companion-card';
import { Button } from '@/components/ui/button';
import type { CompanionScope, CompanionsListProps } from '@/lib/types';
import Link from 'next/link';
import { connection } from 'next/server';
import { getCompanions } from './queries';

const EMPTY_STATES: Record<
  CompanionScope,
  { title: string; description: string; href: string; cta: string }
> = {
  all: {
    title: 'No companions yet',
    description: 'Create your first companion to start learning.',
    href: '/companions/new',
    cta: 'Create companion',
  },
  mine: {
    title: "You haven't created a companion yet",
    description: 'Pick a subject and a topic, and your tutor is ready.',
    href: '/companions/new',
    cta: 'Create companion',
  },
  bookmarked: {
    title: 'No bookmarks yet',
    description: 'Bookmark companions in the library to find them here.',
    href: '/companions',
    cta: 'Browse the library',
  },
};

export async function CompanionsList({
  filters,
  scope,
  basePath,
}: CompanionsListProps) {
  await connection();
  const companions = await getCompanions(filters, scope);
  const isFiltering = Boolean(filters.q || filters.subject);

  if (companions.length === 0) {
    const empty = isFiltering
      ? {
          title: 'No companions match your search',
          description: 'Try another word or subject.',
          href: basePath,
          cta: 'Clear filters',
        }
      : EMPTY_STATES[scope];

    return (
      <div className='flex flex-col items-center gap-3 rounded-xl border border-dashed p-10 text-center'>
        <p className='font-medium'>{empty.title}</p>
        <p className='text-sm text-muted-foreground'>{empty.description}</p>
        <Button
          variant='outline'
          nativeButton={false}
          render={<Link href={empty.href} />}
        >
          {empty.cta}
        </Button>
      </div>
    );
  }

  return (
    <ul className='grid gap-4 sm:grid-cols-2 lg:grid-cols-3'>
      {companions.map((companion) => (
        <li key={companion.id}>
          <CompanionCard
            companion={{
              ...companion,
              isBookmarked: companion.bookmarks.length > 0,
            }}
          />
        </li>
      ))}
    </ul>
  );
}
