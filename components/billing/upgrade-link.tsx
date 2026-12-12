import Link from 'next/link';

export function UpgradeLink({
  children = 'Upgrade to Pro',
}: {
  children?: string;
}) {
  return (
    <Link
      href='/billing'
      className='font-medium text-primary underline underline-offset-4'
    >
      {children}
    </Link>
  );
}
