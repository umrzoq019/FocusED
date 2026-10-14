-- ============================================================================
-- FocusED: A-Level Physics (CIE 9702) — Complete Content Seed
-- Part 2: Topics 5-8 (Work/Energy, Deformation, Waves, Superposition)
-- ============================================================================

-- Units (Topics 5-8)
INSERT INTO public.prep_units (id, subject_id, name) VALUES
('unit_alp_energy',        'sub_alevel_phys', 'Work, Energy & Power'),
('unit_alp_deformation',   'sub_alevel_phys', 'Deformation of Solids'),
('unit_alp_waves',         'sub_alevel_phys', 'Waves'),
('unit_alp_superposition', 'sub_alevel_phys', 'Superposition & Interference')
ON CONFLICT (id) DO NOTHING;

-- ═══════════════════════════════════════════════════════════════════
-- TOPIC 5: WORK, ENERGY & POWER — Flashcards
-- ═══════════════════════════════════════════════════════════════════
INSERT INTO public.prep_flashcards (id, unit_id, subject_id, front, back) VALUES
('fc_alp_eng_01', 'unit_alp_energy', 'sub_alevel_phys',
 'Define work done by a force.',
 'The product of the magnitude of the force and the distance moved in the direction of the force: W = Fs cos θ. SI unit: Joule (J = N m = kg m² s⁻²).'),
('fc_alp_eng_02', 'unit_alp_energy', 'sub_alevel_phys',
 'Define the Joule (J).',
 'One joule is the work done when a force of one newton moves its point of application through a distance of one metre in the direction of the force.'),
('fc_alp_eng_03', 'unit_alp_energy', 'sub_alevel_phys',
 'State the principle of conservation of energy.',
 'Energy cannot be created or destroyed; it can only be transformed from one form to another. The total energy in a closed system remains constant.'),
('fc_alp_eng_04', 'unit_alp_energy', 'sub_alevel_phys',
 'Formula for translational kinetic energy and gravitational potential energy near Earth.',
 'Kinetic energy: Ek = ½mv². Gravitational potential energy: Ep = mgh (where g is assumed constant over height h).'),
('fc_alp_eng_05', 'unit_alp_energy', 'sub_alevel_phys',
 'Define power and state its SI unit.',
 'The rate at which work is done, or the rate of transfer of energy: P = W/t = ΔE/t. SI unit: Watt (W = J s⁻¹ = kg m² s⁻³).'),
('fc_alp_eng_06', 'unit_alp_energy', 'sub_alevel_phys',
 'Derive the relationship between power, force, and constant velocity.',
 'P = W/t = (F × s)/t. Since velocity v = s/t, P = Fv (when force and velocity are in the same direction).'),
('fc_alp_eng_07', 'unit_alp_energy', 'sub_alevel_phys',
 'Define efficiency of an energy transfer system.',
 'Efficiency = (useful energy output / total energy input) × 100% or (useful power output / total power input) × 100%. Always ≤ 100% due to dissipative forces.'),
('fc_alp_eng_08', 'unit_alp_energy', 'sub_alevel_phys',
 'What is elastic potential energy (strain energy)?',
 'Energy stored in a body as a result of its deformation: Ep = ½Fx = ½kx² (for a material obeying Hooke''s law). Equals the area under the force-extension graph.'),
('fc_alp_eng_09', 'unit_alp_energy', 'sub_alevel_phys',
 'How does friction affect mechanical energy conservation?',
 'Frictional forces do negative work, converting mechanical energy (Ek + Ep) into thermal energy (internal energy of the surfaces and surrounding air).'),
('fc_alp_eng_10', 'unit_alp_energy', 'sub_alevel_phys',
 'What is the relationship between work done and the area under a force-displacement graph?',
 'Work done = area under the force-displacement graph. For a variable force, W = ∫ F ds.')
ON CONFLICT (id) DO NOTHING;

