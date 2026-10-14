-- Private per-learner ratings for shared or personally owned flashcards.
create table public.flashcard_progress (
  user_id text not null references public.users(id) on delete cascade,
  flashcard_id text not null references public.prep_flashcards(id) on delete cascade,
  status text not null default 'new' check(status in ('new','notSure','good','mastered')),
  updated_at timestamptz not null default now(),
  primary key(user_id,flashcard_id)
);
alter table public.flashcard_progress enable row level security;
grant select,insert,update,delete on public.flashcard_progress to authenticated;
grant all on public.flashcard_progress to service_role;

create policy flashcard_progress_read on public.flashcard_progress for select to authenticated
using(user_id=private.current_user_id() and exists(select 1 from public.prep_flashcards card where card.id=flashcard_id and (card.user_id is null or card.user_id=private.current_user_id())));
create policy flashcard_progress_insert on public.flashcard_progress for insert to authenticated
with check(user_id=private.current_user_id() and exists(select 1 from public.prep_flashcards card where card.id=flashcard_id and (card.user_id is null or card.user_id=private.current_user_id())));
create policy flashcard_progress_update on public.flashcard_progress for update to authenticated
using(user_id=private.current_user_id() and exists(select 1 from public.prep_flashcards card where card.id=flashcard_id and (card.user_id is null or card.user_id=private.current_user_id())))
with check(user_id=private.current_user_id() and exists(select 1 from public.prep_flashcards card where card.id=flashcard_id and (card.user_id is null or card.user_id=private.current_user_id())));
create policy flashcard_progress_delete on public.flashcard_progress for delete to authenticated using(user_id=private.current_user_id());

-- Applied separately in the cloud as index_private_flashcard_progress_card.
create index flashcard_progress_card_idx on public.flashcard_progress(flashcard_id);
