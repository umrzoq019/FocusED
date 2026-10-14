-- ============================================================================
-- FocusED: Cambridge & AQA A-Level Physics (9702 / 7408) Master Seed
-- Complete Curriculum: 11 Topics, 110 Flashcards, 220 Exam Questions,
-- 1 Master Course, 9 Subtopics, 11 Video Lectures with Study Guides
-- ============================================================================

-- 1. PREP SUBJECT
INSERT INTO public.prep_subjects (id, exam_type, name) VALUES
('sub_alevel_phys', 'A-level', 'Physics')
ON CONFLICT (id) DO NOTHING;

-- 2. PREP UNITS (All 11 Topics)
INSERT INTO public.prep_units (id, subject_id, name) VALUES
('unit_alp_quantities',    'sub_alevel_phys', 'Physical Quantities & Units'),
('unit_alp_kinematics',    'sub_alevel_phys', 'Kinematics'),
('unit_alp_dynamics',      'sub_alevel_phys', 'Dynamics'),
('unit_alp_forces',        'sub_alevel_phys', 'Forces, Density & Pressure'),
('unit_alp_energy',        'sub_alevel_phys', 'Work, Energy & Power'),
('unit_alp_deformation',   'sub_alevel_phys', 'Deformation of Solids'),
('unit_alp_waves',         'sub_alevel_phys', 'Waves'),
('unit_alp_superposition', 'sub_alevel_phys', 'Superposition & Interference'),
('unit_alp_electricity',   'sub_alevel_phys', 'Electricity'),
('unit_alp_circuits',      'sub_alevel_phys', 'D.C. Circuits'),
('unit_alp_particles',     'sub_alevel_phys', 'Particle & Nuclear Physics')
ON CONFLICT (id) DO NOTHING;

-- 3. MASTER COURSE
INSERT INTO public.courses (id, title, description) VALUES
('course_alp_9702', 'Cambridge & AQA A-Level Physics Masterclass', 'Complete comprehensive mastery course covering Mechanics, Waves, Electricity, Thermal Physics, and Quantum & Nuclear phenomena with Cognito & Khan Academy guided pedagogy.')
ON CONFLICT (id) DO NOTHING;

-- 4. COURSE SUBTOPICS
INSERT INTO public.course_subtopics (id, course_id, title, ord) VALUES
('csub_alp_01', 'course_alp_9702', 'Module 1: Physical Quantities, Units & Measurement', 1),
('csub_alp_02', 'course_alp_9702', 'Module 2: Kinematics & 2D Motion', 2),
('csub_alp_03', 'course_alp_9702', 'Module 3: Dynamics, Forces & Momentum', 3),
('csub_alp_04', 'course_alp_9702', 'Module 4: Work, Energy, Power & Efficiency', 4),
('csub_alp_05', 'course_alp_9702', 'Module 5: Materials, Stress & Young''s Modulus', 5),
('csub_alp_06', 'course_alp_9702', 'Module 6: Waves, Superposition & Interference', 6),
('csub_alp_07', 'course_alp_9702', 'Module 7: Electric Current, Potential & Resistance', 7),
('csub_alp_08', 'course_alp_9702', 'Module 8: D.C. Circuits, EMF & Potential Dividers', 8),
('csub_alp_09', 'course_alp_9702', 'Module 9: Quantum Phenomena & Particle Physics', 9)
ON CONFLICT (id) DO NOTHING;

