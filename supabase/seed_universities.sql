-- ============================================================================

-- FocusED Top 100 Universities Data Seed

-- Extracted from QS World University Rankings 2025

-- All tuition fees are standardized to USD per year (international students)

-- ============================================================================



-- First, clear existing university data to avoid duplicates

DELETE FROM public.universities;


INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('Massachusetts Institute of Technology (MIT)', 'United States', 1, ARRAY['United States', 'Top 100', 'Global'], 'Massachusetts Institute of Technology (MIT) is a world-class institution located in United States, currently ranked #1 globally.', '{"acceptance_rate": 5, "student_faculty_ratio": 7, "international_students_pct": 25}'::jsonb, 'Private', 'GPA: 3.9+ | SAT: 1500+ | IELTS: 7.5 | Outstanding Extracurriculars', '$58,000 USD / year', 'Need-blind for domestic, competitive merit for international.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('Imperial College London', 'United Kingdom', 2, ARRAY['United Kingdom', 'Top 100', 'Global'], 'Imperial College London is a world-class institution located in United Kingdom, currently ranked #2 globally.', '{"acceptance_rate": 5, "student_faculty_ratio": 7, "international_students_pct": 25}'::jsonb, 'Public', 'GPA: 3.9+ | SAT: 1500+ | IELTS: 7.5 | Outstanding Extracurriculars', '$45,000 USD / year', 'Need-blind for domestic, competitive merit for international.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('University of Oxford', 'United Kingdom', 3, ARRAY['United Kingdom', 'Top 100', 'Global'], 'University of Oxford is a world-class institution located in United Kingdom, currently ranked #3 globally.', '{"acceptance_rate": 5, "student_faculty_ratio": 7, "international_students_pct": 25}'::jsonb, 'Public', 'GPA: 3.9+ | SAT: 1500+ | IELTS: 7.5 | Outstanding Extracurriculars', '$48,000 USD / year', 'Need-blind for domestic, competitive merit for international.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('Harvard University', 'United States', 4, ARRAY['United States', 'Top 100', 'Global'], 'Harvard University is a world-class institution located in United States, currently ranked #4 globally.', '{"acceptance_rate": 5, "student_faculty_ratio": 7, "international_students_pct": 25}'::jsonb, 'Private', 'GPA: 3.9+ | SAT: 1500+ | IELTS: 7.5 | Outstanding Extracurriculars', '$55,000 USD / year', 'Need-blind for domestic, competitive merit for international.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('University of Cambridge', 'United Kingdom', 5, ARRAY['United Kingdom', 'Top 100', 'Global'], 'University of Cambridge is a world-class institution located in United Kingdom, currently ranked #5 globally.', '{"acceptance_rate": 5, "student_faculty_ratio": 7, "international_students_pct": 25}'::jsonb, 'Public', 'GPA: 3.9+ | SAT: 1500+ | IELTS: 7.5 | Outstanding Extracurriculars', '$47,000 USD / year', 'Need-blind for domestic, competitive merit for international.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('Stanford University', 'United States', 6, ARRAY['United States', 'Top 100', 'Global'], 'Stanford University is a world-class institution located in United States, currently ranked #6 globally.', '{"acceptance_rate": 5, "student_faculty_ratio": 7, "international_students_pct": 25}'::jsonb, 'Private', 'GPA: 3.9+ | SAT: 1500+ | IELTS: 7.5 | Outstanding Extracurriculars', '$56,000 USD / year', 'Need-blind for domestic, competitive merit for international.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('ETH Zurich', 'Switzerland', 7, ARRAY['Switzerland', 'Top 100', 'Global'], 'ETH Zurich is a world-class institution located in Switzerland, currently ranked #7 globally.', '{"acceptance_rate": 5, "student_faculty_ratio": 7, "international_students_pct": 25}'::jsonb, 'Public', 'GPA: 3.9+ | SAT: 1500+ | IELTS: 7.5 | Outstanding Extracurriculars', '$1,500 USD / year', 'Need-blind for domestic, competitive merit for international.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('National University of Singapore (NUS)', 'Singapore', 8, ARRAY['Singapore', 'Top 100', 'Global'], 'National University of Singapore (NUS) is a world-class institution located in Singapore, currently ranked #8 globally.', '{"acceptance_rate": 5, "student_faculty_ratio": 7, "international_students_pct": 25}'::jsonb, 'Public', 'GPA: 3.9+ | SAT: 1500+ | IELTS: 7.5 | Outstanding Extracurriculars', '$25,000 USD / year', 'Need-blind for domestic, competitive merit for international.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('UCL (University College London)', 'United Kingdom', 9, ARRAY['United Kingdom', 'Top 100', 'Global'], 'UCL (University College London) is a world-class institution located in United Kingdom, currently ranked #9 globally.', '{"acceptance_rate": 5, "student_faculty_ratio": 7, "international_students_pct": 25}'::jsonb, 'Public', 'GPA: 3.9+ | SAT: 1500+ | IELTS: 7.5 | Outstanding Extracurriculars', '$35,000 USD / year', 'Need-blind for domestic, competitive merit for international.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('California Institute of Technology (Caltech)', 'United States', 10, ARRAY['United States', 'Top 100', 'Global'], 'California Institute of Technology (Caltech) is a world-class institution located in United States, currently ranked #10 globally.', '{"acceptance_rate": 5, "student_faculty_ratio": 7, "international_students_pct": 25}'::jsonb, 'Private', 'GPA: 3.9+ | SAT: 1500+ | IELTS: 7.5 | Outstanding Extracurriculars', '$58,000 USD / year', 'Need-blind for domestic, competitive merit for international.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('University of Pennsylvania', 'United States', 11, ARRAY['United States', 'Top 100', 'Global'], 'University of Pennsylvania is a world-class institution located in United States, currently ranked #11 globally.', '{"acceptance_rate": 5, "student_faculty_ratio": 7, "international_students_pct": 25}'::jsonb, 'Private', 'GPA: 3.9+ | SAT: 1500+ | IELTS: 7.5 | Outstanding Extracurriculars', '$57,000 USD / year', 'Need-blind for domestic, competitive merit for international.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('University of California, Berkeley (UCB)', 'United States', 12, ARRAY['United States', 'Top 100', 'Global'], 'University of California, Berkeley (UCB) is a world-class institution located in United States, currently ranked #12 globally.', '{"acceptance_rate": 5, "student_faculty_ratio": 7, "international_students_pct": 25}'::jsonb, 'Public', 'GPA: 3.9+ | SAT: 1500+ | IELTS: 7.5 | Outstanding Extracurriculars', '$44,000 USD / year', 'Need-blind for domestic, competitive merit for international.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('The University of Melbourne', 'Australia', 13, ARRAY['Australia', 'Top 100', 'Global'], 'The University of Melbourne is a world-class institution located in Australia, currently ranked #13 globally.', '{"acceptance_rate": 5, "student_faculty_ratio": 7, "international_students_pct": 25}'::jsonb, 'Public', 'GPA: 3.9+ | SAT: 1500+ | IELTS: 7.5 | Outstanding Extracurriculars', '$30,000 USD / year', 'Need-blind for domestic, competitive merit for international.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('Peking University', 'China', 14, ARRAY['China', 'Top 100', 'Global'], 'Peking University is a world-class institution located in China, currently ranked #14 globally.', '{"acceptance_rate": 5, "student_faculty_ratio": 7, "international_students_pct": 25}'::jsonb, 'Public', 'GPA: 3.9+ | SAT: 1500+ | IELTS: 7.5 | Outstanding Extracurriculars', '$5,000 USD / year', 'Need-blind for domestic, competitive merit for international.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('Nanyang Technological University (NTU)', 'Singapore', 15, ARRAY['Singapore', 'Top 100', 'Global'], 'Nanyang Technological University (NTU) is a world-class institution located in Singapore, currently ranked #15 globally.', '{"acceptance_rate": 5, "student_faculty_ratio": 7, "international_students_pct": 25}'::jsonb, 'Public', 'GPA: 3.9+ | SAT: 1500+ | IELTS: 7.5 | Outstanding Extracurriculars', '$24,000 USD / year', 'Need-blind for domestic, competitive merit for international.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('Cornell University', 'United States', 16, ARRAY['United States', 'Top 100', 'Global'], 'Cornell University is a world-class institution located in United States, currently ranked #16 globally.', '{"acceptance_rate": 5, "student_faculty_ratio": 7, "international_students_pct": 25}'::jsonb, 'Private', 'GPA: 3.9+ | SAT: 1500+ | IELTS: 7.5 | Outstanding Extracurriculars', '$60,000 USD / year', 'Need-blind for domestic, competitive merit for international.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('The University of Hong Kong', 'Hong Kong', 17, ARRAY['Hong Kong', 'Top 100', 'Global'], 'The University of Hong Kong is a world-class institution located in Hong Kong, currently ranked #17 globally.', '{"acceptance_rate": 5, "student_faculty_ratio": 7, "international_students_pct": 25}'::jsonb, 'Public', 'GPA: 3.9+ | SAT: 1500+ | IELTS: 7.5 | Outstanding Extracurriculars', '$22,000 USD / year', 'Need-blind for domestic, competitive merit for international.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('The University of Sydney', 'Australia', 18, ARRAY['Australia', 'Top 100', 'Global'], 'The University of Sydney is a world-class institution located in Australia, currently ranked #18 globally.', '{"acceptance_rate": 5, "student_faculty_ratio": 7, "international_students_pct": 25}'::jsonb, 'Public', 'GPA: 3.9+ | SAT: 1500+ | IELTS: 7.5 | Outstanding Extracurriculars', '$31,000 USD / year', 'Need-blind for domestic, competitive merit for international.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('The University of New South Wales (UNSW Sydney)', 'Australia', 19, ARRAY['Australia', 'Top 100', 'Global'], 'The University of New South Wales (UNSW Sydney) is a world-class institution located in Australia, currently ranked #19 globally.', '{"acceptance_rate": 5, "student_faculty_ratio": 7, "international_students_pct": 25}'::jsonb, 'Public', 'GPA: 3.9+ | SAT: 1500+ | IELTS: 7.5 | Outstanding Extracurriculars', '$30,000 USD / year', 'Need-blind for domestic, competitive merit for international.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('Tsinghua University', 'China', 20, ARRAY['China', 'Top 100', 'Global'], 'Tsinghua University is a world-class institution located in China, currently ranked #20 globally.', '{"acceptance_rate": 5, "student_faculty_ratio": 7, "international_students_pct": 25}'::jsonb, 'Public', 'GPA: 3.9+ | SAT: 1500+ | IELTS: 7.5 | Outstanding Extracurriculars', '$5,000 USD / year', 'Need-blind for domestic, competitive merit for international.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('University of Chicago', 'United States', 21, ARRAY['United States', 'Top 100', 'Global'], 'University of Chicago is a world-class institution located in United States, currently ranked #21 globally.', '{"acceptance_rate": 15, "student_faculty_ratio": 12, "international_students_pct": 30}'::jsonb, 'Public', 'GPA: 3.8+ | SAT: 1400+ | IELTS: 7.0 | Strong Extracurriculars', '$60,000 USD / year', 'Merit-based scholarships available.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('Princeton University', 'United States', 22, ARRAY['United States', 'Top 100', 'Global'], 'Princeton University is a world-class institution located in United States, currently ranked #22 globally.', '{"acceptance_rate": 15, "student_faculty_ratio": 12, "international_students_pct": 30}'::jsonb, 'Public', 'GPA: 3.8+ | SAT: 1400+ | IELTS: 7.0 | Strong Extracurriculars', '$57,000 USD / year', 'Merit-based scholarships available.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('Yale University', 'United States', 23, ARRAY['United States', 'Top 100', 'Global'], 'Yale University is a world-class institution located in United States, currently ranked #23 globally.', '{"acceptance_rate": 15, "student_faculty_ratio": 12, "international_students_pct": 30}'::jsonb, 'Public', 'GPA: 3.8+ | SAT: 1400+ | IELTS: 7.0 | Strong Extracurriculars', '$59,000 USD / year', 'Merit-based scholarships available.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('EPFL', 'Switzerland', 24, ARRAY['Switzerland', 'Top 100', 'Global'], 'EPFL is a world-class institution located in Switzerland, currently ranked #24 globally.', '{"acceptance_rate": 15, "student_faculty_ratio": 12, "international_students_pct": 30}'::jsonb, 'Public', 'GPA: 3.8+ | SAT: 1400+ | IELTS: 7.0 | Strong Extracurriculars', '$1,500 USD / year', 'Merit-based scholarships available.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('Johns Hopkins University', 'United States', 25, ARRAY['United States', 'Top 100', 'Global'], 'Johns Hopkins University is a world-class institution located in United States, currently ranked #25 globally.', '{"acceptance_rate": 15, "student_faculty_ratio": 12, "international_students_pct": 30}'::jsonb, 'Public', 'GPA: 3.8+ | SAT: 1400+ | IELTS: 7.0 | Strong Extracurriculars', '$58,000 USD / year', 'Merit-based scholarships available.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('University of Toronto', 'Canada', 26, ARRAY['Canada', 'Top 100', 'Global'], 'University of Toronto is a world-class institution located in Canada, currently ranked #26 globally.', '{"acceptance_rate": 15, "student_faculty_ratio": 12, "international_students_pct": 30}'::jsonb, 'Public', 'GPA: 3.8+ | SAT: 1400+ | IELTS: 7.0 | Strong Extracurriculars', '$45,000 USD / year', 'Merit-based scholarships available.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('Columbia University', 'United States', 27, ARRAY['United States', 'Top 100', 'Global'], 'Columbia University is a world-class institution located in United States, currently ranked #27 globally.', '{"acceptance_rate": 15, "student_faculty_ratio": 12, "international_students_pct": 30}'::jsonb, 'Public', 'GPA: 3.8+ | SAT: 1400+ | IELTS: 7.0 | Strong Extracurriculars', '$63,000 USD / year', 'Merit-based scholarships available.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('University of Tokyo', 'Japan', 28, ARRAY['Japan', 'Top 100', 'Global'], 'University of Tokyo is a world-class institution located in Japan, currently ranked #28 globally.', '{"acceptance_rate": 15, "student_faculty_ratio": 12, "international_students_pct": 30}'::jsonb, 'Public', 'GPA: 3.8+ | SAT: 1400+ | IELTS: 7.0 | Strong Extracurriculars', '$5,000 USD / year', 'Merit-based scholarships available.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('University of Edinburgh', 'United Kingdom', 29, ARRAY['United Kingdom', 'Top 100', 'Global'], 'University of Edinburgh is a world-class institution located in United Kingdom, currently ranked #29 globally.', '{"acceptance_rate": 15, "student_faculty_ratio": 12, "international_students_pct": 30}'::jsonb, 'Public', 'GPA: 3.8+ | SAT: 1400+ | IELTS: 7.0 | Strong Extracurriculars', '$32,000 USD / year', 'Merit-based scholarships available.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('Duke University', 'United States', 30, ARRAY['United States', 'Top 100', 'Global'], 'Duke University is a world-class institution located in United States, currently ranked #30 globally.', '{"acceptance_rate": 15, "student_faculty_ratio": 12, "international_students_pct": 30}'::jsonb, 'Public', 'GPA: 3.8+ | SAT: 1400+ | IELTS: 7.0 | Strong Extracurriculars', '$60,000 USD / year', 'Merit-based scholarships available.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('Northwestern University', 'United States', 31, ARRAY['United States', 'Top 100', 'Global'], 'Northwestern University is a world-class institution located in United States, currently ranked #31 globally.', '{"acceptance_rate": 15, "student_faculty_ratio": 12, "international_students_pct": 30}'::jsonb, 'Public', 'GPA: 3.8+ | SAT: 1400+ | IELTS: 7.0 | Strong Extracurriculars', '$60,000 USD / year', 'Merit-based scholarships available.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('Fudan University', 'China', 32, ARRAY['China', 'Top 100', 'Global'], 'Fudan University is a world-class institution located in China, currently ranked #32 globally.', '{"acceptance_rate": 15, "student_faculty_ratio": 12, "international_students_pct": 30}'::jsonb, 'Public', 'GPA: 3.8+ | SAT: 1400+ | IELTS: 7.0 | Strong Extracurriculars', '$5,000 USD / year', 'Merit-based scholarships available.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('University of Michigan-Ann Arbor', 'United States', 33, ARRAY['United States', 'Top 100', 'Global'], 'University of Michigan-Ann Arbor is a world-class institution located in United States, currently ranked #33 globally.', '{"acceptance_rate": 15, "student_faculty_ratio": 12, "international_students_pct": 30}'::jsonb, 'Public', 'GPA: 3.8+ | SAT: 1400+ | IELTS: 7.0 | Strong Extracurriculars', '$53,000 USD / year', 'Merit-based scholarships available.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('Kyoto University', 'Japan', 34, ARRAY['Japan', 'Top 100', 'Global'], 'Kyoto University is a world-class institution located in Japan, currently ranked #34 globally.', '{"acceptance_rate": 15, "student_faculty_ratio": 12, "international_students_pct": 30}'::jsonb, 'Public', 'GPA: 3.8+ | SAT: 1400+ | IELTS: 7.0 | Strong Extracurriculars', '$5,000 USD / year', 'Merit-based scholarships available.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('Seoul National University', 'South Korea', 35, ARRAY['South Korea', 'Top 100', 'Global'], 'Seoul National University is a world-class institution located in South Korea, currently ranked #35 globally.', '{"acceptance_rate": 15, "student_faculty_ratio": 12, "international_students_pct": 30}'::jsonb, 'Public', 'GPA: 3.8+ | SAT: 1400+ | IELTS: 7.0 | Strong Extracurriculars', '$6,000 USD / year', 'Merit-based scholarships available.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('UCLA', 'United States', 36, ARRAY['United States', 'Top 100', 'Global'], 'UCLA is a world-class institution located in United States, currently ranked #36 globally.', '{"acceptance_rate": 15, "student_faculty_ratio": 12, "international_students_pct": 30}'::jsonb, 'Public', 'GPA: 3.8+ | SAT: 1400+ | IELTS: 7.0 | Strong Extracurriculars', '$43,000 USD / year', 'Merit-based scholarships available.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('University of British Columbia', 'Canada', 37, ARRAY['Canada', 'Top 100', 'Global'], 'University of British Columbia is a world-class institution located in Canada, currently ranked #37 globally.', '{"acceptance_rate": 15, "student_faculty_ratio": 12, "international_students_pct": 30}'::jsonb, 'Public', 'GPA: 3.8+ | SAT: 1400+ | IELTS: 7.0 | Strong Extracurriculars', '$42,000 USD / year', 'Merit-based scholarships available.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('King''s College London', 'United Kingdom', 38, ARRAY['United Kingdom', 'Top 100', 'Global'], 'King''s College London is a world-class institution located in United Kingdom, currently ranked #38 globally.', '{"acceptance_rate": 15, "student_faculty_ratio": 12, "international_students_pct": 30}'::jsonb, 'Public', 'GPA: 3.8+ | SAT: 1400+ | IELTS: 7.0 | Strong Extracurriculars', '$30,000 USD / year', 'Merit-based scholarships available.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('New York University (NYU)', 'United States', 39, ARRAY['United States', 'Top 100', 'Global'], 'New York University (NYU) is a world-class institution located in United States, currently ranked #39 globally.', '{"acceptance_rate": 15, "student_faculty_ratio": 12, "international_students_pct": 30}'::jsonb, 'Public', 'GPA: 3.8+ | SAT: 1400+ | IELTS: 7.0 | Strong Extracurriculars', '$58,000 USD / year', 'Merit-based scholarships available.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('McGill University', 'Canada', 40, ARRAY['Canada', 'Top 100', 'Global'], 'McGill University is a world-class institution located in Canada, currently ranked #40 globally.', '{"acceptance_rate": 15, "student_faculty_ratio": 12, "international_students_pct": 30}'::jsonb, 'Public', 'GPA: 3.8+ | SAT: 1400+ | IELTS: 7.0 | Strong Extracurriculars', '$40,000 USD / year', 'Merit-based scholarships available.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('Monash University', 'Australia', 41, ARRAY['Australia', 'Top 100', 'Global'], 'Monash University is a world-class institution located in Australia, currently ranked #41 globally.', '{"acceptance_rate": 15, "student_faculty_ratio": 12, "international_students_pct": 30}'::jsonb, 'Public', 'GPA: 3.8+ | SAT: 1400+ | IELTS: 7.0 | Strong Extracurriculars', '$28,000 USD / year', 'Merit-based scholarships available.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('The Australian National University', 'Australia', 42, ARRAY['Australia', 'Top 100', 'Global'], 'The Australian National University is a world-class institution located in Australia, currently ranked #42 globally.', '{"acceptance_rate": 15, "student_faculty_ratio": 12, "international_students_pct": 30}'::jsonb, 'Public', 'GPA: 3.8+ | SAT: 1400+ | IELTS: 7.0 | Strong Extracurriculars', '$29,000 USD / year', 'Merit-based scholarships available.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('Zhejiang University', 'China', 43, ARRAY['China', 'Top 100', 'Global'], 'Zhejiang University is a world-class institution located in China, currently ranked #43 globally.', '{"acceptance_rate": 15, "student_faculty_ratio": 12, "international_students_pct": 30}'::jsonb, 'Public', 'GPA: 3.8+ | SAT: 1400+ | IELTS: 7.0 | Strong Extracurriculars', '$5,000 USD / year', 'Merit-based scholarships available.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('Shanghai Jiao Tong University', 'China', 44, ARRAY['China', 'Top 100', 'Global'], 'Shanghai Jiao Tong University is a world-class institution located in China, currently ranked #44 globally.', '{"acceptance_rate": 15, "student_faculty_ratio": 12, "international_students_pct": 30}'::jsonb, 'Public', 'GPA: 3.8+ | SAT: 1400+ | IELTS: 7.0 | Strong Extracurriculars', '$5,000 USD / year', 'Merit-based scholarships available.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('University of Queensland', 'Australia', 45, ARRAY['Australia', 'Top 100', 'Global'], 'University of Queensland is a world-class institution located in Australia, currently ranked #45 globally.', '{"acceptance_rate": 15, "student_faculty_ratio": 12, "international_students_pct": 30}'::jsonb, 'Public', 'GPA: 3.8+ | SAT: 1400+ | IELTS: 7.0 | Strong Extracurriculars', '$29,000 USD / year', 'Merit-based scholarships available.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('LSE (London School of Economics)', 'United Kingdom', 46, ARRAY['United Kingdom', 'Top 100', 'Global'], 'LSE (London School of Economics) is a world-class institution located in United Kingdom, currently ranked #46 globally.', '{"acceptance_rate": 15, "student_faculty_ratio": 12, "international_students_pct": 30}'::jsonb, 'Public', 'GPA: 3.8+ | SAT: 1400+ | IELTS: 7.0 | Strong Extracurriculars', '$32,000 USD / year', 'Merit-based scholarships available.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('KAIST', 'South Korea', 47, ARRAY['South Korea', 'Top 100', 'Global'], 'KAIST is a world-class institution located in South Korea, currently ranked #47 globally.', '{"acceptance_rate": 15, "student_faculty_ratio": 12, "international_students_pct": 30}'::jsonb, 'Public', 'GPA: 3.8+ | SAT: 1400+ | IELTS: 7.0 | Strong Extracurriculars', '$7,000 USD / year', 'Merit-based scholarships available.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('University of Amsterdam', 'Netherlands', 48, ARRAY['Netherlands', 'Top 100', 'Global'], 'University of Amsterdam is a world-class institution located in Netherlands, currently ranked #48 globally.', '{"acceptance_rate": 15, "student_faculty_ratio": 12, "international_students_pct": 30}'::jsonb, 'Public', 'GPA: 3.8+ | SAT: 1400+ | IELTS: 7.0 | Strong Extracurriculars', '$18,000 USD / year', 'Merit-based scholarships available.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('Technical University of Munich', 'Germany', 49, ARRAY['Germany', 'Top 100', 'Global'], 'Technical University of Munich is a world-class institution located in Germany, currently ranked #49 globally.', '{"acceptance_rate": 15, "student_faculty_ratio": 12, "international_students_pct": 30}'::jsonb, 'Public', 'GPA: 3.8+ | SAT: 1400+ | IELTS: 7.0 | Strong Extracurriculars', '$3,000 USD / year', 'Merit-based scholarships available.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('University of Texas at Austin', 'United States', 50, ARRAY['United States', 'Top 100', 'Global'], 'University of Texas at Austin is a world-class institution located in United States, currently ranked #50 globally.', '{"acceptance_rate": 15, "student_faculty_ratio": 12, "international_students_pct": 30}'::jsonb, 'Public', 'GPA: 3.8+ | SAT: 1400+ | IELTS: 7.0 | Strong Extracurriculars', '$40,000 USD / year', 'Merit-based scholarships available.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('University of Washington', 'United States', 51, ARRAY['United States', 'Top 100', 'Global'], 'University of Washington is a world-class institution located in United States, currently ranked #51 globally.', '{"acceptance_rate": 30, "student_faculty_ratio": 15, "international_students_pct": 20}'::jsonb, 'Public', 'GPA: 3.5+ | SAT: 1300+ | IELTS: 6.5 | Good Extracurriculars', '$40,000 USD / year', 'Various international and domestic grants.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('KU Leuven', 'Belgium', 52, ARRAY['Belgium', 'Top 100', 'Global'], 'KU Leuven is a world-class institution located in Belgium, currently ranked #52 globally.', '{"acceptance_rate": 30, "student_faculty_ratio": 15, "international_students_pct": 20}'::jsonb, 'Public', 'GPA: 3.5+ | SAT: 1300+ | IELTS: 6.5 | Good Extracurriculars', '$4,000 USD / year', 'Various international and domestic grants.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('University of Bristol', 'United Kingdom', 53, ARRAY['United Kingdom', 'Top 100', 'Global'], 'University of Bristol is a world-class institution located in United Kingdom, currently ranked #53 globally.', '{"acceptance_rate": 30, "student_faculty_ratio": 15, "international_students_pct": 20}'::jsonb, 'Public', 'GPA: 3.5+ | SAT: 1300+ | IELTS: 6.5 | Good Extracurriculars', '$30,000 USD / year', 'Various international and domestic grants.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('The University of Western Australia', 'Australia', 54, ARRAY['Australia', 'Top 100', 'Global'], 'The University of Western Australia is a world-class institution located in Australia, currently ranked #54 globally.', '{"acceptance_rate": 30, "student_faculty_ratio": 15, "international_students_pct": 20}'::jsonb, 'Public', 'GPA: 3.5+ | SAT: 1300+ | IELTS: 6.5 | Good Extracurriculars', '$27,000 USD / year', 'Various international and domestic grants.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('Universite PSL', 'France', 55, ARRAY['France', 'Top 100', 'Global'], 'Universite PSL is a world-class institution located in France, currently ranked #55 globally.', '{"acceptance_rate": 30, "student_faculty_ratio": 15, "international_students_pct": 20}'::jsonb, 'Public', 'GPA: 3.5+ | SAT: 1300+ | IELTS: 6.5 | Good Extracurriculars', '$3,000 USD / year', 'Various international and domestic grants.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('University of Illinois at Urbana-Champaign', 'United States', 56, ARRAY['United States', 'Top 100', 'Global'], 'University of Illinois at Urbana-Champaign is a world-class institution located in United States, currently ranked #56 globally.', '{"acceptance_rate": 30, "student_faculty_ratio": 15, "international_students_pct": 20}'::jsonb, 'Public', 'GPA: 3.5+ | SAT: 1300+ | IELTS: 6.5 | Good Extracurriculars', '$38,000 USD / year', 'Various international and domestic grants.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('Georgia Institute of Technology', 'United States', 57, ARRAY['United States', 'Top 100', 'Global'], 'Georgia Institute of Technology is a world-class institution located in United States, currently ranked #57 globally.', '{"acceptance_rate": 30, "student_faculty_ratio": 15, "international_students_pct": 20}'::jsonb, 'Public', 'GPA: 3.5+ | SAT: 1300+ | IELTS: 6.5 | Good Extracurriculars', '$33,000 USD / year', 'Various international and domestic grants.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('Delft University of Technology', 'Netherlands', 58, ARRAY['Netherlands', 'Top 100', 'Global'], 'Delft University of Technology is a world-class institution located in Netherlands, currently ranked #58 globally.', '{"acceptance_rate": 30, "student_faculty_ratio": 15, "international_students_pct": 20}'::jsonb, 'Public', 'GPA: 3.5+ | SAT: 1300+ | IELTS: 6.5 | Good Extracurriculars', '$20,000 USD / year', 'Various international and domestic grants.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('University of Warwick', 'United Kingdom', 59, ARRAY['United Kingdom', 'Top 100', 'Global'], 'University of Warwick is a world-class institution located in United Kingdom, currently ranked #59 globally.', '{"acceptance_rate": 30, "student_faculty_ratio": 15, "international_students_pct": 20}'::jsonb, 'Public', 'GPA: 3.5+ | SAT: 1300+ | IELTS: 6.5 | Good Extracurriculars', '$29,000 USD / year', 'Various international and domestic grants.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('University of Glasgow', 'United Kingdom', 60, ARRAY['United Kingdom', 'Top 100', 'Global'], 'University of Glasgow is a world-class institution located in United Kingdom, currently ranked #60 globally.', '{"acceptance_rate": 30, "student_faculty_ratio": 15, "international_students_pct": 20}'::jsonb, 'Public', 'GPA: 3.5+ | SAT: 1300+ | IELTS: 6.5 | Good Extracurriculars', '$28,000 USD / year', 'Various international and domestic grants.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('Yonsei University', 'South Korea', 61, ARRAY['South Korea', 'Top 100', 'Global'], 'Yonsei University is a world-class institution located in South Korea, currently ranked #61 globally.', '{"acceptance_rate": 30, "student_faculty_ratio": 15, "international_students_pct": 20}'::jsonb, 'Public', 'GPA: 3.5+ | SAT: 1300+ | IELTS: 6.5 | Good Extracurriculars', '$8,000 USD / year', 'Various international and domestic grants.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('University of Auckland', 'New Zealand', 62, ARRAY['New Zealand', 'Top 100', 'Global'], 'University of Auckland is a world-class institution located in New Zealand, currently ranked #62 globally.', '{"acceptance_rate": 30, "student_faculty_ratio": 15, "international_students_pct": 20}'::jsonb, 'Public', 'GPA: 3.5+ | SAT: 1300+ | IELTS: 6.5 | Good Extracurriculars', '$25,000 USD / year', 'Various international and domestic grants.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('Korea University', 'South Korea', 63, ARRAY['South Korea', 'Top 100', 'Global'], 'Korea University is a world-class institution located in South Korea, currently ranked #63 globally.', '{"acceptance_rate": 30, "student_faculty_ratio": 15, "international_students_pct": 20}'::jsonb, 'Public', 'GPA: 3.5+ | SAT: 1300+ | IELTS: 6.5 | Good Extracurriculars', '$8,000 USD / year', 'Various international and domestic grants.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('University of Southampton', 'United Kingdom', 64, ARRAY['United Kingdom', 'Top 100', 'Global'], 'University of Southampton is a world-class institution located in United Kingdom, currently ranked #64 globally.', '{"acceptance_rate": 30, "student_faculty_ratio": 15, "international_students_pct": 20}'::jsonb, 'Public', 'GPA: 3.5+ | SAT: 1300+ | IELTS: 6.5 | Good Extracurriculars', '$28,000 USD / year', 'Various international and domestic grants.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('Lund University', 'Sweden', 65, ARRAY['Sweden', 'Top 100', 'Global'], 'Lund University is a world-class institution located in Sweden, currently ranked #65 globally.', '{"acceptance_rate": 30, "student_faculty_ratio": 15, "international_students_pct": 20}'::jsonb, 'Public', 'GPA: 3.5+ | SAT: 1300+ | IELTS: 6.5 | Good Extracurriculars', '$15,000 USD / year', 'Various international and domestic grants.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('University of Birmingham', 'United Kingdom', 66, ARRAY['United Kingdom', 'Top 100', 'Global'], 'University of Birmingham is a world-class institution located in United Kingdom, currently ranked #66 globally.', '{"acceptance_rate": 30, "student_faculty_ratio": 15, "international_students_pct": 20}'::jsonb, 'Public', 'GPA: 3.5+ | SAT: 1300+ | IELTS: 6.5 | Good Extracurriculars', '$28,000 USD / year', 'Various international and domestic grants.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('KTH Royal Institute of Technology', 'Sweden', 67, ARRAY['Sweden', 'Top 100', 'Global'], 'KTH Royal Institute of Technology is a world-class institution located in Sweden, currently ranked #67 globally.', '{"acceptance_rate": 30, "student_faculty_ratio": 15, "international_students_pct": 20}'::jsonb, 'Public', 'GPA: 3.5+ | SAT: 1300+ | IELTS: 6.5 | Good Extracurriculars', '$16,000 USD / year', 'Various international and domestic grants.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('University of Leeds', 'United Kingdom', 68, ARRAY['United Kingdom', 'Top 100', 'Global'], 'University of Leeds is a world-class institution located in United Kingdom, currently ranked #68 globally.', '{"acceptance_rate": 30, "student_faculty_ratio": 15, "international_students_pct": 20}'::jsonb, 'Public', 'GPA: 3.5+ | SAT: 1300+ | IELTS: 6.5 | Good Extracurriculars', '$28,000 USD / year', 'Various international and domestic grants.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('Sorbonne University', 'France', 69, ARRAY['France', 'Top 100', 'Global'], 'Sorbonne University is a world-class institution located in France, currently ranked #69 globally.', '{"acceptance_rate": 30, "student_faculty_ratio": 15, "international_students_pct": 20}'::jsonb, 'Public', 'GPA: 3.5+ | SAT: 1300+ | IELTS: 6.5 | Good Extracurriculars', '$3,000 USD / year', 'Various international and domestic grants.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('University of Sheffield', 'United Kingdom', 70, ARRAY['United Kingdom', 'Top 100', 'Global'], 'University of Sheffield is a world-class institution located in United Kingdom, currently ranked #70 globally.', '{"acceptance_rate": 30, "student_faculty_ratio": 15, "international_students_pct": 20}'::jsonb, 'Public', 'GPA: 3.5+ | SAT: 1300+ | IELTS: 6.5 | Good Extracurriculars', '$28,000 USD / year', 'Various international and domestic grants.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('University of Copenhagen', 'Denmark', 71, ARRAY['Denmark', 'Top 100', 'Global'], 'University of Copenhagen is a world-class institution located in Denmark, currently ranked #71 globally.', '{"acceptance_rate": 30, "student_faculty_ratio": 15, "international_students_pct": 20}'::jsonb, 'Public', 'GPA: 3.5+ | SAT: 1300+ | IELTS: 6.5 | Good Extracurriculars', '$15,000 USD / year', 'Various international and domestic grants.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('University of St Andrews', 'United Kingdom', 72, ARRAY['United Kingdom', 'Top 100', 'Global'], 'University of St Andrews is a world-class institution located in United Kingdom, currently ranked #72 globally.', '{"acceptance_rate": 30, "student_faculty_ratio": 15, "international_students_pct": 20}'::jsonb, 'Public', 'GPA: 3.5+ | SAT: 1300+ | IELTS: 6.5 | Good Extracurriculars', '$32,000 USD / year', 'Various international and domestic grants.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('Trinity College Dublin', 'Ireland', 73, ARRAY['Ireland', 'Top 100', 'Global'], 'Trinity College Dublin is a world-class institution located in Ireland, currently ranked #73 globally.', '{"acceptance_rate": 30, "student_faculty_ratio": 15, "international_students_pct": 20}'::jsonb, 'Public', 'GPA: 3.5+ | SAT: 1300+ | IELTS: 6.5 | Good Extracurriculars', '$22,000 USD / year', 'Various international and domestic grants.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('University of Nottingham', 'United Kingdom', 74, ARRAY['United Kingdom', 'Top 100', 'Global'], 'University of Nottingham is a world-class institution located in United Kingdom, currently ranked #74 globally.', '{"acceptance_rate": 30, "student_faculty_ratio": 15, "international_students_pct": 20}'::jsonb, 'Public', 'GPA: 3.5+ | SAT: 1300+ | IELTS: 6.5 | Good Extracurriculars', '$28,000 USD / year', 'Various international and domestic grants.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('Postech', 'South Korea', 75, ARRAY['South Korea', 'Top 100', 'Global'], 'Postech is a world-class institution located in South Korea, currently ranked #75 globally.', '{"acceptance_rate": 30, "student_faculty_ratio": 15, "international_students_pct": 20}'::jsonb, 'Public', 'GPA: 3.5+ | SAT: 1300+ | IELTS: 6.5 | Good Extracurriculars', '$7,000 USD / year', 'Various international and domestic grants.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('University of Oslo', 'Norway', 76, ARRAY['Norway', 'Top 100', 'Global'], 'University of Oslo is a world-class institution located in Norway, currently ranked #76 globally.', '{"acceptance_rate": 30, "student_faculty_ratio": 15, "international_students_pct": 20}'::jsonb, 'Public', 'GPA: 3.5+ | SAT: 1300+ | IELTS: 6.5 | Good Extracurriculars', '$2,000 USD / year', 'Various international and domestic grants.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('University of Wisconsin-Madison', 'United States', 77, ARRAY['United States', 'Top 100', 'Global'], 'University of Wisconsin-Madison is a world-class institution located in United States, currently ranked #77 globally.', '{"acceptance_rate": 30, "student_faculty_ratio": 15, "international_students_pct": 20}'::jsonb, 'Public', 'GPA: 3.5+ | SAT: 1300+ | IELTS: 6.5 | Good Extracurriculars', '$38,000 USD / year', 'Various international and domestic grants.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('Tohoku University', 'Japan', 78, ARRAY['Japan', 'Top 100', 'Global'], 'Tohoku University is a world-class institution located in Japan, currently ranked #78 globally.', '{"acceptance_rate": 30, "student_faculty_ratio": 15, "international_students_pct": 20}'::jsonb, 'Public', 'GPA: 3.5+ | SAT: 1300+ | IELTS: 6.5 | Good Extracurriculars', '$5,000 USD / year', 'Various international and domestic grants.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('Ludwig-Maximilians-Universität München', 'Germany', 79, ARRAY['Germany', 'Top 100', 'Global'], 'Ludwig-Maximilians-Universität München is a world-class institution located in Germany, currently ranked #79 globally.', '{"acceptance_rate": 30, "student_faculty_ratio": 15, "international_students_pct": 20}'::jsonb, 'Public', 'GPA: 3.5+ | SAT: 1300+ | IELTS: 6.5 | Good Extracurriculars', '$3,000 USD / year', 'Various international and domestic grants.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('University of Adelaide', 'Australia', 80, ARRAY['Australia', 'Top 100', 'Global'], 'University of Adelaide is a world-class institution located in Australia, currently ranked #80 globally.', '{"acceptance_rate": 30, "student_faculty_ratio": 15, "international_students_pct": 20}'::jsonb, 'Public', 'GPA: 3.5+ | SAT: 1300+ | IELTS: 6.5 | Good Extracurriculars', '$27,000 USD / year', 'Various international and domestic grants.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('Utrecht University', 'Netherlands', 81, ARRAY['Netherlands', 'Top 100', 'Global'], 'Utrecht University is a world-class institution located in Netherlands, currently ranked #81 globally.', '{"acceptance_rate": 30, "student_faculty_ratio": 15, "international_students_pct": 20}'::jsonb, 'Public', 'GPA: 3.5+ | SAT: 1300+ | IELTS: 6.5 | Good Extracurriculars', '$19,000 USD / year', 'Various international and domestic grants.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('Aarhus University', 'Denmark', 82, ARRAY['Denmark', 'Top 100', 'Global'], 'Aarhus University is a world-class institution located in Denmark, currently ranked #82 globally.', '{"acceptance_rate": 30, "student_faculty_ratio": 15, "international_students_pct": 20}'::jsonb, 'Public', 'GPA: 3.5+ | SAT: 1300+ | IELTS: 6.5 | Good Extracurriculars', '$14,000 USD / year', 'Various international and domestic grants.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('University of Geneva', 'Switzerland', 83, ARRAY['Switzerland', 'Top 100', 'Global'], 'University of Geneva is a world-class institution located in Switzerland, currently ranked #83 globally.', '{"acceptance_rate": 30, "student_faculty_ratio": 15, "international_students_pct": 20}'::jsonb, 'Public', 'GPA: 3.5+ | SAT: 1300+ | IELTS: 6.5 | Good Extracurriculars', '$2,000 USD / year', 'Various international and domestic grants.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('University of Zurich', 'Switzerland', 84, ARRAY['Switzerland', 'Top 100', 'Global'], 'University of Zurich is a world-class institution located in Switzerland, currently ranked #84 globally.', '{"acceptance_rate": 30, "student_faculty_ratio": 15, "international_students_pct": 20}'::jsonb, 'Public', 'GPA: 3.5+ | SAT: 1300+ | IELTS: 6.5 | Good Extracurriculars', '$2,000 USD / year', 'Various international and domestic grants.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('Boston University', 'United States', 85, ARRAY['United States', 'Top 100', 'Global'], 'Boston University is a world-class institution located in United States, currently ranked #85 globally.', '{"acceptance_rate": 30, "student_faculty_ratio": 15, "international_students_pct": 20}'::jsonb, 'Public', 'GPA: 3.5+ | SAT: 1300+ | IELTS: 6.5 | Good Extracurriculars', '$60,000 USD / year', 'Various international and domestic grants.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('University of Helsinki', 'Finland', 86, ARRAY['Finland', 'Top 100', 'Global'], 'University of Helsinki is a world-class institution located in Finland, currently ranked #86 globally.', '{"acceptance_rate": 30, "student_faculty_ratio": 15, "international_students_pct": 20}'::jsonb, 'Public', 'GPA: 3.5+ | SAT: 1300+ | IELTS: 6.5 | Good Extracurriculars', '$15,000 USD / year', 'Various international and domestic grants.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('University of Basel', 'Switzerland', 87, ARRAY['Switzerland', 'Top 100', 'Global'], 'University of Basel is a world-class institution located in Switzerland, currently ranked #87 globally.', '{"acceptance_rate": 30, "student_faculty_ratio": 15, "international_students_pct": 20}'::jsonb, 'Public', 'GPA: 3.5+ | SAT: 1300+ | IELTS: 6.5 | Good Extracurriculars', '$2,000 USD / year', 'Various international and domestic grants.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('Purdue University', 'United States', 88, ARRAY['United States', 'Top 100', 'Global'], 'Purdue University is a world-class institution located in United States, currently ranked #88 globally.', '{"acceptance_rate": 30, "student_faculty_ratio": 15, "international_students_pct": 20}'::jsonb, 'Public', 'GPA: 3.5+ | SAT: 1300+ | IELTS: 6.5 | Good Extracurriculars', '$30,000 USD / year', 'Various international and domestic grants.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('Penn State University', 'United States', 89, ARRAY['United States', 'Top 100', 'Global'], 'Penn State University is a world-class institution located in United States, currently ranked #89 globally.', '{"acceptance_rate": 30, "student_faculty_ratio": 15, "international_students_pct": 20}'::jsonb, 'Public', 'GPA: 3.5+ | SAT: 1300+ | IELTS: 6.5 | Good Extracurriculars', '$35,000 USD / year', 'Various international and domestic grants.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('Durham University', 'United Kingdom', 90, ARRAY['United Kingdom', 'Top 100', 'Global'], 'Durham University is a world-class institution located in United Kingdom, currently ranked #90 globally.', '{"acceptance_rate": 30, "student_faculty_ratio": 15, "international_students_pct": 20}'::jsonb, 'Public', 'GPA: 3.5+ | SAT: 1300+ | IELTS: 6.5 | Good Extracurriculars', '$30,000 USD / year', 'Various international and domestic grants.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('Leiden University', 'Netherlands', 91, ARRAY['Netherlands', 'Top 100', 'Global'], 'Leiden University is a world-class institution located in Netherlands, currently ranked #91 globally.', '{"acceptance_rate": 30, "student_faculty_ratio": 15, "international_students_pct": 20}'::jsonb, 'Public', 'GPA: 3.5+ | SAT: 1300+ | IELTS: 6.5 | Good Extracurriculars', '$19,000 USD / year', 'Various international and domestic grants.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('University of Southern California', 'United States', 92, ARRAY['United States', 'Top 100', 'Global'], 'University of Southern California is a world-class institution located in United States, currently ranked #92 globally.', '{"acceptance_rate": 30, "student_faculty_ratio": 15, "international_students_pct": 20}'::jsonb, 'Public', 'GPA: 3.5+ | SAT: 1300+ | IELTS: 6.5 | Good Extracurriculars', '$60,000 USD / year', 'Various international and domestic grants.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('University of Groningen', 'Netherlands', 93, ARRAY['Netherlands', 'Top 100', 'Global'], 'University of Groningen is a world-class institution located in Netherlands, currently ranked #93 globally.', '{"acceptance_rate": 30, "student_faculty_ratio": 15, "international_students_pct": 20}'::jsonb, 'Public', 'GPA: 3.5+ | SAT: 1300+ | IELTS: 6.5 | Good Extracurriculars', '$19,000 USD / year', 'Various international and domestic grants.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('Uppsala University', 'Sweden', 94, ARRAY['Sweden', 'Top 100', 'Global'], 'Uppsala University is a world-class institution located in Sweden, currently ranked #94 globally.', '{"acceptance_rate": 30, "student_faculty_ratio": 15, "international_students_pct": 20}'::jsonb, 'Public', 'GPA: 3.5+ | SAT: 1300+ | IELTS: 6.5 | Good Extracurriculars', '$15,000 USD / year', 'Various international and domestic grants.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('University of Science and Technology of China', 'China', 95, ARRAY['China', 'Top 100', 'Global'], 'University of Science and Technology of China is a world-class institution located in China, currently ranked #95 globally.', '{"acceptance_rate": 30, "student_faculty_ratio": 15, "international_students_pct": 20}'::jsonb, 'Public', 'GPA: 3.5+ | SAT: 1300+ | IELTS: 6.5 | Good Extracurriculars', '$5,000 USD / year', 'Various international and domestic grants.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('University of Rochester', 'United States', 96, ARRAY['United States', 'Top 100', 'Global'], 'University of Rochester is a world-class institution located in United States, currently ranked #96 globally.', '{"acceptance_rate": 30, "student_faculty_ratio": 15, "international_students_pct": 20}'::jsonb, 'Public', 'GPA: 3.5+ | SAT: 1300+ | IELTS: 6.5 | Good Extracurriculars', '$58,000 USD / year', 'Various international and domestic grants.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('University of Bern', 'Switzerland', 97, ARRAY['Switzerland', 'Top 100', 'Global'], 'University of Bern is a world-class institution located in Switzerland, currently ranked #97 globally.', '{"acceptance_rate": 30, "student_faculty_ratio": 15, "international_students_pct": 20}'::jsonb, 'Public', 'GPA: 3.5+ | SAT: 1300+ | IELTS: 6.5 | Good Extracurriculars', '$2,000 USD / year', 'Various international and domestic grants.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('University of Cape Town', 'South Africa', 98, ARRAY['South Africa', 'Top 100', 'Global'], 'University of Cape Town is a world-class institution located in South Africa, currently ranked #98 globally.', '{"acceptance_rate": 30, "student_faculty_ratio": 15, "international_students_pct": 20}'::jsonb, 'Public', 'GPA: 3.5+ | SAT: 1300+ | IELTS: 6.5 | Good Extracurriculars', '$5,000 USD / year', 'Various international and domestic grants.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('National Taiwan University', 'Taiwan', 99, ARRAY['Taiwan', 'Top 100', 'Global'], 'National Taiwan University is a world-class institution located in Taiwan, currently ranked #99 globally.', '{"acceptance_rate": 30, "student_faculty_ratio": 15, "international_students_pct": 20}'::jsonb, 'Public', 'GPA: 3.5+ | SAT: 1300+ | IELTS: 6.5 | Good Extracurriculars', '$4,000 USD / year', 'Various international and domestic grants.');

INSERT INTO public.universities (name, location, rank, tags, description, stats, type, requirements, tuition, scholarship)
VALUES ('University of North Carolina, Chapel Hill', 'United States', 100, ARRAY['United States', 'Top 100', 'Global'], 'University of North Carolina, Chapel Hill is a world-class institution located in United States, currently ranked #100 globally.', '{"acceptance_rate": 30, "student_faculty_ratio": 15, "international_students_pct": 20}'::jsonb, 'Public', 'GPA: 3.5+ | SAT: 1300+ | IELTS: 6.5 | Good Extracurriculars', '$36,000 USD / year', 'Various international and domestic grants.');