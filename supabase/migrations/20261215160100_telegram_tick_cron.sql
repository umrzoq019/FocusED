-- Every five minutes, call the FocusED Telegram tick (due custom posts and the
-- question rotation). The shared secret lives in Supabase Vault under the name
-- telegram_tick_secret and must equal TELEGRAM_TICK_SECRET in Vercel. Until
-- that vault secret exists the job does nothing.
create extension if not exists pg_cron;
create extension if not exists pg_net;

create or replace function public.call_telegram_tick()
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
    tick_secret text;
begin
    select decrypted_secret into tick_secret from vault.decrypted_secrets where name = 'telegram_tick_secret' limit 1;
    if tick_secret is null or length(tick_secret) < 32 then
        return;
    end if;
    perform net.http_post(
        url := 'https://focused-edu.vercel.app/api/telegram/tick',
        headers := jsonb_build_object('content-type', 'application/json', 'x-focused-tick-secret', tick_secret),
        body := '{}'::jsonb,
        timeout_milliseconds := 55000
    );
end;
$$;
revoke all on function public.call_telegram_tick() from public, anon, authenticated;

select cron.unschedule(jobid) from cron.job where jobname = 'focused-telegram-tick';
select cron.schedule('focused-telegram-tick', '*/5 * * * *', 'select public.call_telegram_tick();');
