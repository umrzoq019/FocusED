-- Supports card deletion cascades and lookups across learners.
create index flashcard_progress_card_idx on public.flashcard_progress(flashcard_id);
