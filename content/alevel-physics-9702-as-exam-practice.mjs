// Cambridge 9702 Physics AS units 1 to 11: a second lesson per unit focused on exam technique.
// Paper 2 style structured questions with mark-by-mark schemes, and Paper 3 practical skills
// (measurements, uncertainties, graphs, evaluating methods). Numbers recomputed with g = 9.81 m s⁻².
const unit = (id, ord, slug, name, topic, lesson, questions, cards) => ({ id, ord, slug, name, lessonTitle: `Exam practice: ${topic}`, lesson, questions, cards });

export const PHYSICS_9702_AS_EXAM_PRACTICE_PACK = {
    subjectId: 'sub_alevel_phys',
    idPrefix: 'focused-9702as-exam',
    // After each unit's main lesson (sort order 1).
    lessonSortOrder: 20000,
    summary: 'Cambridge 9702 Physics AS units 1 to 11 had one lesson each. Add an exam-practice lesson with Paper 2 structured questions, Paper 3 practical skills and mark schemes, plus worked questions and flashcards.',
    units: [
        unit('unit_alp_quantities', 1, 'quantities', '1. Physical quantities and units', 'physical quantities and uncertainties', `# Exam practice: physical quantities and uncertainties

## Worked example 1 — uncertainty in g from a pendulum [5 marks]
A student measures a pendulum of length L = 0.800 ± 0.002 m. The time for 20 oscillations is 35.8 ± 0.2 s. Calculate g = 4π²L/T² with its absolute uncertainty.

Worked solution
- T = 35.8 ÷ 20 = 1.79 s [1]
- g = 4π² × 0.800 ÷ 1.79² = 9.86 m s⁻² [1]
- Percentage uncertainties: L 0.25%, T 0.56% [1]
- g has 0.25% + 2 × 0.56% = 1.4% [1]
- g = 9.9 ± 0.1 m s⁻² (absolute uncertainty to 1 significant figure, value to the same decimal place) [1]

## Worked example 2 — density of a cube [4 marks]
A cube has mass 25.0 ± 0.1 g and side 2.00 ± 0.02 cm. Find its density and uncertainty.

Worked solution
- ρ = 25.0 ÷ 2.00³ = 3.13 g cm⁻³ [1]
- Percentage uncertainty in mass 0.4%; in side 1% [1]
- Volume uncertainty 3 × 1% = 3%, so ρ has 3.4% [1]
- ρ = 3.1 ± 0.1 g cm⁻³ [1]

## Practical skills (Paper 3)
- Timing many oscillations reduces the percentage uncertainty in the period.
- Record raw readings to the precision of the instrument: metre rule to 1 mm, micrometer to 0.01 mm, stopwatch readings to 0.1 s when reaction time dominates.
- Repeat and average readings; the uncertainty can be taken as half the range.
- Vectors at right angles: 3.0 N and 4.0 N give a resultant 5.0 N at 53° to the 3.0 N force.`, [
            ['L = 0.800 ± 0.002 m and 20 oscillations take 35.8 ± 0.2 s. Find g = 4π²L/T² with its uncertainty.', 'T = 1.79 s, g = 9.86 m s⁻². Percentage uncertainty = 0.25% + 2 × 0.56% = 1.4%, so g = 9.9 ± 0.1 m s⁻².'],
            ['A cube has mass 25.0 ± 0.1 g and side 2.00 ± 0.02 cm. Find its density with uncertainty.', 'ρ = 25.0 ÷ 8.00 = 3.13 g cm⁻³. Uncertainty = 0.4% + 3 × 1% = 3.4%, so ρ = 3.1 ± 0.1 g cm⁻³.'],
            ['Find the resultant of forces of 3.0 N and 4.0 N at right angles.', '√(3.0² + 4.0²) = 5.0 N, at tan⁻¹(4.0/3.0) = 53° to the 3.0 N force.'],
            ['Why does timing 20 oscillations give a more reliable period than timing one?', 'The reaction-time uncertainty (about 0.2 s) is spread over 20 periods, so the percentage uncertainty in the period is 20 times smaller.'],
        ], [
            ['Percentage uncertainty of a product or quotient', 'Add the percentage uncertainties of the quantities.'],
            ['Percentage uncertainty of xⁿ', 'n times the percentage uncertainty of x.'],
            ['Stating a result', 'Uncertainty to 1 (or 2) significant figures; value to the same decimal place.'],
        ]),
        unit('unit_alp_kinematics', 2, 'kinematics', '2. Kinematics', 'kinematics', `# Exam practice: kinematics

## Worked example 1 — throw from a cliff [5 marks]
A ball is thrown vertically upwards at 15 m s⁻¹ from the top of a 20 m cliff. Air resistance is negligible. Find the maximum height above the cliff and the time until it hits the ground below.

Worked solution
- At the top v = 0: h = u²/2g = 15² ÷ (2 × 9.81) = 11.5 m [2]
- Taking up as positive: −20 = 15t − 4.905t² [1]
- Solving the quadratic: t = 4.06 s (the negative root is rejected) [1]
- Impact velocity v = 15 − 9.81 × 4.06 = −24.8 m s⁻¹, so 24.8 m s⁻¹ downwards [1]

## Worked example 2 — measuring g with light gates [4 marks]
Describe how to determine g using a falling card and light gates.

Worked solution
- Drop a card of measured length through two light gates a measured distance h apart [1].
- The timer records the time the card blocks each gate, giving u and v = length ÷ time [1].
- Use v² = u² + 2gh, or plot v² against h for several separations [1].
- The gradient is 2g; repeat each reading and average [1].

## Examiner points
- Choose a sign convention and state it; most errors come from mixing signs for displacement and acceleration.
- The area under a velocity–time graph is displacement; the gradient is acceleration.
- In projectile motion, the horizontal velocity is constant and the vertical acceleration is g.`, [
            ['A ball is thrown up at 15 m s⁻¹ from a 20 m cliff. How high above the cliff does it rise?', 'v² = u² − 2gh at the top, so h = 15² ÷ (2 × 9.81) = 11.5 m.'],
            ['How long does that ball take to reach the ground below the cliff?', 'With up positive: −20 = 15t − 4.905t². The positive root is t = 4.06 s.'],
            ['Describe how light gates can be used to find g.', 'Drop a card of known length through two gates a distance h apart; the timer gives speeds u and v. Using v² = u² + 2gh, a graph of v² against h has gradient 2g.'],
            ['A velocity–time graph is a straight line from 0 to 12 m s⁻¹ in 4.0 s. Find the acceleration and the distance.', 'Acceleration = gradient = 12 ÷ 4.0 = 3.0 m s⁻². Distance = area = ½ × 4.0 × 12 = 24 m.'],
        ], [
            ['Displacement from a v–t graph', 'The area under the graph.'],
            ['Projectile motion', 'Horizontal velocity constant; vertical acceleration g downwards.'],
            ['Sign convention', 'Choose one direction as positive and apply it to s, u, v and a.'],
        ]),
        unit('unit_alp_dynamics', 3, 'dynamics', '3. Dynamics', 'dynamics', `# Exam practice: dynamics

## Worked example 1 — collision [5 marks]
A 2.0 kg trolley moving at 3.0 m s⁻¹ hits a stationary 1.0 kg trolley and they stick together. Find the common speed and the kinetic energy lost.

Worked solution
- Momentum before = 2.0 × 3.0 = 6.0 kg m s⁻¹ [1]
- v = 6.0 ÷ 3.0 = 2.0 m s⁻¹ [1]
- KE before = ½ × 2.0 × 3.0² = 9.0 J [1]
- KE after = ½ × 3.0 × 2.0² = 6.0 J [1]
- 3.0 J lost, so the collision is inelastic [1]

## Worked example 2 — terminal velocity [4 marks]
Describe and explain the motion of a ball bearing released in oil.

Worked solution
- At first the drag is zero, so weight minus upthrust gives a resultant force and the ball accelerates [1].
- Viscous drag increases with speed [1].
- The resultant force and acceleration decrease [1].
- When drag + upthrust = weight, the resultant force is zero and it moves at constant terminal velocity [1].

## Examiner points
- In an elastic collision the relative speed of approach equals the relative speed of separation.
- Newton's third law pairs act on different objects and are of the same type.
- Force is the rate of change of momentum: F = Δp/Δt.`, [
            ['A 2.0 kg trolley at 3.0 m s⁻¹ sticks to a stationary 1.0 kg trolley. Find the final speed and KE lost.', 'v = 6.0 ÷ 3.0 = 2.0 m s⁻¹. KE falls from 9.0 J to 6.0 J, so 3.0 J is lost.'],
            ['Explain why a ball bearing falling through oil reaches a terminal velocity.', 'Drag increases with speed, reducing the resultant force. When drag plus upthrust equals weight, the resultant force is zero and the speed stays constant.'],
            ['How can you test whether a collision between two objects is elastic, using speeds only?', 'Check whether the relative speed of approach equals the relative speed of separation; if so, kinetic energy is conserved.'],
            ['A 0.15 kg ball hits a wall at 20 m s⁻¹ and rebounds at 15 m s⁻¹ in 0.010 s. Find the average force.', 'Δp = 0.15 × (15 − (−20)) = 5.25 kg m s⁻¹. F = 5.25 ÷ 0.010 = 525 N.'],
        ], [
            ['Elastic collision', 'Kinetic energy is conserved; relative speed of approach equals relative speed of separation.'],
            ['Newton\'s second law', 'Resultant force equals rate of change of momentum.'],
            ['Terminal velocity', 'Constant speed reached when the resultant force on a falling object is zero.'],
        ]),
        unit('unit_alp_forces', 4, 'forces', '4. Forces, density and pressure', 'forces, density and pressure', `# Exam practice: forces, density and pressure

## Worked example 1 — beam supported at both ends [4 marks]
A uniform 4.0 m beam of weight 200 N rests on supports at each end. A 500 N load sits 1.0 m from the left end. Find the support forces.

Worked solution
- Take moments about the left support: R × 4.0 = 200 × 2.0 + 500 × 1.0 [1]
- Right support R = 900 ÷ 4.0 = 225 N [1]
- Vertical equilibrium: left support = 700 − 225 [1]
- = 475 N [1]

## Worked example 2 — upthrust [3 marks]
A block of volume 2.0 × 10⁻³ m³ is fully submerged in water (density 1000 kg m⁻³). Find the upthrust.

Worked solution
- Upthrust = weight of fluid displaced = ρVg [1]
- = 1000 × 2.0 × 10⁻³ × 9.81 [1]
- = 19.6 N [1]

## Examiner points
- For equilibrium both the resultant force and the resultant moment must be zero.
- The weight of a uniform object acts at its centre.
- A couple is two equal, opposite, parallel forces; its torque is one force × the perpendicular distance between them.
- Pressure in a fluid Δp = ρgΔh; upthrust arises because pressure is greater at the bottom of an object than at the top.`, [
            ['A uniform 4.0 m beam (200 N) on end supports carries 500 N at 1.0 m from the left. Find both support forces.', 'Moments about the left: R_right = (200 × 2.0 + 500 × 1.0) ÷ 4.0 = 225 N. R_left = 700 − 225 = 475 N.'],
            ['Find the upthrust on a fully submerged 2.0 × 10⁻³ m³ block in water.', 'ρVg = 1000 × 2.0 × 10⁻³ × 9.81 = 19.6 N.'],
            ['Explain why there is an upthrust on a submerged object.', 'Pressure increases with depth, so the fluid pushes up on the bottom surface with more force than it pushes down on the top surface.'],
            ['What two conditions must hold for an object to be in equilibrium?', 'The resultant force is zero and the resultant moment about any point is zero.'],
        ], [
            ['Principle of moments', 'For equilibrium, clockwise moments equal anticlockwise moments about any point.'],
            ['Torque of a couple', 'One of the forces × the perpendicular distance between them.'],
            ['Upthrust', 'Equal to the weight of fluid displaced: ρVg.'],
        ]),
        unit('unit_alp_energy', 5, 'energy', '5. Work, energy and power', 'work, energy and power', `# Exam practice: work, energy and power

## Worked example 1 — power on a hill [3 marks]
A 1200 kg car climbs 50 m vertically in 20 s at constant speed. Ignoring friction, find the useful power output.

Worked solution
- Gain in potential energy = mgh = 1200 × 9.81 × 50 = 5.89 × 10⁵ J [1]
- Power = energy ÷ time [1]
- = 2.94 × 10⁴ W (29 kW) [1]

## Worked example 2 — efficiency [3 marks]
A motor with 40 W input lifts 5.0 kg through 2.0 m in 4.0 s. Find its efficiency.

Worked solution
- Useful energy = 5.0 × 9.81 × 2.0 = 98.1 J [1]
- Input energy = 40 × 4.0 = 160 J [1]
- Efficiency = 98.1 ÷ 160 = 61% [1]

## Examiner points
- Work done = force × displacement in the direction of the force.
- Power P = Fv for a constant force at a constant speed.
- Derive Eₖ = ½mv² from W = Fs and v² = u² + 2as; derive ΔEₚ = mgΔh from W = Fs with F = mg.`, [
            ['A 1200 kg car climbs 50 m vertically in 20 s at constant speed. Find the useful power.', 'mgh ÷ t = 1200 × 9.81 × 50 ÷ 20 = 2.94 × 10⁴ W.'],
            ['A 40 W motor lifts 5.0 kg through 2.0 m in 4.0 s. Find its efficiency.', 'Useful 98.1 J ÷ input 160 J = 0.61, so 61%.'],
            ['A car moves at a steady 25 m s⁻¹ against a resistive force of 800 N. What power does the engine supply?', 'At constant speed the driving force equals 800 N, so P = Fv = 800 × 25 = 2.0 × 10⁴ W.'],
            ['Derive the kinetic energy formula from the work done.', 'A force F accelerates a mass from rest over distance s: W = Fs = mas. With v² = 2as, as = v²/2, so W = ½mv².'],
        ], [
            ['Power', 'Rate of doing work: P = W/t = Fv.'],
            ['Efficiency', 'Useful energy output ÷ total energy input.'],
            ['Work done', 'Force × displacement in the direction of the force.'],
        ]),
        unit('unit_alp_deformation', 6, 'deformation', '6. Deformation of solids', 'deformation of solids', `# Exam practice: deformation of solids

## Worked example 1 — Young modulus [5 marks]
A wire 2.0 m long and 0.50 mm in diameter extends by 2.5 mm under a 50 N load. Find the Young modulus.

Worked solution
- Area = π(0.25 × 10⁻³)² = 1.96 × 10⁻⁷ m² [1]
- Stress = 50 ÷ 1.96 × 10⁻⁷ = 2.55 × 10⁸ Pa [1]
- Strain = 2.5 × 10⁻³ ÷ 2.0 = 1.25 × 10⁻³ [1]
- E = stress ÷ strain [1] = 2.0 × 10¹¹ Pa [1]

## Worked example 2 — measuring the Young modulus (Paper 3) [4 marks]
Describe how to measure the Young modulus of a metal wire.

Worked solution
- Measure the original length with a metre rule and the diameter at several points with a micrometer [1].
- Add loads in steps and measure each extension with a vernier scale against a reference wire [1].
- Plot load against extension; within the limit of proportionality it is a straight line [1].
- E = gradient × L/A; check that the wire returns to its original length on unloading [1].

## Examiner points
- Elastic potential energy is the area under a force–extension graph; for a spring obeying Hooke's law E = ½Fx = ½kx².
- Elastic deformation is reversible; plastic deformation is permanent.
- Use a long, thin wire so the extension is large enough to measure precisely.`, [
            ['A 2.0 m wire of diameter 0.50 mm extends 2.5 mm under 50 N. Find the Young modulus.', 'Stress = 50 ÷ 1.96 × 10⁻⁷ = 2.55 × 10⁸ Pa; strain = 1.25 × 10⁻³; E = 2.0 × 10¹¹ Pa.'],
            ['A spring of stiffness 200 N m⁻¹ is stretched by 5.0 cm. Find the elastic potential energy stored.', 'E = ½kx² = 0.5 × 200 × 0.050² = 0.25 J.'],
            ['In a Young modulus experiment, why are two identical wires hung side by side from the same support?', 'The extension is measured against the unloaded reference wire, so expansion from temperature changes and any sagging of the support affect both wires equally and cancel out; only the extension caused by the load is measured.'],
            ['Distinguish elastic from plastic deformation.', 'Elastic deformation disappears when the load is removed; plastic deformation is permanent, so the material does not return to its original shape.'],
        ], [
            ['Young modulus', 'Stress ÷ strain, within the limit of proportionality.'],
            ['Elastic potential energy', 'Area under a force–extension graph; ½kx² for a spring obeying Hooke\'s law.'],
            ['Limit of proportionality', 'Beyond it, extension is no longer proportional to load.'],
        ]),
        unit('unit_alp_waves', 7, 'waves', '7. Waves', 'waves', `# Exam practice: waves

## Worked example 1 — reading an oscilloscope [4 marks]
A sound wave is displayed on an oscilloscope. One wavelength spans 4.0 divisions and the time-base is 0.50 ms per division. The speed of sound is 340 m s⁻¹. Find the frequency and wavelength.

Worked solution
- T = 4.0 × 0.50 ms = 2.0 ms [1]
- f = 1/T = 500 Hz [1]
- λ = v/f = 340 ÷ 500 [1]
- = 0.68 m [1]

## Worked example 2 — polarisation [3 marks]
Explain why sound cannot be polarised but light can.

Worked solution
- Polarisation restricts the oscillations to one plane [1].
- Light is transverse: its oscillations are perpendicular to the direction of travel and can be in many planes [1].
- Sound is longitudinal: its oscillations are along the direction of travel, so there is no plane to restrict [1].

## Examiner points
- Intensity ∝ amplitude²; for a point source in all directions, intensity ∝ 1/r².
- The electromagnetic spectrum order (increasing wavelength): gamma, X-ray, ultraviolet, visible, infrared, microwave, radio. Visible light is about 400–700 nm.
- On an oscilloscope, count as many divisions as possible to reduce the percentage uncertainty.`, [
            ['One wavelength spans 4.0 divisions at 0.50 ms per division. Find the frequency and, for v = 340 m s⁻¹, the wavelength.', 'T = 2.0 ms, so f = 500 Hz. λ = 340 ÷ 500 = 0.68 m.'],
            ['Why can light be polarised but sound cannot?', 'Light is transverse, with oscillations perpendicular to its travel that can be restricted to one plane. Sound is longitudinal, with oscillations along its travel.'],
            ['The distance from a point source of sound doubles. What happens to the intensity?', 'Intensity ∝ 1/r², so it falls to a quarter.'],
            ['State the approximate wavelength range of visible light.', 'About 400 nm (violet) to 700 nm (red).'],
        ], [
            ['Oscilloscope period', 'Number of divisions for one cycle × time-base setting.'],
            ['Polarisation', 'Restricting oscillations to one plane; only possible for transverse waves.'],
            ['Intensity of a point source', 'Proportional to 1/r² and to amplitude².'],
        ]),
        unit('unit_alp_superposition', 8, 'superposition', '8. Superposition', 'superposition', `# Exam practice: superposition

## Worked example 1 — diffraction grating [4 marks]
Sodium light of wavelength 589 nm falls normally on a grating with 300 lines per mm. Find the angle of the second-order maximum.

Worked solution
- d = 1 ÷ (300 × 10³) = 3.33 × 10⁻⁶ m [1]
- d sin θ = nλ with n = 2 [1]
- sin θ = 2 × 589 × 10⁻⁹ ÷ 3.33 × 10⁻⁶ = 0.353 [1]
- θ = 20.7° [1]

## Worked example 2 — resonance tube (Paper 3) [4 marks]
A tuning fork of 512 Hz is held above a tube closed at one end. Resonance is heard at air column lengths of 0.160 m and 0.490 m. Find the speed of sound and the end correction.

Worked solution
- Successive resonances are half a wavelength apart: λ/2 = 0.490 − 0.160 = 0.330 m [1]
- λ = 0.660 m and v = fλ = 512 × 0.660 = 338 m s⁻¹ [1]
- First resonance: L₁ + c = λ/4 = 0.165 m [1]
- End correction c = 0.005 m [1]

## Examiner points
- Coherent sources have a constant phase difference.
- Stationary waves: nodes are half a wavelength apart; the distance from a node to the next antinode is a quarter wavelength.
- Using the difference between two resonance lengths removes the end correction.`, [
            ['589 nm light falls on a 300 lines per mm grating. Find the second-order angle.', 'd = 3.33 × 10⁻⁶ m; sin θ = 2 × 589 × 10⁻⁹ ÷ 3.33 × 10⁻⁶ = 0.353; θ = 20.7°.'],
            ['Resonances at 0.160 m and 0.490 m with a 512 Hz fork: find the speed of sound.', 'λ/2 = 0.330 m, so λ = 0.660 m and v = 512 × 0.660 = 338 m s⁻¹.'],
            ['Find the end correction in that experiment.', 'L₁ + c = λ/4 = 0.165 m, so c = 0.165 − 0.160 = 0.005 m.'],
            ['What are coherent sources?', 'Sources with a constant phase difference (and so the same frequency).'],
        ], [
            ['Grating equation', 'd sin θ = nλ, with d = 1 ÷ lines per metre.'],
            ['Node spacing', 'Adjacent nodes in a stationary wave are λ/2 apart.'],
            ['End correction', 'Extra length beyond the open end of a tube where the antinode forms.'],
        ]),
        unit('unit_alp_electricity', 9, 'electricity', '9. Electricity', 'electricity', `# Exam practice: electricity

## Worked example 1 — resistivity [4 marks]
A wire 1.5 m long and 0.40 mm in diameter has a resistance of 4.0 Ω. Find the resistivity of the metal.

Worked solution
- A = π(0.20 × 10⁻³)² = 1.26 × 10⁻⁷ m² [1]
- ρ = RA/L [1]
- = 4.0 × 1.26 × 10⁻⁷ ÷ 1.5 [1]
- = 3.4 × 10⁻⁷ Ω m [1]

## Worked example 2 — measuring resistivity (Paper 3) [4 marks]
Describe how to determine the resistivity of a wire.

Worked solution
- Measure the diameter at several points with a micrometer and find the mean area [1].
- Connect lengths L of wire, measured with a metre rule, in a circuit with an ammeter and voltmeter [1].
- Find R = V/I for several lengths; keep the current small so the wire does not heat up [1].
- Plot R against L; the gradient is ρ/A, so ρ = gradient × A [1].

## Examiner points
- Current I = nAvq: the drift speed in a metal is small, around 10⁻⁴ m s⁻¹ for typical currents.
- An ohmic conductor has constant resistance at constant temperature; a filament lamp's resistance rises with temperature; a diode conducts in one direction.
- The p.d. is the energy transferred per unit charge from electrical to other forms; e.m.f. is energy transferred to electrical per unit charge.`, [
            ['A 1.5 m wire of diameter 0.40 mm has resistance 4.0 Ω. Find the resistivity.', 'A = 1.26 × 10⁻⁷ m²; ρ = RA/L = 4.0 × 1.26 × 10⁻⁷ ÷ 1.5 = 3.4 × 10⁻⁷ Ω m.'],
            ['A 2.0 A current flows in a wire of cross-section 1.0 × 10⁻⁶ m² with n = 8.5 × 10²⁸ m⁻³. Find the drift speed.', 'v = I/(nAq) = 2.0 ÷ (8.5 × 10²⁸ × 1.0 × 10⁻⁶ × 1.60 × 10⁻¹⁹) = 1.5 × 10⁻⁴ m s⁻¹.'],
            ['Why is the current kept small when measuring the resistivity of a wire?', 'A large current heats the wire, raising its resistance and making the readings inaccurate.'],
            ['Describe the I–V characteristic of a filament lamp and explain it.', 'The graph curves towards the voltage axis: as the current rises the filament gets hotter, its resistance increases, so the current rises less than proportionally.'],
        ], [
            ['Resistivity', 'ρ = RA/L; a property of the material.'],
            ['Drift speed', 'v = I/(nAq), the mean speed of charge carriers along a conductor.'],
            ['Potential difference', 'Energy transferred from electrical to other forms per unit charge.'],
        ]),
        unit('unit_alp_circuits', 10, 'circuits', '10. D.C. circuits', 'd.c. circuits', `# Exam practice: d.c. circuits

## Worked example 1 — internal resistance [4 marks]
A cell of e.m.f. 6.0 V and internal resistance 0.50 Ω is connected to a 2.5 Ω resistor. Find the current, the terminal p.d. and the power wasted in the cell.

Worked solution
- I = E ÷ (R + r) = 6.0 ÷ 3.0 = 2.0 A [1]
- Terminal p.d. = IR = 5.0 V [1]
- Lost volts = Ir = 1.0 V [1]
- Power in the cell = I²r = 2.0 W [1]

## Worked example 2 — potentiometer [3 marks]
A standard cell of e.m.f. 1.50 V balances at 60.0 cm on a potentiometer wire. An unknown cell balances at 72.0 cm. Find its e.m.f.

Worked solution
- At balance no current flows through the cell, so the p.d. across the wire length equals the e.m.f. [1]
- p.d. is proportional to length: E = 1.50 × 72.0 ÷ 60.0 [1]
- = 1.80 V [1]

## Examiner points
- Kirchhoff's first law is conservation of charge; the second is conservation of energy.
- In a potential divider with a thermistor, the p.d. across the thermistor falls as temperature rises because its resistance falls.
- To find E and r experimentally, plot terminal p.d. against current: the intercept is E and the gradient is −r.`, [
            ['A 6.0 V cell with internal resistance 0.50 Ω drives a 2.5 Ω resistor. Find I and the terminal p.d.', 'I = 6.0 ÷ 3.0 = 2.0 A. Terminal p.d. = 2.0 × 2.5 = 5.0 V.'],
            ['A 1.50 V standard cell balances at 60.0 cm; an unknown cell balances at 72.0 cm. Find the unknown e.m.f.', 'E = 1.50 × 72.0 ÷ 60.0 = 1.80 V.'],
            ['How can E and r be found from a graph?', 'Measure terminal p.d. V and current I for several load resistances. Plot V against I: the intercept on the V axis is E and the gradient is −r.'],
            ['A thermistor is the lower resistor in a potential divider. What happens to its p.d. as it warms?', 'Its resistance falls, so it takes a smaller share of the supply p.d.: the p.d. across it falls.'],
        ], [
            ['Internal resistance', 'Resistance inside a source; terminal p.d. V = E − Ir.'],
            ['Kirchhoff\'s laws', 'First: conservation of charge at a junction. Second: conservation of energy round a loop.'],
            ['Potentiometer balance', 'No current through the test cell, so the p.d. along the wire equals its e.m.f.'],
        ]),
        unit('unit_alp_particles', 11, 'particles', '11. Particle physics', 'particle physics', `# Exam practice: particle physics

## Worked example 1 — decay equations [4 marks]
Uranium-238 (Z = 92) decays by alpha emission, and the product decays by beta-minus emission. Write both equations.

Worked solution
- ²³⁸₉₂U → ²³⁴₉₀Th + ⁴₂α [2]
- ²³⁴₉₀Th → ²³⁴₉₁Pa + ⁰₋₁β + ν̄ [2] (an antineutrino is emitted with the beta-minus particle)

## Worked example 2 — quarks [4 marks]
Show that a proton (uud) has charge +e and a neutron (udd) has zero charge, and describe beta-minus decay in terms of quarks.

Worked solution
- u = +⅔e, d = −⅓e [1]
- Proton: ⅔ + ⅔ − ⅓ = +1 [1]; neutron: ⅔ − ⅓ − ⅓ = 0 [1]
- In beta-minus decay a down quark changes into an up quark, emitting an electron and an electron antineutrino [1]

## Examiner points
- Alpha-scattering evidence: most particles pass straight through (the atom is mostly empty space); a few are deflected through large angles (a small, dense, positive nucleus).
- Hadrons are made of quarks: baryons (three quarks) and mesons (a quark and an antiquark). Leptons, such as electrons and neutrinos, are fundamental.
- The continuous energy spectrum of beta particles is evidence for the (anti)neutrino.`, [
            ['Write the equation for the alpha decay of uranium-238 (Z = 92).', '²³⁸₉₂U → ²³⁴₉₀Th + ⁴₂α.'],
            ['Show that a neutron (udd) has zero charge.', '⅔ − ⅓ − ⅓ = 0.'],
            ['Describe beta-minus decay in terms of quarks.', 'A down quark changes into an up quark (so a neutron becomes a proton), and an electron and an electron antineutrino are emitted.'],
            ['Why did the beta energy spectrum suggest that another particle is emitted?', 'Beta particles have a range of energies up to a maximum, so some energy must be carried away by another particle, the (anti)neutrino.'],
        ], [
            ['Quark charges', 'up +⅔e, down −⅓e.'],
            ['Baryon and meson', 'Baryon: three quarks. Meson: a quark and an antiquark.'],
            ['Beta-minus decay', 'd → u + e⁻ + ν̄ₑ.'],
        ]),
    ],
};
