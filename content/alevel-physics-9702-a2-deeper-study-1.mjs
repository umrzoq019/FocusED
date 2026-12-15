// Cambridge 9702 Physics A Level units 12 to 18 had a short lesson (about 1 500–2 000 characters)
// and an exam practice sheet. Add a deeper lesson to each: definitions in mark-scheme wording, the
// derivations the syllabus asks for, the key graphs, practical skills and a multi-step example,
// plus four stretch questions and three flashcards. Every number was recomputed.
const unit = (key, slug, ord, name, lesson, questions, cards) => ({ id: `unit_focused_9702a2_${key}`, ord, slug, name, lesson, lessonTitle: `Deeper study: ${name.replace(/^\d+\.\s*/, '')}`, questions, cards });

export const PHYSICS_9702_A2_DEEPER_STUDY_1_PACK = {
    subjectId: 'sub_alevel_phys',
    idPrefix: 'focused-9702a2-deep',
    lessonSortOrder: 2,
    summary: 'Cambridge 9702 Physics A Level units 12 to 18 had a short lesson and an exam sheet. Add a deeper lesson to each (definitions, derivations, graphs, practical skills, a multi-step example), four stretch questions and three flashcards.',
    units: [
        unit('circular_motion', 'circular-motion', 12, '12. Motion in a circle', `# Deeper study: motion in a circle

## Definitions in mark-scheme wording
- **Radian**: the angle subtended at the centre of a circle by an arc equal in length to the radius.
- **Angular velocity**: the rate of change of angular displacement.
- **Centripetal acceleration**: the acceleration of an object moving in a circle, directed towards the centre.
- **Centripetal force**: the resultant force towards the centre that causes circular motion. It is not an extra force; it is provided by tension, friction, gravity or a normal force.

## Derivations
- Arc length s = rθ. Dividing by time: **v = rω**.
- In a small time Δt the velocity turns through Δθ = ωΔt. Its magnitude stays v, so the change in velocity has magnitude vΔθ and points towards the centre. Acceleration a = vΔθ/Δt = vω, so **a = v²/r = rω²**.
- Resultant force: **F = mv²/r = mrω²**. Because F is perpendicular to the velocity, it does no work and the speed stays constant.

## Vertical circles
- Top of the circle, for an object on a string: T + mg = mv²/r. Tension is least here; the minimum speed for the string to stay taut is v = √(gr).
- Bottom: T − mg = mv²/r. Tension is greatest here.
- Over a hump of radius r, a car loses contact when mg = mv²/r, at v = √(gr).

## Banked tracks and conical pendulums
With no friction, the horizontal component of the normal force (or tension) provides mv²/r and the vertical component balances mg. Dividing: **tan θ = v²/(rg)**, where θ is the bank angle or the string’s angle to the vertical.

## Practical skills
Whirl a rubber bung on a string through a glass tube, with a weight hanging from the lower end of the string to set the tension. Time 20 revolutions for several radii. The tension mg_weight = m_bung × 4π²r/T², so a graph of T² against r is a straight line through the origin.

## Multi-step example: conical pendulum
A 0.20 kg mass on a 0.80 m string moves in a horizontal circle with the string at 30° to the vertical (g = 9.81 m s⁻²).
- Radius r = 0.80 sin 30° = 0.40 m.
- tan 30° = rω²/g, so ω² = 9.81 × 0.577 ÷ 0.40 = 14.2, ω = 3.76 rad s⁻¹, period T = 2π/ω = 1.67 s.
- Tension T cos 30° = mg, so T = 0.20 × 9.81 ÷ 0.866 = 2.27 N.
`, [
            ['A car goes over a hump-backed bridge of radius 40 m. Find the maximum speed at which it stays in contact with the road (g = 9.81 m s⁻²).', 'Contact is lost when the normal force is zero: mg = mv²/r, so v = √(gr) = √392 = 19.8 m s⁻¹.'],
            ['A wheel turns at 1200 revolutions per minute. Find the angular velocity, and the speed and acceleration of a point 0.30 m from the axis.', 'ω = 1200 × 2π ÷ 60 = 126 rad s⁻¹. v = rω = 37.7 m s⁻¹. a = rω² = 4.74 × 10³ m s⁻².'],
            ['A bucket of water is swung in a vertical circle of radius 0.90 m. Find the minimum speed at the top for the water to stay in (g = 9.81 m s⁻²).', 'At the minimum, gravity alone provides the centripetal force: v = √(gr) = √8.83 = 2.97 m s⁻¹.'],
            ['Find the bank angle for which a car can take a 120 m radius curve at 25 m s⁻¹ with no friction (g = 9.81 m s⁻²).', 'tan θ = v²/(rg) = 625 ÷ 1177 = 0.531, so θ = 28°.'],
        ], [
            ['Radian', 'Angle subtended at the centre by an arc equal in length to the radius.'],
            ['Centripetal acceleration', 'a = v²/r = rω², directed towards the centre of the circle.'],
            ['Banked track / conical pendulum', 'tan θ = v²/(rg), with no friction.'],
        ]),
        unit('gravitational_fields', 'gravitational-fields', 13, '13. Gravitational fields', `# Deeper study: gravitational fields

## Definitions in mark-scheme wording
- **Gravitational field strength**: gravitational force per unit mass.
- **Newton’s law of gravitation**: the force between two point masses is proportional to the product of their masses and inversely proportional to the square of their separation, F = Gm₁m₂/r².
- **Gravitational potential** at a point: the work done per unit mass in bringing a small test mass from infinity to that point. It is always negative because gravity is attractive.
- **Geostationary orbit**: an equatorial orbit with a period of 24 hours, moving west to east, so the satellite stays above the same point on the Earth.

## Derivations
- Field of a point mass (or a uniform sphere, outside it): g = F/m = **GM/r²**.
- Circular orbit: GMm/r² = mv²/r, so the **orbital speed v = √(GM/r)**, independent of the satellite’s mass.
- Using v = 2πr/T: GM/r² = 4π²r/T², so **T² = (4π²/GM) r³** (Kepler’s third law).
- Potential: **φ = −GM/r**. The change in potential energy when moving a mass m between two points is ΔEₚ = mΔφ. Near the surface, where g is uniform, this reduces to mgΔh.

## Reading the graphs
- g against r falls as 1/r² outside the planet.
- φ against r rises from a large negative value towards zero at infinity. The field strength is the gradient: g = −dφ/dr.
- The area under a g–r graph between two radii is the change in potential.

## Common mistakes
- Using the height above the surface instead of the distance from the centre.
- Forgetting the minus sign on potential, or calling a potential difference "negative work".
- Assuming the force needed to stay in orbit is supplied by anything other than gravity.

## Multi-step example: geostationary radius
Use GM = 3.98 × 10¹⁴ m³ s⁻², T = 86 400 s and R_Earth = 6.37 × 10⁶ m.
- r³ = GMT²/(4π²) = 3.98 × 10¹⁴ × 86 400² ÷ 39.5 = 7.53 × 10²² m³.
- r = 4.22 × 10⁷ m, so the height above the surface is 4.22 × 10⁷ − 6.37 × 10⁶ = 3.58 × 10⁷ m (about 36 000 km).
`, [
            ['Find the gravitational field strength 300 km above the Earth’s surface. Use GM = 3.98 × 10¹⁴ m³ s⁻² and R = 6.37 × 10⁶ m.', 'r = 6.67 × 10⁶ m. g = GM/r² = 3.98 × 10¹⁴ ÷ (6.67 × 10⁶)² = 8.95 N kg⁻¹.'],
            ['Find the gravitational potential at the Earth’s surface, and the energy needed to raise a 1000 kg satellite from the surface to r = 2R (GM = 3.98 × 10¹⁴ m³ s⁻², R = 6.37 × 10⁶ m).', 'φ = −GM/R = −6.25 × 10⁷ J kg⁻¹. At 2R, φ = −3.12 × 10⁷ J kg⁻¹. ΔEₚ = 1000 × 3.12 × 10⁷ = 3.1 × 10¹⁰ J.'],
            ['Satellite B orbits at four times the orbital radius of satellite A. Find the ratio of their periods.', 'T² ∝ r³, so T ∝ r^(3/2). T_B ÷ T_A = 4^(3/2) = 8.'],
            ['The Earth’s mass is 81 times the Moon’s. Where between them is the gravitational field strength zero?', 'GM_E/x² = GM_M/(d − x)², so x/(d − x) = √81 = 9 and x = 0.9d from the Earth’s centre.'],
        ], [
            ['Gravitational potential', 'Work done per unit mass bringing a small test mass from infinity to the point; φ = −GM/r.'],
            ['Orbital speed', 'v = √(GM/r), independent of the satellite’s mass.'],
            ['Geostationary orbit', 'Equatorial, period 24 h, west to east: stays above one point.'],
        ]),
        unit('temperature', 'temperature', 14, '14. Temperature', `# Deeper study: temperature

## Definitions in mark-scheme wording
- **Thermal equilibrium**: two objects are in thermal equilibrium when there is no net transfer of thermal energy between them; they are at the same temperature.
- **Thermodynamic (Kelvin) scale**: an absolute scale that does not depend on the property of any particular substance; absolute zero is 0 K. T/K = θ/°C + 273.15.
- **Specific heat capacity**: the energy required per unit mass to raise the temperature by one kelvin.
- **Specific latent heat**: the energy required per unit mass to change the state of a substance without any change in temperature (fusion: solid to liquid; vaporisation: liquid to gas).

## Thermometers
A thermometer uses a physical property that varies with temperature: the volume of a liquid, the resistance of a thermistor or metal wire, or the e.m.f. of a thermocouple. Thermocouples are small, respond quickly, cover a wide range and can be read remotely, but they are not linear.

## Equations
- Heating without change of state: **Q = mcΔθ**.
- Change of state: **Q = mL**.
- With an electrical heater: VIt = mcΔθ + energy lost. Losses make the measured c (or L) too large.

## Removing heat losses: the two-rate method
Boil a liquid at two heater powers P₁ and P₂, measuring the mass boiled off per unit time at each. If the heat loss rate h is the same at the same temperature: P₁ = (m₁/t)L + h and P₂ = (m₂/t)L + h. Subtracting: **(P₁ − P₂)t = (m₁ − m₂)L**, so h cancels.

## Reading the graphs
On a heating curve, the temperature rises in sloping sections and stays constant at the melting and boiling points while latent heat is absorbed. Steeper slopes mean a lower specific heat capacity for that phase. Lᵥ is larger than L_f: vaporisation must separate the molecules completely and do work pushing back the atmosphere, while melting only loosens the structure.

## Multi-step example
Find the energy to turn 0.050 kg of ice at −10 °C into water at 20 °C. Use c_ice = 2100, c_water = 4200 J kg⁻¹ K⁻¹ and L_f = 3.34 × 10⁵ J kg⁻¹.
- Warm the ice: 0.050 × 2100 × 10 = 1050 J.
- Melt it: 0.050 × 3.34 × 10⁵ = 16 700 J.
- Warm the water: 0.050 × 4200 × 20 = 4200 J.
- Total = 2.2 × 10⁴ J. Melting dominates.
`, [
            ['A 50 W heater runs for 5.0 minutes in a 2.0 kg aluminium block, whose temperature rises by 7.5 K. Calculate c and explain why it is larger than the accepted 900 J kg⁻¹ K⁻¹.', 'c = 50 × 300 ÷ (2.0 × 7.5) = 1000 J kg⁻¹ K⁻¹. Some of the energy is lost to the surroundings, so less heats the block than was assumed.'],
            ['A 2.0 kW kettle keeps water boiling; its mass falls by 0.040 kg in 50 s. Estimate the specific latent heat of vaporisation.', 'L = Pt/m = 2000 × 50 ÷ 0.040 = 2.5 × 10⁶ J kg⁻¹. This is an overestimate, because some of the energy is lost rather than boiling water.'],
            ['At 40 W, 1.2 g of liquid boils off per minute; at 60 W, 1.7 g boils off per minute. Find the specific latent heat.', '(P₁ − P₂)t = (m₁ − m₂)L: 20 × 60 = 0.5 × 10⁻³ × L, so L = 2.4 × 10⁶ J kg⁻¹. The heat loss cancels.'],
            ['Explain why the specific latent heat of vaporisation of water is much larger than its specific latent heat of fusion.', 'Vaporisation separates the molecules completely (breaking all the bonds) and the gas does work against the atmosphere as it expands. Melting only loosens the structure; the molecules stay close together.'],
        ], [
            ['Specific heat capacity', 'Energy per unit mass to raise the temperature by 1 K; Q = mcΔθ.'],
            ['Specific latent heat', 'Energy per unit mass to change state with no change in temperature; Q = mL.'],
            ['Thermal equilibrium', 'No net transfer of thermal energy between the objects; they are at the same temperature.'],
        ]),
        unit('ideal_gases', 'ideal-gases', 15, '15. Ideal gases', `# Deeper study: ideal gases

## Definitions in mark-scheme wording
- **Mole**: the amount of substance that contains 6.02 × 10²³ particles (the Avogadro constant N_A).
- **Ideal gas**: a gas that obeys pV = nRT (or pV = NkT) at all pressures, volumes and temperatures.
- Boltzmann constant k = R/N_A = 1.38 × 10⁻²³ J K⁻¹.

## Assumptions of the kinetic theory
- The gas is a very large number of molecules in random motion.
- The volume of the molecules is negligible compared with the volume of the container.
- Collisions with the walls and with each other are perfectly elastic.
- There are no intermolecular forces except during collisions.
- The time spent in collisions is negligible compared with the time between them.

## Derivation: pV = ⅓Nm⟨c²⟩
1. A molecule of mass m moves with velocity component cₓ in a cube of side L. Bouncing off one wall changes its momentum by 2mcₓ.
2. It returns to the same wall after time 2L/cₓ, so the average force on that wall is 2mcₓ ÷ (2L/cₓ) = mcₓ²/L.
3. For N molecules the force is Nm⟨cₓ²⟩/L, and the pressure is Nm⟨cₓ²⟩/L³ = Nm⟨cₓ²⟩/V.
4. Motion is random, so ⟨cₓ²⟩ = ⟨c_y²⟩ = ⟨c_z²⟩ = ⅓⟨c²⟩. Therefore **pV = ⅓Nm⟨c²⟩**.

## Linking to temperature
Combine with pV = NkT: ⅓m⟨c²⟩ = kT, so the **mean kinetic energy of a molecule is ½m⟨c²⟩ = (3/2)kT**. Temperature is a measure of the mean kinetic energy of the molecules. The root-mean-square speed c_rms = √⟨c²⟩ is proportional to √T.

## Reading the graphs
- p against 1/V at constant temperature: a straight line through the origin (Boyle’s law).
- V or p against θ/°C at constant pressure or volume: a straight line that extrapolates to zero at −273 °C, which defines absolute zero.

## Multi-step example
Find the r.m.s. speed of nitrogen molecules (M = 0.028 kg mol⁻¹) at 300 K.
- Mass of one molecule = 0.028 ÷ 6.02 × 10²³ = 4.65 × 10⁻²⁶ kg.
- ⟨c²⟩ = 3kT/m = 3 × 1.38 × 10⁻²³ × 300 ÷ 4.65 × 10⁻²⁶ = 2.67 × 10⁵ m² s⁻².
- c_rms = 517 m s⁻¹. Mean kinetic energy = (3/2)kT = 6.21 × 10⁻²¹ J.
`, [
            ['A 0.050 m³ cylinder holds gas at 2.0 × 10⁵ Pa and 290 K. Find the amount in moles and the number of molecules (R = 8.31 J mol⁻¹ K⁻¹).', 'n = pV/RT = 2.0 × 10⁵ × 0.050 ÷ (8.31 × 290) = 4.15 mol. N = 4.15 × 6.02 × 10²³ = 2.50 × 10²⁴.'],
            ['A sealed gas at 1.0 × 10⁵ Pa is heated from 27 °C to 127 °C at constant volume. Find the new pressure.', 'p ∝ T in kelvin: p₂ = 1.0 × 10⁵ × 400 ÷ 300 = 1.33 × 10⁵ Pa.'],
            ['The thermodynamic temperature of a gas doubles. What happens to the mean kinetic energy and to the r.m.s. speed of its molecules?', 'Mean kinetic energy ∝ T, so it doubles. c_rms ∝ √T, so it increases by a factor of √2 (about 1.41).'],
            ['In deriving pV = ⅓Nm⟨c²⟩, why does the factor ⅓ appear?', 'The motion is random, so on average the mean square speed is shared equally between the three perpendicular directions: ⟨c²⟩ = ⟨cₓ²⟩ + ⟨c_y²⟩ + ⟨c_z²⟩ = 3⟨cₓ²⟩. Only the component perpendicular to a wall contributes to the pressure on it.'],
        ], [
            ['Kinetic-theory assumptions', 'Many molecules in random motion; negligible molecular volume; elastic collisions; no forces except in collisions; collision time negligible.'],
            ['Mean kinetic energy of a molecule', '½m⟨c²⟩ = (3/2)kT.'],
            ['pV = ⅓Nm⟨c²⟩', 'From the momentum change 2mcₓ per collision and time 2L/cₓ between collisions, with ⟨cₓ²⟩ = ⅓⟨c²⟩.'],
        ]),
        unit('thermodynamics', 'thermodynamics', 16, '16. Thermodynamics', `# Deeper study: thermodynamics

## Definitions in mark-scheme wording
- **Internal energy**: the sum of the random distribution of kinetic and potential energies of the molecules in a system.
- **First law of thermodynamics**: ΔU = q + W, where ΔU is the increase in internal energy, q is the energy supplied to the system by heating and W is the work done on the system.

## Ideal gases
An ideal gas has no intermolecular forces, so its molecules have no potential energy. Its internal energy is entirely the kinetic energy of the molecules, which is proportional to the thermodynamic temperature. So ΔU = 0 whenever the temperature is unchanged.

## Signs and work
- The work done **on** a gas at constant pressure is W = −pΔV: positive when it is compressed, negative when it expands.
- q is positive when energy is supplied to the gas and negative when it loses heat.
- A table with columns q, W and ΔU for each stage of a cycle is the clearest way to answer exam questions.

## Special processes
- **Constant volume**: W = 0, so ΔU = q.
- **Constant temperature (isothermal)** for an ideal gas: ΔU = 0, so q = −W. Heat supplied all goes into work done by the gas.
- **Complete cycle**: the gas returns to its starting state, so the total ΔU = 0, and the net heat supplied equals the net work done by the gas.

## Reading the graphs
On a p–V diagram, the area under a curve is the work done by (or on) the gas. For a cycle, the enclosed area is the net work. Going clockwise, the gas does net work on the surroundings.

## Phase changes
Melting at constant temperature increases the internal energy by increasing the molecular potential energy; the kinetic energy (and so the temperature) stays the same.

## Multi-step example
A gas is heated at a constant 1.0 × 10⁵ Pa and expands from 1.0 × 10⁻³ to 3.0 × 10⁻³ m³, absorbing 500 J.
- Work done on the gas W = −pΔV = −1.0 × 10⁵ × 2.0 × 10⁻³ = −200 J.
- ΔU = q + W = 500 − 200 = +300 J. The internal energy (and the temperature of an ideal gas) increases.
`, [
            ['A gas is compressed at a constant 2.0 × 10⁵ Pa from 5.0 × 10⁻³ to 3.0 × 10⁻³ m³ and loses 250 J of heat. Find ΔU.', 'W on the gas = +2.0 × 10⁵ × 2.0 × 10⁻³ = +400 J. q = −250 J. ΔU = q + W = +150 J, so the temperature rises.'],
            ['An ideal gas in a rigid sealed container is given 120 J of heat. Find the work done and the change in internal energy.', 'The volume is constant, so W = 0 and ΔU = q = +120 J.'],
            ['Explain why the internal energy of an ideal gas depends only on its temperature.', 'An ideal gas has no intermolecular forces, so the molecules have no potential energy. The internal energy is only the random kinetic energy of the molecules, which is proportional to the thermodynamic temperature.'],
            ['An ideal gas expands at constant temperature and absorbs 80 J of heat. Find ΔU and the work done on the gas.', 'Constant temperature, so ΔU = 0. Then W = −q = −80 J: the gas does 80 J of work on its surroundings.'],
        ], [
            ['Internal energy', 'Sum of the random distribution of molecular kinetic and potential energies.'],
            ['First law of thermodynamics', 'ΔU = q + W: increase in internal energy = heat supplied to the system + work done on it.'],
            ['Work done on a gas', 'W = −pΔV at constant pressure; positive when compressed.'],
        ]),
        unit('oscillations', 'oscillations', 17, '17. Oscillations', `# Deeper study: oscillations

## Definitions in mark-scheme wording
- **Simple harmonic motion**: motion in which the acceleration is proportional to the displacement from a fixed point and always directed towards that point: a = −ω²x.
- **Angular frequency**: ω = 2πf = 2π/T.
- **Damping**: the loss of energy from an oscillating system, which reduces its amplitude.
- **Free oscillation**: oscillation at the natural frequency with no driving force. **Forced oscillation**: driven by a periodic external force.
- **Resonance**: the maximum amplitude of a forced oscillation, which occurs when the driving frequency equals the natural frequency.

## Equations and derivations
- Displacement x = x₀ sin ωt (or cos ωt if timing starts at the maximum displacement).
- Velocity v = ±ω√(x₀² − x²), so v_max = ωx₀ at x = 0.
- Maximum acceleration = ω²x₀ at x = ±x₀.
- Kinetic energy = ½mω²(x₀² − x²); total energy = **½mω²x₀²**, constant without damping.

## Reading the graphs
- Velocity leads displacement by a quarter cycle (π/2); acceleration is in antiphase with displacement.
- a against x is a straight line through the origin with gradient −ω².
- Kinetic and potential energy against x are parabolas whose sum is a horizontal line.

## Damping and resonance
- **Light damping**: the amplitude decreases gradually (exponentially) and the period is almost unchanged.
- **Critical damping**: the system returns to equilibrium in the shortest time without oscillating (car suspension).
- **Heavy damping**: it returns slowly without oscillating.
- More damping lowers and broadens the resonance peak and moves it to a slightly lower frequency.
- Resonance is useful (microwave heating, tuning a radio, MRI) and harmful (bridges, machinery).

## Practical skills
For a mass on a spring, time 20 oscillations for several masses. T = 2π√(m/k), so a graph of T² against m is a straight line with gradient 4π²/k. Start timing as the mass passes through the equilibrium position, where it moves fastest.

## Multi-step example
A 0.40 kg mass oscillates on a spring at 2.0 Hz with amplitude 0.050 m.
- ω = 2π × 2.0 = 12.6 rad s⁻¹.
- v_max = ωx₀ = 0.628 m s⁻¹; a_max = ω²x₀ = 7.90 m s⁻².
- Total energy = ½mv_max² = ½ × 0.40 × 0.628² = 0.079 J.
- Speed at x = 0.030 m: ω√(x₀² − x²) = 12.6 × 0.040 = 0.503 m s⁻¹.
`, [
            ['A graph of acceleration against displacement for an oscillator is a straight line through the origin with gradient −160 s⁻². Find the frequency.', 'ω² = 160, so ω = 12.6 rad s⁻¹ and f = ω/2π = 2.0 Hz.'],
            ['A graph of T² against m for a mass–spring system has gradient 0.20 s² kg⁻¹. Find the spring constant.', 'T² = (4π²/k)m, so k = 4π² ÷ 0.20 = 197 N m⁻¹.'],
            ['Why is critical damping used in car suspension?', 'After a bump the car returns to its equilibrium position in the shortest possible time without oscillating, so the ride is not bouncy.'],
            ['An SHM oscillator is at maximum positive displacement x₀. State its velocity and acceleration.', 'Velocity is zero; the acceleration is maximum, −ω²x₀, directed towards the equilibrium position.'],
        ], [
            ['Simple harmonic motion', 'Acceleration proportional to displacement from a fixed point and directed towards it: a = −ω²x.'],
            ['Resonance', 'Maximum amplitude when the driving frequency equals the natural frequency.'],
            ['Critical damping', 'Returns to equilibrium in the shortest time without oscillating.'],
        ]),
        unit('electric_fields', 'electric-fields', 18, '18. Electric fields', `# Deeper study: electric fields

## Definitions in mark-scheme wording
- **Electric field strength**: the force per unit positive charge acting on a stationary charge.
- **Coulomb’s law**: the force between two point charges is proportional to the product of the charges and inversely proportional to the square of their separation, F = Q₁Q₂/(4πε₀r²).
- **Electric potential** at a point: the work done per unit positive charge in bringing a small test charge from infinity to that point.
- Electric field strength equals the negative of the potential gradient: E = −dV/dx.

## Derivations
- Field of a point charge: E = F/q = **Q/(4πε₀r²)**.
- Potential of a point charge: **V = Q/(4πε₀r)**. It is positive near a positive charge and negative near a negative one.
- Uniform field between parallel plates: **E = V/d**. The work done moving a charge q through a p.d. V is W = qV.

## Charged particles in a uniform field
The force qE is constant, so the motion is like a projectile’s. Parallel to the plates the velocity is constant; perpendicular to them the acceleration is a = qE/m. The path is a parabola. Outside the plates the particle travels in a straight line.

## Comparing with gravitational fields
Both are inverse-square fields with potentials ∝ 1/r. Gravity is always attractive, so gravitational potential is always negative. Electric forces can attract or repel, so electric potential can be positive or negative.

## Reading field diagrams
Field lines show the direction of the force on a positive charge; closer lines mean a stronger field. Equipotentials are perpendicular to field lines. Between parallel plates the lines are evenly spaced (uniform) except near the edges.

## Multi-step example: deflecting an electron
An electron enters midway between plates 2.0 cm apart and 5.0 cm long, at 2.0 × 10⁷ m s⁻¹ parallel to them. The p.d. is 200 V.
- E = 200 ÷ 0.020 = 1.0 × 10⁴ V m⁻¹, so a = eE/m = 1.6 × 10⁻¹⁹ × 1.0 × 10⁴ ÷ 9.11 × 10⁻³¹ = 1.76 × 10¹⁵ m s⁻².
- Time between the plates t = 0.050 ÷ 2.0 × 10⁷ = 2.5 × 10⁻⁹ s.
- Deflection = ½at² = 5.5 × 10⁻³ m. This is less than the 1.0 cm to the plate, so the electron emerges.
`, [
            ['Find the force between charges of +3.0 nC and −2.0 nC that are 0.050 m apart (1/4πε₀ = 8.99 × 10⁹ N m² C⁻²).', 'F = 8.99 × 10⁹ × 3.0 × 10⁻⁹ × 2.0 × 10⁻⁹ ÷ 0.050² = 2.2 × 10⁻⁵ N, attractive.'],
            ['Find the potential 0.20 m from a +5.0 nC point charge and the work done bringing a +1.0 nC charge there from infinity.', 'V = 8.99 × 10⁹ × 5.0 × 10⁻⁹ ÷ 0.20 = 225 V. W = qV = 1.0 × 10⁻⁹ × 225 = 2.2 × 10⁻⁷ J.'],
            ['An oil drop of mass 2.0 × 10⁻¹⁵ kg is held stationary between plates 1.5 cm apart with a p.d. of 1840 V. Find its charge (g = 9.81 m s⁻²).', 'qV/d = mg, so q = mgd/V = 2.0 × 10⁻¹⁵ × 9.81 × 0.015 ÷ 1840 = 1.6 × 10⁻¹⁹ C, one electronic charge.'],
            ['Charges +4Q and +Q are 0.30 m apart. Where between them is the electric field strength zero?', '4Q/x² = Q/(0.30 − x)², so x/(0.30 − x) = 2 and x = 0.20 m from the +4Q charge.'],
        ], [
            ['Electric field strength', 'Force per unit positive charge on a stationary charge; E = V/d in a uniform field.'],
            ['Electric potential', 'Work done per unit positive charge bringing a small test charge from infinity; V = Q/(4πε₀r).'],
            ['Field and potential', 'E = −dV/dx: field strength is the negative potential gradient.'],
        ]),
    ],
};
