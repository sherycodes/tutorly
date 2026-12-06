import type { Metadata } from 'next';
import { CompanionsView } from '../companions-view';

export const metadata: Metadata = {
  title: 'My companions · Tutorly',
};

export default function MyCompanionsPage({
  searchParams,
}: PageProps<'/companions/mine'>) {
  return (
    <CompanionsView
      title='My companions'
      description='The tutors you created, public and private.'
      scope='mine'
      basePath='/companions/mine'
      searchParams={searchParams}
    />
  );
}
