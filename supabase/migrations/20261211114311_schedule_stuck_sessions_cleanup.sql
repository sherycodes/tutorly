create extension if not exists pg_cron with schema pg_catalog;

select cron.schedule(
    'fail-stuck-sessions',
    '*/15 * * * *',
    $$
    update public.sessions
    set status = 'failed',
        ended_at = now()
    where status = 'in_progress' 
    and started_at < now() - interval '1 hour';
    $$ 
);