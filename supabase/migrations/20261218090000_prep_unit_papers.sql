-- Exam paper components each unit is examined in (Cambridge International AS & A Level).
-- Lets the question bank, exam preparation and the study bot filter topics by paper.
alter table public.prep_units add column if not exists papers text[] not null default '{}';

-- Physics 9702, Chemistry 9701, Biology 9700: AS content is examined in Papers 1 and 2,
-- A Level content in Paper 4. Papers 3 and 5 (practical skills) are not topic-based.
update public.prep_units set papers = '{1,2}' where subject_id = 'sub_alevel_phys' and ord between 1 and 11;
update public.prep_units set papers = '{4}' where subject_id = 'sub_alevel_phys' and ord between 12 and 25;
update public.prep_units set papers = '{1,2}' where subject_id = 'sub_1772034524775pfum2i' and ord between 1 and 11;
update public.prep_units set papers = '{4}' where subject_id = 'sub_1772034524775pfum2i' and ord between 12 and 19;
-- Chemistry units 5–19 combine the AS topic with its A Level extension.
update public.prep_units set papers = '{1,2}' where id in ('unit_alc_atomic', 'unit_focused_9701_stoichiometry', 'unit_alc_bonding', 'unit_alc_states', 'unit_focused_9701_polymers_analysis');
update public.prep_units set papers = '{1,2,4}' where id in ('unit_alc_energetics', 'unit_alc_electrochem', 'unit_alc_equilibria', 'unit_alc_kinetics', 'unit_alc_periodicity', 'unit_alc_organic', 'unit_alc_halogen_hydroxy', 'unit_alc_carbonyl_nitrogen');
update public.prep_units set papers = '{4}' where id = 'unit_focused_9701_transition';

-- Computer Science 9618: topics 1–8 Paper 1, 9–12 Paper 2, 13–18 Paper 3, 19–20 Paper 4.
update public.prep_units set papers = '{1}' where subject_id = 'focused-international-v1-subject-cambridge-9618-information-representation' and ord between 1 and 10;
update public.prep_units set papers = '{2}' where subject_id = 'focused-international-v1-subject-cambridge-9618-information-representation' and ord between 11 and 14;
update public.prep_units set papers = '{3}' where subject_id = 'focused-international-v1-subject-cambridge-9618-information-representation' and ord between 15 and 20;
update public.prep_units set papers = '{4}' where subject_id = 'focused-international-v1-subject-cambridge-9618-information-representation' and ord between 21 and 22;

-- Further Mathematics 9231 and Mathematics 9709: unit names already state the paper.
update public.prep_units set papers = array[substring(name from 'Paper ([1-6])')]
 where subject_id in ('focused-international-v1-subject-cambridge-9231-further-mathematics', 'focused-international-v1-subject-cambridge-9709-a2-mathematics', 'focused-international-v1-subject-cambridge-9709-as-mathematics')
   and name ~ 'Paper [1-6]';
update public.prep_units set papers = '{4}' where subject_id = 'sub_1772096226377i45p21';
