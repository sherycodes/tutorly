import { CompanionCard } from '@/components/companions/companion-card';
import { Button } from '@/components/ui/button';
import { CompanionFilters } from '@/lib/validations';
import Link from 'next/link';
import { connection } from 'next/server';
import { getCompanions } from './queries';

export async function CompanionsList({
  filters,
}: {
  filters: CompanionFilters;
}) {
  await connection();
  const companions = await getCompanions(filters);
  const isFiltering = Boolean(filters.q || filters.subject);

  if (companions.length === 0) {
    return (
      <div className='flex flex-col items-center gap-3 rounded-xl border border-dashed p-10 text-center'>
        <p className='font-medium'>
          {isFiltering
            ? 'No companions match your search'
            : 'No companions yet'}
        </p>
        <p className='text-sm text-muted-foreground'>
          {isFiltering
            ? 'Try another word or subject.'
            : 'Create your first companion to start learning.'}
        </p>
        <Button
          variant='outline'
          render={
            <Link href={isFiltering ? '/companions' : '/companions/new'} />
          }
        >
          {isFiltering ? 'Clear filters' : 'Create companion'}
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
