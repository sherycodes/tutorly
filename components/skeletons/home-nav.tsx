export function HomeNavSkeleton() {
  return (
    <div className='flex items-center gap-2' aria-hidden='true'>
      <div className='h-9 w-20 animate-pulse rounded-lg bg-muted' />
      <div className='h-9 w-28 animate-pulse rounded-lg bg-muted' />
    </div>
  );
}
