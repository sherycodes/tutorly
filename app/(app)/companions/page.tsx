import type { Metadata } from 'next';
import { CompanionsView } from './companions-view';

export const metadata: Metadata = {
  title: 'Companion library · Tutorly',
};

export default function CompanionsPage({
  searchParams,
}: PageProps<'/companions'>) {
  return (
    <CompanionsView
      title='Companion library'
      description='Find a tutor or create your own.'
      scope='all'
      basePath='/companions'
      searchParams={searchParams}
    />
  );
}
