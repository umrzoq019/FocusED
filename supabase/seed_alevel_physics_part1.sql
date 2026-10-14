-- ============================================================================
-- FocusED: A-Level Physics (CIE 9702) — Complete Content Seed
-- Part 1: Topics 1-4 (Quantities, Kinematics, Dynamics, Forces)
-- ============================================================================

-- Subject
INSERT INTO public.prep_subjects (id, exam_type, name) VALUES
('sub_alevel_phys', 'A-level', 'Physics')
ON CONFLICT (id) DO NOTHING;

-- Units (Topics 1-4)
INSERT INTO public.prep_units (id, subject_id, name) VALUES
('unit_alp_quantities', 'sub_alevel_phys', 'Physical Quantities & Units'),
('unit_alp_kinematics', 'sub_alevel_phys', 'Kinematics'),
('unit_alp_dynamics',   'sub_alevel_phys', 'Dynamics'),
('unit_alp_forces',     'sub_alevel_phys', 'Forces, Density & Pressure')
ON CONFLICT (id) DO NOTHING;

-- ═══════════════════════════════════════════════════════════════════
-- TOPIC 1: PHYSICAL QUANTITIES & UNITS — Flashcards
-- ═══════════════════════════════════════════════════════════════════
INSERT INTO public.prep_flashcards (id, unit_id, subject_id, front, back) VALUES
('fc_alp_qty_01', 'unit_alp_quantities', 'sub_alevel_phys',
 'List the 5 SI base quantities and their units.',
 'Mass (kg), Length (m), Time (s), Current (A), Temperature (K). Also Amount of substance (mol) and Luminous intensity (cd).'),
('fc_alp_qty_02', 'unit_alp_quantities', 'sub_alevel_phys',
 'What is a derived unit? Give an example.',
 'A unit formed by combining base units. E.g. Newton: 1 N = 1 kg m s⁻²; Joule: 1 J = 1 kg m² s⁻².'),
('fc_alp_qty_03', 'unit_alp_quantities', 'sub_alevel_phys',
 'How do you check the homogeneity of a physical equation?',
 'Substitute SI base units into both sides. If both sides have the same base units, the equation is homogeneous. Note: a homogeneous equation is not necessarily correct.'),
('fc_alp_qty_04', 'unit_alp_quantities', 'sub_alevel_phys',
 'Distinguish between scalar and vector quantities.',
 'A scalar has magnitude only (e.g. mass, speed, energy, temperature). A vector has both magnitude and direction (e.g. displacement, velocity, force, momentum).'),
('fc_alp_qty_05', 'unit_alp_quantities', 'sub_alevel_phys',
 'List the SI prefixes from pico to giga.',
 'pico (p) = 10⁻¹², nano (n) = 10⁻⁹, micro (μ) = 10⁻⁶, milli (m) = 10⁻³, centi (c) = 10⁻², kilo (k) = 10³, mega (M) = 10⁶, giga (G) = 10⁹.'),
('fc_alp_qty_06', 'unit_alp_quantities', 'sub_alevel_phys',
 'What is the difference between systematic and random errors?',
 'Systematic errors shift all readings in one direction (e.g. zero error) — they affect accuracy. Random errors cause scatter around a mean — they affect precision. Repeating measurements reduces random but not systematic errors.'),
('fc_alp_qty_07', 'unit_alp_quantities', 'sub_alevel_phys',
 'How do you combine percentage uncertainties?',
 'For multiplication/division: ADD percentage uncertainties. For powers: MULTIPLY the percentage uncertainty by the power. For addition/subtraction: add absolute uncertainties.'),
('fc_alp_qty_08', 'unit_alp_quantities', 'sub_alevel_phys',
 'What is the order of magnitude of a quantity?',
 'The power of 10 closest to its value. Used for estimation and quick comparison. E.g. diameter of an atom ≈ 10⁻¹⁰ m, mass of Earth ≈ 10²⁴ kg.'),
('fc_alp_qty_09', 'unit_alp_quantities', 'sub_alevel_phys',
 'Give 3 examples of vector addition situations.',
 '1. Finding resultant of two forces at an angle. 2. Resolving a single force into perpendicular components. 3. Adding velocity components in projectile motion.'),
('fc_alp_qty_10', 'unit_alp_quantities', 'sub_alevel_phys',
 'What are the base units of the volt?',
 'V = J/C = (kg m² s⁻²) / (A s) = kg m² s⁻³ A⁻¹')
ON CONFLICT (id) DO NOTHING;