-- 5. COURSE LECTURES (Interactive Videos & Detailed Notes)
INSERT INTO public.course_lectures (id, subtopic_id, title, video_url, content, ord) VALUES
('lec_alp_01_1', 'csub_alp_01', '1.1 SI Base Units, Dimensional Homogeneity & Prefixes', 'https://www.youtube.com/watch?v=kYJvYg_Z96Y', '### SI Base Units and Homogeneity
The International System of Units (SI) is built upon 7 fundamental base quantities:
1. Mass (kg)
2. Length (m)
3. Time (s)
4. Electric current (A)
5. Thermodynamic temperature (K)
6. Amount of substance (mol)
7. Luminous intensity (cd)

Every valid physical equation must be dimensionally homogeneous: the base units of the left-hand side must exactly match those of the right-hand side.', 1),

('lec_alp_01_2', 'csub_alp_01', '1.2 Scalars, Vectors & Resolving Forces', 'https://www.youtube.com/watch?v=ihNZlp7iUHE', '### Vectors vs Scalars
- Scalar: Magnitude only (mass, speed, distance, energy, temperature, pressure).
- Vector: Magnitude AND direction (displacement, velocity, acceleration, force, momentum).

Any vector F at angle θ to horizontal resolves to:
Fx = F cos θ
Fy = F sin θ
Resultant R = sqrt(Fx^2 + Fy^2), angle = arctan(Fy / Fx).', 2),

('lec_alp_02_1', 'csub_alp_02', '2.1 SUVAT Equations of Constant Acceleration', 'https://www.youtube.com/watch?v=aG_j8hA6mHw', '### The SUVAT Equations
For motion with constant acceleration in a straight line:
1. v = u + at
2. s = ut + 0.5at^2
3. v^2 = u^2 + 2as
4. s = 0.5(u + v)t

Always choose a sign convention (e.g. upwards = positive, so g = -9.81 m s^-2).', 1),

('lec_alp_02_2', 'csub_alp_02', '2.2 Projectile Motion & 2D Kinematics', 'https://www.youtube.com/watch?v=M_w37c76UqM', '### 2D Projectile Motion
Projectiles move in a vertical plane under gravity with zero horizontal acceleration:
- Horizontal: x = (u cos θ)t, vx = u cos θ = constant
- Vertical: y = (u sin θ)t - 0.5gt^2, vy = u sin θ - gt

Maximum height H = (u^2 sin^2 θ) / (2g)
Range R = (u^2 sin 2θ) / g', 2),

('lec_alp_03_1', 'csub_alp_03', '3.1 Newton''s Laws of Motion & Momentum Conservation', 'https://www.youtube.com/watch?v=kKKM8Y-u7ds', '### Newton''s Three Laws of Motion
1. First Law: Inertia — constant velocity unless net external force acts.
2. Second Law: F = dp/dt. For constant mass, F = ma.
3. Third Law: For every action, an equal and opposite reaction on the interacting body.

Conservation of Momentum: Total initial momentum equals total final momentum in any isolated system.', 1),

('lec_alp_04_1', 'csub_alp_04', '4.1 Work, Gravitational PE, Kinetic Energy & Power', 'https://www.youtube.com/watch?v=w4QFJb9a8vo', '### Work and Energy Principles
- Work Done: W = Fs cos θ (area under force-displacement graph).
- Kinetic Energy: Ek = 0.5mv^2
- Gravitational PE: Ep = mgh
- Power: P = W/t = Fv
- Efficiency = (Useful Energy Output / Total Energy Input) * 100%', 1),

('lec_alp_05_1', 'csub_alp_05', '5.1 Hooke''s Law, Stress, Strain & Young''s Modulus', 'https://www.youtube.com/watch?v=4b7x7_Z18Yw', '### Deformation of Solids
- Hooke''s Law: F = kx
- Tensile Stress: σ = F / A (Pa or N m^-2)
- Tensile Strain: ε = ΔL / L (dimensionless)
- Young Modulus: E = σ / ε = (FL) / (A ΔL)
- Strain Energy: W = 0.5Fx = 0.5kx^2 = 0.5σε * Volume', 1),

('lec_alp_06_1', 'csub_alp_06', '6.1 Wave Characteristics, Doppler Effect & Polarisation', 'https://www.youtube.com/watch?v=TdQz38Du5j0', '### Progressive Waves
- Wave equation: v = fλ
- Intensity: I = P/A ∝ A^2 (amplitude squared)
- Doppler Effect: f_obs = f_s * (v / (v ± v_s))
- Malus''s Law: I = I0 cos^2 θ for plane polarised light', 1),

('lec_alp_06_2', 'csub_alp_06', '6.2 Young''s Double Slit & Diffraction Gratings', 'https://www.youtube.com/watch?v=Iuv6hY6zEY0', '### Superposition and Interference
- Young''s Double Slit: λ = ax / D
- Diffraction Grating: d sin θ = nλ (where d = 1/N)
- Stationary Waves: Node = zero amplitude, Antinode = maximum amplitude. Distance between adjacent nodes = λ/2.', 2),

('lec_alp_07_1', 'csub_alp_07', '7.1 Electric Current, Drift Velocity & Resistivity', 'https://www.youtube.com/watch?v=3o8_EARoNd8', '### Electric Current and Conduction
- Current: I = ΔQ / Δt
- Drift Velocity: I = nAvq
- Resistivity: ρ = RA / L (measured in Ω m)', 1),

('lec_alp_08_1', 'csub_alp_08', '8.1 Kirchhoff''s Laws, Internal Resistance & Potential Dividers', 'https://www.youtube.com/watch?v=Z3kPcvQ63r8', '### D.C. Circuits
- Kirchhoff''s 1st Law: Σ I_in = Σ I_out (Conservation of Charge)
- Kirchhoff''s 2nd Law: Σ E = Σ IR (Conservation of Energy)
- Internal Resistance: E = V + Ir
- Potential Divider: V_out = V_in * (R2 / (R1 + R2))', 1),

('lec_alp_09_1', 'csub_alp_09', '9.1 The Standard Model, Quarks & Radioactive Decay', 'https://www.youtube.com/watch?v=mYcLuWHzfmE', '### Particle and Nuclear Physics
- Baryons: 3 quarks (Proton = uud, Neutron = udd).
- Mesons: 1 quark + 1 antiquark.
- Leptons: Fundamental (electron, muon, neutrinos).
- Beta-minus decay: d -> u + e^- + anti-nu_e.
- Beta-plus decay: u -> d + e^+ + nu_e.
- Mass-Energy Equivalence: E = mc^2.', 1)
ON CONFLICT (id) DO NOTHING;

-- Note: The full 110 flashcards and 220 exam questions are loaded from
-- seed_alevel_physics_part1.sql, seed_alevel_physics_part2.sql, and seed_alevel_physics_part3.sql.
