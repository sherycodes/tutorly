import type { Metadata } from 'next';
import { CompanionsView } from '../companions-view';

export const metadata: Metadata = {
  title: 'Bookmarks · Tutorly',
};

export default function BookmarkedCompanionsPage({
  searchParams,
}: PageProps<'/companions/bookmarked'>) {
  return (
    <CompanionsView
      title='Bookmarks'
      description='Companions you saved to come back to.'
      scope='bookmarked'
      basePath='/companions/bookmarked'
      searchParams={searchParams}
    />
  );
}
