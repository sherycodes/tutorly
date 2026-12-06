'use client';

import { SUBJECT_OPTIONS } from '@/lib/constants';
import { Search } from 'lucide-react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { useDebouncedCallback } from 'use-debounce';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const SUBJECT_FILTER_OPTIONS = [
  { label: 'All subjects', value: 'all' },
  ...SUBJECT_OPTIONS,
];

export function CompanionFilters() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const [search, setSearch] = useState<string>(searchParams.get('q') ?? '');

  const subjectParam = searchParams.get('subject');

  const subject = SUBJECT_FILTER_OPTIONS.some((o) => o.value === subjectParam)
    ? subjectParam
    : 'all';

  const updateParam = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());

    if (value && value !== 'all') {
      params.set(key, value);
    } else {
      params.delete(key);
    }

    const query = params.toString();

    router.replace(query ? `${pathname}?${query}` : pathname, {
      scroll: false,
    });
  };

  const updateSearch = useDebouncedCallback((value: string) => {
    updateParam('q', value.trim());
  }, 300);

  return (
    <div className='flex flex-col sm:flex-row gap-3'>
      <div className='sm:flex-1 relative w-full'>
        <Search className='pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground' />

        <Input
          type='search'
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            updateSearch(e.target.value);
          }}
          placeholder='Search by name or topic'
          aria-label='Search companions'
          className='pl-9 h-10'
        />
      </div>
      <div className='sm:w-48'>
        <Select
          value={subject}
          onValueChange={(value) => updateParam('subject', value ?? 'all')}
          items={SUBJECT_FILTER_OPTIONS}
        >
          <SelectTrigger
            className='h-10! w-full sm:w-48'
            aria-label='Filter by subject'
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent alignItemWithTrigger={false}>
            {SUBJECT_FILTER_OPTIONS.map(({ label, value }) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