-- ═══════════════════════════════════════════════════════════════════
-- TOPIC 5: WORK, ENERGY & POWER — Questions
-- ═══════════════════════════════════════════════════════════════════
INSERT INTO public.prep_questions (id, unit_id, question, answer) VALUES
('q_alp_eng_01', 'unit_alp_energy',
 'A sled is pulled across horizontal snow for 50 m by a force of 120 N acting at an angle of 35° above the horizontal. Calculate the work done by the pulling force. [3 marks]',
 '• W = Fs cos θ [1 mark]
• W = 120 × 50 × cos 35° [1 mark]
• W = 6000 × 0.8192 = 4915 J ≈ 4.9 kJ [1 mark]'),
('q_alp_eng_02', 'unit_alp_energy',
 'A 0.45 kg football is kicked vertically upward from ground level with an initial kinetic energy of 180 J. Assuming air resistance is negligible, calculate: (a) the initial speed of the ball, (b) the maximum height reached. [4 marks]',
 '• (a) Ek = ½mv² → 180 = ½(0.45)v² → v² = 180 / 0.225 = 800 → v = 28.3 m s⁻¹ [2 marks]
• (b) Conservation of energy: mgh = Ek → (0.45)(9.81)h = 180 [1 mark]
• h = 180 / 4.4145 = 40.8 m [1 mark]'),
('q_alp_eng_03', 'unit_alp_energy',
 'A car of mass 1400 kg travels up an incline of 1 in 20 (sin θ = 0.050) at a constant speed of 22 m s⁻¹. A resistive force of 450 N opposes the motion. Calculate the power developed by the car engine. [5 marks]',
 '• Component of weight down slope = mg sin θ = 1400 × 9.81 × 0.050 = 686.7 N [2 marks]
• Total forward driving force F = mg sin θ + F_resist = 686.7 + 450 = 1136.7 N [1 mark]
• Power P = Fv [1 mark]
• P = 1136.7 × 22 = 25,007 W ≈ 25.0 kW [1 mark]'),
('q_alp_eng_04', 'unit_alp_energy',
 'An electric pump raises 1.2 m³ of water through a vertical height of 15 m in 60 seconds. The density of water is 1000 kg m⁻³. The electrical power input to the pump is 4.0 kW. Calculate: (a) the mass of water pumped, (b) the useful power output, (c) the efficiency of the pump. [5 marks]',
 '• (a) Mass m = ρV = 1000 × 1.2 = 1200 kg [1 mark]
• (b) Work done = mgh = 1200 × 9.81 × 15 = 176,580 J [1 mark]
• Useful power output = W / t = 176,580 / 60 = 2943 W ≈ 2.94 kW [1 mark]
• (c) Efficiency = (Useful power / Input power) × 100% [1 mark]
• Efficiency = (2943 / 4000) × 100% = 73.6% [1 mark]'),
('q_alp_eng_05', 'unit_alp_energy',
 'A 0.20 kg toy dart is loaded into a spring gun by compressing a spring of force constant k = 400 N m⁻¹ by a distance of 8.0 cm. The dart is fired horizontally from rest. Calculate its launch speed. [4 marks]',
 '• Elastic strain energy stored = ½kx² [1 mark]
• Ee = ½ × 400 × (0.080)² = 200 × 0.0064 = 1.28 J [1 mark]
• Energy converted to kinetic energy: ½mv² = 1.28 J [1 mark]
• ½(0.20)v² = 1.28 → 0.10v² = 1.28 → v² = 12.8 → v = 3.58 m s⁻¹ [1 mark]'),
('q_alp_eng_06', 'unit_alp_energy',
 'A cyclist and bicycle have a combined mass of 85 kg. The cyclist freewheels down a hill of length 120 m sloping at 6.0° to the horizontal. If the speed at the top is 4.0 m s⁻¹ and the speed at the bottom is 14 m s⁻¹, calculate the work done against resistive forces during the descent. [5 marks]',
 '• Vertical height descended h = 120 sin 6.0° = 120 × 0.1045 = 12.54 m [1 mark]
• Initial total energy = mgh + ½mu² = 85 × 9.81 × 12.54 + ½(85)(4.0)² = 10,457 + 680 = 11,137 J [1 mark]
• Final kinetic energy = ½mv² = ½(85)(14)² = 8330 J [1 mark]
• Energy conservation: Initial energy = Final KE + Work against resistance [1 mark]
• Work against friction = 11,137 − 8330 = 2807 J ≈ 2.8 kJ [1 mark]'),
('q_alp_eng_07', 'unit_alp_energy',
 'A crate of mass 50 kg is pushed at constant speed up a 10 m ramp inclined at 30° to the horizontal by a force parallel to the ramp. The coefficient of friction is 0.25. Calculate the work done by the pushing force. [5 marks]',
 '• Normal force N = mg cos 30° = 50 × 9.81 × 0.866 = 424.8 N [1 mark]
• Frictional force f = μN = 0.25 × 424.8 = 106.2 N [1 mark]
• Component of weight down slope = mg sin 30° = 50 × 9.81 × 0.5 = 245.3 N [1 mark]
• Total pushing force F = 245.3 + 106.2 = 351.5 N [1 mark]
• Work done W = F × d = 351.5 × 10 = 3515 J ≈ 3.52 kJ [1 mark]'),
('q_alp_eng_08', 'unit_alp_energy',
 'A crane lifts a 2500 kg container vertically through 18 m in 25 s at constant speed. If the electric motor driving the crane is 80% efficient, calculate the electrical power supplied to the motor. [4 marks]',
 '• Work done lifting container = mgh = 2500 × 9.81 × 18 = 441,450 J [1 mark]
• Useful power output = 441,450 / 25 = 17,658 W = 17.66 kW [1 mark]
• Efficiency = P_out / P_in → 0.80 = 17,658 / P_in [1 mark]
• Electrical power input = 17,658 / 0.80 = 22,073 W ≈ 22.1 kW [1 mark]'),
('q_alp_eng_09', 'unit_alp_energy',
 'A pile driver of mass 600 kg falls from rest through a vertical distance of 2.5 m onto a pile. The pile is driven 0.080 m into the ground. Calculate the average resistance force of the ground on the pile. [4 marks]',
 '• Total vertical distance fallen = 2.5 + 0.080 = 2.58 m [1 mark]
• Total loss of gravitational potential energy = mg(h + d) = 600 × 9.81 × 2.58 = 15,186 J [1 mark]
• Work done against ground resistance = R × d [1 mark]
• 15,186 = R × 0.080 → R = 15,186 / 0.080 = 189,825 N ≈ 1.9 × 10⁵ N (190 kN) [1 mark]'),
('q_alp_eng_10', 'unit_alp_energy',
 'Explain why the maximum theoretical efficiency of any heat engine or practical energy converter cannot reach 100%. [3 marks]',
 '• The Second Law of Thermodynamics dictates that in every real process, some energy is inevitably dissipated as non-useful thermal energy (entropy increases) [1 mark]
• Mechanical friction, air resistance, and electrical resistance convert ordered mechanical or electrical energy into disordered internal energy of molecules [1 mark]
• Useful energy output is therefore always strictly less than the total energy input [1 mark]'),
('q_alp_eng_11', 'unit_alp_energy',
 'A bullet of mass 0.015 kg travelling at 420 m s⁻¹ strikes a wooden block and penetrates a depth of 0.12 m before coming to rest. Using the work-energy theorem, calculate the average stopping force exerted by the wood. [3 marks]',
 '• Initial kinetic energy = ½mv² = ½(0.015)(420)² = 0.0075 × 176,400 = 1323 J [1 mark]
• Work-energy theorem: Work done by stopping force = Loss in kinetic energy [1 mark]
• F × s = 1323 → F × 0.12 = 1323 → F = 1323 / 0.12 = 11,025 N ≈ 11.0 kN [1 mark]'),
('q_alp_eng_12', 'unit_alp_energy',
 'A hydroelectric power station has water falling through a vertical head of 160 m at a volume flow rate of 45 m³ s⁻¹. The overall efficiency of generation is 85%. Calculate the electrical power produced. (Density of water = 1000 kg m⁻³). [4 marks]',
 '• Mass flow rate = ρ × (dV/dt) = 1000 × 45 = 45,000 kg s⁻¹ [1 mark]
• Total input power = (dm/dt) × g × h = 45,000 × 9.81 × 160 [1 mark]
• P_in = 70,632,000 W = 70.63 MW [1 mark]
• Electrical power output = 0.85 × 70.63 MW = 60.0 MW [1 mark]'),
('q_alp_eng_13', 'unit_alp_energy',
 'A 1000 kg rollercoaster carriage is travelling at 5.0 m s⁻¹ at the top of a 30 m high hill. It descends into a valley and climbs a second hill of height 18 m. Calculate its speed at the top of the second hill assuming negligible friction. [4 marks]',
 '• Total mechanical energy at top of 1st hill = mgh₁ + ½mu₁² [1 mark]
• E = 1000 × 9.81 × 30 + ½(1000)(5.0)² = 294,300 + 12,500 = 306,800 J [1 mark]
• At top of 2nd hill: 306,800 = mgh₂ + ½mv₂² = 1000(9.81)(18) + 500v₂² [1 mark]
• 306,800 = 176,580 + 500v₂² → 500v₂² = 130,220 → v₂² = 260.44 → v₂ = 16.1 m s⁻¹ [1 mark]'),
('q_alp_eng_14', 'unit_alp_energy',
 'Show that for a constant power output P, the acceleration a of a vehicle of mass m travelling at speed v is inversely proportional to v. [3 marks]',
 '• Power is given by P = Fv, where F is the driving force [1 mark]
• Therefore F = P / v [1 mark]
• From Newton''s second law, F = ma → ma = P / v → a = P / (mv). Since P and m are constant, a ∝ 1/v [1 mark]'),
('q_alp_eng_15', 'unit_alp_energy',
 'A force F acting on a particle varies with displacement x according to F = 10 + 4x (where F is in newtons and x is in metres). Calculate the work done in moving the particle from x = 0 to x = 5.0 m. [3 marks]',
 '• Work done is the area under the F-x graph (trapezium) or integral ∫(10 + 4x)dx [1 mark]
• W = [10x + 2x²] from 0 to 5.0 [1 mark]
• W = 10(5.0) + 2(5.0)² = 50 + 50 = 100 J [1 mark]'),
('q_alp_eng_16', 'unit_alp_energy',
 'A parachutist of mass 75 kg jumps from an aircraft. After falling 500 m, the parachutist reaches a terminal velocity of 52 m s⁻¹. Calculate the average rate at which energy is dissipated against air resistance at terminal velocity. [3 marks]',
 '• At terminal velocity, net force = 0, so drag force D = weight = mg [1 mark]
• D = 75 × 9.81 = 735.75 N [1 mark]
• Rate of energy dissipation = Power against drag = Fv = 735.75 × 52 = 38,259 W ≈ 38.3 kW [1 mark]'),
('q_alp_eng_17', 'unit_alp_energy',
 'A bow string is drawn back by 0.50 m with an average force that increases linearly from 0 to 160 N. An arrow of mass 0.040 kg is released. If 80% of the stored elastic energy is transferred to the arrow as kinetic energy, calculate the launch speed of the arrow. [4 marks]',
 '• Elastic strain energy stored = area of triangle = ½ × F_max × x = ½ × 160 × 0.50 = 40 J [1 mark]
• Kinetic energy transferred to arrow = 0.80 × 40 = 32 J [1 mark]
• ½mv² = 32 → ½(0.040)v² = 32 [1 mark]
• 0.020v² = 32 → v² = 1600 → v = 40 m s⁻¹ [1 mark]'),
('q_alp_eng_18', 'unit_alp_energy',
 'A wind turbine has blades of length 30 m. Air of density 1.2 kg m⁻³ flows past the turbine at 12 m s⁻¹. (a) Calculate the mass of air passing through the blade area per second. (b) Calculate the total kinetic energy of this air per second. [4 marks]',
 '• (a) Area swept by blades A = πr² = π(30)² = 2827.4 m² [1 mark]
• Mass flow rate dm/dt = ρAv = 1.2 × 2827.4 × 12 = 40,715 kg s⁻¹ [1 mark]
• (b) Kinetic energy per second (power in wind) = ½(dm/dt)v² [1 mark]
• P_wind = ½(40,715)(12)² = 20,357.5 × 144 = 2,931,480 W ≈ 2.93 MW [1 mark]'),
('q_alp_eng_19', 'unit_alp_energy',
 'A student claims that since a satellite in orbit moves at constant speed, no work is done on it by the gravitational force of the Earth. Evaluate this statement. [2 marks]',
 '• The statement is correct [1 mark]
• Work done W = Fs cos θ. For a circular orbit, the gravitational force is perpendicular to the instantaneous velocity (displacement vector) at every point (θ = 90°), so cos 90° = 0 and W = 0 [1 mark]'),
('q_alp_eng_20', 'unit_alp_energy',
 'An elevator of mass 800 kg carrying passengers of total mass 350 kg ascends with an acceleration of 1.2 m s⁻². Calculate the power supplied by the hoisting motor when the speed is 3.5 m s⁻¹. [4 marks]',
 '• Total mass m = 800 + 350 = 1150 kg [½ mark]
• Equation of motion: T − mg = ma → T = m(g + a) [1 mark]
• T = 1150 × (9.81 + 1.2) = 1150 × 11.01 = 12,661.5 N [1½ marks]
• Instantaneous power = Tv = 12,661.5 × 3.5 = 44,315 W ≈ 44.3 kW [1 mark]')
ON CONFLICT (id) DO NOTHING;

-- ═══════════════════════════════════════════════════════════════════
-- TOPIC 6: DEFORMATION OF SOLIDS — Flashcards
-- ═══════════════════════════════════════════════════════════════════
INSERT INTO public.prep_flashcards (id, unit_id, subject_id, front, back) VALUES
('fc_alp_def_01', 'unit_alp_deformation', 'sub_alevel_phys',
 'State Hooke''s Law.',
 'The extension of a spring or wire is directly proportional to the applied tensile force, provided the elastic limit is not exceeded: F = kx (or F = kΔL).'),
('fc_alp_def_02', 'unit_alp_deformation', 'sub_alevel_phys',
 'Define tensile stress (σ).',
 'Force applied per unit cross-sectional area perpendicular to the force: σ = F / A. SI unit: Pascal (Pa = N m⁻²).'),
('fc_alp_def_03', 'unit_alp_deformation', 'sub_alevel_phys',
 'Define tensile strain (ε).',
 'Extension per unit original length: ε = ΔL / L. It is a dimensionless ratio (no units).'),
('fc_alp_def_04', 'unit_alp_deformation', 'sub_alevel_phys',
 'Define Young Modulus (E).',
 'The ratio of tensile stress to tensile strain within the limit of proportionality: E = σ / ε = (F × L) / (A × ΔL). SI unit: Pascal (Pa = N m⁻²).'),
('fc_alp_def_05', 'unit_alp_deformation', 'sub_alevel_phys',
 'Distinguish between elastic deformation and plastic deformation.',
 'Elastic deformation: the material returns to its original shape and length when the deforming force is removed. Plastic deformation: permanent extension remains after the force is removed.'),
('fc_alp_def_06', 'unit_alp_deformation', 'sub_alevel_phys',
 'What is the limit of proportionality vs the elastic limit?',
 'Limit of proportionality: point beyond which stress is no longer proportional to strain (Hooke''s law ceases). Elastic limit: point beyond which the material deforms plastically and will not return to its original length.'),
('fc_alp_def_07', 'unit_alp_deformation', 'sub_alevel_phys',
 'What does the gradient of a stress-strain graph represent?',
 'The Young Modulus (E) of the material in the initial linear elastic region.'),
('fc_alp_def_08', 'unit_alp_deformation', 'sub_alevel_phys',
 'What does the area under a force-extension graph represent?',
 'The work done in deforming the material, which equals the strain energy (elastic potential energy) stored: W = ½Fx for a linear material.'),
('fc_alp_def_09', 'unit_alp_deformation', 'sub_alevel_phys',
 'Distinguish between brittle and ductile materials.',
 'Ductile: undergoes significant plastic deformation before fracturing (e.g. copper, mild steel; can be drawn into wires). Brittle: fractures with very little or no plastic deformation after the elastic limit (e.g. glass, cast iron).'),
('fc_alp_def_10', 'unit_alp_deformation', 'sub_alevel_phys',
 'How do spring constants combine in series and parallel?',
 'In series: 1/k_total = 1/k₁ + 1/k₂ + ... (springs are softer). In parallel: k_total = k₁ + k₂ + ... (springs are stiffer).')
ON CONFLICT (id) DO NOTHING;

-- ═══════════════════════════════════════════════════════════════════
-- TOPIC 6: DEFORMATION OF SOLIDS — Questions
-- ═══════════════════════════════════════════════════════════════════
INSERT INTO public.prep_questions (id, unit_id, question, answer) VALUES
('q_alp_def_01', 'unit_alp_deformation',
 'A steel wire of length 2.4 m and circular cross-section of radius 0.40 mm is stretched by a hanging weight of 80 N. The Young modulus of steel is 2.0 × 10¹¹ Pa. Calculate: (a) the cross-sectional area, (b) the tensile stress, (c) the extension of the wire. [5 marks]',
 '• (a) Area A = πr² = π(0.40 × 10⁻³)² = 5.03 × 10⁻⁷ m² [1 mark]
• (b) Stress σ = F / A = 80 / (5.03 × 10⁻⁷) = 1.59 × 10⁸ Pa [2 marks]
• (c) E = (F × L) / (A × ΔL) → ΔL = (F × L) / (A × E) [1 mark]
• ΔL = (80 × 2.4) / (5.03 × 10⁻⁷ × 2.0 × 10¹¹) = 192 / 1.006 × 10⁵ = 1.91 × 10⁻³ m (1.91 mm) [1 mark]'),
('q_alp_def_02', 'unit_alp_deformation',
 'A spring has an unstretched length of 15.0 cm. When a load of 4.5 N is hung from it, its length becomes 21.0 cm. (a) Calculate the spring constant. (b) Calculate the energy stored in the spring. [4 marks]',
 '• (a) Extension x = 21.0 − 15.0 = 6.0 cm = 0.060 m [1 mark]
• k = F / x = 4.5 / 0.060 = 75 N m⁻¹ [1 mark]
• (b) Elastic strain energy E = ½kx² = ½(75)(0.060)² [1 mark]
• E = ½ × 75 × 0.0036 = 0.135 J [1 mark]'),
('q_alp_def_03', 'unit_alp_deformation',
 'Two identical springs, each of spring constant k = 120 N m⁻¹, are connected (a) in series, (b) in parallel. A 6.0 N load is suspended from each combination. Calculate the extension for each arrangement. [4 marks]',
 '• (a) Series: 1/k_s = 1/120 + 1/120 = 2/120 → k_s = 60 N m⁻¹ [1 mark]
• Extension x_s = F / k_s = 6.0 / 60 = 0.10 m (10 cm) [1 mark]
• (b) Parallel: k_p = 120 + 120 = 240 N m⁻¹ [1 mark]
• Extension x_p = F / k_p = 6.0 / 240 = 0.025 m (2.5 cm) [1 mark]'),
('q_alp_def_04', 'unit_alp_deformation',
 'A copper wire of original length 3.0 m stretches by 2.4 mm under tension. Calculate the tensile strain in the wire and express it as a percentage. [2 marks]',
 '• Strain ε = ΔL / L = (2.4 × 10⁻³) / 3.0 = 8.0 × 10⁻⁴ [1 mark]
• Percentage strain = 8.0 × 10⁻⁴ × 100% = 0.080% [1 mark]'),
('q_alp_def_05', 'unit_alp_deformation',
 'Describe the main features of a stress-strain graph for a typical ductile metal like copper up to its breaking point. [5 marks]',
 '• Straight line from origin up to limit of proportionality: stress ∝ strain (Hooke''s law holds) [1 mark]
• Elastic limit: beyond this point, plastic deformation occurs and the wire does not return to original length [1 mark]
• Yield point: large increase in strain with little or no increase in stress as atomic planes slide [1 mark]
• Ultimate tensile strength (UTS): maximum stress the material can withstand before necking occurs [1 mark]
• Breaking (fracture) point: where the material snaps [1 mark]'),
('q_alp_def_06', 'unit_alp_deformation',
 'A rubber band is stretched and then allowed to contract. Sketch the force-extension graph for loading and unloading, and explain what the enclosed area (hysteresis loop) represents. [4 marks]',
 '• The loading curve is non-linear and lies above the unloading curve [1 mark]
• The unloading curve returns to or near the origin along a lower path [1 mark]
• Area under loading curve = work done in stretching the rubber [1 mark]
• Enclosed area between loading and unloading curves represents mechanical energy dissipated as thermal energy (heat) during the cycle [1 mark]'),
('q_alp_def_07', 'unit_alp_deformation',
 'A wire of diameter 1.2 mm and length 2.0 m snaps when subjected to a tension of 450 N. Calculate the ultimate tensile stress (breaking stress) of the material. [3 marks]',
 '• Radius r = 0.60 mm = 6.0 × 10⁻⁴ m [½ mark]
• Area A = πr² = π(6.0 × 10⁻⁴)² = 1.131 × 10⁻⁶ m² [1 mark]
• Breaking stress σ_break = F / A = 450 / (1.131 × 10⁻⁶) [½ mark]
• σ_break = 3.98 × 10⁸ Pa ≈ 4.0 × 10⁸ Pa (400 MPa) [1 mark]'),
('q_alp_def_08', 'unit_alp_deformation',
 'A cylindrical pillar of concrete of cross-sectional area 0.25 m² and height 4.0 m supports a compressive load of 1.5 × 10⁶ N. Young modulus of concrete = 3.0 × 10¹⁰ Pa. Calculate the decrease in height of the pillar. [4 marks]',
 '• Stress σ = F / A = (1.5 × 10⁶) / 0.25 = 6.0 × 10⁶ Pa [1 mark]
• Strain ε = σ / E = (6.0 × 10⁶) / (3.0 × 10¹⁰) = 2.0 × 10⁻⁴ [1 mark]
• ΔL = ε × L [1 mark]
• ΔL = 2.0 × 10⁻⁴ × 4.0 = 8.0 × 10⁻⁴ m = 0.80 mm [1 mark]'),
('q_alp_def_09', 'unit_alp_deformation',
 'Show that the strain energy stored per unit volume of a material obeying Hooke''s law is given by ½ × stress × strain. [3 marks]',
 '• Strain energy stored in a wire W = ½FΔL [1 mark]
• Volume of the wire V = A × L [½ mark]
• Energy per unit volume = W / V = (½FΔL) / (AL) = ½(F/A)(ΔL/L) [1 mark]
• Since stress σ = F/A and strain ε = ΔL/L, Energy / Volume = ½σε [½ mark]'),
('q_alp_def_10', 'unit_alp_deformation',
 'Explain why glass is classified as a brittle material, using terms such as elastic limit, plastic deformation, and crack propagation. [3 marks]',
 '• Glass obeys Hooke''s law elastically right up to its breaking point without undergoing any plastic deformation [1 mark]
• When subjected to tensile stress, microscopic surface cracks act as stress concentrators [1 mark]
• The stress at the crack tip exceeds the atomic bond strength, causing rapid crack propagation and catastrophic fracture without warning [1 mark]'),
('q_alp_def_11', 'unit_alp_deformation',
 'A wire X has length L and diameter d. A wire Y of the same material has length 2L and diameter 2d. If both wires are subjected to the same tensile force F within their proportional limits, compare their extensions. [4 marks]',
 '• Extension ΔL = (FL) / (AE) where A = πd²/4, so ΔL = (4FL) / (πd²E) [1 mark]
• For wire X: ΔL_X ∝ L / d² [1 mark]
• For wire Y: ΔL_Y ∝ (2L) / (2d)² = 2L / 4d² = ½(L / d²) [1 mark]
• Therefore ΔL_Y = ½ ΔL_X (wire Y extends half as much as wire X) [1 mark]'),
('q_alp_def_12', 'unit_alp_deformation',
 'A 50 kg mass is suspended from two parallel steel wires of length 2.0 m. Wire A has radius 0.50 mm and wire B has radius 0.75 mm. Determine the fraction of the total weight supported by wire A. [4 marks]',
 '• Both wires have the same length L, same Young modulus E, and must undergo the same extension ΔL since they are in parallel [1 mark]
• From ΔL = FL / (AE), F = (EAΔL)/L, so tension is directly proportional to area: F ∝ A = πr² [1 mark]
• A_A / A_B = (r_A / r_B)² = (0.50 / 0.75)² = (2/3)² = 4/9 [1 mark]
• Fraction supported by A = A_A / (A_A + A_B) = 4 / (4 + 9) = 4/13 ≈ 0.308 (30.8%) [1 mark]'),
('q_alp_def_13', 'unit_alp_deformation',
 'A metal wire is loaded beyond its elastic limit to point P and then the load is gradually removed. Explain the appearance of the unloading line on a force-extension graph. [3 marks]',
 '• The unloading line is a straight line parallel to the initial elastic loading line [1 mark]
• This is because unloading represents the recovery of the elastic strain (bonds contract with the original spring constant) [1 mark]
• The line intercepts the extension axis at a positive non-zero value, which represents the permanent plastic deformation [1 mark]'),
('q_alp_def_14', 'unit_alp_deformation',
 'A nylon climbing rope of unstretched length 45 m and diameter 10 mm stretches by 3.2 m when holding a fallen climber of mass 70 kg. Calculate the Young modulus of the nylon. [4 marks]',
 '• Weight F = mg = 70 × 9.81 = 686.7 N [½ mark]
• Radius r = 5.0 × 10⁻³ m → Area A = π(5.0 × 10⁻³)² = 7.854 × 10⁻⁵ m² [1 mark]
• Stress σ = 686.7 / (7.854 × 10⁻⁵) = 8.743 × 10⁶ Pa [1 mark]
• Strain ε = 3.2 / 45 = 0.0711 [½ mark]
• Young modulus E = σ / ε = 8.743 × 10⁶ / 0.0711 = 1.23 × 10⁸ Pa (123 MPa) [1 mark]'),
('q_alp_def_15', 'unit_alp_deformation',
 'A spring of stiffness k = 250 N m⁻¹ is compressed by 0.12 m. It launches a 0.050 kg ball vertically into the air. Calculate the maximum height reached by the ball above the release point. [4 marks]',
 '• Elastic strain energy stored = ½kx² = ½(250)(0.12)² = 125 × 0.0144 = 1.80 J [1 mark]
• By conservation of energy: Elastic PE = Gravitational PE at max height [1 mark]
• mgh = 1.80 J [1 mark]
• (0.050)(9.81)h = 1.80 → 0.4905h = 1.80 → h = 3.67 m [1 mark]'),
('q_alp_def_16', 'unit_alp_deformation',
 'State two reasons why an engineer needs to know both the Young modulus and the tensile strength of an alloy before using it in a bridge truss. [2 marks]',
 '• Young modulus determines the stiffness (how much the truss will flex or deflect under load in the elastic region) [1 mark]
• Tensile strength determines the maximum stress the truss can withstand before catastrophic failure or yielding [1 mark]'),
('q_alp_def_17', 'unit_alp_deformation',
 'A copper wire has Young modulus 1.1 × 10¹¹ Pa. A tensile stress of 8.8 × 10⁷ Pa is applied. Calculate the energy stored per unit volume in the wire. [3 marks]',
 '• Strain ε = σ / E = (8.8 × 10⁷) / (1.1 × 10¹¹) = 8.0 × 10⁻⁴ [1 mark]
• Energy per unit volume = ½ × σ × ε [1 mark]
• Energy / V = ½ × (8.8 × 10⁷) × (8.0 × 10⁻⁴) = 35,200 J m⁻³ (3.52 × 10⁴ J m⁻³) [1 mark]'),
('q_alp_def_18', 'unit_alp_deformation',
 'A composite cable consists of a steel core surrounded by six aluminium strands of equal cross-sectional area. Explain why both materials undergo the same strain when the cable is in tension, and describe how the stresses in the two materials compare. [3 marks]',
 '• Because the strands are clamped together at both ends and have the same initial length, any extension ΔL is identical for both, meaning strain ε = ΔL/L is the same for steel and aluminium [1 mark]
• Stress σ = Eε. Since the Young modulus of steel is greater than that of aluminium (E_steel ≈ 3 × E_aluminium), the stress in the steel core is significantly higher than in the aluminium strands [2 marks]'),
('q_alp_def_19', 'unit_alp_deformation',
 'A force of 15 N produces an extension of 4.0 mm in a wire. Assuming Hooke''s law applies, calculate the work done in extending the wire: (a) from 0 to 4.0 mm, (b) from 4.0 mm to 8.0 mm. [4 marks]',
 '• (a) W₁ = ½Fx = ½ × 15 × (4.0 × 10⁻³) = 0.030 J (30 mJ) [2 marks]
• (b) Spring constant k = 15 / 0.004 = 3750 N m⁻¹ [½ mark]
• Total work to 8.0 mm: W_tot = ½k(x₂)² = ½ × 3750 × (0.008)² = 0.120 J [1 mark]
• Work from 4 to 8 mm = 0.120 − 0.030 = 0.090 J (90 mJ) [½ mark]'),
('q_alp_def_20', 'unit_alp_deformation',
 'In a laboratory experiment to measure the Young modulus of a wire, describe how you would minimize and account for: (a) parallax error in reading extension, (b) thermal expansion of the wire due to room temperature changes. [3 marks]',
 '• (a) Use a travelling microscope or vernier scale aligned directly against a marker on the wire to read extensions, viewing perpendicularly to the scale [1½ marks]
• (b) Use a reference wire of the same material and length suspended from the same support alongside the test wire (Searle''s apparatus), measuring relative extension between the two [1½ marks]')
ON CONFLICT (id) DO NOTHING;

-- ═══════════════════════════════════════════════════════════════════
-- TOPIC 7: WAVES — Flashcards
-- ═══════════════════════════════════════════════════════════════════
INSERT INTO public.prep_flashcards (id, unit_id, subject_id, front, back) VALUES
('fc_alp_wav_01', 'unit_alp_waves', 'sub_alevel_phys',
 'Define a progressive wave.',
 'An oscillation or disturbance that transfers energy and momentum through a medium or vacuum without transferring matter.'),
('fc_alp_wav_02', 'unit_alp_waves', 'sub_alevel_phys',
 'Distinguish between transverse and longitudinal waves.',
 'Transverse: oscillations are perpendicular to the direction of wave propagation / energy transfer (e.g. electromagnetic waves, S-waves). Longitudinal: oscillations are parallel to the direction of wave propagation (e.g. sound waves, P-waves).'),
('fc_alp_wav_03', 'unit_alp_waves', 'sub_alevel_phys',
 'Define wavelength (λ), frequency (f), and period (T).',
 'Wavelength: shortest distance between two points on a wave in phase. Frequency: number of complete oscillations per unit time (Hz). Period: time for one complete oscillation (T = 1/f).'),
('fc_alp_wav_04', 'unit_alp_waves', 'sub_alevel_phys',
 'State the wave equation.',
 'v = fλ, where v is wave speed (m s⁻¹), f is frequency (Hz), and λ is wavelength (m).'),
('fc_alp_wav_05', 'unit_alp_waves', 'sub_alevel_phys',
 'Define wave intensity (I) and state how it relates to amplitude.',
 'Intensity is the power transmitted per unit area perpendicular to the direction of wave propagation: I = P / A. Unit: W m⁻². Intensity is directly proportional to amplitude squared: I ∝ A².'),
('fc_alp_wav_06', 'unit_alp_waves', 'sub_alevel_phys',
 'Define phase difference and state how to calculate it.',
 'The fraction of a cycle by which one oscillation leads or lags another: Δφ = (2πΔx / λ) or (2πΔt / T) radians.'),
('fc_alp_wav_07', 'unit_alp_waves', 'sub_alevel_phys',
 'What is wave polarisation? Why can sound waves not be polarised?',
 'Polarisation is the restriction of transverse wave oscillations to a single plane perpendicular to the direction of propagation. Sound is longitudinal (oscillations are already along the line of propagation) and cannot be polarised.'),
('fc_alp_wav_08', 'unit_alp_waves', 'sub_alevel_phys',
 'State Malus''s Law for plane polarised light passing through an analyser.',
 'I = I₀ cos² θ, where I₀ is the incident intensity of the polarised light, and θ is the angle between the transmission axis of the polariser and the analyser.'),
('fc_alp_wav_09', 'unit_alp_waves', 'sub_alevel_phys',
 'What is the Doppler effect?',
 'The observed change in frequency (or wavelength) of a wave when there is relative motion between the wave source and the observer: f_observed = f_source × v / (v ± v_source).'),
('fc_alp_wav_10', 'unit_alp_waves', 'sub_alevel_phys',
 'List the electromagnetic spectrum in order of increasing frequency.',
 'Radio waves (<10⁹ Hz), Microwaves (10⁹–10¹¹ Hz), Infrared (10¹¹–4×10¹⁴ Hz), Visible light (4×10¹⁴–7.5×10¹⁴ Hz), Ultraviolet (7.5×10¹⁴–10¹⁶ Hz), X-rays (10¹⁶–10¹⁹ Hz), Gamma rays (>10¹⁹ Hz). All travel at c = 3.0 × 10⁸ m s⁻¹ in vacuum.')
ON CONFLICT (id) DO NOTHING;

-- ═══════════════════════════════════════════════════════════════════
-- TOPIC 7: WAVES — Questions
-- ═══════════════════════════════════════════════════════════════════
INSERT INTO public.prep_questions (id, unit_id, question, answer) VALUES
('q_alp_wav_01', 'unit_alp_waves',
 'A radio station transmits at a frequency of 98.5 MHz. Calculate the wavelength of the radio waves in a vacuum. [2 marks]',
 '• c = fλ → λ = c / f [1 mark]
• λ = (3.00 × 10⁸) / (98.5 × 10⁶) = 3.05 m [1 mark]'),
('q_alp_wav_02', 'unit_alp_waves',
 'The amplitude of a sound wave is increased from 1.5 mm to 4.5 mm. Calculate the factor by which the intensity of the sound wave increases. [2 marks]',
 '• Intensity is proportional to amplitude squared: I ∝ A² [1 mark]
• I₂ / I₁ = (A₂ / A₁)² = (4.5 / 1.5)² = (3)² = 9. The intensity increases by a factor of 9 [1 mark]'),
('q_alp_wav_03', 'unit_alp_waves',
 'Two points on a progressive wave of wavelength 0.60 m are separated by a distance of 0.15 m along the direction of propagation. Calculate the phase difference between the oscillations at these two points in: (a) radians, (b) degrees. [3 marks]',
 '• Phase difference Δφ = (2π / λ) × Δx [1 mark]
• (a) Δφ = (2π / 0.60) × 0.15 = 2π / 4 = π/2 rad (1.57 rad) [1 mark]
• (b) Δφ = (π/2) × (180°/π) = 90° [1 mark]'),
('q_alp_wav_04', 'unit_alp_waves',
 'A police car with a siren emitting sound at 800 Hz approaches a stationary observer at a speed of 30 m s⁻¹. Speed of sound in air is 340 m s⁻¹. Calculate the frequency heard by the observer. [3 marks]',
 '• Doppler formula for approaching source: f_obs = f_s × v / (v − v_s) [1 mark]
• f_obs = 800 × 340 / (340 − 30) = 800 × 340 / 310 [1 mark]
• f_obs = 272,000 / 310 = 877 Hz [1 mark]'),
('q_alp_wav_05', 'unit_alp_waves',
 'Unpolarised light of intensity 40 W m⁻² is incident on a Polaroid filter. The transmitted beam then passes through a second filter whose transmission axis is at 60° to the first. Calculate the intensity of the light emerging from: (a) the first filter, (b) the second filter. [4 marks]',
 '• (a) A polariser transmits half the intensity of unpolarised light: I₁ = ½I₀ = ½ × 40 = 20 W m⁻² [2 marks]
• (b) Using Malus''s Law for polarised light: I₂ = I₁ cos² θ [1 mark]
• I₂ = 20 × cos²(60°) = 20 × (0.5)² = 20 × 0.25 = 5.0 W m⁻² [1 mark]'),
('q_alp_wav_06', 'unit_alp_waves',
 'Explain why sound waves can bend around doorways (diffract) easily in a house, while light waves travelling into the same doorway produce sharp shadows. [3 marks]',
 '• Significant diffraction occurs only when the wavelength of the wave is comparable to or larger than the width of the gap [1 mark]
• Sound waves have wavelengths ranging from roughly 0.02 m to 10 m, which is comparable to the doorway width (~0.8 m), causing wide spreading [1 mark]
• Visible light has wavelengths of order 10⁻⁷ m, which is vastly smaller than the doorway, so diffraction is negligibly small, casting sharp shadows [1 mark]'),
('q_alp_wav_07', 'unit_alp_waves',
 'A red star emits light of wavelength 656.3 nm (hydrogen-alpha line). When observed from Earth, this spectral line is shifted to 660.1 nm. (a) State whether the star is approaching or receding. (b) Calculate the radial speed of the star relative to Earth. [4 marks]',
 '• (a) The observed wavelength has increased (redshift), so the star is receding from Earth [1 mark]
• (b) Fractional shift: Δλ / λ = v / c [1 mark]
• Δλ = 660.1 − 656.3 = 3.8 nm [½ mark]
• v = (Δλ / λ) × c = (3.8 / 656.3) × (3.00 × 10⁸) [½ mark]
• v = 0.00579 × 3.00 × 10⁸ = 1.74 × 10⁶ m s⁻¹ (1740 km s⁻¹) [1 mark]'),
('q_alp_wav_08', 'unit_alp_waves',
 'A laser emits a cylindrical beam of light with a diameter of 2.0 mm and a power of 5.0 mW. Calculate: (a) the cross-sectional area of the beam, (b) the intensity of the laser beam. [4 marks]',
 '• (a) Radius r = 1.0 mm = 1.0 × 10⁻³ m [½ mark]
• Area A = πr² = π(1.0 × 10⁻³)² = 3.142 × 10⁻⁶ m² [1½ marks]
• (b) Intensity I = P / A [1 mark]
• I = (5.0 × 10⁻³) / (3.142 × 10⁻⁶) = 1591 W m⁻² ≈ 1.6 × 10³ W m⁻² [1 mark]'),
('q_alp_wav_09', 'unit_alp_waves',
 'Describe an experiment using microwaves to demonstrate the transverse nature of electromagnetic waves by polarisation. [4 marks]',
 '• Set up a microwave transmitter producing polarised microwaves (usually polarised vertically) and place a microwave receiver at a distance connected to a meter [1 mark]
• Rotate the receiver about the axis joining transmitter and receiver; observe that detected signal drops to zero when receiver is rotated by 90° [1 mark]
• Alternatively, place a metal grille (grid of parallel metal rods) between transmitter and receiver [1 mark]
• When rods are parallel to electric field oscillations, electrons move along rods and absorb/reflect the wave (zero transmission); when rods are perpendicular, waves pass freely. Longitudinal waves cannot exhibit this behaviour [1 mark]'),
('q_alp_wav_10', 'unit_alp_waves',
 'A loudspeaker radiates sound uniformly in all directions at a power of 25 W. Assuming no reflections or absorption, calculate the intensity of the sound at a distance of 8.0 m from the speaker. [3 marks]',
 '• The sound spreads over the surface of a sphere of radius r: A = 4πr² [1 mark]
• A = 4π(8.0)² = 4π × 64 = 804.25 m² [1 mark]
• I = P / A = 25 / 804.25 = 0.0311 W m⁻² (31.1 mW m⁻²) [1 mark]'),
('q_alp_wav_11', 'unit_alp_waves',
 'A sinusoidal wave travels to the right along a rope with a speed of 12 m s⁻¹. Its frequency is 4.0 Hz and amplitude is 0.050 m. Write an expression for the displacement y(x, t) and find the displacement at x = 0.75 m when t = 0.10 s (assume y = 0 at x = 0, t = 0). [4 marks]',
 '• Wavelength λ = v / f = 12 / 4.0 = 3.0 m [1 mark]
• Angular frequency ω = 2πf = 8π rad s⁻¹; wave number k = 2π/λ = 2π/3.0 rad m⁻¹ [1 mark]
• General form: y = A sin(ωt − kx) = 0.050 sin(8πt − 2πx/3) [1 mark]
• At x = 0.75 m, t = 0.10 s: angle = 8π(0.10) − 2π(0.75)/3 = 0.8π − 0.5π = 0.3π rad
• y = 0.050 sin(0.3π) = 0.050 × 0.8090 = 0.0405 m (4.05 cm) [1 mark]'),
('q_alp_wav_12', 'unit_alp_waves',
 'State two similarities and two differences between sound waves and light waves. [4 marks]',
 '• Similarities: Both transfer energy without transferring matter; both obey the wave equation v = fλ; both undergo reflection, refraction, and diffraction [2 marks for any two]
• Differences: Sound is longitudinal whereas light is transverse; sound requires a material medium to propagate whereas light can travel through a vacuum; light travels vastly faster (~3×10⁸ m s⁻¹ vs ~340 m s⁻¹ in air); light can be polarised while sound cannot [2 marks for any two]'),
('q_alp_wav_13', 'unit_alp_waves',
 'A boat rocks up and down on sea waves. It takes 4.0 s to rise from its lowest point to its highest point, which are separated vertically by 1.8 m. The crests are 24 m apart. Calculate: (a) the amplitude, (b) the period, (c) the wave speed. [4 marks]',
 '• (a) Amplitude is half the crest-to-trough distance: A = 1.8 / 2 = 0.90 m [1 mark]
• (b) Time from trough to crest is half the period: T = 2 × 4.0 = 8.0 s [1 mark]
• (c) Frequency f = 1 / T = 1 / 8.0 = 0.125 Hz [1 mark]
• Wave speed v = fλ = 0.125 × 24 = 3.0 m s⁻¹ [1 mark]'),
('q_alp_wav_14', 'unit_alp_waves',
 'Explain how Polaroid sunglasses reduce glare from wet roads or water surfaces. [3 marks]',
 '• Light reflected from horizontal surfaces (water, road) undergoes partial or complete horizontal polarisation [1 mark]
• The Polaroid lenses have their transmission axes arranged vertically [1 mark]
• The vertically oriented filter absorbs the horizontally polarised reflected light, eliminating glare while allowing vertically polarised light to pass [1 mark]'),
('q_alp_wav_15', 'unit_alp_waves',
 'An ambulance siren produces a frequency of 650 Hz. As the ambulance speeds away from an observer, the frequency heard is 590 Hz. Calculate the speed of the ambulance. (Speed of sound = 340 m s⁻¹). [4 marks]',
 '• Receding source formula: f_obs = f_s × v / (v + v_s) [1 mark]
• 590 = 650 × 340 / (340 + v_s) [1 mark]
• 590(340 + v_s) = 221,000 → 200,600 + 590v_s = 221,000 [1 mark]
• 590v_s = 20,400 → v_s = 34.6 m s⁻¹ [1 mark]'),
('q_alp_wav_16', 'unit_alp_waves',
 'The critical angle for total internal reflection at a glass-air boundary is 42°. Calculate the speed of light in this glass. [3 marks]',
 '• sin c = 1 / n → n = 1 / sin 42° = 1 / 0.6691 = 1.494 [1 mark]
• Refractive index n = c / v [1 mark]
• v = c / n = (3.00 × 10⁸) / 1.494 = 2.01 × 10⁸ m s⁻¹ [1 mark]'),
('q_alp_wav_17', 'unit_alp_waves',
 'Explain what is meant by continuous spectrum, emission line spectrum, and absorption line spectrum in the context of electromagnetic radiation. [3 marks]',
 '• Continuous spectrum: all wavelengths/frequencies are present without interruption over a broad range (e.g. from hot dense filament or blackbody) [1 mark]
• Emission line spectrum: specific bright discrete wavelengths emitted by excited gas atoms as electrons de-excite to lower energy levels [1 mark]
• Absorption line spectrum: dark lines at specific wavelengths across a continuous spectrum, caused by gas atoms absorbing photons that match energy level transitions [1 mark]'),
('q_alp_wav_18', 'unit_alp_waves',
 'A light beam of wavelength 589 nm in air enters a block of transparent plastic of refractive index 1.55. Calculate: (a) the speed of light in the plastic, (b) the wavelength of the light inside the plastic, (c) the frequency of the light inside the plastic. [4 marks]',
 '• (a) v = c / n = (3.00 × 10⁸) / 1.55 = 1.94 × 10⁸ m s⁻¹ [1 mark]
• (b) λ_medium = λ_air / n = 589 / 1.55 = 380 nm [1 mark]
• (c) Frequency is determined by the source and does not change when crossing boundaries [1 mark]
• f = c / λ_air = (3.00 × 10⁸) / (589 × 10⁻⁹) = 5.09 × 10¹⁴ Hz [1 mark]'),
('q_alp_wav_19', 'unit_alp_waves',
 'Two polarising filters are placed with their transmission axes perpendicular to each other. A third filter is inserted between them with its axis at 45° to both. Explain why light now passes through the system, and calculate the fraction of incident unpolarised light transmitted. [4 marks]',
 '• Without the middle filter, the second filter absorbs 100% of light transmitted by the first (cross-polarised) [1 mark]
• The 45° middle filter resolves the electric field from filter 1 into components along its 45° axis, so some component passes through [1 mark]
• Filter 3 now receives light at 45° to its axis, so another component passes [1 mark]
• Transmission: Unpolarised → Filter 1: ½I₀. Filter 1 → Filter 2: (½I₀) cos² 45° = ¼I₀. Filter 2 → Filter 3: (¼I₀) cos² 45° = ⅛I₀ (12.5% of original intensity) [1 mark]'),
('q_alp_wav_20', 'unit_alp_waves',
 'An ultrasound pulse of frequency 2.5 MHz travels through human soft tissue at 1540 m s⁻¹. Calculate the wavelength of the ultrasound in tissue and explain why higher frequencies provide higher resolution in medical scans. [3 marks]',
 '• λ = v / f = 1540 / (2.5 × 10⁶) = 6.16 × 10⁻⁴ m = 0.616 mm [1 mark]
• Resolution depends on the wavelength: features smaller than roughly one wavelength cannot be resolved due to diffraction [1 mark]
• Higher frequency gives shorter wavelength, enabling finer anatomical structures to be resolved [1 mark]')
ON CONFLICT (id) DO NOTHING;

-- ═══════════════════════════════════════════════════════════════════
-- TOPIC 8: SUPERPOSITION & INTERFERENCE — Flashcards
-- ═══════════════════════════════════════════════════════════════════
INSERT INTO public.prep_flashcards (id, unit_id, subject_id, front, back) VALUES
('fc_alp_sup_01', 'unit_alp_superposition', 'sub_alevel_phys',
 'State the Principle of Superposition.',
 'When two or more waves meet at a point, the resultant displacement is the algebraic sum of the individual displacements of the waves at that point.'),
('fc_alp_sup_02', 'unit_alp_superposition', 'sub_alevel_phys',
 'What is meant by coherent wave sources?',
 'Sources that emit waves with a constant phase difference and the same frequency.'),
('fc_alp_sup_03', 'unit_alp_superposition', 'sub_alevel_phys',
 'Conditions for constructive and destructive interference in terms of path difference.',
 'Constructive: Path difference = nλ (where n = 0, 1, 2...). Waves arrive in phase. Destructive: Path difference = (n + ½)λ. Waves arrive in antiphase (π radians / 180° out of phase).'),
('fc_alp_sup_04', 'unit_alp_superposition', 'sub_alevel_phys',
 'State the Young''s double-slit equation and define each variable.',
 'λ = ax / D, where λ is wavelength (m), a is slit separation (m), x is fringe spacing between adjacent bright fringes (m), and D is distance from slits to screen (m). Valid when a << D.'),
('fc_alp_sup_05', 'unit_alp_superposition', 'sub_alevel_phys',
 'What is a stationary (standing) wave? How does it differ from a progressive wave?',
 'The superposition of two progressive waves of equal frequency and amplitude travelling in opposite directions. Stationary waves store energy rather than transferring it net through space.'),
('fc_alp_sup_06', 'unit_alp_superposition', 'sub_alevel_phys',
 'Define node and antinode on a stationary wave.',
 'Node: a point of zero amplitude (permanent destructive interference). Antinode: a point of maximum amplitude (permanent constructive interference). Distance between adjacent nodes = λ/2.'),
('fc_alp_sup_07', 'unit_alp_superposition', 'sub_alevel_phys',
 'Phase relationship of particles in a stationary wave.',
 'All particles between two adjacent nodes vibrate in phase with each other. Particles on opposite sides of a node vibrate in antiphase (180° / π rad out of phase).'),
('fc_alp_sup_08', 'unit_alp_superposition', 'sub_alevel_phys',
 'State the diffraction grating equation and define each term.',
 'd sin θ = nλ, where d is the grating spacing (distance between adjacent slits, d = 1/N where N is lines per metre), θ is the diffraction angle, n is the order of diffraction (n = 0, 1, 2...), and λ is wavelength.'),
('fc_alp_sup_09', 'unit_alp_superposition', 'sub_alevel_phys',
 'Why does a diffraction grating produce sharper and brighter fringes than a double slit?',
 'A grating has thousands of slits. Multiple-beam interference produces very narrow, sharp principal maxima with zero intensity everywhere else due to destructive interference of non-matching phases.'),
('fc_alp_sup_10', 'unit_alp_superposition', 'sub_alevel_phys',
 'How do you find the maximum number of orders observable from a diffraction grating?',
 'Since sin θ cannot exceed 1, n_max = d / λ (rounded down to the nearest whole integer). The total number of visible maxima = 2n_max + 1 (including the central n=0 maximum).')
ON CONFLICT (id) DO NOTHING;

-- ═══════════════════════════════════════════════════════════════════
-- TOPIC 8: SUPERPOSITION & INTERFERENCE — Questions
-- ═══════════════════════════════════════════════════════════════════
INSERT INTO public.prep_questions (id, unit_id, question, answer) VALUES
('q_alp_sup_01', 'unit_alp_superposition',
 'In a Young''s double-slit experiment, monochromatic light of wavelength 632.8 nm passes through slits separated by 0.25 mm. The interference fringes are viewed on a screen 1.80 m away. Calculate the fringe separation on the screen. [3 marks]',
 '• Formula: x = λD / a [1 mark]
• x = (632.8 × 10⁻⁹ × 1.80) / (0.25 × 10⁻³) [1 mark]
• x = (1.139 × 10⁻⁶) / (2.5 × 10⁻⁴) = 4.56 × 10⁻³ m = 4.56 mm [1 mark]'),
('q_alp_sup_02', 'unit_alp_superposition',
 'A diffraction grating has 500 lines per mm. Light of wavelength 540 nm is incident normally on the grating. Calculate: (a) the grating spacing d, (b) the angle of the second-order maximum. [4 marks]',
 '• (a) d = 1 / N = 1 / (500 × 10³ m⁻¹) = 2.0 × 10⁻⁶ m [1 mark]
• (b) Formula: d sin θ = nλ [1 mark]
• For n = 2: 2.0 × 10⁻⁶ sin θ = 2 × (540 × 10⁻⁹) = 1.08 × 10⁻⁶ [1 mark]
• sin θ = 1.08 × 10⁻⁶ / 2.0 × 10⁻⁶ = 0.540 → θ = sin⁻¹(0.540) = 32.7° [1 mark]'),
('q_alp_sup_03', 'unit_alp_superposition',
 'Calculate the maximum number of spectral orders that can be observed when light of wavelength 600 nm illuminates a grating with 4.0 × 10⁵ lines per metre. [3 marks]',
 '• Grating spacing d = 1 / (4.0 × 10⁵) = 2.50 × 10⁻⁶ m [1 mark]
• d sin θ = nλ → n = (d sin θ) / λ [½ mark]
• For maximum order, sin θ ≤ 1: n_max ≤ d / λ = (2.50 × 10⁻⁶) / (600 × 10⁻⁹) = 4.17 [1 mark]
• Since n must be an integer, n_max = 4 (orders 1, 2, 3, 4 are visible on each side) [½ mark]'),
('q_alp_sup_04', 'unit_alp_superposition',
 'A stationary sound wave is set up in an organ pipe of length 0.85 m open at both ends. Speed of sound in air is 340 m s⁻¹. Calculate: (a) the wavelength of the fundamental mode, (b) the fundamental frequency. [4 marks]',
 '• (a) For a pipe open at both ends, there is an antinode at each end and one node at the centre for the fundamental mode [1 mark]
• Length L = λ / 2 → λ = 2L = 2 × 0.85 = 1.70 m [1 mark]
• (b) Fundamental frequency f₁ = v / λ [1 mark]
• f₁ = 340 / 1.70 = 200 Hz [1 mark]'),
('q_alp_sup_05', 'unit_alp_superposition',
 'In a double-slit experiment, describe the effect on the fringe pattern of: (a) increasing the slit separation a, (b) moving the screen further away (increasing D), (c) replacing red light with blue light. [3 marks]',
 '• (a) Increasing a decreases fringe separation x (fringes become closer together, since x ∝ 1/a) [1 mark]
• (b) Increasing D increases fringe separation x (fringes become wider apart, since x ∝ D) [1 mark]
• (c) Blue light has a shorter wavelength than red light (λ_blue < λ_red), so the fringes become closer together (x decreases) [1 mark]'),
('q_alp_sup_06', 'unit_alp_superposition',
 'A stationary wave is formed on a stretched string of length 1.20 m fixed at both ends. It vibrates with three antinodes (third harmonic). The frequency of vibration is 150 Hz. Calculate: (a) the wavelength, (b) the speed of the progressive waves on the string. [4 marks]',
 '• (a) For 3 antinodes (3 loops), length L = 3(λ/2) = 1.5λ [1 mark]
• 1.20 = 1.5λ → λ = 1.20 / 1.5 = 0.80 m [1 mark]
• (b) Wave speed v = fλ [1 mark]
• v = 150 × 0.80 = 120 m s⁻¹ [1 mark]'),
('q_alp_sup_07', 'unit_alp_superposition',
 'Two coherent microwave transmitters T₁ and T₂ emit waves of wavelength 3.0 cm in phase. A detector placed at point P is 48.0 cm from T₁ and 55.5 cm from T₂. Determine whether constructive or destructive interference occurs at P. [3 marks]',
 '• Path difference = |T₂P − T₁P| = 55.5 − 48.0 = 7.5 cm [1 mark]
• Express path difference in terms of wavelength λ: 7.5 / 3.0 = 2.5 = 2½λ [1 mark]
• Since path difference = (2 + ½)λ, the waves arrive in antiphase (phase difference π rad), producing destructive interference (a minimum signal) [1 mark]'),
('q_alp_sup_08', 'unit_alp_superposition',
 'Explain how a stationary wave is formed by reflection in a resonance tube closed at one end, and state the condition for resonance in terms of tube length L and wavelength λ. [4 marks]',
 '• Sound waves from the tuning fork travel down the tube and reflect from the closed water boundary with a phase change of π radians [1 mark]
• The incident and reflected waves have the same frequency, wavelength, and speed and superpose to form a stationary wave [1 mark]
• The closed end must be a displacement node (air cannot move), while the open end is approximately an antinode [1 mark]
• Resonance occurs when the tube length L = (2n − 1)λ / 4 where n = 1, 2, 3... (i.e. L = λ/4, 3λ/4, 5λ/4...) [1 mark]'),
('q_alp_sup_09', 'unit_alp_superposition',
 'White light is incident normally on a diffraction grating. Describe the appearance of: (a) the central maximum (zero order), (b) the first-order spectrum. [3 marks]',
 '• (a) Central maximum is a sharp white fringe because path difference is zero for all wavelengths, so all colours arrive in phase and combine to form white light [1 mark]
• (b) First-order spectrum is dispersed into a rainbow of colours [1 mark]
• Violet light has the shortest wavelength and diffracts at the smallest angle (closest to center), whereas red light has the longest wavelength and diffracts at the largest angle [1 mark]'),
('q_alp_sup_10', 'unit_alp_superposition',
 'A string clamped at both ends has a fundamental frequency of 110 Hz. Calculate the frequencies of the next two higher harmonics. [2 marks]',
 '• For a string fixed at both ends, all integer harmonics exist: f_n = n × f₁ [1 mark]
• 2nd harmonic: f₂ = 2 × 110 = 220 Hz; 3rd harmonic: f₃ = 3 × 110 = 330 Hz [1 mark]'),
('q_alp_sup_11', 'unit_alp_superposition',
 'In a double-slit experiment, white light is used instead of monochromatic light. Describe the observed fringe pattern. [3 marks]',
 '• Central fringe is pure white with black borders [1 mark]
• The fringes on either side are coloured spectra, with violet on the inside (closest to the central fringe) and red on the outside [1 mark]
• At larger distances from the centre, the different coloured fringes overlap and wash out into uniform white illumination [1 mark]'),
('q_alp_sup_12', 'unit_alp_superposition',
 'A transmission grating produces a second-order line at an angle of 35.0° for a wavelength of 580 nm. At what angle will the second-order line appear if the wavelength is changed to 500 nm? [4 marks]',
 '• From d sin θ = nλ, d = nλ₁ / sin θ₁ [1 mark]
• d = (2 × 580 × 10⁻⁹) / sin 35.0° = (1.16 × 10⁻⁶) / 0.5736 = 2.022 × 10⁻⁶ m [1 mark]
• For λ₂ = 500 nm: sin θ₂ = nλ₂ / d = (2 × 500 × 10⁻⁹) / (2.022 × 10⁻⁶) [1 mark]
• sin θ₂ = 1.000 × 10⁻⁶ / 2.022 × 10⁻⁶ = 0.4945 → θ₂ = sin⁻¹(0.4945) = 29.6° [1 mark]'),
('q_alp_sup_13', 'unit_alp_superposition',
 'Explain why it is impossible to set up an interference pattern using light from two independent filament lamps. [3 marks]',
 '• Interference requires coherent light sources [1 mark]
• Independent filament lamps emit light through random, independent thermal de-excitations of billions of atoms [1 mark]
• The phase of the emitted light changes randomly every ~10⁻⁹ s, so the phase difference between the two lamps fluctuates rapidly, averaging out any interference pattern to uniform brightness [1 mark]'),
('q_alp_sup_14', 'unit_alp_superposition',
 'The distance between the 2nd node and the 6th node in a stationary wave on a string is 48 cm. Calculate: (a) the distance between adjacent nodes, (b) the wavelength of the wave. [3 marks]',
 '• Number of node-to-node intervals between 2nd and 6th node = 6 − 2 = 4 intervals [1 mark]
• Distance between adjacent nodes = 48 / 4 = 12 cm [1 mark]
• Distance between adjacent nodes = λ / 2 → λ = 2 × 12 = 24 cm [1 mark]'),
('q_alp_sup_15', 'unit_alp_superposition',
 'A laser of wavelength 532 nm shines on two narrow slits. The fringe spacing on a screen 2.50 m away is 3.8 mm. Calculate the slit separation a. [3 marks]',
 '• Formula: a = λD / x [1 mark]
• a = (532 × 10⁻⁹ × 2.50) / (3.8 × 10⁻³) [1 mark]
• a = (1.33 × 10⁻⁶) / (3.8 × 10⁻³) = 3.50 × 10⁻⁴ m = 0.35 mm [1 mark]'),
('q_alp_sup_16', 'unit_alp_superposition',
 'A pipe has one open end and one closed end. The fundamental frequency is 165 Hz. If the speed of sound is 330 m s⁻¹, calculate: (a) the length of the pipe, (b) the frequency of the first overtone (next resonant frequency). [4 marks]',
 '• (a) For a closed pipe, fundamental length L = λ / 4 → λ = 4L [1 mark]
• λ = v / f = 330 / 165 = 2.0 m → L = 2.0 / 4 = 0.50 m [1 mark]
• (b) In a pipe closed at one end, only odd harmonics exist (n = 1, 3, 5...) [1 mark]
• First overtone is the 3rd harmonic: f₃ = 3 × f₁ = 3 × 165 = 495 Hz [1 mark]'),
('q_alp_sup_17', 'unit_alp_superposition',
 'State three differences between progressive waves and stationary waves. [3 marks]',
 '• Energy transfer: progressive waves transfer energy in the direction of wave travel; stationary waves store energy without net transfer [1 mark]
• Amplitude: all particles in a progressive wave have the same amplitude; in a stationary wave, amplitude varies from zero at nodes to maximum at antinodes [1 mark]
• Phase: in a progressive wave, phase varies continuously with position; in a stationary wave, all particles between adjacent nodes are in phase, and particles across a node are in antiphase [1 mark]'),
('q_alp_sup_18', 'unit_alp_superposition',
 'A diffraction grating has 600 lines per mm. Light containing two distinct wavelengths, 589.0 nm and 589.6 nm (sodium doublet), is incident normally. Calculate the angular separation between the two first-order lines. [4 marks]',
 '• Grating spacing d = 1 / (600 × 10³) = 1.667 × 10⁻⁶ m [1 mark]
• sin θ₁ = λ₁ / d = (589.0 × 10⁻⁹) / (1.667 × 10⁻⁶) = 0.35339 → θ₁ = 20.693° [1 mark]
• sin θ₂ = λ₂ / d = (589.6 × 10⁻⁹) / (1.667 × 10⁻⁶) = 0.35375 → θ₂ = 20.716° [1 mark]
• Angular separation Δθ = 20.716° − 20.693° = 0.023° (approx 1.4 arcminutes) [1 mark]'),
('q_alp_sup_19', 'unit_alp_superposition',
 'In a double slit experiment, if one of the two slits is covered with an opaque shield, describe what happens to: (a) the interference fringes, (b) the overall pattern on the screen. [3 marks]',
 '• (a) The fine two-slit interference fringes completely disappear [1 mark]
• (b) A single-slit diffraction pattern is observed instead [1 mark]
• The pattern consists of a broad central bright maximum with much lower intensity secondary maxima on either side, instead of regularly spaced sharp fringes [1 mark]'),
('q_alp_sup_20', 'unit_alp_superposition',
 'Explain why the intensity at an antinode in a stationary wave formed by reflection from an imperfect reflector is not strictly zero at the nodes. [3 marks]',
 '• A perfect standing wave requires two counter-propagating waves of identical amplitude [1 mark]
• If the reflector is imperfect, some energy is absorbed or transmitted, so the reflected wave has a smaller amplitude than the incident wave (A_reflected < A_incident) [1 mark]
• At the "nodes", destructive interference is incomplete (resultant amplitude = A_incident − A_reflected > 0), so the node has non-zero amplitude [1 mark]')
ON CONFLICT (id) DO NOTHING;
