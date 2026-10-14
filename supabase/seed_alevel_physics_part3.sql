-- ============================================================================
-- FocusED: A-Level Physics (CIE 9702) — Complete Content Seed
-- Part 3: Topics 9-11 (Electricity, D.C. Circuits, Particle Physics)
-- ============================================================================

-- Units (Topics 9-11)
INSERT INTO public.prep_units (id, subject_id, name) VALUES
('unit_alp_electricity', 'sub_alevel_phys', 'Electricity'),
('unit_alp_circuits',    'sub_alevel_phys', 'D.C. Circuits'),
('unit_alp_particles',   'sub_alevel_phys', 'Particle & Nuclear Physics')
ON CONFLICT (id) DO NOTHING;

-- ═══════════════════════════════════════════════════════════════════
-- TOPIC 9: ELECTRICITY — Flashcards
-- ═══════════════════════════════════════════════════════════════════
INSERT INTO public.prep_flashcards (id, unit_id, subject_id, front, back) VALUES
('fc_alp_elc_01', 'unit_alp_electricity', 'sub_alevel_phys',
 'Define electric current (I) and the Coulomb (C).',
 'Electric current is the rate of flow of electric charge: I = ΔQ / Δt. One coulomb is the charge passing a point when a steady current of one ampere flows for one second: 1 C = 1 A s.'),
('fc_alp_elc_02', 'unit_alp_electricity', 'sub_alevel_phys',
 'State the drift velocity equation and define all symbols.',
 'I = nAvq, where I is current (A), n is number density of free charge carriers (m⁻³), A is cross-sectional area (m²), v is mean drift velocity (m s⁻¹), and q is the elementary charge (1.60 × 10⁻¹⁹ C for electrons).'),
('fc_alp_elc_03', 'unit_alp_electricity', 'sub_alevel_phys',
 'Define potential difference (p.d.) and electromotive force (e.m.f.).',
 'Potential difference: energy transferred from electrical energy to other forms per unit charge (V = W/Q). Electromotive force: energy transferred from chemical/other forms to electrical energy per unit charge by a power source.'),
('fc_alp_elc_04', 'unit_alp_electricity', 'sub_alevel_phys',
 'Define electrical resistance (R) and the Ohm (Ω).',
 'Resistance is the ratio of potential difference across a component to the current flowing through it: R = V / I. 1 Ω = 1 V A⁻¹.'),
('fc_alp_elc_05', 'unit_alp_electricity', 'sub_alevel_phys',
 'State Ohm''s Law.',
 'The current through a metallic conductor is directly proportional to the potential difference across it, provided physical conditions (especially temperature) remain constant.'),
('fc_alp_elc_06', 'unit_alp_electricity', 'sub_alevel_phys',
 'Define electrical resistivity (ρ) and state its unit.',
 'ρ = RA / L, where R is resistance (Ω), A is cross-sectional area (m²), and L is length (m). Unit: Ω m. It is an intrinsic property of the material independent of geometry.'),
('fc_alp_elc_07', 'unit_alp_electricity', 'sub_alevel_phys',
 'Describe the I-V characteristic of a filament lamp and explain why it is non-ohmic.',
 'S-shaped curve symmetric about origin with decreasing gradient at higher voltages. As voltage increases, current increases, raising the filament temperature. Increased lattice vibrations cause more frequent electron collisions, increasing resistance.'),
('fc_alp_elc_08', 'unit_alp_electricity', 'sub_alevel_phys',
 'Describe the I-V characteristic of a semiconductor diode.',
 'In reverse bias: negligible leakage current. In forward bias: virtually zero current until threshold voltage (~0.6 V for silicon), beyond which current increases exponentially with very low dynamic resistance.'),
('fc_alp_elc_09', 'unit_alp_electricity', 'sub_alevel_phys',
 'What is an NTC thermistor and an LDR?',
 'NTC Thermistor (Negative Temperature Coefficient): resistance decreases as temperature rises due to the release of additional charge carriers. LDR (Light Dependent Resistor): resistance decreases as light intensity increases.'),
('fc_alp_elc_10', 'unit_alp_electricity', 'sub_alevel_phys',
 'State the formulas for electric power (P).',
 'P = IV = I²R = V² / R. Energy transferred W = Pt = IVt.')
ON CONFLICT (id) DO NOTHING;

