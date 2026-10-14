-- Scheduled external classroom meetings. Requires FocusED's native Auth/RLS helpers.
-- A meeting link opens its external provider; this does not provision video rooms.
create table public.class_sessions (
    id text primary key default gen_random_uuid()::text,
    class_id text not null references public.classes(id) on delete cascade,
    title text not null check (length(trim(title)) between 1 and 160),
    description text not null default '' check (length(description) <= 4000),
    meeting_url text not null check (
        length(meeting_url) between 1 and 2048
        and meeting_url ~ '^https://[A-Za-z0-9][A-Za-z0-9.-]*\.[A-Za-z][A-Za-z0-9-]*(:443)?([/?#]|$)'
        and meeting_url !~ '[[:space:]\\]'
        and meeting_url !~* '^https://([^/?#]*\.)?(localhost|local|internal|test|invalid)(:443)?([/?#]|$)'
    ),
    starts_at timestamptz not null check (starts_at >= '2000-01-01T00:00:00Z' and starts_at < '2101-01-01T00:00:00Z'),
    ends_at timestamptz not null check (ends_at >= '2000-01-01T00:00:00Z' and ends_at < '2101-01-01T00:00:00Z'),
    status text not null default 'scheduled' check (status in ('scheduled','cancelled')),
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    check (ends_at > starts_at and ends_at <= starts_at + interval '24 hours')
);

-- These indexes cover the class foreign key, RLS lookups and paginated schedules.
create index class_sessions_class_start_idx on public.class_sessions(class_id,starts_at,id);
create index class_sessions_class_end_idx on public.class_sessions(class_id,ends_at);
alter table public.class_sessions enable row level security;
revoke all on public.class_sessions from public,anon,authenticated;
grant select,insert,update,delete on public.class_sessions to authenticated;
grant all on public.class_sessions to service_role;

create policy class_sessions_read on public.class_sessions for select to authenticated
using (
    (select auth.uid()) is not null
    and (select private.current_user_id()) is not null
    and (select private.current_user_role()) in ('student','teacher','admin')
    and (select private.feature_allowed('access_classrooms'))
    and private.can_read_class(class_id)
);
create policy class_sessions_insert on public.class_sessions for insert to authenticated
with check (
    (select auth.uid()) is not null
    and (select private.current_user_id()) is not null
    and (select private.feature_allowed('access_classrooms'))
    and (
        (select private.is_admin('can_manage_classes'))
        or ((select private.current_user_role()) = 'teacher' and (select private.feature_allowed('can_create_class')) and private.manages_class(class_id))
    )
);
create policy class_sessions_update on public.class_sessions for update to authenticated
using (
    (select auth.uid()) is not null
    and (select private.current_user_id()) is not null
    and (select private.feature_allowed('access_classrooms'))
    and (
        (select private.is_admin('can_manage_classes'))
        or ((select private.current_user_role()) = 'teacher' and (select private.feature_allowed('can_create_class')) and private.manages_class(class_id))
    )
)
with check (
    (select auth.uid()) is not null
    and (select private.current_user_id()) is not null
    and (select private.feature_allowed('access_classrooms'))
    and (
        (select private.is_admin('can_manage_classes'))
        or ((select private.current_user_role()) = 'teacher' and (select private.feature_allowed('can_create_class')) and private.manages_class(class_id))
    )
);
create policy class_sessions_delete on public.class_sessions for delete to authenticated
using (
    (select auth.uid()) is not null
    and (select private.current_user_id()) is not null
    and (select private.feature_allowed('access_classrooms'))
    and (
        (select private.is_admin('can_manage_classes'))
        or ((select private.current_user_role()) = 'teacher' and (select private.feature_allowed('can_create_class')) and private.manages_class(class_id))
    )
);