-- ═══════════════════════════════════════════════════════════════════
-- TOPIC 1: PHYSICAL QUANTITIES & UNITS — Questions
-- ═══════════════════════════════════════════════════════════════════
INSERT INTO public.prep_questions (id, unit_id, question, answer) VALUES
('q_alp_qty_01', 'unit_alp_quantities',
 'Show that the equation v² = u² + 2as is homogeneous with respect to SI base units. [3 marks]',
 '• v² has units (m s⁻¹)² = m² s⁻² [1 mark]
• u² has units (m s⁻¹)² = m² s⁻² [½ mark]
• 2as has units (m s⁻²)(m) = m² s⁻² [1 mark]
• All terms have units m² s⁻², therefore the equation is homogeneous. [½ mark]'),
('q_alp_qty_02', 'unit_alp_quantities',
 'The drag force on a sphere moving through a fluid is given by F = 6πηrv, where η is the viscosity, r is the radius, and v is the speed. Determine the SI base units of viscosity η. [3 marks]',
 '• F = 6πηrv → η = F / (rv) [1 mark]
• Units of F = kg m s⁻² [½ mark]
• Units of rv = m × m s⁻¹ = m² s⁻¹ [½ mark]
• Units of η = kg m s⁻² / m² s⁻¹ = kg m⁻¹ s⁻¹ [1 mark]'),
('q_alp_qty_03', 'unit_alp_quantities',
 'State whether each of the following is a scalar or a vector quantity: (a) kinetic energy, (b) momentum, (c) electric potential, (d) weight, (e) density. [5 marks]',
 '• (a) Kinetic energy — scalar (magnitude only) [1 mark]
• (b) Momentum — vector (has direction of velocity) [1 mark]
• (c) Electric potential — scalar [1 mark]
• (d) Weight — vector (acts downward towards Earth''s centre) [1 mark]
• (e) Density — scalar [1 mark]'),
('q_alp_qty_04', 'unit_alp_quantities',
 'A student measures the diameter of a wire as 0.38 ± 0.01 mm. Calculate the percentage uncertainty in the cross-sectional area of the wire. [3 marks]',
 '• Percentage uncertainty in d = (0.01/0.38) × 100 = 2.63% [1 mark]
• Area = π(d/2)² = πd²/4, so A ∝ d² [½ mark]
• Percentage uncertainty in A = 2 × 2.63% = 5.3% [1½ marks]'),
('q_alp_qty_05', 'unit_alp_quantities',
 'Two forces of 8.0 N and 6.0 N act on a point object. The angle between the forces is 90°. Calculate the magnitude and direction of the resultant force. [4 marks]',
 '• Resultant = √(8.0² + 6.0²) [1 mark]
• = √(64 + 36) = √100 = 10.0 N [1 mark]
• tan θ = 6.0/8.0 [1 mark]
• θ = tan⁻¹(0.75) = 36.9° from the 8.0 N force [1 mark]'),
('q_alp_qty_06', 'unit_alp_quantities',
 'A force of 50 N acts at 30° above the horizontal. Calculate the horizontal and vertical components of this force. [2 marks]',
 '• Horizontal component = 50 cos 30° = 43.3 N [1 mark]
• Vertical component = 50 sin 30° = 25.0 N [1 mark]'),
('q_alp_qty_07', 'unit_alp_quantities',
 'Explain why an equation that is dimensionally homogeneous may still be incorrect. Give an example. [2 marks]',
 '• Homogeneity only checks units, not numerical constants or signs [1 mark]
• Example: v² = u² + 4as is homogeneous (all terms are m² s⁻²) but incorrect — the constant should be 2, not 4. [1 mark]'),
('q_alp_qty_08', 'unit_alp_quantities',
 'Estimate the order of magnitude of: (a) the mass of an adult human, (b) the height of a door, (c) the speed of sound in air. [3 marks]',
 '• (a) ~70 kg → order of magnitude 10² kg [1 mark]
• (b) ~2 m → order of magnitude 10⁰ m [1 mark]
• (c) ~340 m s⁻¹ → order of magnitude 10² m s⁻¹ [1 mark]'),
('q_alp_qty_09', 'unit_alp_quantities',
 'The period T of a pendulum is given by T = 2π√(l/g). A student measures l = 0.85 ± 0.01 m and g = 9.81 m s⁻². Calculate T and its absolute uncertainty. [4 marks]',
 '• T = 2π√(0.85/9.81) = 2π × 0.2943 = 1.850 s [1 mark]
• %Δl = (0.01/0.85) × 100 = 1.18% [1 mark]
• T ∝ l^(1/2), so %ΔT = ½ × 1.18% = 0.59% [1 mark]
• Absolute uncertainty = 0.0059 × 1.850 = ±0.011 s, so T = 1.85 ± 0.01 s [1 mark]'),
('q_alp_qty_10', 'unit_alp_quantities',
 'Convert (a) 2.5 kWh to joules, (b) 15 μm to metres, (c) 340 m s⁻¹ to km h⁻¹. [3 marks]',
 '• (a) 2.5 kWh = 2.5 × 10³ × 3600 = 9.0 × 10⁶ J [1 mark]
• (b) 15 μm = 15 × 10⁻⁶ m = 1.5 × 10⁻⁵ m [1 mark]
• (c) 340 m s⁻¹ = 340 × 3600/1000 = 1224 km h⁻¹ ≈ 1220 km h⁻¹ [1 mark]'),
('q_alp_qty_11', 'unit_alp_quantities',
 'The energy stored in a capacitor is E = ½CV². Show that the farad can be expressed as kg⁻¹ m⁻² s⁴ A². [3 marks]',
 '• E = ½CV² → C = 2E/V² [½ mark]
• Units of E = J = kg m² s⁻² [½ mark]
• Units of V = kg m² s⁻³ A⁻¹, so V² = kg² m⁴ s⁻⁶ A⁻² [1 mark]
• C = kg m² s⁻² / (kg² m⁴ s⁻⁶ A⁻²) = kg⁻¹ m⁻² s⁴ A² [1 mark]'),
('q_alp_qty_12', 'unit_alp_quantities',
 'A student records five measurements of the time for 20 oscillations of a pendulum: 28.4, 28.1, 28.6, 28.3, 28.5 s. (a) Calculate the mean period. (b) Calculate the uncertainty in the period. [4 marks]',
 '• Mean total time = (28.4+28.1+28.6+28.3+28.5)/5 = 141.9/5 = 28.38 s [1 mark]
• Mean period T = 28.38/20 = 1.419 s [1 mark]
• Range = 28.6 – 28.1 = 0.5 s; half-range = 0.25 s [1 mark]
• Uncertainty in T = 0.25/20 = ±0.013 s, so T = 1.42 ± 0.01 s [1 mark]'),
('q_alp_qty_13', 'unit_alp_quantities',
 'Explain the difference between precision and accuracy with reference to a target analogy. [2 marks]',
 '• Precision: how closely repeated measurements agree with each other (tight cluster) [1 mark]
• Accuracy: how close measurements are to the true value (cluster near bullseye). A measurement can be precise but inaccurate (e.g. systematic error). [1 mark]'),
('q_alp_qty_14', 'unit_alp_quantities',
 'A car travels 5.0 km north, then 12.0 km east. Calculate: (a) the total distance travelled, (b) the displacement. [3 marks]',
 '• (a) Total distance = 5.0 + 12.0 = 17.0 km [1 mark]
• (b) Displacement = √(5.0² + 12.0²) = √(25 + 144) = √169 = 13.0 km [1 mark]
• Direction: θ = tan⁻¹(12.0/5.0) = 67.4° east of north (or bearing 067°) [1 mark]'),
('q_alp_qty_15', 'unit_alp_quantities',
 'The pressure P at depth h in a liquid is given by P = ρgh. The percentage uncertainties are: ρ = 2%, h = 3%. Calculate the percentage uncertainty in P. [2 marks]',
 '• P = ρgh, so %ΔP = %Δρ + %Δg + %Δh [1 mark]
• g is a constant (zero uncertainty), so %ΔP = 2% + 0% + 3% = 5% [1 mark]'),
('q_alp_qty_16', 'unit_alp_quantities',
 'A resultant force of 12 N acts at 25° below the horizontal on a 3.0 kg box on a rough surface. Calculate the normal contact force acting on the box. [3 marks]',
 '• Vertical component of applied force (downward) = 12 sin 25° = 5.07 N [1 mark]
• Weight of box = 3.0 × 9.81 = 29.4 N [½ mark]
• Total downward force = 29.4 + 5.07 = 34.5 N [½ mark]
• Normal contact force = 34.5 N (upward, balancing vertical forces) [1 mark]'),
('q_alp_qty_17', 'unit_alp_quantities',
 'The gravitational potential energy is Ep = mgh. If m = 2.50 ± 0.05 kg, g = 9.81 m s⁻², and h = 1.20 ± 0.02 m, calculate Ep and its absolute uncertainty. [4 marks]',
 '• Ep = 2.50 × 9.81 × 1.20 = 29.4 J [1 mark]
• %Δm = (0.05/2.50) × 100 = 2.0% [½ mark]
• %Δh = (0.02/1.20) × 100 = 1.67% [½ mark]
• %ΔEp = 2.0 + 1.67 = 3.67% [1 mark]
• Absolute uncertainty = 0.0367 × 29.4 = ±1.1 J → Ep = 29 ± 1 J [1 mark]'),
('q_alp_qty_18', 'unit_alp_quantities',
 'Distinguish between a systematic error and a zero error. Give one way to reduce each. [4 marks]',
 '• Systematic error: causes all readings to be shifted in one direction from the true value; may be due to faulty calibration or incorrect technique [1 mark]
• Reduced by: recalibrating instrument, or comparing with a known standard [1 mark]
• Zero error: the instrument gives a non-zero reading when the true value is zero; it is a type of systematic error [1 mark]
• Reduced by: checking and recording the zero reading before use and subtracting it from all measurements [1 mark]'),
('q_alp_qty_19', 'unit_alp_quantities',
 'Three coplanar forces of 5.0 N, 7.0 N, and 9.0 N act on a point. The 5.0 N acts north, the 7.0 N acts east, and the 9.0 N acts at 60° south of west. Determine whether the point is in equilibrium. [4 marks]',
 '• Resolve horizontally: +7.0 + 9.0 cos(240°) = 7.0 – 4.5 = 2.5 N (east) [1 mark]
• Resolve vertically: +5.0 + 9.0 sin(240°) = 5.0 – 7.79 = –2.79 N (south) [1 mark]
• Resultant = √(2.5² + 2.79²) = √(6.25 + 7.78) = √14.03 = 3.7 N [1 mark]
• The resultant is not zero, so the point is NOT in equilibrium. [1 mark]'),
('q_alp_qty_20', 'unit_alp_quantities',
 'The speed v of a wave on a stretched string is given by v = √(T/μ), where T is tension and μ is mass per unit length. Determine the SI base units of μ and verify the equation is homogeneous. [3 marks]',
 '• μ = mass/length, so units of μ = kg m⁻¹ [1 mark]
• Units of T/μ = (kg m s⁻²)/(kg m⁻¹) = m² s⁻² [1 mark]
• √(T/μ) has units √(m² s⁻²) = m s⁻¹ which matches units of v ✓ [1 mark]')
ON CONFLICT (id) DO NOTHING;

-- ═══════════════════════════════════════════════════════════════════
-- TOPIC 2: KINEMATICS — Flashcards
-- ═══════════════════════════════════════════════════════════════════
INSERT INTO public.prep_flashcards (id, unit_id, subject_id, front, back) VALUES
('fc_alp_kin_01', 'unit_alp_kinematics', 'sub_alevel_phys',
 'Define displacement.',
 'The straight-line distance from the start point to the finish point, in a stated direction. It is a vector quantity.'),
('fc_alp_kin_02', 'unit_alp_kinematics', 'sub_alevel_phys',
 'Define velocity.',
 'The rate of change of displacement. v = Δs/Δt. It is a vector quantity (m s⁻¹).'),
('fc_alp_kin_03', 'unit_alp_kinematics', 'sub_alevel_phys',
 'Define acceleration.',
 'The rate of change of velocity. a = Δv/Δt. It is a vector quantity (m s⁻²).'),
('fc_alp_kin_04', 'unit_alp_kinematics', 'sub_alevel_phys',
 'State the 4 SUVAT equations.',
 'v = u + at; s = ut + ½at²; v² = u² + 2as; s = ½(u + v)t. These apply only for uniform (constant) acceleration.'),
('fc_alp_kin_05', 'unit_alp_kinematics', 'sub_alevel_phys',
 'What does the gradient of a displacement-time graph represent?',
 'Velocity. A straight line means constant velocity; a curve means changing velocity (acceleration).'),
('fc_alp_kin_06', 'unit_alp_kinematics', 'sub_alevel_phys',
 'What does the gradient of a velocity-time graph represent?',
 'Acceleration. The area under a v-t graph gives the displacement.'),
('fc_alp_kin_07', 'unit_alp_kinematics', 'sub_alevel_phys',
 'What is the acceleration of free fall, g?',
 'g ≈ 9.81 m s⁻² (often taken as 9.8 or 10 m s⁻²). It acts vertically downward and is the same for all objects in the absence of air resistance.'),
('fc_alp_kin_08', 'unit_alp_kinematics', 'sub_alevel_phys',
 'How do you analyse projectile motion?',
 'Resolve into horizontal (constant velocity, a = 0) and vertical (uniform acceleration g downward) components. The two are independent.'),
('fc_alp_kin_09', 'unit_alp_kinematics', 'sub_alevel_phys',
 'What is the difference between instantaneous and average velocity?',
 'Average velocity = total displacement / total time. Instantaneous velocity = velocity at a specific moment (gradient of s-t graph at a point, found by drawing a tangent).'),
('fc_alp_kin_10', 'unit_alp_kinematics', 'sub_alevel_phys',
 'How does air resistance affect a falling object?',
 'Air resistance increases with speed. Eventually the drag force equals the weight, net force is zero, acceleration is zero, and the object reaches terminal velocity.')
ON CONFLICT (id) DO NOTHING;

-- ═══════════════════════════════════════════════════════════════════
-- TOPIC 2: KINEMATICS — Questions
-- ═══════════════════════════════════════════════════════════════════
INSERT INTO public.prep_questions (id, unit_id, question, answer) VALUES
('q_alp_kin_01', 'unit_alp_kinematics',
 'A car accelerates uniformly from rest to 25 m s⁻¹ in 8.0 s. Calculate: (a) the acceleration, (b) the distance travelled. [4 marks]',
 '• (a) a = (v − u)/t = (25 − 0)/8.0 = 3.1 m s⁻² [2 marks]
• (b) s = ½(u + v)t = ½(0 + 25)(8.0) = 100 m [2 marks]'),
('q_alp_kin_02', 'unit_alp_kinematics',
 'A ball is thrown vertically upward with a speed of 20 m s⁻¹. Taking g = 9.81 m s⁻², calculate: (a) the maximum height reached, (b) the total time of flight. [4 marks]',
 '• (a) At max height, v = 0. Using v² = u² + 2as: 0 = 20² + 2(−9.81)s → s = 400/19.62 = 20.4 m [2 marks]
• (b) Time to top: v = u + at → 0 = 20 − 9.81t → t = 2.04 s. Total flight = 2 × 2.04 = 4.08 s [2 marks]'),
('q_alp_kin_03', 'unit_alp_kinematics',
 'A stone is dropped from rest from a cliff 45 m high. Calculate the time it takes to hit the ground and its speed just before impact. Ignore air resistance. [4 marks]',
 '• s = ut + ½gt²: 45 = 0 + ½(9.81)t² → t² = 90/9.81 = 9.17 → t = 3.03 s [2 marks]
• v = u + gt = 0 + 9.81 × 3.03 = 29.7 m s⁻¹ [2 marks]'),
('q_alp_kin_04', 'unit_alp_kinematics',
 'A projectile is launched horizontally at 15 m s⁻¹ from the top of a 20 m tall building. Calculate: (a) the time to reach the ground, (b) the horizontal distance travelled, (c) the speed at impact. [6 marks]',
 '• (a) Vertically: 20 = ½(9.81)t² → t = √(40/9.81) = 2.02 s [2 marks]
• (b) Horizontal distance = 15 × 2.02 = 30.3 m [1 mark]
• (c) vy = gt = 9.81 × 2.02 = 19.8 m s⁻¹; speed = √(15² + 19.8²) = √(225 + 392) = √617 = 24.8 m s⁻¹ [3 marks]'),
('q_alp_kin_05', 'unit_alp_kinematics',
 'A velocity-time graph shows a straight line from (0, 4.0) to (6.0, 16.0) m s⁻¹. Calculate: (a) the acceleration, (b) the displacement in the first 6.0 s. [4 marks]',
 '• (a) a = Δv/Δt = (16.0 − 4.0)/6.0 = 2.0 m s⁻² [2 marks]
• (b) Displacement = area under graph = ½(4.0 + 16.0)(6.0) = 60 m (trapezium area) [2 marks]'),
('q_alp_kin_06', 'unit_alp_kinematics',
 'A car travelling at 30 m s⁻¹ begins to brake with a uniform deceleration of 5.0 m s⁻². Calculate: (a) the stopping distance, (b) the stopping time. [4 marks]',
 '• (a) v² = u² + 2as: 0 = 30² + 2(−5.0)s → s = 900/10 = 90 m [2 marks]
• (b) v = u + at: 0 = 30 − 5.0t → t = 6.0 s [2 marks]'),
('q_alp_kin_07', 'unit_alp_kinematics',
 'Explain why a displacement-time graph that curves upward (concave up) indicates increasing velocity. [2 marks]',
 '• The gradient of a displacement-time graph gives the velocity [1 mark]
• A curve that is concave upward has an increasing gradient, meaning the velocity is increasing with time (positive acceleration) [1 mark]'),
('q_alp_kin_08', 'unit_alp_kinematics',
 'A motorcycle accelerates from 5.0 m s⁻¹ to 35 m s⁻¹ over a distance of 200 m. Calculate the acceleration and the time taken. [4 marks]',
 '• v² = u² + 2as: 35² = 5² + 2a(200) → 1225 = 25 + 400a → a = 1200/400 = 3.0 m s⁻² [2 marks]
• v = u + at: 35 = 5 + 3.0t → t = 30/3.0 = 10 s [2 marks]'),
('q_alp_kin_09', 'unit_alp_kinematics',
 'A ball is thrown at 18 m s⁻¹ at an angle of 40° above the horizontal from ground level. Calculate: (a) the maximum height, (b) the range. [6 marks]',
 '• Vertical component: uy = 18 sin 40° = 11.57 m s⁻¹ [1 mark]
• Horizontal component: ux = 18 cos 40° = 13.79 m s⁻¹ [1 mark]
• (a) At max height vy = 0: 0 = 11.57² − 2(9.81)h → h = 133.9/19.62 = 6.82 m [2 marks]
• Time to top: t = 11.57/9.81 = 1.179 s; total flight = 2.358 s [1 mark]
• (b) Range = ux × total time = 13.79 × 2.358 = 32.5 m [1 mark]'),
('q_alp_kin_10', 'unit_alp_kinematics',
 'Describe and explain the motion of a skydiver from the moment they jump to landing, with reference to a velocity-time graph. [6 marks]',
 '• Initially: weight >> air resistance, so large net downward force → large acceleration [1 mark]
• As speed increases, air resistance increases → net force decreases → acceleration decreases [1 mark]
• Eventually air resistance = weight → net force = 0 → terminal velocity (horizontal line on v-t graph) [1 mark]
• Parachute opens: air resistance suddenly >> weight → net force upward → deceleration (speed drops) [1 mark]
• New lower terminal velocity is reached (air resistance = weight at lower speed due to larger area) [1 mark]
• On landing, velocity rapidly drops to zero [1 mark]'),
('q_alp_kin_11', 'unit_alp_kinematics',
 'Two balls are released from the same height. Ball A is dropped from rest. Ball B is thrown horizontally at 10 m s⁻¹. Ignoring air resistance, compare the times for each to reach the ground. Explain your answer. [3 marks]',
 '• Both balls reach the ground at the same time [1 mark]
• Vertical motion is independent of horizontal motion [1 mark]
• Both have the same initial vertical velocity (zero) and same vertical acceleration (g), so vertical displacement takes the same time [1 mark]'),
('q_alp_kin_12', 'unit_alp_kinematics',
 'A train decelerates from 40 m s⁻¹ at 2.0 m s⁻² for 5.0 s, then travels at constant velocity for 10 s. Calculate the total distance. [4 marks]',
 '• Phase 1: s₁ = ut + ½at² = 40(5) + ½(−2)(25) = 200 − 25 = 175 m [1 mark]
• Velocity after braking: v = 40 − 2(5) = 30 m s⁻¹ [1 mark]
• Phase 2: s₂ = 30 × 10 = 300 m [1 mark]
• Total = 175 + 300 = 475 m [1 mark]'),
('q_alp_kin_13', 'unit_alp_kinematics',
 'Explain the difference between speed and velocity. A car drives around a circular track at constant speed of 20 m s⁻¹. Is its velocity constant? [3 marks]',
 '• Speed is a scalar — the rate of change of distance [1 mark]
• Velocity is a vector — the rate of change of displacement (includes direction) [1 mark]
• The car''s velocity is NOT constant because its direction is continuously changing, even though its speed is constant [1 mark]'),
('q_alp_kin_14', 'unit_alp_kinematics',
 'A helicopter is ascending vertically at 5.0 m s⁻¹ when a package is released at a height of 60 m. Calculate the time for the package to reach the ground. [4 marks]',
 '• Taking upward as positive: u = +5.0 m s⁻¹, a = −9.81 m s⁻², s = −60 m [1 mark]
• s = ut + ½at²: −60 = 5.0t − 4.905t² [1 mark]
• 4.905t² − 5.0t − 60 = 0 → using quadratic formula: t = (5.0 + √(25 + 1177.2))/9.81 [1 mark]
• t = (5.0 + 34.67)/9.81 = 4.04 s [1 mark]'),
('q_alp_kin_15', 'unit_alp_kinematics',
 'From a displacement-time graph, explain how you would determine: (a) instantaneous velocity at a point, (b) average velocity over an interval. [4 marks]',
 '• (a) Draw a tangent to the curve at the point of interest [1 mark]
• Calculate the gradient of the tangent = Δs/Δt at that point [1 mark]
• (b) Identify the displacement values at the start and end of the interval [1 mark]
• Average velocity = (s₂ − s₁)/(t₂ − t₁), which is the gradient of the chord between the two points [1 mark]'),
('q_alp_kin_16', 'unit_alp_kinematics',
 'An object is thrown vertically upward from the edge of a cliff 80 m high with an initial speed of 12 m s⁻¹. Find the speed with which it hits the sea below. [3 marks]',
 '• Taking upward as positive: u = +12 m s⁻¹, a = −9.81 m s⁻², s = −80 m [1 mark]
• v² = u² + 2as = 12² + 2(−9.81)(−80) = 144 + 1569.6 = 1713.6 [1 mark]
• v = √1713.6 = 41.4 m s⁻¹ (downward) [1 mark]'),
('q_alp_kin_17', 'unit_alp_kinematics',
 'A car accelerates uniformly from rest. It passes point A at time t = 2.0 s and point B at t = 5.0 s. The distance AB is 63 m. Calculate the acceleration and the distance from the start to point A. [5 marks]',
 '• Distance to A: sₐ = ½a(2.0)² = 2a [1 mark]
• Distance to B: s_b = ½a(5.0)² = 12.5a [1 mark]
• AB = s_b − sₐ = 12.5a − 2a = 10.5a = 63 m [1 mark]
• a = 63/10.5 = 6.0 m s⁻² [1 mark]
• Distance to A = 2 × 6.0 = 12 m [1 mark]'),
('q_alp_kin_18', 'unit_alp_kinematics',
 'A body''s displacement is given by s = 3t² − 2t + 1 (in metres, where t is in seconds). Find: (a) the displacement at t = 3 s, (b) the velocity at t = 3 s, (c) the acceleration. [4 marks]',
 '• (a) s = 3(9) − 2(3) + 1 = 27 − 6 + 1 = 22 m [1 mark]
• (b) v = ds/dt = 6t − 2; at t = 3: v = 18 − 2 = 16 m s⁻¹ [1½ marks]
• (c) a = dv/dt = 6 m s⁻² (constant) [1½ marks]'),
('q_alp_kin_19', 'unit_alp_kinematics',
 'Explain why the SUVAT equations cannot be used to describe the motion of a ball thrown upward through air when air resistance is significant. [2 marks]',
 '• SUVAT equations require constant (uniform) acceleration [1 mark]
• With air resistance, the deceleration on the way up is greater than g (drag + gravity), and the acceleration on the way down is less than g (gravity − drag), so acceleration is not constant throughout [1 mark]'),
('q_alp_kin_20', 'unit_alp_kinematics',
 'A boat travels due east at 4.0 m s⁻¹ across a river flowing due south at 3.0 m s⁻¹. Calculate the resultant velocity of the boat. [3 marks]',
 '• Magnitude: v = √(4.0² + 3.0²) = √(16 + 9) = √25 = 5.0 m s⁻¹ [1 mark]
• Direction: θ = tan⁻¹(3.0/4.0) = 36.9° south of east [1 mark]
• Or bearing = 090° + 36.9° = 127° [1 mark]')
ON CONFLICT (id) DO NOTHING;

-- ═══════════════════════════════════════════════════════════════════
-- TOPIC 3: DYNAMICS — Flashcards
-- ═══════════════════════════════════════════════════════════════════
INSERT INTO public.prep_flashcards (id, unit_id, subject_id, front, back) VALUES
('fc_alp_dyn_01', 'unit_alp_dynamics', 'sub_alevel_phys',
 'State Newton''s first law of motion.',
 'A body remains at rest or moves with constant velocity unless acted upon by a resultant external force.'),
('fc_alp_dyn_02', 'unit_alp_dynamics', 'sub_alevel_phys',
 'State Newton''s second law of motion (CIE definition).',
 'The resultant force acting on a body is equal to the rate of change of its momentum: F = Δp/Δt. For constant mass, F = ma.'),
('fc_alp_dyn_03', 'unit_alp_dynamics', 'sub_alevel_phys',
 'State Newton''s third law of motion.',
 'When body A exerts a force on body B, body B exerts an equal and opposite force on body A. The forces are the same type, act on different bodies, and act along the same line.'),
('fc_alp_dyn_04', 'unit_alp_dynamics', 'sub_alevel_phys',
 'Define linear momentum.',
 'The product of mass and velocity: p = mv. It is a vector quantity with SI unit kg m s⁻¹.'),
('fc_alp_dyn_05', 'unit_alp_dynamics', 'sub_alevel_phys',
 'State the principle of conservation of momentum.',
 'The total momentum of a system remains constant provided no external resultant force acts on the system.'),
('fc_alp_dyn_06', 'unit_alp_dynamics', 'sub_alevel_phys',
 'Define impulse and state its relationship to momentum.',
 'Impulse = force × time = FΔt = Δ(mv) = change in momentum. The area under a force-time graph equals the impulse.'),
('fc_alp_dyn_07', 'unit_alp_dynamics', 'sub_alevel_phys',
 'Distinguish between elastic and inelastic collisions.',
 'Elastic: both momentum AND kinetic energy are conserved. Inelastic: momentum is conserved but kinetic energy is NOT conserved. In a perfectly inelastic collision the objects stick together.'),
('fc_alp_dyn_08', 'unit_alp_dynamics', 'sub_alevel_phys',
 'What is meant by the weight of a body?',
 'The gravitational force acting on the body. W = mg, where g is the gravitational field strength (or acceleration of free fall).'),
('fc_alp_dyn_09', 'unit_alp_dynamics', 'sub_alevel_phys',
 'What is the difference between mass and weight?',
 'Mass is a scalar (kg) — the quantity of matter in a body, constant everywhere. Weight is a vector (N) — the gravitational force, depends on g, varies with location.'),
('fc_alp_dyn_10', 'unit_alp_dynamics', 'sub_alevel_phys',
 'How is F = ma derived from F = Δp/Δt?',
 'If mass is constant: F = Δ(mv)/Δt = m(Δv/Δt) = ma. This only applies when mass is constant.')
ON CONFLICT (id) DO NOTHING;

-- ═══════════════════════════════════════════════════════════════════
-- TOPIC 3: DYNAMICS — Questions
-- ═══════════════════════════════════════════════════════════════════
INSERT INTO public.prep_questions (id, unit_id, question, answer) VALUES
('q_alp_dyn_01', 'unit_alp_dynamics',
 'A 1200 kg car travelling at 15 m s⁻¹ collides with a stationary 800 kg car. They move off together. Calculate their common velocity after the collision. [3 marks]',
 '• Conservation of momentum: m₁u₁ + m₂u₂ = (m₁ + m₂)v [1 mark]
• 1200(15) + 800(0) = (1200 + 800)v [1 mark]
• 18000 = 2000v → v = 9.0 m s⁻¹ [1 mark]'),
('q_alp_dyn_02', 'unit_alp_dynamics',
 'For the collision in the previous question, determine whether the collision is elastic or inelastic. [3 marks]',
 '• KE before = ½(1200)(15²) = 135,000 J [1 mark]
• KE after = ½(2000)(9²) = 81,000 J [1 mark]
• KE is not conserved (54,000 J lost), therefore the collision is inelastic [1 mark]'),
('q_alp_dyn_03', 'unit_alp_dynamics',
 'A 0.16 kg ball moving at 20 m s⁻¹ hits a wall and rebounds at 15 m s⁻¹. The contact time is 0.02 s. Calculate: (a) the change in momentum, (b) the average force on the ball. [4 marks]',
 '• (a) Taking initial direction as positive: Δp = mv − mu = 0.16(−15) − 0.16(20) = −2.4 − 3.2 = −5.6 kg m s⁻¹ [2 marks]
• (b) F = Δp/Δt = 5.6/0.02 = 280 N (towards wall on ball, or away from wall depending on sign convention) [2 marks]'),
('q_alp_dyn_04', 'unit_alp_dynamics',
 'A 70 kg person stands in a lift. The lift accelerates upward at 2.0 m s⁻². Calculate the normal contact force (apparent weight) experienced by the person. [3 marks]',
 '• Resultant force = ma = 70 × 2.0 = 140 N (upward) [1 mark]
• N − W = ma → N = mg + ma = 70(9.81 + 2.0) [1 mark]
• N = 70 × 11.81 = 827 N [1 mark]'),
('q_alp_dyn_05', 'unit_alp_dynamics',
 'A rocket ejects 50 kg of exhaust gas per second at a speed of 2000 m s⁻¹ relative to the rocket. Calculate the thrust produced. [2 marks]',
 '• Thrust = rate of change of momentum = (Δm/Δt) × v [1 mark]
• Thrust = 50 × 2000 = 100,000 N = 100 kN [1 mark]'),
('q_alp_dyn_06', 'unit_alp_dynamics',
 'Explain, using Newton''s third law, how a person walks forward. [3 marks]',
 '• The person''s foot pushes backward on the ground (action) [1 mark]
• By Newton''s third law, the ground pushes forward on the foot (reaction) [1 mark]
• This forward force is the friction force that accelerates the person forward (it is the resultant force) [1 mark]'),
('q_alp_dyn_07', 'unit_alp_dynamics',
 'A 2.0 kg trolley A moving at 3.0 m s⁻¹ collides head-on with a 1.0 kg trolley B moving at 2.0 m s⁻¹ in the opposite direction. After the collision, A moves at 1.0 m s⁻¹ in its original direction. Find the velocity of B after the collision. [4 marks]',
 '• Taking A''s initial direction as positive: [½ mark]
• Total momentum before = 2.0(3.0) + 1.0(−2.0) = 6.0 − 2.0 = 4.0 kg m s⁻¹ [1 mark]
• Total momentum after = 2.0(1.0) + 1.0(vB) = 2.0 + vB [1 mark]
• 4.0 = 2.0 + vB → vB = +2.0 m s⁻¹ (in A''s original direction) [1½ marks]'),
('q_alp_dyn_08', 'unit_alp_dynamics',
 'A 5.0 kg box is on a rough horizontal surface. A horizontal force of 30 N is applied. The coefficient of friction is 0.40. Calculate the acceleration of the box. [4 marks]',
 '• Normal force N = mg = 5.0 × 9.81 = 49.05 N [1 mark]
• Friction force f = μN = 0.40 × 49.05 = 19.6 N [1 mark]
• Net force = 30 − 19.6 = 10.4 N [1 mark]
• a = F/m = 10.4/5.0 = 2.1 m s⁻² [1 mark]'),
('q_alp_dyn_09', 'unit_alp_dynamics',
 'A force-time graph shows a triangular pulse: force rises linearly from 0 to 600 N over 0.01 s, then drops linearly back to 0 over the next 0.01 s. Calculate the impulse delivered and, if the object''s mass is 0.50 kg, the change in velocity. [4 marks]',
 '• Impulse = area under F-t graph = area of triangle = ½ × base × height [1 mark]
• = ½ × 0.02 × 600 = 6.0 N s [1 mark]
• Impulse = Δp = mΔv → Δv = 6.0/0.50 = 12 m s⁻¹ [2 marks]'),
('q_alp_dyn_10', 'unit_alp_dynamics',
 'Explain why airbags reduce injury in car crashes, using the concepts of impulse and force. [3 marks]',
 '• The change in momentum (impulse) of the driver is the same with or without an airbag [1 mark]
• The airbag increases the time over which the momentum change occurs [1 mark]
• Since F = Δp/Δt, a longer time means a smaller average force on the driver, reducing injury [1 mark]'),
('q_alp_dyn_11', 'unit_alp_dynamics',
 'Two objects of mass 3.0 kg and 5.0 kg are connected by a light string over a frictionless pulley. Calculate: (a) the acceleration of the system, (b) the tension in the string. [4 marks]',
 '• (a) Net force = (5.0 − 3.0) × 9.81 = 19.62 N; total mass = 8.0 kg [1 mark]
• a = 19.62/8.0 = 2.45 m s⁻² [1 mark]
• (b) For the 3.0 kg mass: T − 3.0g = 3.0a → T = 3.0(9.81 + 2.45) [1 mark]
• T = 3.0 × 12.26 = 36.8 N [1 mark]'),
('q_alp_dyn_12', 'unit_alp_dynamics',
 'A 4.0 kg block is on a smooth inclined plane at 30° to the horizontal. Calculate the component of weight along the plane and the acceleration of the block. [3 marks]',
 '• Component along plane = mg sin θ = 4.0 × 9.81 × sin 30° [1 mark]
• = 4.0 × 9.81 × 0.5 = 19.6 N [1 mark]
• a = g sin θ = 9.81 × 0.5 = 4.9 m s⁻² [1 mark]'),
('q_alp_dyn_13', 'unit_alp_dynamics',
 'State two conditions that must be satisfied for Newton''s third law force pairs. Give an example identifying both forces in a pair. [4 marks]',
 '• Equal in magnitude and opposite in direction [1 mark]
• Act on different bodies and are of the same type [1 mark]
• Example: The Earth pulls a book downward with gravitational force (weight) [1 mark]
• The book pulls the Earth upward with an equal gravitational force [1 mark]'),
('q_alp_dyn_14', 'unit_alp_dynamics',
 'A 0.50 kg ball falls vertically and hits the ground at 8.0 m s⁻¹. It bounces vertically upward at 6.0 m s⁻¹. The ball is in contact with the ground for 0.10 s. Calculate the average force exerted by the ground on the ball. [4 marks]',
 '• Taking upward as positive: Δp = m(v − u) = 0.50(6.0 − (−8.0)) = 0.50 × 14 = 7.0 kg m s⁻¹ [2 marks]
• Average net force = Δp/Δt = 7.0/0.10 = 70 N [1 mark]
• Force from ground = net force + weight = 70 + (0.50 × 9.81) = 74.9 N ≈ 75 N upward [1 mark]'),
('q_alp_dyn_15', 'unit_alp_dynamics',
 'A water jet hits a vertical wall horizontally at 12 m s⁻¹. 3.0 kg of water hits the wall every second and does not bounce back. Calculate the force on the wall. [3 marks]',
 '• Rate of change of momentum = (Δm/Δt) × Δv [1 mark]
• Δv = 12 − 0 = 12 m s⁻¹ (water comes to rest) [1 mark]
• Force = 3.0 × 12 = 36 N [1 mark]'),
('q_alp_dyn_16', 'unit_alp_dynamics',
 'Explain why a heavy truck causes more damage than a light car in a head-on collision, even at the same speed. [3 marks]',
 '• The truck has greater momentum (p = mv) because of its larger mass [1 mark]
• In the collision, the momentum change (impulse) experienced by the car is greater [1 mark]
• This requires a greater force on the car (F = Δp/Δt), causing more damage [1 mark]'),
('q_alp_dyn_17', 'unit_alp_dynamics',
 'A 60 kg person jumps from a height of 2.0 m. They bend their knees and come to rest in 0.50 s after landing. Calculate the average force on their feet during landing. [5 marks]',
 '• Speed at landing: v = √(2gh) = √(2 × 9.81 × 2.0) = 6.26 m s⁻¹ [1 mark]
• Momentum at landing = 60 × 6.26 = 375.8 kg m s⁻¹ [1 mark]
• Impulse = Δp = 375.8 kg m s⁻¹ [½ mark]
• Average net force = 375.8/0.50 = 751.6 N (upward) [1 mark]
• Force on feet = net force + weight = 751.6 + (60 × 9.81) = 1340 N ≈ 1.3 kN [1½ marks]'),
('q_alp_dyn_18', 'unit_alp_dynamics',
 'A 0.020 kg bullet travelling at 400 m s⁻¹ embeds itself in a 2.0 kg wooden block on a smooth surface. Calculate: (a) the velocity of the block+bullet, (b) the kinetic energy lost. [5 marks]',
 '• (a) 0.020 × 400 = (0.020 + 2.0)v → 8.0 = 2.02v → v = 3.96 m s⁻¹ [2 marks]
• (b) KE before = ½(0.020)(400²) = 1600 J [1 mark]
• KE after = ½(2.02)(3.96²) = 15.8 J [1 mark]
• KE lost = 1600 − 15.8 = 1584 J ≈ 1580 J (converted to heat and deformation) [1 mark]'),
('q_alp_dyn_19', 'unit_alp_dynamics',
 'A 3.0 kg block is pushed along a horizontal surface by a force of 20 N at 25° below the horizontal. The kinetic friction coefficient is 0.30. Calculate the acceleration. [5 marks]',
 '• Horizontal component of push = 20 cos 25° = 18.1 N [1 mark]
• Vertical component of push (downward) = 20 sin 25° = 8.45 N [½ mark]
• Normal force N = mg + F sin 25° = 29.4 + 8.45 = 37.9 N [1 mark]
• Friction = μN = 0.30 × 37.9 = 11.4 N [1 mark]
• Net horizontal force = 18.1 − 11.4 = 6.7 N → a = 6.7/3.0 = 2.2 m s⁻² [1½ marks]'),
('q_alp_dyn_20', 'unit_alp_dynamics',
 'Two identical balls undergo a perfectly elastic head-on collision. Ball A has velocity u and ball B is stationary. Show that after the collision, ball A is stationary and ball B moves with velocity u. [4 marks]',
 '• Conservation of momentum: mu + 0 = mvA + mvB → u = vA + vB ... (1) [1 mark]
• Conservation of KE: ½mu² = ½mvA² + ½mvB² → u² = vA² + vB² ... (2) [1 mark]
• From (1): u² = (vA + vB)² = vA² + 2vAvB + vB² [½ mark]
• Comparing with (2): 2vAvB = 0, so either vA = 0 or vB = 0 [½ mark]
• vB = 0 is trivial (no collision). Therefore vA = 0, and from (1): vB = u. ∎ [1 mark]')
ON CONFLICT (id) DO NOTHING;

-- ═══════════════════════════════════════════════════════════════════
-- TOPIC 4: FORCES, DENSITY & PRESSURE — Flashcards
-- ═══════════════════════════════════════════════════════════════════
INSERT INTO public.prep_flashcards (id, unit_id, subject_id, front, back) VALUES
('fc_alp_frc_01', 'unit_alp_forces', 'sub_alevel_phys',
 'Define the moment of a force.',
 'The product of the force and the perpendicular distance from the pivot to the line of action of the force. Moment = F × d. SI unit: N m.'),
('fc_alp_frc_02', 'unit_alp_forces', 'sub_alevel_phys',
 'State the principle of moments.',
 'For a body in rotational equilibrium, the sum of clockwise moments about any point equals the sum of anticlockwise moments about that same point.'),
('fc_alp_frc_03', 'unit_alp_forces', 'sub_alevel_phys',
 'What are the two conditions for equilibrium?',
 '1. The resultant force on the body is zero (no linear acceleration). 2. The resultant moment about any point is zero (no rotational acceleration).'),
('fc_alp_frc_04', 'unit_alp_forces', 'sub_alevel_phys',
 'Define the centre of gravity of a body.',
 'The single point where the entire weight of the body may be considered to act.'),
('fc_alp_frc_05', 'unit_alp_forces', 'sub_alevel_phys',
 'Define density.',
 'Mass per unit volume: ρ = m/V. SI unit: kg m⁻³.'),
('fc_alp_frc_06', 'unit_alp_forces', 'sub_alevel_phys',
 'Define pressure.',
 'Force per unit area acting normal to a surface: p = F/A. SI unit: Pa (N m⁻²).'),
('fc_alp_frc_07', 'unit_alp_forces', 'sub_alevel_phys',
 'State the formula for hydrostatic pressure.',
 'p = ρgh, where ρ is the liquid density, g is gravitational field strength, and h is the depth below the surface.'),
('fc_alp_frc_08', 'unit_alp_forces', 'sub_alevel_phys',
 'What is upthrust? State Archimedes'' principle.',
 'Upthrust is the upward force on a body submerged in a fluid. Archimedes'' principle: upthrust equals the weight of the fluid displaced by the body.'),
('fc_alp_frc_09', 'unit_alp_forces', 'sub_alevel_phys',
 'What is a couple?',
 'A pair of equal and opposite forces whose lines of action do not coincide. A couple produces a turning effect (torque) but no net force. Torque = one force × perpendicular distance between forces.'),
('fc_alp_frc_10', 'unit_alp_forces', 'sub_alevel_phys',
 'When does an object float?',
 'An object floats when its average density equals the density of the fluid, so the upthrust (= weight of fluid displaced) equals the weight of the object.')
ON CONFLICT (id) DO NOTHING;

-- ═══════════════════════════════════════════════════════════════════
-- TOPIC 4: FORCES, DENSITY & PRESSURE — Questions
-- ═══════════════════════════════════════════════════════════════════
INSERT INTO public.prep_questions (id, unit_id, question, answer) VALUES
('q_alp_frc_01', 'unit_alp_forces',
 'A uniform beam of length 4.0 m and weight 200 N is supported at both ends. A 500 N load is placed 1.0 m from the left end. Calculate the support forces at each end. [4 marks]',
 '• Taking moments about the left end: R₂ × 4.0 = 500 × 1.0 + 200 × 2.0 [1 mark]
• R₂ = (500 + 400)/4.0 = 225 N [1 mark]
• Vertical equilibrium: R₁ + R₂ = 500 + 200 = 700 N [1 mark]
• R₁ = 700 − 225 = 475 N [1 mark]'),
('q_alp_frc_02', 'unit_alp_forces',
 'A diver is at a depth of 25 m in sea water of density 1025 kg m⁻³. Calculate the pressure due to the water at this depth. If atmospheric pressure is 101 kPa, what is the total pressure? [3 marks]',
 '• p = ρgh = 1025 × 9.81 × 25 = 251,400 Pa ≈ 251 kPa [1 mark]
• Total pressure = atmospheric + hydrostatic = 101 + 251 = 352 kPa [1 mark]
• = 3.52 × 10⁵ Pa [1 mark]'),
('q_alp_frc_03', 'unit_alp_forces',
 'A solid cube of side 0.10 m and mass 5.0 kg is fully submerged in water (density 1000 kg m⁻³). Calculate: (a) the upthrust on the cube, (b) the apparent weight of the cube in water. [4 marks]',
 '• (a) Volume of cube = (0.10)³ = 1.0 × 10⁻³ m³ [½ mark]
• Upthrust = ρ_water × g × V = 1000 × 9.81 × 1.0 × 10⁻³ = 9.81 N [1½ marks]
• (b) Weight = mg = 5.0 × 9.81 = 49.05 N [1 mark]
• Apparent weight = 49.05 − 9.81 = 39.2 N [1 mark]'),
('q_alp_frc_04', 'unit_alp_forces',
 'A uniform plank of length 6.0 m and mass 20 kg rests on two supports. Support A is at one end and support B is 1.0 m from the other end. Calculate the force on each support. [4 marks]',
 '• Weight acts at centre: 3.0 m from A. W = 20 × 9.81 = 196.2 N [½ mark]
• Support B is at 5.0 m from A [½ mark]
• Moments about A: R_B × 5.0 = 196.2 × 3.0 → R_B = 588.6/5.0 = 117.7 N [1½ marks]
• R_A = 196.2 − 117.7 = 78.5 N [1½ marks]'),
('q_alp_frc_05', 'unit_alp_forces',
 'An ice cube of mass 0.050 kg floats in water. Calculate the volume of ice above the water surface. (Density of ice = 920 kg m⁻³, water = 1000 kg m⁻³.) [4 marks]',
 '• Volume of ice = m/ρ_ice = 0.050/920 = 5.43 × 10⁻⁵ m³ [1 mark]
• When floating: weight = upthrust → mg = ρ_water × g × V_submerged [1 mark]
• V_submerged = m/ρ_water = 0.050/1000 = 5.0 × 10⁻⁵ m³ [1 mark]
• V_above = 5.43 × 10⁻⁵ − 5.0 × 10⁻⁵ = 4.3 × 10⁻⁶ m³ [1 mark]'),
('q_alp_frc_06', 'unit_alp_forces',
 'A crane has a 3.0 m long horizontal arm. A counterweight of 2000 N is placed 1.0 m from the pivot. What is the maximum load that can be hung from the end of the arm? [3 marks]',
 '• Principle of moments: clockwise moment = anticlockwise moment [1 mark]
• Load × 3.0 = 2000 × 1.0 [1 mark]
• Load = 2000/3.0 = 667 N [1 mark]'),
('q_alp_frc_07', 'unit_alp_forces',
 'A hydraulic press has a small piston of area 5.0 × 10⁻⁴ m² and a large piston of area 0.020 m². A force of 50 N is applied to the small piston. Calculate the force on the large piston. [3 marks]',
 '• Pressure is transmitted equally: p = F₁/A₁ = F₂/A₂ [1 mark]
• p = 50/(5.0 × 10⁻⁴) = 1.0 × 10⁵ Pa [1 mark]
• F₂ = p × A₂ = 1.0 × 10⁵ × 0.020 = 2000 N [1 mark]'),
('q_alp_frc_08', 'unit_alp_forces',
 'A metal sphere of density 7800 kg m⁻³ and radius 0.05 m is submerged in oil of density 850 kg m⁻³. Calculate the tension in the string holding it below the surface. [5 marks]',
 '• Volume of sphere = (4/3)π(0.05)³ = 5.24 × 10⁻⁴ m³ [1 mark]
• Weight = ρ_metal × g × V = 7800 × 9.81 × 5.24 × 10⁻⁴ = 40.1 N [1 mark]
• Upthrust = ρ_oil × g × V = 850 × 9.81 × 5.24 × 10⁻⁴ = 4.37 N [1 mark]
• Since the sphere would sink, if string holds it UP: Tension + Upthrust = Weight [1 mark]
• T = 40.1 − 4.37 = 35.7 N [1 mark]'),
('q_alp_frc_09', 'unit_alp_forces',
 'Explain why the pressure at the bottom of a dam is greater than at the top of the dam. [2 marks]',
 '• Pressure increases with depth: p = ρgh [1 mark]
• At the bottom, h is greater, so the weight of the water column above creates a greater pressure [1 mark]'),
('q_alp_frc_10', 'unit_alp_forces',
 'A see-saw of length 4.0 m has its pivot at the centre. A child of weight 300 N sits 1.5 m from the pivot. Where must a child of weight 450 N sit to balance? [2 marks]',
 '• Moments: 300 × 1.5 = 450 × d [1 mark]
• d = 450/450 = 1.0 m from the pivot [1 mark]'),
('q_alp_frc_11', 'unit_alp_forces',
 'Define a couple and calculate the torque produced by two forces, each of 25 N, acting on a steering wheel of diameter 0.40 m. [3 marks]',
 '• A couple is two equal and opposite parallel forces whose lines of action do not coincide [1 mark]
• Torque of a couple = one force × perpendicular distance between forces [1 mark]
• Torque = 25 × 0.40 = 10 N m [1 mark]'),
('q_alp_frc_12', 'unit_alp_forces',
 'A gold bar has dimensions 25 cm × 5.0 cm × 5.0 cm. The density of gold is 19,300 kg m⁻³. Calculate the mass and weight of the bar. [3 marks]',
 '• V = 0.25 × 0.05 × 0.05 = 6.25 × 10⁻⁴ m³ [1 mark]
• m = ρV = 19300 × 6.25 × 10⁻⁴ = 12.1 kg [1 mark]
• W = mg = 12.1 × 9.81 = 118.5 N ≈ 119 N [1 mark]'),
('q_alp_frc_13', 'unit_alp_forces',
 'A uniform metre rule of weight 1.0 N is balanced at the 35 cm mark by a single weight W placed at the 5 cm mark. Calculate W. [3 marks]',
 '• Centre of gravity of the rule is at the 50 cm mark [½ mark]
• Moments about the pivot (35 cm mark): W × (35−5) = 1.0 × (50−35) [1 mark]
• W × 30 = 1.0 × 15 → W = 0.50 N [1½ marks]'),
('q_alp_frc_14', 'unit_alp_forces',
 'Explain why a wide base and a low centre of gravity make an object more stable. [3 marks]',
 '• A low centre of gravity means the object must be tilted through a larger angle before the line of action of the weight falls outside the base [1 mark]
• A wide base increases the area within which the weight can act without toppling [1 mark]
• Both factors increase the moment needed to topple the object (restoring moment) [1 mark]'),
('q_alp_frc_15', 'unit_alp_forces',
 'A U-tube manometer contains mercury (density 13600 kg m⁻³). One side is open to the atmosphere and the other is connected to a gas supply. The mercury level difference is 8.5 cm. Calculate the gas pressure above atmospheric pressure. [2 marks]',
 '• Excess pressure = ρgh = 13600 × 9.81 × 0.085 [1 mark]
• = 11,340 Pa ≈ 11.3 kPa above atmospheric [1 mark]'),
('q_alp_frc_16', 'unit_alp_forces',
 'A sign of weight 80 N hangs from the end of a 1.5 m horizontal rod of weight 30 N, attached to a wall. A wire at 40° above the horizontal connects the end of the rod to the wall. Calculate the tension in the wire. [4 marks]',
 '• Taking moments about the wall: T sin 40° × 1.5 = 80 × 1.5 + 30 × 0.75 [1 mark]
• T × 1.5 × 0.643 = 120 + 22.5 = 142.5 [1 mark]
• T × 0.964 = 142.5 [1 mark]
• T = 147.8 N ≈ 148 N [1 mark]'),
('q_alp_frc_17', 'unit_alp_forces',
 'A submarine operates at a depth of 300 m in seawater (ρ = 1025 kg m⁻³). Calculate the force on a circular hatch of diameter 0.80 m due to the water pressure. [4 marks]',
 '• Hydrostatic pressure: p = ρgh = 1025 × 9.81 × 300 = 3,016,575 Pa [1 mark]
• Area of hatch: A = π(0.40)² = 0.5027 m² [1 mark]
• Force = pA = 3,016,575 × 0.5027 [1 mark]
• = 1,516,000 N ≈ 1.52 MN [1 mark]'),
('q_alp_frc_18', 'unit_alp_forces',
 'A ladder of weight 250 N and length 5.0 m leans against a smooth vertical wall at 60° to the horizontal. Its base rests on rough ground. Calculate the normal force from the wall. [4 marks]',
 '• Moments about the base (eliminates ground reaction forces): [1 mark]
• Wall force (horizontal) × 5.0 sin 60° = 250 × 2.5 cos 60° [1 mark]
• F_wall × 4.33 = 250 × 1.25 = 312.5 [1 mark]
• F_wall = 312.5/4.33 = 72.2 N [1 mark]'),
('q_alp_frc_19', 'unit_alp_forces',
 'A wooden block of dimensions 0.20 m × 0.30 m × 0.10 m and mass 4.2 kg rests on a table. Calculate the maximum and minimum pressure it can exert on the table. [4 marks]',
 '• Weight = 4.2 × 9.81 = 41.2 N [1 mark]
• Minimum area (max pressure) = 0.20 × 0.10 = 0.020 m² → p = 41.2/0.020 = 2060 Pa [1 mark]
• Maximum area (min pressure) = 0.20 × 0.30 = 0.060 m² → p = 41.2/0.060 = 687 Pa [1 mark]
• [1 mark for correct identification of which face gives max/min pressure]'),
('q_alp_frc_20', 'unit_alp_forces',
 'A boat of mass 500 kg floats in fresh water (ρ = 1000 kg m⁻³). Calculate the volume of water displaced by the boat. [3 marks]',
 '• When floating: upthrust = weight → ρ_water × g × V_displaced = mg [1 mark]
• 1000 × 9.81 × V = 500 × 9.81 [1 mark]
• V = 500/1000 = 0.50 m³ [1 mark]')
ON CONFLICT (id) DO NOTHING;