-- ═══════════════════════════════════════════════════════════════════
-- TOPIC 9: ELECTRICITY — Questions
-- ═══════════════════════════════════════════════════════════════════
INSERT INTO public.prep_questions (id, unit_id, question, answer) VALUES
('q_alp_elc_01', 'unit_alp_electricity',
 'A copper wire of diameter 1.4 mm carries a current of 3.5 A. The free electron density of copper is 8.5 × 10²⁸ m⁻³. Calculate the mean drift velocity of the electrons. (Elementary charge e = 1.60 × 10⁻¹⁹ C). [4 marks]',
 '• Radius r = 0.70 mm = 7.0 × 10⁻⁴ m [½ mark]
• Area A = πr² = π(7.0 × 10⁻⁴)² = 1.539 × 10⁻⁶ m² [1 mark]
• Formula: I = nAve → v = I / (nAe) [1 mark]
• v = 3.5 / (8.5 × 10²⁸ × 1.539 × 10⁻⁶ × 1.60 × 10⁻¹⁹) [½ mark]
• v = 3.5 / 20,930 = 1.67 × 10⁻⁴ m s⁻¹ (approx 0.17 mm s⁻¹) [1 mark]'),
('q_alp_elc_02', 'unit_alp_electricity',
 'Distinguish clearly between electromotive force (e.m.f.) and potential difference (p.d.) in terms of energy transfers. [3 marks]',
 '• Both are measured in volts (joules per coulomb) [1 mark]
• e.m.f. is the energy converted from other forms (e.g. chemical in a battery, mechanical in a generator) into electrical energy per unit charge [1 mark]
• p.d. is the electrical energy converted into other forms (e.g. thermal, light, sound) per unit charge as charge flows through a component [1 mark]'),
('q_alp_elc_03', 'unit_alp_electricity',
 'A 12 V car battery delivers a steady current of 45 A for 8.0 seconds to start the engine. Calculate: (a) the total charge that passes through the starter motor, (b) the total energy transferred by the battery. [3 marks]',
 '• (a) Q = It = 45 × 8.0 = 360 C [1 mark]
• (b) W = QV or W = VIt [1 mark]
• W = 12 × 360 = 4320 J = 4.32 kJ [1 mark]'),
('q_alp_elc_04', 'unit_alp_electricity',
 'A heating element made of nichrome wire has a power rating of 1200 W when connected to a 230 V mains supply. Calculate: (a) the resistance of the element, (b) the current flowing through it. [3 marks]',
 '• (a) P = V² / R → R = V² / P [1 mark]
• R = 230² / 1200 = 52,900 / 1200 = 44.1 Ω [1 mark]
• (b) I = P / V = 1200 / 230 = 5.22 A [1 mark]'),
('q_alp_elc_05', 'unit_alp_electricity',
 'A uniform resistance wire of length 1.80 m and diameter 0.35 mm has a resistance of 9.20 Ω. Calculate the resistivity of the material. [4 marks]',
 '• Radius r = 0.175 mm = 1.75 × 10⁻⁴ m [½ mark]
• Area A = πr² = π(1.75 × 10⁻⁴)² = 9.621 × 10⁻⁸ m² [1 mark]
• Formula: ρ = RA / L [1 mark]
• ρ = (9.20 × 9.621 × 10⁻⁸) / 1.80 = 8.851 × 10⁻⁷ / 1.80 [½ mark]
• ρ = 4.92 × 10⁻⁷ Ω m [1 mark]'),
('q_alp_elc_06', 'unit_alp_electricity',
 'Explain in terms of lattice ions and conduction electrons why the electrical resistance of a metallic conductor increases when its temperature increases. [3 marks]',
 '• In a metal, current is carried by free conduction electrons moving through a lattice of positive metal ions [1 mark]
• As temperature increases, the lattice ions gain thermal energy and vibrate with greater amplitude [1 mark]
• The moving electrons collide more frequently with the vibrating ions, increasing resistance to drift and decreasing drift velocity for a given p.d. [1 mark]'),
('q_alp_elc_07', 'unit_alp_electricity',
 'Explain why the resistance of an intrinsic semiconductor (e.g. thermistor) decreases when its temperature rises, in contrast to a metal. [3 marks]',
 '• In a semiconductor, conduction electrons are normally held in valence bonds [1 mark]
• Increasing temperature provides sufficient thermal energy to break valence bonds, promoting electrons into the conduction band [1 mark]
• The number density of charge carriers n increases exponentially with temperature, outweighing the minor effect of increased lattice collisions, so resistance falls sharply [1 mark]'),
('q_alp_elc_08', 'unit_alp_electricity',
 'A light-dependent resistor (LDR) has a resistance of 12 kΩ in dim light and 800 Ω in bright sunlight. Explain what causes this change in resistance at the atomic level. [3 marks]',
 '• Incident photons of light are absorbed by the semiconductor material [1 mark]
• If the photon energy exceeds the bandgap energy, electrons are excited from the valence band into the conduction band (generating electron-hole pairs) [1 mark]
• The number density of mobile charge carriers n increases with light intensity, dramatically increasing electrical conductivity and lowering resistance [1 mark]'),
('q_alp_elc_09', 'unit_alp_electricity',
 'A cylindrical wire has resistance R. It is stretched uniformly so that its length increases by 10% while its volume remains constant. Calculate the new resistance of the wire in terms of R. [4 marks]',
 '• New length L'' = 1.10L [1 mark]
• Since volume V = AL is constant: A''L'' = AL → A'' = AL / 1.10L = A / 1.10 [1 mark]
• R'' = ρL'' / A'' = ρ(1.10L) / (A / 1.10) = 1.10² (ρL / A) [1 mark]
• R'' = 1.21R (the resistance increases by 21%) [1 mark]'),
('q_alp_elc_10', 'unit_alp_electricity',
 'A lightning strike transfers a total charge of 25 C between a cloud and ground in a duration of 1.5 ms. The potential difference is 1.2 × 10⁸ V. Calculate: (a) the average current during the discharge, (b) the total electrical energy released. [3 marks]',
 '• (a) I = Q / t = 25 / (1.5 × 10⁻³) = 16,667 A ≈ 16.7 kA [1½ marks]
• (b) W = QV = 25 × (1.2 × 10⁸) = 3.0 × 10⁹ J = 3.0 GJ [1½ marks]'),
('q_alp_elc_11', 'unit_alp_electricity',
 'Sketch the I-V characteristic for a filament lamp. Explain the shape of the graph with reference to Ohm''s law. [4 marks]',
 '• Graph passes through origin (0,0) and is symmetric in 1st and 3rd quadrants [1 mark]
• At small V: initial straight line (conforms to Ohm''s law at constant room temp) [1 mark]
• As |V| increases: curve bends toward the voltage axis (gradient dI/dV decreases) [1 mark]
• Because higher current raises temperature, increasing resistance (R = V/I increases), showing it does not obey Ohm''s law [1 mark]'),
('q_alp_elc_12', 'unit_alp_electricity',
 'An electric kettle connected to a 240 V supply takes 3.0 minutes to heat 1.5 kg of water from 20°C to 100°C. The specific heat capacity of water is 4200 J kg⁻¹ K⁻¹. Assuming 90% efficiency, calculate the current drawn by the kettle. [4 marks]',
 '• Heat energy required = mcΔT = 1.5 × 4200 × (100 − 20) = 1.5 × 4200 × 80 = 504,000 J [1 mark]
• Total electrical energy input = 504,000 / 0.90 = 560,000 J [1 mark]
• Time in seconds = 3.0 × 60 = 180 s → Electrical power P = 560,000 / 180 = 3111 W [1 mark]
• Current I = P / V = 3111 / 240 = 13.0 A [1 mark]'),
('q_alp_elc_13', 'unit_alp_electricity',
 'A wire of resistance 6.0 Ω is cut into three equal pieces, which are then connected in parallel. Calculate the equivalent resistance of the combination. [3 marks]',
 '• Each piece has length L/3, so resistance of each piece R₁ = 6.0 / 3 = 2.0 Ω [1 mark]
• Three 2.0 Ω resistors in parallel: 1/R_eq = 1/2.0 + 1/2.0 + 1/2.0 = 3/2.0 [1 mark]
• R_eq = 2.0 / 3 = 0.67 Ω [1 mark]'),
('q_alp_elc_14', 'unit_alp_electricity',
 'Explain what is meant by superconductivity, and state two practical applications of superconducting electromagnets. [3 marks]',
 '• Superconductivity is the phenomenon where certain materials exhibit exactly zero electrical resistance when cooled below a critical transition temperature (Tc) [1 mark]
• Applications: Strong magnetic fields in MRI body scanners [1 mark]
• Particle accelerators (e.g. Large Hadron Collider beam steering) or Maglev trains [1 mark]'),
('q_alp_elc_15', 'unit_alp_electricity',
 'Two wires A and B are made of the same metal. Wire A has twice the length and half the diameter of wire B. If the current through both wires is the same, calculate the ratio of the mean drift velocities v_A / v_B. [3 marks]',
 '• Formula: I = nAvq → v = I / (nAq) [1 mark]
• Since I, n, and q are identical for both wires: v ∝ 1/A = 1/d² (independent of length) [1 mark]
• d_A = ½d_B → A_A = ¼A_B → v_A / v_B = A_B / A_A = 4. The drift velocity in A is 4 times that in B [1 mark]'),
('q_alp_elc_16', 'unit_alp_electricity',
 'A diode has a reverse saturation leakage current of 1.0 μA. In forward bias, it requires 0.65 V to conduct a current of 25 mA. Calculate the resistance of the diode in: (a) reverse bias at 5.0 V, (b) forward bias at 0.65 V. [3 marks]',
 '• (a) In reverse bias: R_rev = V / I = 5.0 / (1.0 × 10⁻⁶) = 5.0 × 10⁶ Ω = 5.0 MΩ [1½ marks]
• (b) In forward bias: R_fwd = V / I = 0.65 / (25 × 10⁻³) = 26 Ω [1½ marks]'),
('q_alp_elc_17', 'unit_alp_electricity',
 'A 100 W incandescent bulb and a 12 W LED bulb both produce the same luminous flux (light output). Explain why the LED bulb is significantly more energy efficient. [3 marks]',
 '• The incandescent bulb produces light by heating a tungsten filament to ~2500°C, so >90% of electrical energy is dissipated as non-useful thermal infrared radiation [1 mark]
• The LED produces light via direct electron-hole recombination across a semiconductor bandgap, with direct photon emission [1 mark]
• Very little energy is wasted as heat, achieving the same useful light output with only 12% of the input power [1 mark]'),
('q_alp_elc_18', 'unit_alp_electricity',
 'Calculate the number of conduction electrons that pass through the cross-section of a 60 W, 240 V lamp per minute. (e = 1.60 × 10⁻¹⁹ C). [4 marks]',
 '• Current I = P / V = 60 / 240 = 0.25 A [1 mark]
• Charge in 60 s: Q = It = 0.25 × 60 = 15 C [1 mark]
• Number of electrons N = Q / e [1 mark]
• N = 15 / (1.60 × 10⁻¹⁹) = 9.38 × 10¹⁹ electrons [1 mark]'),
('q_alp_elc_19', 'unit_alp_electricity',
 'A high-voltage transmission line delivers 20 MW of electrical power at 400 kV over a distance of 80 km. The cable has total resistance 4.0 Ω. (a) Calculate the current in the cable. (b) Calculate the power loss in the cable. (c) Explain why electricity is transmitted at high voltage. [4 marks]',
 '• (a) I = P / V = (20 × 10⁶) / (400 × 10³) = 50 A [1 mark]
• (b) Power loss P_loss = I²R = (50)² × 4.0 = 2500 × 4.0 = 10,000 W = 10 kW (0.05% loss) [1 mark]
• (c) For a given transmission power P = IV, higher voltage means much lower current [1 mark]
• Since Joule heating losses depend on I²R, reducing current by a factor of k reduces power losses by k², dramatically improving efficiency [1 mark]'),
('q_alp_elc_20', 'unit_alp_electricity',
 'The resistance of a platinum resistance thermometer is 100.0 Ω at 0°C and 138.5 Ω at 100°C. Assuming linear variation of resistance with temperature, calculate the temperature when the resistance is 115.4 Ω. [3 marks]',
 '• Rate of change of resistance = (138.5 − 100.0) / 100 = 0.385 Ω °C⁻¹ [1 mark]
• Resistance increase ΔR = 115.4 − 100.0 = 15.4 Ω [1 mark]
• Temperature T = ΔR / 0.385 = 15.4 / 0.385 = 40.0°C [1 mark]')
ON CONFLICT (id) DO NOTHING;

-- ═══════════════════════════════════════════════════════════════════
-- TOPIC 10: D.C. CIRCUITS — Flashcards
-- ═══════════════════════════════════════════════════════════════════
INSERT INTO public.prep_flashcards (id, unit_id, subject_id, front, back) VALUES
('fc_alp_ckt_01', 'unit_alp_circuits', 'sub_alevel_phys',
 'State Kirchhoff''s First Law and the physical law it represents.',
 'The algebraic sum of currents entering any junction in a circuit is zero (Σ I_in = Σ I_out). It is a consequence of the Conservation of Electric Charge.'),
('fc_alp_ckt_02', 'unit_alp_circuits', 'sub_alevel_phys',
 'State Kirchhoff''s Second Law and the physical law it represents.',
 'In any closed loop in a circuit, the sum of e.m.f.s is equal to the sum of the potential differences (Σ E = Σ IR). It is a consequence of the Conservation of Energy.'),
('fc_alp_ckt_03', 'unit_alp_circuits', 'sub_alevel_phys',
 'State the formulas for combining resistors in series and parallel.',
 'In series: R_total = R₁ + R₂ + R₃ + ... In parallel: 1/R_total = 1/R₁ + 1/R₂ + 1/R₃ + ...'),
('fc_alp_ckt_04', 'unit_alp_circuits', 'sub_alevel_phys',
 'Define internal resistance (r) of a cell.',
 'The resistance to electric current inside the cell/power source itself, causing a loss of potential difference (lost volts = Ir) when current is drawn.'),
('fc_alp_ckt_05', 'unit_alp_circuits', 'sub_alevel_phys',
 'State the equation relating e.m.f. (E), terminal p.d. (V), current (I), and internal resistance (r).',
 'E = V + Ir = I(R + r), where V = IR is the terminal potential difference across the external load R, and Ir represents the "lost volts".'),
('fc_alp_ckt_06', 'unit_alp_circuits', 'sub_alevel_phys',
 'How do you determine E and r from a graph of terminal p.d. (V) against current (I)?',
 'From V = E − Ir: The graph is a straight line with negative gradient. y-intercept = e.m.f. (E), and gradient = −r (magnitude of slope gives internal resistance).'),
('fc_alp_ckt_07', 'unit_alp_circuits', 'sub_alevel_phys',
 'State the potential divider equation.',
 'V_out = V_in × (R₂ / (R₁ + R₂)), where V_out is the p.d. taken across resistor R₂.'),
('fc_alp_ckt_08', 'unit_alp_circuits', 'sub_alevel_phys',
 'What is a potentiometer and why is it superior to a voltmeter for measuring e.m.f.?',
 'A continuously variable potential divider using a uniform resistance wire and sliding contact. At the null balance point, NO current is drawn from the test cell, so there are zero lost volts and the true e.m.f. is measured.'),
('fc_alp_ckt_09', 'unit_alp_circuits', 'sub_alevel_phys',
 'How does a potential divider circuit with a thermistor respond to a rise in temperature?',
 'If the thermistor is R₁ (top resistor) and fixed resistor is R₂ (output taken across R₂): as temperature rises, thermistor resistance drops, so R₂ forms a larger fraction of total resistance and V_out increases.'),
('fc_alp_ckt_10', 'unit_alp_circuits', 'sub_alevel_phys',
 'What is maximum power transfer theorem for a D.C. source?',
 'Maximum power is delivered to the external load when the load resistance equals the internal resistance of the source (R_load = r).')
ON CONFLICT (id) DO NOTHING;

-- ═══════════════════════════════════════════════════════════════════
-- TOPIC 10: D.C. CIRCUITS — Questions
-- ═══════════════════════════════════════════════════════════════════
INSERT INTO public.prep_questions (id, unit_id, question, answer) VALUES
('q_alp_ckt_01', 'unit_alp_circuits',
 'A cell of e.m.f. 6.0 V and internal resistance 0.80 Ω is connected across an external resistor of 4.2 Ω. Calculate: (a) the current in the circuit, (b) the terminal potential difference, (c) the lost volts inside the cell. [4 marks]',
 '• (a) Total resistance R_tot = R + r = 4.2 + 0.80 = 5.0 Ω [1 mark]
• Current I = E / R_tot = 6.0 / 5.0 = 1.20 A [1 mark]
• (b) Terminal p.d. V = IR = 1.20 × 4.2 = 5.04 V [1 mark]
• (c) Lost volts = Ir = 1.20 × 0.80 = 0.96 V (note: 5.04 + 0.96 = 6.00 V) [1 mark]'),
('q_alp_ckt_02', 'unit_alp_circuits',
 'In a potential divider circuit, a 12.0 V power supply is connected across a fixed 4.0 kΩ resistor in series with an LDR. When light shines on the LDR, its resistance is 2.0 kΩ. Calculate the output voltage taken across the LDR. [3 marks]',
 '• Formula: V_out = V_in × (R_LDR / (R_fixed + R_LDR)) [1 mark]
• V_out = 12.0 × (2.0 / (4.0 + 2.0)) = 12.0 × (2.0 / 6.0) [1 mark]
• V_out = 12.0 × (1/3) = 4.0 V [1 mark]'),
('q_alp_ckt_03', 'unit_alp_circuits',
 'When a cell is connected to an external load of 3.0 Ω, the current is 1.5 A. When connected to an external load of 8.0 Ω, the current is 0.75 A. Calculate the e.m.f. E and the internal resistance r of the cell. [5 marks]',
 '• Using E = I(R + r): [1 mark]
• Case 1: E = 1.5(3.0 + r) = 4.5 + 1.5r ... (1) [1 mark]
• Case 2: E = 0.75(8.0 + r) = 6.0 + 0.75r ... (2) [1 mark]
• Equating (1) and (2): 4.5 + 1.5r = 6.0 + 0.75r → 0.75r = 1.5 → r = 2.0 Ω [1 mark]
• Substitute into (1): E = 4.5 + 1.5(2.0) = 4.5 + 3.0 = 7.5 V [1 mark]'),
('q_alp_ckt_04', 'unit_alp_circuits',
 'Three resistors of 6.0 Ω, 12.0 Ω, and 4.0 Ω are connected in parallel. This parallel combination is connected in series with a 5.0 Ω resistor and a 14.0 V battery of negligible internal resistance. Calculate the current through the 12.0 Ω resistor. [5 marks]',
 '• Parallel combination: 1/R_p = 1/6.0 + 1/12.0 + 1/4.0 = 2/12 + 1/12 + 3/12 = 6/12 → R_p = 2.0 Ω [2 marks]
• Total circuit resistance = R_p + 5.0 = 2.0 + 5.0 = 7.0 Ω [1 mark]
• Total current from battery I = V / R_tot = 14.0 / 7.0 = 2.0 A [½ mark]
• Potential difference across parallel block V_p = I × R_p = 2.0 × 2.0 = 4.0 V [½ mark]
• Current through 12.0 Ω resistor = V_p / 12.0 = 4.0 / 12.0 = 0.33 A [1 mark]'),
('q_alp_ckt_05', 'unit_alp_circuits',
 'A potentiometer wire AB of length 1.00 m has a resistance of 5.0 Ω. It is connected in series with a 2.0 V driver cell of negligible internal resistance. A standard cell of e.m.f. 1.40 V gives a balance length of 70.0 cm. An unknown cell gives a balance length of 55.0 cm. Calculate the e.m.f. of the unknown cell. [3 marks]',
 '• In a potentiometer, e.m.f. is directly proportional to balance length: E ∝ L [1 mark]
• E_unknown / E_standard = L_unknown / L_standard [1 mark]
• E_unknown = 1.40 × (55.0 / 70.0) = 1.40 × 0.7857 = 1.10 V [1 mark]'),
('q_alp_ckt_06', 'unit_alp_circuits',
 'Explain why connecting a high-resistance voltmeter directly across a high-resistance circuit can cause a significant loading effect (error in measurement). [3 marks]',
 '• An ideal voltmeter has infinite resistance and draws zero current [1 mark]
• A real voltmeter has finite resistance R_v. When placed in parallel with a circuit resistor R, the effective resistance becomes R_eq = (R × R_v) / (R + R_v) < R [1 mark]
• If R is comparable to R_v, the circuit resistance drops significantly, reducing the actual p.d. being measured [1 mark]'),
('q_alp_ckt_07', 'unit_alp_circuits',
 'A battery has e.m.f. 9.0 V and internal resistance 1.5 Ω. Calculate: (a) the short-circuit current, (b) the maximum power that can be delivered to an external load resistor. [4 marks]',
 '• (a) Short circuit means R_load = 0: I_sc = E / r = 9.0 / 1.5 = 6.0 A [2 marks]
• (b) Maximum power occurs when R_load = r = 1.5 Ω [1 mark]
• P_max = I²R = (E / (2r))² × r = E² / (4r) = 9.0² / (4 × 1.5) = 81 / 6.0 = 13.5 W [1 mark]'),
('q_alp_ckt_08', 'unit_alp_circuits',
 'Use Kirchhoff''s laws to find the currents I₁, I₂, and I₃ in a two-loop circuit where Loop 1 has E₁ = 6.0 V and R₁ = 2.0 Ω, Loop 2 has E₂ = 4.0 V and R₂ = 3.0 Ω, and they share a central branch with R₃ = 4.0 Ω. [6 marks]',
 '• Junction rule: I₁ + I₂ = I₃ [1 mark]
• Loop 1: 6.0 − 2.0I₁ − 4.0I₃ = 0 → 6.0 = 2.0I₁ + 4.0(I₁ + I₂) = 6.0I₁ + 4.0I₂ ... (1) [2 marks]
• Loop 2: 4.0 − 3.0I₂ − 4.0I₃ = 0 → 4.0 = 3.0I₂ + 4.0(I₁ + I₂) = 4.0I₁ + 7.0I₂ ... (2) [2 marks]
• From (1): 3.0 = 3.0I₁ + 2.0I₂ → I₁ = (3.0 − 2.0I₂) / 3.0
• Substitute into (2): 4.0 = 4.0(1 − 0.667I₂) + 7.0I₂ = 4.0 − 2.667I₂ + 7.0I₂ → 4.333I₂ = 0 → I₂ = 0 A
• I₁ = 1.0 A, I₂ = 0.0 A, I₃ = 1.0 A [1 mark]'),
('q_alp_ckt_09', 'unit_alp_circuits',
 'A sensor circuit uses a 9.0 V supply, an NTC thermistor, and a 1.2 kΩ resistor in series to sound an alarm when temperature drops. The alarm triggers when V_out exceeds 6.0 V. Should the alarm be connected across the thermistor or the fixed resistor? Justify your answer. [4 marks]',
 '• As temperature drops, the resistance of an NTC thermistor increases [1 mark]
• In a potential divider, the p.d. across a component is proportional to its resistance [1 mark]
• To make V_out increase as temperature drops, the output MUST be taken across the thermistor [1 mark]
• At the trigger point: 6.0 = 9.0 × (R_th / (R_th + 1200)) → R_th = 2.4 kΩ [1 mark]'),
('q_alp_ckt_10', 'unit_alp_circuits',
 'A voltmeter connected across the terminals of a cell reads 1.54 V on open circuit and drops to 1.35 V when a 4.5 Ω resistor is connected. Calculate the internal resistance of the cell. [3 marks]',
 '• Open circuit reading is the e.m.f.: E = 1.54 V [1 mark]
• Terminal p.d. V = 1.35 V across R = 4.5 Ω → Current I = V / R = 1.35 / 4.5 = 0.30 A [1 mark]
• Lost volts = E − V = 1.54 − 1.35 = 0.19 V = Ir → r = 0.19 / 0.30 = 0.63 Ω [1 mark]'),
('q_alp_ckt_11', 'unit_alp_circuits',
 'State two advantages of using a potential divider instead of a simple variable resistor (rheostat) to control the voltage applied to a low-voltage lamp. [2 marks]',
 '• A potential divider can adjust the voltage continuously all the way down to zero (from 0 V to V_supply) [1 mark]
• A rheostat in series can only reduce the voltage to a non-zero minimum determined by the ratio of rheostat resistance to lamp resistance [1 mark]'),
('q_alp_ckt_12', 'unit_alp_circuits',
 'Five identical 10 Ω resistors are available. Draw a circuit diagram or describe the arrangement needed to produce an overall equivalent resistance of 15 Ω. [3 marks]',
 '• Connect two 10 Ω resistors in parallel → R_p1 = 5.0 Ω [1 mark]
• Connect another pair of 10 Ω resistors in parallel → R_p2 = 5.0 Ω [1 mark]
• Connect R_p1, R_p2, and the remaining 10 Ω resistor all in series: 5.0 + 5.0 + 10.0 = 20 Ω (incorrect)
• Correct combination: Connect two 10 Ω resistors in parallel (5.0 Ω) in series with a single 10 Ω resistor = 5.0 + 10.0 = 15.0 Ω (using 3 resistors) [1 mark]'),
('q_alp_ckt_13', 'unit_alp_circuits',
 'Explain why Kirchhoff''s second law is equivalent to the conservation of energy. [3 marks]',
 '• The e.m.f. represents electrical energy supplied per coulomb of charge by sources around a complete loop [1 mark]
• The p.d. (IR) terms represent electrical energy converted into other forms per coulomb of charge across components [1 mark]
• Since a charge returning to its starting point must have the same electrical potential energy, total energy gained = total energy lost, hence Σ E = Σ IR [1 mark]'),
('q_alp_ckt_14', 'unit_alp_circuits',
 'A 24 V power supply drives a circuit with two branches in parallel. Branch 1 has two 8.0 Ω resistors in series. Branch 2 has a 6.0 Ω resistor in series with a 12.0 Ω resistor. Calculate the potential difference between the midpoints of the two branches. [4 marks]',
 '• Branch 1 midpoint p.d. (between the two equal 8.0 Ω resistors) = ½ × 24 = 12.0 V [1 mark]
• Branch 2: total R = 6.0 + 12.0 = 18.0 Ω [1 mark]
• p.d. across the 6.0 Ω resistor = 24 × (6.0 / 18.0) = 24 × (1/3) = 8.0 V [1 mark]
• Potential difference between midpoints = |12.0 − 8.0| = 4.0 V [1 mark]'),
('q_alp_ckt_15', 'unit_alp_circuits',
 'A car headlamp requires 12 V and draws 4.5 A. If the battery internal resistance is 0.080 Ω, calculate the percentage of total electrical energy dissipated inside the battery itself. [4 marks]',
 '• Terminal p.d. V = 12 V, current I = 4.5 A [½ mark]
• Lost volts inside battery = Ir = 4.5 × 0.080 = 0.36 V [1 mark]
• Total e.m.f. E = V + Ir = 12 + 0.36 = 12.36 V [1 mark]
• Power dissipated in battery = I²r = (4.5)² × 0.080 = 1.62 W [½ mark]
• Total power produced = EI = 12.36 × 4.5 = 55.62 W [½ mark]
• Percentage wasted = (1.62 / 55.62) × 100% = 2.91% [½ mark]'),
('q_alp_ckt_16', 'unit_alp_circuits',
 'Explain how a Wheatstone bridge circuit can be used to measure an unknown resistance with high precision. [3 marks]',
 '• The bridge consists of four resistors arranged in two parallel branches with a sensitive galvanometer connected across their midpoints [1 mark]
• One known resistor is adjusted until the galvanometer reads zero (null condition: bridge is balanced) [1 mark]
• At balance, R₁/R₂ = R₃/R_unknown → R_unknown = R₃(R₂/R₁). Because no current flows through the detector at balance, lead resistance and meter calibration errors are eliminated [1 mark]'),
('q_alp_ckt_17', 'unit_alp_circuits',
 'A student plots a graph of terminal p.d. V against current I for a solar cell. The line intersects the V-axis at 3.6 V and the I-axis at 1.8 A. Determine: (a) the e.m.f., (b) the internal resistance. [3 marks]',
 '• (a) The V-axis intercept (when I = 0) gives the open-circuit e.m.f. E = 3.6 V [1 mark]
• (b) From V = E − Ir, gradient = −r [1 mark]
• Slope magnitude r = ΔV / ΔI = 3.6 / 1.8 = 2.0 Ω [1 mark]'),
('q_alp_ckt_18', 'unit_alp_circuits',
 'Two identical cells, each of e.m.f. 1.5 V and internal resistance 0.40 Ω, are connected in: (a) series, (b) parallel across a 3.0 Ω resistor. Calculate the current through the resistor in each case. [4 marks]',
 '• (a) Series: E_tot = 1.5 + 1.5 = 3.0 V; r_tot = 0.40 + 0.40 = 0.80 Ω [1 mark]
• I_series = 3.0 / (3.0 + 0.80) = 3.0 / 3.80 = 0.789 A ≈ 0.79 A [1 mark]
• (b) Parallel: E_tot = 1.5 V; r_tot = 0.40 / 2 = 0.20 Ω [1 mark]
• I_parallel = 1.5 / (3.0 + 0.20) = 1.5 / 3.20 = 0.469 A ≈ 0.47 A [1 mark]'),
('q_alp_ckt_19', 'unit_alp_circuits',
 'In a potential divider, explain why the output voltage under load is always lower than the open-circuit output voltage. [3 marks]',
 '• On open circuit, no current is drawn from the output terminals, so V_out = V_in × (R₂ / (R₁ + R₂)) [1 mark]
• When an external load resistor R_L is connected across R₂, the effective lower resistance becomes the parallel combination R_parallel = (R₂ × R_L)/(R₂ + R_L) < R₂ [1 mark]
• Since R_parallel is smaller than R₂, it drops a smaller fraction of the input voltage, causing V_out to decrease [1 mark]'),
('q_alp_ckt_20', 'unit_alp_circuits',
 'A light sensor circuit is designed to turn on a garden light when it becomes dark. The circuit uses an operational amplifier comparator with reference voltage 4.5 V, connected to a potential divider with a 10 kΩ resistor in series with an LDR. Explain how the circuit works. [4 marks]',
 '• In daylight, the LDR has very low resistance (e.g. 500 Ω) compared to the 10 kΩ fixed resistor [1 mark]
• As darkness falls, the LDR resistance rises significantly (e.g. to 50 kΩ) [1 mark]
• If the LDR is the lower component, the voltage across it rises as ambient light fades [1 mark]
• When this voltage exceeds the 4.5 V reference voltage, the comparator output switches HIGH, activating a transistor or relay to switch on the lamp [1 mark]')
ON CONFLICT (id) DO NOTHING;

-- ═══════════════════════════════════════════════════════════════════
-- TOPIC 11: PARTICLE & NUCLEAR PHYSICS — Flashcards
-- ═══════════════════════════════════════════════════════════════════
INSERT INTO public.prep_flashcards (id, unit_id, subject_id, front, back) VALUES
('fc_alp_nuc_01', 'unit_alp_particles', 'sub_alevel_phys',
 'What are the constituent particles of the atom and their properties?',
 'Proton: mass ~1 u, charge +1e. Neutron: mass ~1 u, charge 0. Electron: mass ~1/1836 u, charge -1e. Protons and neutrons form the dense nucleus, surrounded by electrons in orbitals.'),
('fc_alp_nuc_02', 'unit_alp_particles', 'sub_alevel_phys',
 'Define isotopes.',
 'Nuclei of the same chemical element with the same number of protons (same atomic number Z) but different numbers of neutrons (different mass number A).'),
('fc_alp_nuc_03', 'unit_alp_particles', 'sub_alevel_phys',
 'What is a fundamental particle? Give examples.',
 'A particle that has no internal structure and cannot be broken down into smaller components. Examples: Quarks (up, down, etc.) and Leptons (electron, muon, neutrino).'),
('fc_alp_nuc_04', 'unit_alp_particles', 'sub_alevel_phys',
 'What is a hadron? Distinguish between baryons and mesons.',
 'A hadron is a composite particle made of quarks that experiences the strong nuclear force. Baryons are made of 3 quarks (e.g. proton = uud, neutron = udd). Mesons are made of 1 quark and 1 antiquark (e.g. pion, kaon).'),
('fc_alp_nuc_05', 'unit_alp_particles', 'sub_alevel_phys',
 'What are the charges of the up, down, and strange quarks?',
 'Up quark (u): +2/3 e. Down quark (d): -1/3 e. Strange quark (s): -1/3 e. Antiquarks have opposite charges (ū = -2/3 e, d̄ = +1/3 e).'),
('fc_alp_nuc_06', 'unit_alp_particles', 'sub_alevel_phys',
 'What occurs at the quark level during beta-minus (β⁻) decay?',
 'A down quark inside a neutron converts into an up quark via the weak interaction: d → u + e⁻ + ν̄_e (emitting an electron and an electron antineutrino). The neutron becomes a proton.'),
('fc_alp_nuc_07', 'unit_alp_particles', 'sub_alevel_phys',
 'What occurs at the quark level during beta-plus (β⁺) decay?',
 'An up quark inside a proton converts into a down quark via the weak interaction: u → d + e⁺ + ν_e (emitting a positron and an electron neutrino). The proton becomes a neutron.'),
('fc_alp_nuc_08', 'unit_alp_particles', 'sub_alevel_phys',
 'List the 4 fundamental forces of nature in order of relative strength.',
 '1. Strong Nuclear Force (relative strength 1, range ~10⁻¹⁵ m). 2. Electromagnetic Force (~10⁻², infinite range). 3. Weak Nuclear Force (~10⁻⁶, range ~10⁻¹⁸ m). 4. Gravitational Force (~10⁻³⁸, infinite range).'),
('fc_alp_nuc_09', 'unit_alp_particles', 'sub_alevel_phys',
 'Define mass defect (Δm) and binding energy (E_b).',
 'Mass defect: the difference between the total mass of the separated individual nucleons and the bound mass of the nucleus. Binding energy: minimum energy required to completely separate all nucleons in a nucleus to infinity (E_b = Δm c²).'),
('fc_alp_nuc_10', 'unit_alp_particles', 'sub_alevel_phys',
 'Explain why energy is released in nuclear fission and nuclear fusion.',
 'Both processes result in daughter nuclei with a higher binding energy per nucleon than the reactants. Iron-56 (⁵⁶Fe) has the highest binding energy per nucleon (~8.8 MeV). Fusing lighter nuclei or splitting heavy nuclei moves products closer to ⁵⁶Fe, releasing mass-energy.')
ON CONFLICT (id) DO NOTHING;

-- ═══════════════════════════════════════════════════════════════════
-- TOPIC 11: PARTICLE & NUCLEAR PHYSICS — Questions
-- ═══════════════════════════════════════════════════════════════════
INSERT INTO public.prep_questions (id, unit_id, question, answer) VALUES
('q_alp_nuc_01', 'unit_alp_particles',
 'Show that the charge of a proton is +1e and the charge of a neutron is 0 by using their quark compositions. [2 marks]',
 '• Proton composition is uud: Charge = (+⅔e) + (+⅔e) + (−⅓e) = +1e [1 mark]
• Neutron composition is udd: Charge = (+⅔e) + (−⅓e) + (−⅓e) = 0 [1 mark]'),
('q_alp_nuc_02', 'unit_alp_particles',
 'Write the complete nuclear decay equation for the beta-minus decay of Carbon-14 (¹⁴₆C) into Nitrogen-14, explicitly including all emitted particles. [3 marks]',
 '• ¹⁴₆C → ¹⁴₇N + ⁰₋₁e + ν̄_e [2 marks]
• Conservation check: nucleon numbers: 14 = 14 + 0 + 0; proton numbers: 6 = 7 + (−1) + 0 [½ mark]
• Emits an electron antineutrino (ν̄_e) to conserve lepton number [½ mark]'),
('q_alp_nuc_03', 'unit_alp_particles',
 'The mass of a helium-4 nucleus (⁴₂He) is 4.0015 u. The mass of a free proton is 1.00728 u and that of a free neutron is 1.00866 u. (1 u = 931.5 MeV/c²). Calculate: (a) the mass defect of the nucleus in u, (b) the total binding energy in MeV, (c) the binding energy per nucleon. [5 marks]',
 '• (a) Total mass of constituents = 2(1.00728) + 2(1.00866) = 2.01456 + 2.01732 = 4.03188 u [1 mark]
• Mass defect Δm = 4.03188 − 4.00150 = 0.03038 u [1 mark]
• (b) Total binding energy = 0.03038 × 931.5 MeV = 28.30 MeV [1 mark]
• (c) Binding energy per nucleon = Total BE / Mass number A [1 mark]
• BE / A = 28.30 / 4 = 7.08 MeV per nucleon [1 mark]'),
('q_alp_nuc_04', 'unit_alp_particles',
 'State which fundamental interaction (force) is responsible for: (a) beta decay, (b) holding nucleons together inside an atomic nucleus, (c) electron orbiting a nucleus, (d) holding the solar system in orbit. [4 marks]',
 '• (a) Beta decay: Weak nuclear interaction [1 mark]
• (b) Holding nucleons together: Strong nuclear interaction (residual strong force) [1 mark]
• (c) Electron orbital: Electromagnetic interaction [1 mark]
• (d) Solar system orbit: Gravitational interaction [1 mark]'),
('q_alp_nuc_05', 'unit_alp_particles',
 'Explain why an antineutrino must be emitted in beta-minus decay in terms of the conservation of lepton number. [3 marks]',
 '• Before decay: the neutron is a baryon (lepton number L = 0) [1 mark]
• After decay: the proton is a baryon (L = 0), and the beta-particle is an electron which is a lepton (L = +1) [1 mark]
• For lepton number to be conserved (initial L = final L), an antilepton with L = −1 must be produced; this is the electron antineutrino (ν̄_e) [1 mark]'),
('q_alp_nuc_06', 'unit_alp_particles',
 'A radioactive isotope has a half-life of 4.5 hours. A sample initially has an activity of 640 Bq. Calculate: (a) the decay constant λ, (b) the activity of the sample after 18 hours. [4 marks]',
 '• (a) Decay constant λ = ln(2) / t_½ = 0.69315 / (4.5 × 3600 s) = 4.28 × 10⁻⁵ s⁻¹ (or 0.154 h⁻¹) [2 marks]
• (b) Number of half-lives elapsed n = 18 / 4.5 = 4 half-lives [1 mark]
• Activity A = A₀ × (½)⁴ = 640 × (1/16) = 40 Bq [1 mark]'),
('q_alp_nuc_07', 'unit_alp_particles',
 'In a nuclear fission reaction, a Uranium-235 nucleus absorbs a thermal neutron and splits according to: ²³⁵₉₂U + ¹₀n → ¹⁴¹₅₆Ba + ⁹²₃₆Kr + x ¹₀n. Determine the number x of released neutrons. [3 marks]',
 '• Conservation of nucleon number: 235 + 1 = 141 + 92 + x(1) [1 mark]
• 236 = 233 + x [1 mark]
• x = 236 − 233 = 3 neutrons [1 mark]'),
('q_alp_nuc_08', 'unit_alp_particles',
 'Explain why high temperatures and high pressures are required to achieve nuclear fusion in a tokamak reactor or the core of a star. [4 marks]',
 '• Nuclei to be fused (e.g. deuterium and tritium) are both positively charged [1 mark]
• As they approach, they experience a formidable electrostatic repulsive force (Coulomb barrier) [1 mark]
• High temperature gives nuclei high kinetic energy (speed) to overcome this electrostatic repulsion and approach within ~10⁻¹⁵ m [1 mark]
• High pressure/density ensures a sufficiently high collision frequency for fusion reactions to sustain energy output [1 mark]'),
('q_alp_nuc_09', 'unit_alp_particles',
 'A stationary pion (π⁺) with mass 139.6 MeV/c² decays into an antimuon (μ⁺) with mass 105.7 MeV/c² and a muon neutrino (ν_μ, mass ≈ 0). Calculate the total kinetic energy released in this decay. [3 marks]',
 '• Mass defect in energy units ΔE = m_pion − (m_muon + m_neutrino) [1 mark]
• ΔE = 139.6 − (105.7 + 0) = 33.9 MeV [1 mark]
• By conservation of mass-energy, the mass defect is converted entirely into the kinetic energy of the products: KE_tot = 33.9 MeV [1 mark]'),
('q_alp_nuc_10', 'unit_alp_particles',
 'Describe the nature, charge, mass, penetrating power, and ionising ability of alpha (α), beta-minus (β⁻), and gamma (γ) radiation. [6 marks]',
 '• Alpha (α): Helium-4 nucleus (2p, 2n); charge +2e; mass 4 u; very high ionising power; low penetration (stopped by a sheet of paper or 5 cm of air) [2 marks]
• Beta-minus (β⁻): Fast-moving electron; charge −1e; mass 1/1836 u; moderate ionising power; moderate penetration (stopped by 3–5 mm of aluminium) [2 marks]
• Gamma (γ): High-energy electromagnetic photon; charge 0; rest mass 0; low ionising power; very high penetration (attenuated by several cm of lead or concrete) [2 marks]'),
('q_alp_nuc_11', 'unit_alp_particles',
 'A sample of Radon-222 gas contains 4.0 × 10¹² radioactive nuclei. The decay constant λ is 2.1 × 10⁻⁶ s⁻¹. Calculate the initial activity of the sample. [2 marks]',
 '• Activity A = λN [1 mark]
• A = (2.1 × 10⁻⁶ s⁻¹) × (4.0 × 10¹²) = 8.4 × 10⁶ Bq = 8.4 MBq [1 mark]'),
('q_alp_nuc_12', 'unit_alp_particles',
 'Sketch a graph of binding energy per nucleon against nucleon number A. Mark on the graph the position of Iron-56 (⁵⁶Fe), and explain how the graph accounts for energy release in fission and fusion. [5 marks]',
 '• Graph starts at low values for light nuclei (H-2 ~ 1.1 MeV), rises steeply to a sharp peak at A ≈ 56 (Fe-56, ~8.8 MeV per nucleon), and gently decreases for heavy nuclei (U-238 ~ 7.6 MeV) [2 marks]
• Peak at Fe-56 represents the most stable nucleus [1 mark]
• Fusion of light nuclei (A < 56) moves up the steep curve toward Fe-56, causing a large increase in binding energy per nucleon and releasing massive energy [1 mark]
• Fission of heavy nuclei (A > 56) splits large nuclei into two intermediate nuclei closer to the peak, also increasing binding energy per nucleon and releasing energy [1 mark]'),
('q_alp_nuc_13', 'unit_alp_particles',
 'Classify the following particles as either a baryon, meson, or lepton: (a) proton, (b) electron, (c) pion, (d) neutron, (e) muon, (f) kaon. [3 marks]',
 '• Baryons: (a) proton, (d) neutron [1 mark]
• Mesons: (c) pion, (f) kaon [1 mark]
• Leptons: (b) electron, (e) muon [1 mark]'),
('q_alp_nuc_14', 'unit_alp_particles',
 'A positron and an electron undergo mutual annihilation at rest, producing two identical gamma-ray photons. Calculate the frequency of each photon. (Electron mass m_e = 9.11 × 10⁻³¹ kg, Planck constant h = 6.63 × 10⁻³⁴ J s). [4 marks]',
 '• Rest energy of each particle E = m_e c² = (9.11 × 10⁻³¹)(3.00 × 10⁸)² = 8.199 × 10⁻¹⁴ J [1 mark]
• By conservation of momentum (initial p = 0), two identical photons are emitted in opposite directions, each carrying the energy of one particle: E_photon = 8.199 × 10⁻¹⁴ J [1 mark]
• E = hf → f = E / h [1 mark]
• f = (8.199 × 10⁻¹⁴) / (6.63 × 10⁻³⁴) = 1.24 × 10²⁰ Hz [1 mark]'),
('q_alp_nuc_15', 'unit_alp_particles',
 'State the law of conservation of baryon number and check whether the following proposed reaction is allowed: p + p → p + n + π⁺. [3 marks]',
 '• Baryon number B is conserved in all fundamental interactions (quarks have B = +⅓, antiquarks B = −⅓) [1 mark]
• Left side: proton (B = +1) + proton (B = +1) → Total B = +2 [1 mark]
• Right side: proton (+1) + neutron (+1) + pion (meson, B = 0) → Total B = +2. The reaction is allowed [1 mark]'),
('q_alp_nuc_16', 'unit_alp_particles',
 'Explain why Rutherford''s alpha particle scattering experiment provided evidence for a nuclear model of the atom rather than Thomson''s "plum pudding" model. [4 marks]',
 '• Most alpha particles passed straight through the gold foil with little or no deflection, proving that the atom is mostly empty space [1 mark]
• A small fraction (~1 in 8000) was deflected through large angles (>90°, backscattered) [1 mark]
• Under the plum pudding model, positive charge was diffuse and could not exert sufficient electrostatic force to turn an alpha particle back [1 mark]
• This proved the positive charge and most of the mass must be concentrated in a tiny, dense central core (the nucleus) [1 mark]'),
('q_alp_nuc_17', 'unit_alp_particles',
 'Calculate the approximate radius of a Gold-197 (¹⁹⁷₇₉Au) nucleus using the empirical formula R = r₀ A^(1/3), where r₀ = 1.2 × 10⁻¹⁵ m. [2 marks]',
 '• A = 197 → A^(1/3) = (197)^(1/3) = 5.819 [1 mark]
• R = (1.2 × 10⁻¹⁵) × 5.819 = 6.98 × 10⁻¹⁵ m ≈ 7.0 fm [1 mark]'),
('q_alp_nuc_18', 'unit_alp_particles',
 'A radioactive tracer with a half-life of 6.0 hours is injected into a patient. The initial count rate is 1200 counts per second. Calculate the time taken for the activity to fall to 75 counts per second. [3 marks]',
 '• Ratio A / A₀ = 75 / 1200 = 1/16 [1 mark]
• (½)ⁿ = 1/16 = (½)⁴ → n = 4 half-lives [1 mark]
• Total time elapsed t = 4 × 6.0 = 24 hours [1 mark]'),
('q_alp_nuc_19', 'unit_alp_particles',
 'Explain what is meant by the range and exchange particle (gauge boson) of a fundamental force, and name the exchange particles for the electromagnetic and weak interactions. [4 marks]',
 '• A fundamental force is mediated by the continuous exchange of virtual gauge bosons between interacting particles [1 mark]
• The range of the force is inversely related to the mass of the exchange boson (massless bosons produce infinite range) [1 mark]
• Electromagnetic interaction: virtual photon (γ) [1 mark]
• Weak interaction: W⁺, W⁻, and Z⁰ bosons [1 mark]'),
('q_alp_nuc_20', 'unit_alp_particles',
 'A nuclear power reactor produces 900 MW of electrical output at an efficiency of 32%. Each U-235 fission releases 200 MeV of energy. Calculate the mass of U-235 consumed per day. (1 eV = 1.60 × 10⁻¹⁹ J, molar mass of U-235 = 235 g mol⁻¹, N_A = 6.02 × 10²³ mol⁻¹). [5 marks]',
 '• Total thermal power required = 900 MW / 0.32 = 2812.5 MW = 2.8125 × 10⁹ J s⁻¹ [1 mark]
• Energy per fission = 200 × 10⁶ × 1.60 × 10⁻¹⁹ = 3.20 × 10⁻¹¹ J [1 mark]
• Number of fissions per second = 2.8125 × 10⁹ / 3.20 × 10⁻¹¹ = 8.789 × 10¹⁹ fissions s⁻¹ [1 mark]
• Total fissions per day (86,400 s) = 8.789 × 10¹⁹ × 86,400 = 7.594 × 10²⁴ fissions [1 mark]
• Mass = (7.594 × 10²⁴ / 6.02 × 10²³) × 0.235 kg = 12.61 × 0.235 = 2.96 kg of U-235 per day [1 mark]')
ON CONFLICT (id) DO NOTHING;
