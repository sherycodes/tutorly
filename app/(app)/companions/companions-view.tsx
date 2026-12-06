import { CompanionFilters } from '@/components/companions/companion-filters';
import { CompanionGridSkeleton } from '@/components/skeletons/companion-grid';
import { Button } from '@/components/ui/button';
import { CompanionsViewProps } from '@/lib/types';
import { companionFiltersSchema } from '@/lib/validations';
import { Plus } from 'lucide-react';
import Link from 'next/link';
import { Suspense } from 'react';
import { CompanionsList } from './companions-list';

export function CompanionsView({
  title,
  description,
  scope,
  basePath,
  searchParams,
}: CompanionsViewProps) {
  return (
    <div className='space-y-6'>
      <div className='flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between'>
        <div className='space-y-1'>
          <h1 className='font-heading text-3xl font-semibold tracking-tight'>
            {title}
          </h1>
          <p className='text-muted-foreground'>{description}</p>
        </div>
        <Button nativeButton={false} render={<Link href='/companions/new' />}>
          <Plus />
          New companion
        </Button>
      </div>

      <Suspense fallback={<div className='h-10' />}>
        <CompanionFilters />
      </Suspense>

      <Suspense fallback={<CompanionGridSkeleton />}>
        {searchParams.then((params) => (
          <CompanionsList
            filters={companionFiltersSchema.parse(params)}
            scope={scope}
            basePath={basePath}
          />
        ))}
      </Suspense>
    </div>
  );
}
