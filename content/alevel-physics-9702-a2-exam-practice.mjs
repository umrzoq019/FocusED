// Cambridge 9702 Physics A Level units 12 to 25: a second lesson per unit focused on Paper 4
// structured questions, with mark-by-mark schemes and examiner points. Every number was recomputed
// (g = 9.81 m s⁻², G = 6.67 × 10⁻¹¹ N m² kg⁻², e = 1.60 × 10⁻¹⁹ C, h = 6.63 × 10⁻³⁴ J s).
const unit = (ord, slug, name, topic, lesson, questions, cards) => ({ id: `unit_focused_9702a2_${slug.replaceAll('-', '_')}`, ord, slug, name, lessonTitle: `Exam practice: ${topic}`, lesson, questions, cards });

export const PHYSICS_9702_A2_EXAM_PRACTICE_PACK = {
    subjectId: 'sub_alevel_phys',
    idPrefix: 'focused-9702a2-exam',
    // After each unit's main lesson (sort order 1).
    lessonSortOrder: 20000,
    summary: 'Cambridge 9702 Physics A Level units 12 to 25 had one lesson and five questions each. Add an exam-practice lesson with Paper 4 structured questions and mark schemes, plus worked questions and flashcards.',
    units: [
        unit(12, 'circular-motion', '12. Motion in a circle', 'motion in a circle', `# Exam practice: motion in a circle

## Worked example 1 — a mass on a string [4 marks]
A 0.20 kg mass moves in a horizontal circle of radius 0.50 m at 2.0 revolutions per second. Calculate the tension in the string (ignore gravity).

Worked solution
- ω = 2π × 2.0 = 12.6 rad s⁻¹ [1]
- F = mω²r [1]
- F = 0.20 × 12.6² × 0.50 [1]
- F = 15.8 N (about 16 N) [1]

## Worked example 2 — a vertical circle [5 marks]
A 0.50 kg bucket of water is swung in a vertical circle of radius 0.80 m.
(a) Find the minimum speed at the top for the water to stay in. (b) At the bottom its speed is 5.0 m s⁻¹. Find the tension.

Worked solution
- (a) At the minimum speed, weight alone provides the centripetal force: mg = mv²/r [1]
- v = √(gr) = √(9.81 × 0.80) = 2.80 m s⁻¹ [1]
- (b) At the bottom, T − mg = mv²/r [1]
- T = 0.50 × 9.81 + 0.50 × 5.0² ÷ 0.80 [1]
- T = 4.9 + 15.6 = 20.5 N [1]

## Examiner points
- Centripetal force is not an extra force: name the real force that provides it (tension, friction, gravity, the normal contact force).
- Speed is constant but velocity changes, so there is an acceleration towards the centre.
- Convert revolutions per minute to rad s⁻¹ before using ω.`, [
            ['A 0.20 kg mass moves in a horizontal circle of radius 0.50 m at 2.0 rev s⁻¹. Find the centripetal force.', 'ω = 4π = 12.6 rad s⁻¹. F = mω²r = 0.20 × 12.6² × 0.50 = 15.8 N.'],
            ['Find the minimum speed at the top of a vertical circle of radius 0.80 m.', 'mg = mv²/r, so v = √(gr) = √(9.81 × 0.80) = 2.80 m s⁻¹.'],
            ['A 0.50 kg mass at the bottom of a vertical circle of radius 0.80 m moves at 5.0 m s⁻¹. Find the tension.', 'T = mg + mv²/r = 4.9 + 15.6 = 20.5 N.'],
            ['Explain why an object moving at constant speed in a circle is accelerating.', 'Its direction of motion, and so its velocity, changes continuously. A change in velocity is an acceleration, directed towards the centre of the circle.'],
        ], [
            ['Centripetal acceleration', 'a = v²/r = ω²r, directed towards the centre.'],
            ['Angular speed', 'ω = 2π/T = 2πf, in rad s⁻¹; v = ωr.'],
            ['Top of a vertical circle, minimum speed', 'Weight alone provides the centripetal force: v = √(gr).'],
        ]),
        unit(13, 'gravitational-fields', '13. Gravitational fields', 'gravitational fields', `# Exam practice: gravitational fields

## Worked example 1 — geostationary orbit [5 marks]
Show that a geostationary satellite orbits at about 3.6 × 10⁷ m above the Earth's surface. Mass of Earth 5.97 × 10²⁴ kg, radius 6.37 × 10⁶ m. Take the period as 24 hours.

Worked solution
- Gravitational force provides the centripetal force: GMm/r² = mω²r [1]
- r³ = GMT²/4π² [1]
- r³ = 6.67 × 10⁻¹¹ × 5.97 × 10²⁴ × 86 400² ÷ 4π² [1]
- r = 4.22 × 10⁷ m [1]
- Height = 4.22 × 10⁷ − 6.37 × 10⁶ = 3.59 × 10⁷ m [1]

## Worked example 2 — energy to lift a satellite [3 marks]
Find the energy needed to move a 1000 kg satellite from the Earth's surface to a distance 2R from the centre (ignore its kinetic energy).

Worked solution
- ΔE = GMm(1/R − 1/2R) = GMm/2R [1]
- = 6.67 × 10⁻¹¹ × 5.97 × 10²⁴ × 1000 ÷ (2 × 6.37 × 10⁶) [1]
- = 3.13 × 10¹⁰ J [1]

## Examiner points
- Gravitational potential is negative: zero at infinity, and work must be done to move a mass away.
- g = GM/r² falls with the square of the distance from the centre: at 2R, g = 9.81 ÷ 4 = 2.45 N kg⁻¹.
- A geostationary orbit is above the equator, period 24 h, moving west to east.`, [
            ['Calculate the orbital radius of a geostationary satellite (T = 24 h, M = 5.97 × 10²⁴ kg).', 'r³ = GMT²/4π², so r = 4.22 × 10⁷ m, a height of 3.59 × 10⁷ m above the surface.'],
            ['Find the gravitational field strength at a distance 2R from the Earth\'s centre, where g at the surface is 9.81 N kg⁻¹.', 'g ∝ 1/r², so g = 9.81 ÷ 4 = 2.45 N kg⁻¹.'],
            ['Calculate the energy needed to raise a 1000 kg satellite from the surface to 2R from the centre.', 'ΔE = GMm/2R = 6.67 × 10⁻¹¹ × 5.97 × 10²⁴ × 1000 ÷ 1.274 × 10⁷ = 3.13 × 10¹⁰ J.'],
            ['Explain why gravitational potential is always negative.', 'It is defined as zero at infinity. Gravity is attractive, so work is done on a mass to move it out to infinity; at any finite distance its potential is less than zero.'],
        ], [
            ['Gravitational potential', 'φ = −GM/r: work done per unit mass bringing a small mass from infinity to the point.'],
            ['Orbit equation', 'GMm/r² = mv²/r, so v = √(GM/r) and T² ∝ r³.'],
            ['Geostationary orbit', 'Above the equator, period 24 h, west to east, radius about 4.2 × 10⁷ m.'],
        ]),
        unit(14, 'temperature', '14. Temperature', 'temperature and thermal properties', `# Exam practice: temperature and thermal properties

## Worked example 1 — specific heat capacity [4 marks]
A 50 W heater warms a 1.2 kg aluminium block by 14 K in 300 s. Calculate the specific heat capacity and state why the true value is lower.

Worked solution
- Energy supplied = Pt = 50 × 300 = 15 000 J [1]
- c = E ÷ mΔT = 15 000 ÷ (1.2 × 14) [1]
- c = 893 J kg⁻¹ K⁻¹ [1]
- Some energy is lost to the surroundings, so less heated the block than was supplied; the calculated c is too high [1]

## Worked example 2 — latent heat [3 marks]
A 2.0 kW kettle, already boiling, evaporates 0.12 kg of water in 135 s. Find the specific latent heat of vaporisation.

Worked solution
- E = Pt = 2000 × 135 = 2.70 × 10⁵ J [1]
- L = E ÷ m = 2.70 × 10⁵ ÷ 0.12 [1]
- L = 2.25 × 10⁶ J kg⁻¹ [1]

## Examiner points
- Thermal equilibrium: no net energy transfer between objects at the same temperature.
- T/K = θ/°C + 273.15; a change of 1 K equals a change of 1 °C.
- During a change of state the temperature stays constant: energy breaks bonds (potential energy rises), kinetic energy does not.
- Thermocouples: small, fast response, wide range. Resistance thermometers: accurate but slower.`, [
            ['A 50 W heater raises the temperature of 1.2 kg of aluminium by 14 K in 300 s. Find c.', 'c = Pt ÷ mΔT = 15 000 ÷ 16.8 = 893 J kg⁻¹ K⁻¹.'],
            ['A 2.0 kW kettle evaporates 0.12 kg of boiling water in 135 s. Find the specific latent heat of vaporisation.', 'L = Pt ÷ m = 2.70 × 10⁵ ÷ 0.12 = 2.25 × 10⁶ J kg⁻¹.'],
            ['Explain why temperature stays constant while a substance melts.', 'The energy supplied increases the potential energy of the molecules as bonds are broken, not their mean kinetic energy, and temperature depends on the mean kinetic energy.'],
            ['Why is specific latent heat of vaporisation larger than of fusion for water?', 'On boiling, molecules are separated completely, so all the bonds are broken and work is done pushing back the atmosphere; on melting only some bonds break.'],
        ], [
            ['Specific heat capacity', 'Energy per unit mass to raise the temperature by one kelvin: E = mcΔθ.'],
            ['Specific latent heat', 'Energy per unit mass to change state without a change of temperature: E = mL.'],
            ['Thermodynamic temperature', 'Does not depend on any substance; T/K = θ/°C + 273.15.'],
        ]),
        unit(15, 'ideal-gases', '15. Ideal gases', 'ideal gases', `# Exam practice: ideal gases

## Worked example 1 — gas in a cylinder [4 marks]
A 0.050 m³ cylinder holds gas at 2.0 × 10⁶ Pa and 290 K. Find the amount in moles and the number of molecules.

Worked solution
- pV = nRT [1]
- n = 2.0 × 10⁶ × 0.050 ÷ (8.31 × 290) [1]
- n = 41.5 mol [1]
- N = nNA = 41.5 × 6.02 × 10²³ = 2.50 × 10²⁵ [1]

## Worked example 2 — molecular speed [4 marks]
Find the root-mean-square speed of nitrogen molecules (molar mass 0.028 kg mol⁻¹) at 300 K.

Worked solution
- Mass of one molecule m = 0.028 ÷ 6.02 × 10²³ = 4.65 × 10⁻²⁶ kg [1]
- ½m⟨c²⟩ = 3/2 kT [1]
- ⟨c²⟩ = 3 × 1.38 × 10⁻²³ × 300 ÷ 4.65 × 10⁻²⁶ [1]
- c(rms) = 517 m s⁻¹ [1]

## Examiner points
- Mean kinetic energy of a molecule = 3/2 kT = 6.21 × 10⁻²¹ J at 300 K; it depends only on temperature.
- Derivation of pV = ⅓Nm⟨c²⟩: momentum change 2mc per collision, time between collisions 2L/c, then sum over molecules and three directions.
- Always use kelvin, and m³ for volume.`, [
            ['Find the number of molecules in 0.050 m³ of gas at 2.0 × 10⁶ Pa and 290 K.', 'n = pV/RT = 41.5 mol; N = 41.5 × 6.02 × 10²³ = 2.50 × 10²⁵.'],
            ['Calculate the r.m.s. speed of N₂ molecules (molar mass 0.028 kg mol⁻¹) at 300 K.', 'm = 4.65 × 10⁻²⁶ kg; c(rms) = √(3kT/m) = 517 m s⁻¹.'],
            ['Find the r.m.s. speed of helium atoms (mass 6.64 × 10⁻²⁷ kg) at 400 K.', '½m⟨c²⟩ = 3/2 kT, so c(rms) = √(3kT/m) = √(3 × 1.38 × 10⁻²³ × 400 ÷ 6.64 × 10⁻²⁷) = 1.58 × 10³ m s⁻¹.'],
            ['The thermodynamic temperature of a gas is doubled. By what factor does the r.m.s. speed change?', 'Mean kinetic energy doubles, so ⟨c²⟩ doubles and c(rms) increases by √2 = 1.41.'],
        ], [
            ['Kinetic theory result', 'pV = ⅓Nm⟨c²⟩.'],
            ['Mean kinetic energy of a molecule', '½m⟨c²⟩ = 3/2 kT.'],
            ['Boltzmann constant', 'k = R/NA = 1.38 × 10⁻²³ J K⁻¹.'],
        ]),
        unit(16, 'thermodynamics', '16. Thermodynamics', 'thermodynamics', `# Exam practice: thermodynamics

## Worked example 1 — first law [4 marks]
A gas at a constant pressure of 1.0 × 10⁵ Pa expands from 2.0 × 10⁻³ m³ to 3.0 × 10⁻³ m³ while 250 J of heat is supplied. Find the change in internal energy.

Worked solution
- Work done by the gas = pΔV = 1.0 × 10⁵ × 1.0 × 10⁻³ = 100 J [1]
- Work done on the gas W = −100 J [1]
- ΔU = q + W = 250 − 100 [1]
- ΔU = +150 J; internal energy rises, so the temperature rises [1]

## Worked example 2 — a cycle [3 marks]
A gas is taken round a closed cycle. Explain the value of ΔU for the whole cycle and how the net work is found.

Worked solution
- The gas returns to its starting state, so its temperature and internal energy are the same: ΔU = 0 [1]
- So the net heat supplied equals the net work done by the gas [1]
- The net work equals the area enclosed by the loop on the p–V graph [1]

## Examiner points
- Cambridge uses ΔU = q + W with W the work done on the system. Compressing the gas: W positive.
- Internal energy = sum of random kinetic and potential energies of the molecules. For an ideal gas there is no potential energy, so ΔU ∝ ΔT.
- An isothermal change of an ideal gas has ΔU = 0, so q = −W.`, [
            ['A gas expands from 2.0 × 10⁻³ to 3.0 × 10⁻³ m³ at 1.0 × 10⁵ Pa while 250 J of heat is supplied. Find ΔU.', 'W on gas = −pΔV = −100 J. ΔU = q + W = 250 − 100 = +150 J.'],
            ['A gas is compressed with 80 J of work done on it while it loses 30 J of heat. Find ΔU.', 'ΔU = q + W = −30 + 80 = +50 J.'],
            ['What is ΔU for a complete cycle, and why?', 'Zero: the gas returns to its original state, so its internal energy is unchanged.'],
            ['More heat is needed to warm an ideal gas by 1 K at constant pressure than at constant volume. Explain why.', 'For the same temperature rise ΔU is the same. At constant volume no work is done, so q = ΔU. At constant pressure the gas expands and does work on the surroundings, so q = ΔU + pΔV, which is larger.'],
        ], [
            ['First law (Cambridge form)', 'ΔU = q + W, where W is the work done on the system.'],
            ['Work done by a gas at constant pressure', 'W = pΔV.'],
            ['Internal energy', 'Sum of the random kinetic and potential energies of the molecules.'],
        ]),
        unit(17, 'oscillations', '17. Oscillations', 'oscillations', `# Exam practice: oscillations

## Worked example 1 — a mass on a spring [6 marks]
A 0.40 kg mass on a spring of stiffness 40 N m⁻¹ oscillates with amplitude 0.050 m. Find (a) the period, (b) the maximum speed, (c) the maximum acceleration, (d) the total energy.

Worked solution
- (a) ω = √(k/m) = √(40 ÷ 0.40) = 10 rad s⁻¹ [1]; T = 2π/ω = 0.63 s [1]
- (b) v(max) = ωx₀ = 10 × 0.050 = 0.50 m s⁻¹ [1]
- (c) a(max) = ω²x₀ = 100 × 0.050 = 5.0 m s⁻² [1]
- (d) E = ½mω²x₀² = ½ × 0.40 × 100 × 0.050² [1] = 0.050 J [1]

## Worked example 2 — speed at a displacement [2 marks]
Find the speed of the same mass when its displacement is 0.030 m.

Worked solution
- v = ω√(x₀² − x²) = 10 × √(0.050² − 0.030²) [1]
- v = 10 × 0.040 = 0.40 m s⁻¹ [1]

## Examiner points
- Define SHM precisely: acceleration proportional to displacement from a fixed point and always directed towards it: a = −ω²x.
- Damping: light damping reduces amplitude gradually; critical damping returns to equilibrium in the shortest time without oscillating; heavy damping returns slowly.
- Resonance: maximum amplitude when the driving frequency equals the natural frequency; damping lowers and broadens the peak.`, [
            ['A 0.40 kg mass on a 40 N m⁻¹ spring has amplitude 0.050 m. Find the period and the maximum speed.', 'ω = 10 rad s⁻¹, T = 0.63 s, v(max) = ωx₀ = 0.50 m s⁻¹.'],
            ['For the same oscillator, find the speed when the displacement is 0.030 m.', 'v = ω√(x₀² − x²) = 10 × 0.040 = 0.40 m s⁻¹.'],
            ['Find the total energy of the oscillator above.', 'E = ½mω²x₀² = 0.5 × 0.40 × 100 × 0.0025 = 0.050 J.'],
            ['State the defining equation of SHM and explain the minus sign.', 'a = −ω²x. The acceleration is always directed towards the equilibrium position, opposite to the displacement.'],
        ], [
            ['Simple harmonic motion', 'Acceleration proportional to displacement and directed towards a fixed point: a = −ω²x.'],
            ['Speed in SHM', 'v = ±ω√(x₀² − x²); maximum ωx₀ at the centre.'],
            ['Critical damping', 'Returns to equilibrium in the shortest time without oscillating.'],
        ]),
        unit(18, 'electric-fields', '18. Electric fields', 'electric fields', `# Exam practice: electric fields

## Worked example 1 — an electron between plates [4 marks]
Two parallel plates 4.0 cm apart have a potential difference of 2000 V. Find the field strength, the force on an electron and its acceleration.

Worked solution
- E = V/d = 2000 ÷ 0.040 = 5.0 × 10⁴ V m⁻¹ [1]
- F = Ee = 5.0 × 10⁴ × 1.60 × 10⁻¹⁹ = 8.0 × 10⁻¹⁵ N [1]
- a = F/m = 8.0 × 10⁻¹⁵ ÷ 9.11 × 10⁻³¹ [1]
- a = 8.8 × 10¹⁵ m s⁻² [1]

## Worked example 2 — a point charge [3 marks]
Find the field strength and the potential 0.10 m from a +5.0 nC charge.

Worked solution
- E = Q/4πε₀r² = 8.99 × 10⁹ × 5.0 × 10⁻⁹ ÷ 0.10² [1] = 4.5 × 10³ N C⁻¹ [1]
- V = Q/4πε₀r = 8.99 × 10⁹ × 5.0 × 10⁻⁹ ÷ 0.10 = 450 V [1]

## Examiner points
- Field lines between parallel plates are parallel and evenly spaced (uniform), except near the edges.
- A charged particle entering a uniform field at right angles follows a parabola, like a projectile.
- Electric potential is work done per unit positive charge bringing it from infinity; it can be positive or negative.`, [
            ['Plates 4.0 cm apart have 2000 V across them. Find the force on an electron between them.', 'E = 5.0 × 10⁴ V m⁻¹; F = Ee = 8.0 × 10⁻¹⁵ N.'],
            ['Find the electric field strength 0.10 m from a 5.0 nC point charge.', 'E = kQ/r² = 8.99 × 10⁹ × 5.0 × 10⁻⁹ ÷ 0.010 = 4.5 × 10³ N C⁻¹.'],
            ['Calculate the force between two protons 1.0 × 10⁻¹⁵ m apart.', 'F = ke²/r² = 8.99 × 10⁹ × (1.60 × 10⁻¹⁹)² ÷ 1.0 × 10⁻³⁰ = 230 N (repulsive).'],
            ['Describe the path of an electron fired at right angles into the uniform field between parallel plates.', 'A parabola curving towards the positive plate: constant velocity parallel to the plates and constant acceleration perpendicular to them.'],
        ], [
            ['Electric field strength', 'Force per unit positive charge: E = F/q; uniform field E = V/d.'],
            ['Coulomb\'s law', 'F = Q₁Q₂/4πε₀r².'],
            ['Electric potential', 'Work done per unit positive charge bringing it from infinity: V = Q/4πε₀r.'],
        ]),
        unit(19, 'capacitance', '19. Capacitance', 'capacitance', `# Exam practice: capacitance

## Worked example 1 — charge and energy [3 marks]
A 470 μF capacitor is charged to 12 V. Find the charge stored and the energy stored.

Worked solution
- Q = CV = 470 × 10⁻⁶ × 12 = 5.64 × 10⁻³ C [1]
- W = ½CV² [1] = ½ × 470 × 10⁻⁶ × 144 = 0.0338 J [1]

## Worked example 2 — discharge [5 marks]
The capacitor discharges through a 10 kΩ resistor. Find the time constant, the voltage after 3.0 s and the time for the voltage to halve.

Worked solution
- τ = RC = 10 000 × 470 × 10⁻⁶ = 4.7 s [1]
- V = V₀e^(−t/RC) [1] = 12e^(−3.0/4.7) = 6.3 V [1]
- Half when e^(−t/RC) = 0.5, so t = RC ln 2 [1] = 3.3 s [1]

## Examiner points
- Energy is ½QV, the area under a Q–V graph, not QV: half the work done by the supply is dissipated in the resistance while charging.
- Capacitors in parallel add (C = C₁ + C₂); in series the reciprocals add (2 μF and 3 μF in series give 1.2 μF).
- After one time constant the charge, voltage and current have fallen to 37% of their initial values.`, [
            ['Find the energy stored in a 470 μF capacitor charged to 12 V.', 'W = ½CV² = 0.5 × 470 × 10⁻⁶ × 144 = 0.0338 J.'],
            ['A 470 μF capacitor discharges from 12 V through 10 kΩ. Find the voltage after 3.0 s.', 'RC = 4.7 s; V = 12e^(−3.0/4.7) = 6.3 V.'],
            ['Capacitors of 4.0 μF and 12 μF are connected in series to a 12 V supply. Find the combined capacitance and the charge on each capacitor.', '1/C = 1/4 + 1/12, so C = 3.0 μF. Q = CV = 3.0 × 10⁻⁶ × 12 = 3.6 × 10⁻⁵ C (36 μC), the same on each capacitor in series.'],
            ['Explain why the energy stored is ½QV and not QV.', 'As charge builds up the p.d. rises from 0 to V, so the average p.d. at which charge is moved is V/2. The energy is the area under the Q–V graph, a triangle: ½QV.'],
        ], [
            ['Capacitance', 'Charge stored per unit p.d.: C = Q/V.'],
            ['Energy stored', 'W = ½QV = ½CV² = Q²/2C.'],
            ['Time constant', 'τ = RC: time for charge to fall to 1/e (37%) of its initial value.'],
        ]),
        unit(20, 'magnetic-fields', '20. Magnetic fields', 'magnetic fields and induction', `# Exam practice: magnetic fields and induction

## Worked example 1 — an electron in a magnetic field [4 marks]
An electron moves at 3.0 × 10⁷ m s⁻¹ at right angles to a uniform field of 2.0 mT. Find the radius of its path.

Worked solution
- The magnetic force provides the centripetal force: Bqv = mv²/r [1]
- r = mv/Bq [1]
- r = 9.11 × 10⁻³¹ × 3.0 × 10⁷ ÷ (2.0 × 10⁻³ × 1.60 × 10⁻¹⁹) [1]
- r = 0.085 m [1]

## Worked example 2 — induced e.m.f. [3 marks]
A 200-turn coil of area 4.0 × 10⁻³ m² sits at right angles to a 0.50 T field, which falls to zero in 0.10 s. Find the average induced e.m.f.

Worked solution
- Change in flux linkage = NBA = 200 × 0.50 × 4.0 × 10⁻³ = 0.40 Wb [1]
- E = Δ(NΦ)/Δt [1] = 0.40 ÷ 0.10 = 4.0 V [1]

## Examiner points
- F = BIL sin θ on a wire; F = Bqv sin θ on a moving charge. Use Fleming's left-hand rule for direction.
- The magnetic force is perpendicular to velocity, so it does no work: speed stays constant.
- Velocity selector: crossed fields let through only particles with v = E/B.
- Lenz's law: the induced current opposes the change that causes it (energy conservation).`, [
            ['Find the force on a 0.25 m wire carrying 3.0 A at right angles to a 0.040 T field.', 'F = BIL = 0.040 × 3.0 × 0.25 = 0.030 N.'],
            ['Find the radius of the path of an electron at 3.0 × 10⁷ m s⁻¹ in a 2.0 mT field.', 'r = mv/Bq = 9.11 × 10⁻³¹ × 3.0 × 10⁷ ÷ 3.2 × 10⁻²² = 0.085 m.'],
            ['A 200-turn coil of area 4.0 × 10⁻³ m² is in a 0.50 T field that falls to zero in 0.10 s. Find the average e.m.f.', 'E = NBA/t = 200 × 0.50 × 4.0 × 10⁻³ ÷ 0.10 = 4.0 V.'],
            ['In a velocity selector E = 2.0 × 10⁴ V m⁻¹ and B = 5.0 mT. Which speed passes undeflected?', 'Eq = Bqv, so v = E/B = 2.0 × 10⁴ ÷ 5.0 × 10⁻³ = 4.0 × 10⁶ m s⁻¹.'],
        ], [
            ['Magnetic flux density', 'B = F/IL for a wire at right angles to the field; unit tesla.'],
            ['Faraday\'s law', 'Induced e.m.f. equals the rate of change of magnetic flux linkage.'],
            ['Lenz\'s law', 'The induced current flows so as to oppose the change producing it.'],
        ]),
        unit(21, 'alternating-currents', '21. Alternating currents', 'alternating currents', `# Exam practice: alternating currents

## Worked example 1 — r.m.s. values and power [4 marks]
A supply has a peak voltage of 325 V. Find the r.m.s. voltage and the mean power in a 50 Ω resistor.

Worked solution
- V(rms) = V₀/√2 [1] = 325 ÷ 1.414 = 230 V [1]
- Mean power = V(rms)²/R [1] = 230² ÷ 50 = 1058 W (about 1.1 kW) [1]

## Worked example 2 — an ideal transformer [4 marks]
A transformer steps 230 V down to 12 V. The primary has 1150 turns and the secondary delivers 2.0 A. Find the secondary turns and the primary current.

Worked solution
- Ns/Np = Vs/Vp [1], so Ns = 1150 × 12 ÷ 230 = 60 turns [1]
- Ideal transformer: VpIp = VsIs [1]
- Ip = 12 × 2.0 ÷ 230 = 0.10 A [1]

## Examiner points
- The r.m.s. value of an alternating current is the steady direct current that dissipates energy at the same rate in a resistor.
- Peak power = 2 × mean power for a sinusoidal supply.
- Half-wave rectification uses one diode; full-wave uses a bridge of four. A capacitor smooths the output; a larger RC gives less ripple.`, [
            ['A supply has a peak voltage of 325 V. Find the r.m.s. voltage.', 'V(rms) = 325 ÷ √2 = 230 V.'],
            ['Find the mean power dissipated in 50 Ω by a 230 V r.m.s. supply.', 'P = 230² ÷ 50 = 1058 W.'],
            ['A transformer has 1150 primary turns and converts 230 V to 12 V. How many secondary turns does it have?', 'Ns = 1150 × 12 ÷ 230 = 60.'],
            ['How does adding a smoothing capacitor change a rectified output, and what reduces the ripple further?', 'The capacitor charges at each peak and discharges through the load between peaks, so the voltage falls only slightly. A larger capacitance or load resistance (larger RC) reduces the ripple.'],
        ], [
            ['r.m.s. current', 'The direct current that would dissipate energy at the same rate in a resistor: I(rms) = I₀/√2.'],
            ['Ideal transformer', 'Vs/Vp = Ns/Np and VpIp = VsIs.'],
            ['Full-wave rectification', 'A bridge of four diodes; both halves of the cycle give current in the same direction through the load.'],
        ]),
        unit(22, 'quantum-physics', '22. Quantum physics', 'quantum physics', `# Exam practice: quantum physics

## Worked example 1 — the photoelectric effect [5 marks]
Light of wavelength 450 nm falls on a metal of work function 2.30 eV. Find the photon energy, the maximum kinetic energy of the electrons and the stopping potential.

Worked solution
- E = hc/λ = 6.63 × 10⁻³⁴ × 3.00 × 10⁸ ÷ 450 × 10⁻⁹ = 4.42 × 10⁻¹⁹ J [1]
- = 4.42 × 10⁻¹⁹ ÷ 1.60 × 10⁻¹⁹ = 2.76 eV [1]
- KE(max) = hf − Φ [1] = 2.76 − 2.30 = 0.46 eV (7.4 × 10⁻²⁰ J) [1]
- Stopping potential = 0.46 V [1]

## Worked example 2 — de Broglie wavelength [3 marks]
Find the de Broglie wavelength of an electron accelerated from rest through 150 V.

Worked solution
- KE = eV, so p = √(2meV) [1]
- p = √(2 × 9.11 × 10⁻³¹ × 1.60 × 10⁻¹⁹ × 150) = 6.6 × 10⁻²⁴ kg m s⁻¹ [1]
- λ = h/p = 1.0 × 10⁻¹⁰ m, similar to atomic spacing, so electrons diffract through crystals [1]

## Examiner points
- Brighter light means more photons per second, so more electrons per second, but not faster electrons.
- Below the threshold frequency no electrons are emitted, however bright the light: evidence for photons.
- Line spectra: an electron moving from −3.40 eV to −13.6 eV in hydrogen emits a 10.2 eV photon of wavelength 122 nm.`, [
            ['Light of 450 nm falls on a metal with work function 2.30 eV. Find the maximum kinetic energy of the emitted electrons.', 'hf = 2.76 eV; KE(max) = 2.76 − 2.30 = 0.46 eV = 7.4 × 10⁻²⁰ J.'],
            ['Find the de Broglie wavelength of an electron accelerated through 150 V.', 'p = √(2meV) = 6.6 × 10⁻²⁴ kg m s⁻¹; λ = h/p = 1.0 × 10⁻¹⁰ m.'],
            ['An electron in hydrogen falls from −3.40 eV to −13.6 eV. Find the wavelength of the photon emitted.', 'ΔE = 10.2 eV = 1.63 × 10⁻¹⁸ J. λ = hc/ΔE = 1.22 × 10⁻⁷ m (122 nm, ultraviolet).'],
            ['Explain why increasing the intensity of light below the threshold frequency produces no photoelectrons.', 'Each electron absorbs a single photon. Below the threshold frequency one photon has less energy than the work function, and more photons per second do not change the energy of each photon.'],
        ], [
            ['Photoelectric equation', 'hf = Φ + ½mv²(max).'],
            ['de Broglie wavelength', 'λ = h/p.'],
            ['Electronvolt', '1 eV = 1.60 × 10⁻¹⁹ J: the energy gained by an electron moving through 1 V.'],
        ]),
        unit(23, 'nuclear-physics', '23. Nuclear physics', 'nuclear physics', `# Exam practice: nuclear physics

## Worked example 1 — binding energy [4 marks]
A helium-4 nucleus has mass 4.001506 u. Proton mass 1.007276 u, neutron mass 1.008665 u, 1 u = 931.5 MeV. Find the binding energy per nucleon.

Worked solution
- Mass of nucleons = 2 × 1.007276 + 2 × 1.008665 = 4.031882 u [1]
- Mass defect = 4.031882 − 4.001506 = 0.030376 u [1]
- Binding energy = 0.030376 × 931.5 = 28.3 MeV [1]
- Per nucleon = 28.3 ÷ 4 = 7.07 MeV [1]

## Worked example 2 — radioactive decay [5 marks]
Iodine-131 has a half-life of 8.0 days. A sample has an activity of 4.0 × 10⁹ Bq. Find (a) its activity after 24 days, (b) the decay constant, (c) the number of nuclei at the start.

Worked solution
- (a) 24 days = 3 half-lives, so A = 4.0 × 10⁹ ÷ 8 = 5.0 × 10⁸ Bq [1]
- (b) λ = ln 2 ÷ t½ = 0.693 ÷ (8.0 × 86 400 s) [1] = 1.0 × 10⁻⁶ s⁻¹ [1]
- (c) A = λN [1], so N = 4.0 × 10⁹ ÷ 1.0 × 10⁻⁶ = 4.0 × 10¹⁵ [1]

## Examiner points
- Convert the half-life to seconds when the activity is in Bq.
- Fission and fusion both release energy because the products have a higher binding energy per nucleon; iron-56 is near the peak.
- Decay is spontaneous (not affected by conditions) and random (cannot predict which nucleus decays next).`, [
            ['Calculate the binding energy per nucleon of helium-4 (mass 4.001506 u).', 'Mass defect 0.030376 u × 931.5 = 28.3 MeV; ÷ 4 = 7.07 MeV per nucleon.'],
            ['A source with a half-life of 8.0 days has an activity of 4.0 × 10⁹ Bq. What is its activity after 24 days?', 'Three half-lives: 4.0 × 10⁹ ÷ 2³ = 5.0 × 10⁸ Bq.'],
            ['Find the number of undecayed nuclei in a source of activity 4.0 × 10⁹ Bq with half-life 8.0 days.', 'λ = 0.693 ÷ 691 200 s = 1.0 × 10⁻⁶ s⁻¹; N = A/λ = 4.0 × 10¹⁵.'],
            ['Explain why both fission of uranium and fusion of hydrogen release energy.', 'In both cases the products have a greater binding energy per nucleon than the reactants (closer to the iron peak), so mass is lost and released as energy, E = Δmc².'],
        ], [
            ['Mass defect', 'The difference between the total mass of the separate nucleons and the mass of the nucleus.'],
            ['Activity', 'A = λN, the number of decays per second (Bq).'],
            ['Decay constant', 'Probability per unit time that a nucleus decays; λ = ln 2 / t½.'],
        ]),
        unit(24, 'medical-physics', '24. Medical physics', 'medical physics', `# Exam practice: medical physics

## Worked example 1 — ultrasound reflection [4 marks]
Soft tissue has acoustic impedance 1.63 × 10⁶ kg m⁻² s⁻¹ and bone 7.8 × 10⁶ kg m⁻² s⁻¹. Find the fraction of ultrasound intensity reflected at the boundary, and explain why a gel is used on the skin.

Worked solution
- I(R)/I₀ = (Z₂ − Z₁)²/(Z₂ + Z₁)² [1]
- = (6.17 ÷ 9.43)² = 0.43 [1]
- Air and skin have very different impedances, so almost all ultrasound (over 99.8%) would be reflected at the skin [1]
- Gel has an impedance close to skin and removes the air layer, so most ultrasound enters the body [1]

## Worked example 2 — X-ray attenuation [3 marks]
X-rays pass through 2.0 cm of material with attenuation coefficient 0.35 cm⁻¹. What fraction of the intensity is transmitted?

Worked solution
- I = I₀e^(−μx) [1]
- I/I₀ = e^(−0.35 × 2.0) = e^(−0.70) [1]
- = 0.50, so half the intensity is transmitted [1]

## Examiner points
- A sharp X-ray image needs a small focal spot and a large difference in attenuation coefficient (contrast); a contrast medium such as barium helps for soft tissue.
- CT builds a 3D image from many 2D slices taken from different angles.
- PET: a positron annihilates with an electron, producing two 0.511 MeV gamma photons moving in opposite directions; the detector finds where they came from.`, [
            ['Find the fraction of ultrasound reflected at a tissue–bone boundary (Z = 1.63 × 10⁶ and 7.8 × 10⁶ kg m⁻² s⁻¹).', '(6.17 × 10⁶ ÷ 9.43 × 10⁶)² = 0.43.'],
            ['What fraction of X-ray intensity passes through 2.0 cm of a material with μ = 0.35 cm⁻¹?', 'e^(−0.70) = 0.50.'],
            ['Calculate the energy of each photon produced when an electron and positron annihilate at rest.', 'Each photon carries mc² = 9.11 × 10⁻³¹ × (3.00 × 10⁸)² = 8.2 × 10⁻¹⁴ J = 0.511 MeV.'],
            ['Why is a coupling gel used in ultrasound scanning?', 'The impedances of air and skin differ hugely, so almost all ultrasound would reflect. Gel removes air and has an impedance close to skin, so most energy is transmitted.'],
        ], [
            ['Acoustic impedance', 'Z = ρc (density × speed of sound).'],
            ['Intensity reflection coefficient', '(Z₂ − Z₁)²/(Z₂ + Z₁)².'],
            ['Attenuation of X-rays', 'I = I₀e^(−μx).'],
        ]),
        unit(25, 'astronomy-cosmology', '25. Astronomy and cosmology', 'astronomy and cosmology', `# Exam practice: astronomy and cosmology

## Worked example 1 — Wien and Stefan–Boltzmann [5 marks]
A star has surface temperature 5800 K and radius 7.0 × 10⁸ m. Find the peak wavelength of its radiation and its luminosity.

Worked solution
- λ(max)T = 2.9 × 10⁻³ m K [1], so λ(max) = 2.9 × 10⁻³ ÷ 5800 = 5.0 × 10⁻⁷ m [1]
- L = 4πσR²T⁴ [1]
- L = 4π × 5.67 × 10⁻⁸ × (7.0 × 10⁸)² × 5800⁴ [1]
- L = 4.0 × 10²⁶ W [1]

## Worked example 2 — redshift and Hubble's law [4 marks]
The hydrogen line at 656.3 nm is observed at 662.9 nm in a galaxy's spectrum. Taking H₀ = 70 km s⁻¹ Mpc⁻¹, find its recession speed and distance.

Worked solution
- Δλ/λ = 6.6 ÷ 656.3 = 0.0101 [1]
- v = c × Δλ/λ = 3.0 × 10⁶ m s⁻¹ (3000 km s⁻¹) [1]
- d = v/H₀ [1] = 3020 ÷ 70 = 43 Mpc [1]

## Examiner points
- Radiant flux intensity falls with distance: F = L/4πd². Standard candles of known L give distances.
- Redshift of distant galaxies, increasing with distance, is evidence the universe is expanding (supports the Big Bang).
- Use λ(max) to find T, then L and T together to find the radius.`, [
            ['A red giant has its peak emission at 830 nm. Find its surface temperature.', 'T = 2.9 × 10⁻³ ÷ 830 × 10⁻⁹ = 3.5 × 10³ K.'],
            ['A star has luminosity 9.8 × 10²⁷ W and surface temperature 9940 K. Find its radius.', 'R = √(L ÷ 4πσT⁴) = √(9.8 × 10²⁷ ÷ (4π × 5.67 × 10⁻⁸ × 9940⁴)) = 1.2 × 10⁹ m.'],
            ['The calcium line emitted at 393.4 nm is observed at 401.3 nm. Find the recession speed and the distance (H₀ = 70 km s⁻¹ Mpc⁻¹).', 'v = c × Δλ/λ = 3.00 × 10⁸ × 7.9 ÷ 393.4 = 6.0 × 10⁶ m s⁻¹; d = 6000 ÷ 70 = 86 Mpc.'],
            ['A star of luminosity 4.0 × 10²⁶ W is 1.5 × 10¹¹ m away. Find the radiant flux intensity at that distance.', 'F = L/4πd² = 4.0 × 10²⁶ ÷ (4π × 2.25 × 10²²) = 1.4 × 10³ W m⁻².'],
        ], [
            ['Wien\'s displacement law', 'λ(max) ∝ 1/T; λ(max)T = 2.9 × 10⁻³ m K.'],
            ['Stefan–Boltzmann law', 'L = 4πσR²T⁴.'],
            ['Hubble\'s law', 'v = H₀d; evidence for an expanding universe.'],
        ]),
    ],
};
