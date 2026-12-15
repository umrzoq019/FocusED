-- Some units had the same public flashcard more than once (for example "Centripetal acceleration"
-- three times in Physics 9702 unit 12), because several content packs each added a card for the same
-- term. Keep the first card for each unit and front (compared ignoring case, spaces and punctuation)
-- and delete the repeats. A repeat that any student has reviewed is kept, so no progress is lost.
with ranked as (
    select f.id,
           row_number() over (partition by f.unit_id, regexp_replace(lower(f.front), '[^a-z0-9]+', '', 'g') order by f.id) as position
    from public.prep_flashcards f
    where f.user_id is null
)
delete from public.prep_flashcards f
using ranked r
where f.id = r.id
  and r.position > 1
  and not exists (select 1 from public.flashcard_progress p where p.flashcard_id = f.id);
