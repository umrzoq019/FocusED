// Cambridge International AS & A Level Physics 9702: the course stopped at AS (units 1 to 11).
// This pack adds the A Level units 12 to 25 of the 2025–2027 syllabus, each with a lesson covering
// every subtopic, worked examples, common mistakes, worked questions and flashcards. Every number
// was recomputed with g = 9.81 m s⁻², G = 6.67 × 10⁻¹¹ N m² kg⁻², e = 1.60 × 10⁻¹⁹ C,
// mₑ = 9.11 × 10⁻³¹ kg, h = 6.63 × 10⁻³⁴ J s, c = 3.00 × 10⁸ m s⁻¹, k = 1.38 × 10⁻²³ J K⁻¹,
// R = 8.31 J mol⁻¹ K⁻¹, ε₀ = 8.85 × 10⁻¹² F m⁻¹ and σ = 5.67 × 10⁻⁸ W m⁻² K⁻⁴.
const unit = (ord, slug, name, lesson, questions, cards) => ({ id: `unit_focused_9702a2_${slug.replaceAll('-', '_')}`, create: true, ord, slug, name, lesson, questions, cards });

export const PHYSICS_9702_A2_PACK = {
    subjectId: 'sub_alevel_phys',
    idPrefix: 'focused-9702a2',
    summary: 'Cambridge 9702 Physics had only the AS units. Add the A Level units 12 to 25, each with a full lesson, worked questions and public flashcards, and give unit 11 its own name now that nuclear physics has a unit.',
    renameUnits: [['unit_alp_particles', '11. Particle physics']],
    units: [
        unit(12, 'circular-motion', '12. Motion in a circle', `# Motion in a circle

## Angles in radians
One radian is the angle subtended at the centre of a circle by an arc equal in length to the radius, so arc length s = rθ and a full turn is 2π rad. 0.50 rad is 28.6°.

## Angular speed
Angular speed ω is the rate of change of angle: ω = Δθ/Δt = 2π/T = 2πf. A point at radius r moves with speed v = rω. A wheel turning at 600 revolutions per minute has ω = 600 × 2π ÷ 60 = 62.8 rad s⁻¹, so a point 0.30 m from the axle moves at 18.8 m s⁻¹.

## Centripetal acceleration and force
An object moving in a circle at constant speed is accelerating, because its velocity changes direction. The acceleration points to the centre:

a = v²/r = rω²

A resultant force F = mv²/r = mrω² towards the centre is needed. It is not a new kind of force: it is provided by tension, friction, gravity, a normal contact force or a combination.

Worked example: a 1200 kg car rounds a bend of radius 50 m at 15 m s⁻¹. a = 15² ÷ 50 = 4.5 m s⁻², so friction must supply F = 1200 × 4.5 = 5400 N towards the centre.

## Vertical circles
At the top of a loop both weight and the contact force (or tension) point down: T + mg = mv²/r. The minimum speed at the top is when T = 0: v = √(gr). For r = 2.0 m, v = 4.43 m s⁻¹.

At the bottom the tension points up and the weight down: T − mg = mv²/r, so the string tension is greatest there. A 0.20 kg stone on a 0.50 m string moving at 6.0 m s⁻¹ at the bottom needs T = 0.20 × 9.81 + 0.20 × 6.0² ÷ 0.50 = 16.4 N.

## Common mistakes
- Drawing a "centrifugal force" outwards on a free-body diagram. In the ground frame there is none.
- Forgetting to convert revolutions per minute to rad s⁻¹.
- Using v = rω with r in cm.`, [
            ['Convert 45° to radians and find the arc length it cuts on a circle of radius 0.40 m.', '45° × π ÷ 180 = 0.785 rad. s = rθ = 0.40 × 0.785 = 0.314 m.'],
            ['A wheel turns at 600 revolutions per minute. Find its angular speed and the speed of a point 0.30 m from the axle.', 'ω = 600 × 2π ÷ 60 = 62.8 rad s⁻¹. v = rω = 0.30 × 62.8 = 18.8 m s⁻¹.'],
            ['A 1200 kg car rounds a bend of radius 50 m at 15 m s⁻¹. Find the centripetal acceleration and the friction force needed.', 'a = v²/r = 225 ÷ 50 = 4.5 m s⁻². F = ma = 1200 × 4.5 = 5400 N, directed towards the centre of the bend.'],
            ['Find the minimum speed at the top of a vertical loop of radius 2.0 m.', 'At the minimum speed the contact force is zero, so mg = mv²/r and v = √(gr) = √(9.81 × 2.0) = 4.43 m s⁻¹.'],
            ['A 0.20 kg stone is whirled in a vertical circle on a 0.50 m string. At the bottom it moves at 6.0 m s⁻¹. Find the tension.', 'T − mg = mv²/r, so T = 0.20 × 9.81 + 0.20 × 36 ÷ 0.50 = 1.96 + 14.4 = 16.4 N.'],
        ], [
            ['Radian', 'The angle subtended at the centre of a circle by an arc equal in length to the radius.'],
            ['Angular speed ω', 'Rate of change of angle: ω = 2π/T, and v = rω.'],
            ['Centripetal acceleration', 'a = v²/r = rω², directed towards the centre of the circle.'],
            ['Minimum speed at the top of a vertical loop', 'v = √(gr), when the tension or contact force is zero.'],
        ]),
        unit(13, 'gravitational-fields', '13. Gravitational fields', `# Gravitational fields

## Field strength
A gravitational field is a region where a mass feels a force. Field strength g is the force per unit mass: g = F/m, in N kg⁻¹. Near the Earth’s surface the field is almost uniform and g ≈ 9.81 N kg⁻¹.

## Newton’s law of gravitation
Two point masses attract with F = GMm/r², where r is the distance between their centres. A uniform sphere acts as a point mass at its centre. So the field of a planet is g = GM/r².

Check: for the Earth, M = 5.97 × 10²⁴ kg and R = 6.37 × 10⁶ m, giving g = 9.81 N kg⁻¹ at the surface. At a height equal to one Earth radius, r doubles and g falls to a quarter: 2.45 N kg⁻¹.

## Potential
Gravitational potential φ at a point is the work done per unit mass in bringing a small test mass from infinity to that point. φ = −GM/r. It is negative because gravity is attractive: work is done by the field as the mass comes in, and zero potential is at infinity. At the Earth’s surface φ = −6.25 × 10⁷ J kg⁻¹.

Gravitational potential energy of a mass m is Eₚ = mφ = −GMm/r. The change when moving between two radii is ΔEₚ = mΔφ. The familiar mgΔh is the special case of a uniform field.

## Circular orbits
Gravity provides the centripetal force: GMm/r² = mv²/r, so v = √(GM/r) and, using v = 2πr/T, T² = (4π²/GM)r³.

A geostationary satellite orbits above the equator, in the same direction as the Earth spins, with a period of 24 hours, so it stays above one point. r³ = GMT²/4π² gives r = 4.22 × 10⁷ m, a height of about 3.59 × 10⁷ m, and an orbital speed of 3.07 × 10³ m s⁻¹.

## Common mistakes
- Using the height above the surface instead of the distance from the centre.
- Treating potential as positive, or forgetting that potential energy increases (becomes less negative) as r increases.
- Saying an orbiting astronaut is weightless because there is no gravity. Gravity is still about 90% of its surface value in low orbit; the astronaut is in free fall.`, [
            ['Show that g at the Earth’s surface is about 9.8 N kg⁻¹ (M = 5.97 × 10²⁴ kg, R = 6.37 × 10⁶ m).', 'g = GM/R² = 6.67 × 10⁻¹¹ × 5.97 × 10²⁴ ÷ (6.37 × 10⁶)² = 9.81 N kg⁻¹.'],
            ['Find g at a height of 6.37 × 10⁶ m above the Earth’s surface.', 'The distance from the centre doubles, so g falls by a factor of 4: 9.81 ÷ 4 = 2.45 N kg⁻¹.'],
            ['Calculate the gravitational potential at the Earth’s surface and explain its sign.', 'φ = −GM/R = −6.25 × 10⁷ J kg⁻¹. It is negative because zero is defined at infinity and work is done by the field as a mass moves towards the Earth.'],
            ['Calculate the radius of a geostationary orbit.', 'T = 24 × 3600 = 86 400 s. r³ = GMT²/4π², so r = 4.22 × 10⁷ m (height about 3.59 × 10⁷ m above the surface).'],
            ['Derive the speed of a satellite in a circular orbit of radius r and find it for r = 4.22 × 10⁷ m.', 'GMm/r² = mv²/r gives v = √(GM/r) = √(6.67 × 10⁻¹¹ × 5.97 × 10²⁴ ÷ 4.22 × 10⁷) = 3.07 × 10³ m s⁻¹.'],
        ], [
            ['Gravitational field strength', 'Force per unit mass: g = F/m = GM/r² for a point or spherical mass.'],
            ['Gravitational potential', 'Work done per unit mass bringing a small mass from infinity to the point: φ = −GM/r.'],
            ['Kepler’s third law from gravitation', 'T² = (4π²/GM)r³ for a circular orbit.'],
            ['Geostationary orbit', 'Equatorial, same direction as the Earth’s rotation, period 24 h, radius about 4.2 × 10⁷ m.'],
        ]),
        unit(14, 'temperature', '14. Temperature', `# Temperature

## Thermal equilibrium
Energy flows by heating from a region of higher temperature to one of lower temperature. Two objects in thermal equilibrium are at the same temperature and there is no net energy transfer between them.

## Temperature scales
The thermodynamic (kelvin) scale does not depend on the property of any substance. Absolute zero, 0 K, is the temperature at which a substance has minimum internal energy. T/K = θ/°C + 273.15. A temperature change of 1 K equals a change of 1 °C.

Practical thermometers use a physical property that varies with temperature: the resistance of a thermistor, the e.m.f. of a thermocouple, the volume of a liquid. A thermocouple is small, responds quickly and covers a wide range; it can be read remotely.

## Specific heat capacity
The specific heat capacity c is the energy needed per unit mass per unit temperature rise: Q = mcΔθ.

Heating 0.50 kg of water (c = 4200 J kg⁻¹ K⁻¹) from 20 °C to 100 °C needs Q = 0.50 × 4200 × 80 = 1.68 × 10⁵ J.

Electrical method: a 50 W heater runs for 300 s in a 1.0 kg metal block and its temperature rises by 15 K. c = Pt/(mΔθ) = 15 000 ÷ 15 = 1000 J kg⁻¹ K⁻¹. Energy lost to the surroundings makes this an overestimate; insulate the block, or start below room temperature and finish the same amount above it.

## Specific latent heat
Specific latent heat L is the energy needed per unit mass to change state without a change in temperature: Q = mL. Fusion is melting; vaporisation is boiling. Boiling 0.20 kg of water (L = 2.26 × 10⁶ J kg⁻¹) needs 4.52 × 10⁵ J.

L of vaporisation is much larger than L of fusion, because molecules must be separated completely and the gas does work pushing back the atmosphere.

## Common mistakes
- Adding 273 to a temperature difference. Differences are the same in K and °C.
- Using Q = mcΔθ during a change of state, when the temperature does not change.`, [
            ['Convert 27 °C and −196 °C to kelvin.', '27 + 273.15 = 300.15 K (about 300 K). −196 + 273.15 = 77.15 K (about 77 K).'],
            ['How much energy heats 0.50 kg of water from 20 °C to 100 °C? (c = 4200 J kg⁻¹ K⁻¹)', 'Q = mcΔθ = 0.50 × 4200 × 80 = 1.68 × 10⁵ J.'],
            ['A 50 W heater raises the temperature of a 1.0 kg block by 15 K in 300 s. Find c, and say whether heat loss makes it too high or too low.', 'c = Pt/(mΔθ) = 50 × 300 ÷ (1.0 × 15) = 1000 J kg⁻¹ K⁻¹. Some energy is lost, so less heats the block than assumed: the value is too high.'],
            ['How much energy is needed to boil away 0.20 kg of water already at 100 °C? (L = 2.26 × 10⁶ J kg⁻¹)', 'Q = mL = 0.20 × 2.26 × 10⁶ = 4.52 × 10⁵ J.'],
            ['Explain why the temperature of melting ice stays at 0 °C while it is heated.', 'The energy supplied breaks bonds between molecules, increasing their potential energy. Their mean kinetic energy, and so the temperature, does not change until all the ice has melted.'],
        ], [
            ['Thermal equilibrium', 'No net energy transfer by heating between objects, because they are at the same temperature.'],
            ['Absolute zero', '0 K: the temperature at which a substance has minimum internal energy.'],
            ['Specific heat capacity', 'Energy per unit mass per unit temperature change: Q = mcΔθ.'],
            ['Specific latent heat', 'Energy per unit mass to change state at constant temperature: Q = mL.'],
        ]),
        unit(15, 'ideal-gases', '15. Ideal gases', `# Ideal gases

## Amount of substance
The mole is the amount of substance containing 6.02 × 10²³ particles (the Avogadro constant N_A). Number of particles N = nN_A.

## The ideal gas equation
An ideal gas obeys pV = nRT at all pressures, volumes and temperatures, with T in kelvin and R = 8.31 J mol⁻¹ K⁻¹. In terms of molecules, pV = NkT, where the Boltzmann constant k = R/N_A = 1.38 × 10⁻²³ J K⁻¹.

Example: 0.024 m³ of gas at 1.0 × 10⁵ Pa and 300 K contains n = pV/RT = 0.963 mol, which is 5.80 × 10²³ molecules.

For a fixed mass, p₁V₁/T₁ = p₂V₂/T₂. At constant temperature (Boyle’s law) compressing 3.0 litres at 2.0 × 10⁵ Pa to 1.2 litres raises the pressure to 5.0 × 10⁵ Pa.

## Kinetic theory
Assumptions: a very large number of molecules in random motion; molecules have negligible volume compared with the container; collisions are elastic; there are no forces between molecules except during collisions; collisions last a negligible time compared with the time between them.

Pressure arises because molecules change momentum when they hit the walls; the rate of change of momentum per unit area is the pressure. The model gives pV = ⅓Nm⟨c²⟩, where ⟨c²⟩ is the mean square speed.

Combining with pV = NkT gives the mean translational kinetic energy of a molecule:

½m⟨c²⟩ = (3/2)kT

So the thermodynamic temperature is proportional to the mean kinetic energy of the molecules. At 300 K this is 6.21 × 10⁻²¹ J. A nitrogen molecule (m = 4.65 × 10⁻²⁶ kg) then has a root-mean-square speed √(3kT/m) = 517 m s⁻¹.

## Common mistakes
- Using °C in pV = nRT.
- Confusing the root-mean-square speed √⟨c²⟩ with the mean speed.
- Writing ⟨c⟩² for ⟨c²⟩.`, [
            ['How many moles and molecules are in 0.024 m³ of gas at 1.0 × 10⁵ Pa and 300 K?', 'n = pV/RT = 1.0 × 10⁵ × 0.024 ÷ (8.31 × 300) = 0.963 mol. N = nN_A = 5.80 × 10²³ molecules.'],
            ['A gas at 2.0 × 10⁵ Pa occupies 3.0 litres. It is compressed at constant temperature to 1.2 litres. Find the new pressure.', 'p₁V₁ = p₂V₂, so p₂ = 2.0 × 10⁵ × 3.0 ÷ 1.2 = 5.0 × 10⁵ Pa.'],
            ['Calculate the mean translational kinetic energy of a gas molecule at 300 K.', '½m⟨c²⟩ = (3/2)kT = 1.5 × 1.38 × 10⁻²³ × 300 = 6.21 × 10⁻²¹ J.'],
            ['Find the r.m.s. speed of nitrogen molecules (m = 4.65 × 10⁻²⁶ kg) at 300 K.', 'c_rms = √(3kT/m) = √(3 × 1.38 × 10⁻²³ × 300 ÷ 4.65 × 10⁻²⁶) = 517 m s⁻¹.'],
            ['Explain, using molecules, why the pressure of a gas in a sealed rigid container rises when it is heated.', 'Higher temperature means higher mean kinetic energy, so molecules move faster. They hit the walls more often and with a larger change in momentum each time, so the force per unit area increases.'],
        ], [
            ['Ideal gas equation', 'pV = nRT = NkT, with T in kelvin.'],
            ['Boltzmann constant', 'k = R/N_A = 1.38 × 10⁻²³ J K⁻¹.'],
            ['Kinetic theory result', 'pV = ⅓Nm⟨c²⟩.'],
            ['Mean kinetic energy and temperature', '½m⟨c²⟩ = (3/2)kT: temperature is proportional to the mean translational kinetic energy.'],
        ]),
        unit(16, 'thermodynamics', '16. Thermodynamics', `# Thermodynamics

## Internal energy
Internal energy is the sum of a random distribution of kinetic and potential energies of the molecules in a system. Raising the temperature increases the kinetic part; changing state changes the potential part. For an ideal gas there are no intermolecular forces, so the internal energy is kinetic only and depends only on temperature.

## Work done by a gas
When a gas expands at constant pressure p by ΔV, it does work W = pΔV on its surroundings. On a p–V graph the work is the area under the line.

## The first law
The increase in internal energy equals the energy supplied by heating plus the work done on the system:

ΔU = q + W

Signs matter. W is the work done on the gas. When the gas expands, work is done by it and W is negative.

Worked example: 500 J of heat is supplied to a gas, which expands at a constant 1.0 × 10⁵ Pa from 2.0 × 10⁻³ m³ to 5.0 × 10⁻³ m³. Work done by the gas = pΔV = 1.0 × 10⁵ × 3.0 × 10⁻³ = 300 J, so W = −300 J. ΔU = 500 − 300 = +200 J, and the gas gets hotter.

## Special changes
- Constant volume: W = 0, so ΔU = q.
- Constant temperature (ideal gas): ΔU = 0, so q = −W; heat supplied equals work done by the gas.
- No heat exchange (very fast, or insulated): q = 0, so ΔU = W. A rapid compression warms the gas; a rapid expansion cools it.
- A complete cycle returns to the start, so ΔU = 0 around the cycle and the net work is the area enclosed on the p–V graph.

## Common mistakes
- Mixing the sign conventions for W. In 9702, W is work done on the system.
- Thinking the internal energy of a real substance depends only on temperature: during melting it rises at constant temperature.`, [
            ['A gas expands at a constant 1.0 × 10⁵ Pa from 2.0 × 10⁻³ m³ to 5.0 × 10⁻³ m³ while 500 J is supplied by heating. Find ΔU.', 'Work done by the gas = pΔV = 300 J, so W (on the gas) = −300 J. ΔU = q + W = 500 − 300 = +200 J.'],
            ['A gas is compressed quickly with 80 J of work done on it and no time for heat transfer. Find ΔU and describe the temperature change.', 'q = 0 and W = +80 J, so ΔU = +80 J. The internal energy rises, so the temperature of the gas increases.'],
            ['Heat of 150 J is supplied to a gas in a rigid container. Find the work done and ΔU.', 'The volume is constant, so W = 0 and ΔU = q = +150 J.'],
            ['An ideal gas expands at constant temperature, doing 240 J of work. How much heat was supplied?', 'Constant temperature means ΔU = 0 for an ideal gas. W = −240 J, so q = −W = 240 J.'],
            ['Explain why the internal energy of an ideal gas depends only on its temperature.', 'There are no forces between ideal-gas molecules, so there is no intermolecular potential energy. The internal energy is the total kinetic energy, which is proportional to the thermodynamic temperature.'],
        ], [
            ['Internal energy', 'Sum of the random distribution of kinetic and potential energies of the molecules.'],
            ['First law of thermodynamics', 'ΔU = q + W, where W is the work done on the system.'],
            ['Work done by a gas', 'W = pΔV at constant pressure; the area under a p–V graph.'],
            ['Cycle on a p–V graph', 'ΔU = 0 over the cycle; net work is the enclosed area.'],
        ]),
        unit(17, 'oscillations', '17. Oscillations', `# Oscillations

## Describing oscillations
Displacement x, amplitude x₀, period T, frequency f, angular frequency ω = 2πf = 2π/T, and phase difference (in radians or degrees) between two oscillations of the same frequency.

## Simple harmonic motion
SHM is defined by acceleration proportional to displacement and directed towards a fixed point:

a = −ω²x

Solutions: x = x₀ sin ωt (starting at the centre) or x = x₀ cos ωt (starting at an extreme). The speed is v = ±ω√(x₀² − x²), maximum v₀ = ωx₀ at the centre. The maximum acceleration ω²x₀ is at the extremes.

Worked example: a mass on a spring oscillates with T = 0.50 s and amplitude 0.040 m. ω = 2π ÷ 0.50 = 12.6 rad s⁻¹. v₀ = ωx₀ = 0.503 m s⁻¹, a_max = ω²x₀ = 6.32 m s⁻². At x = 0.020 m the speed is ω√(0.040² − 0.020²) = 0.435 m s⁻¹.

Graphs: displacement, velocity and acceleration are all sinusoidal. Velocity leads displacement by π/2; acceleration is in antiphase with displacement.

## Energy
Total energy E = ½mω²x₀², constant without damping. Kinetic energy is ½mω²(x₀² − x²) and potential energy ½mω²x². For m = 0.20 kg in the example above, E = 0.0253 J.

## Damping and resonance
Damping removes energy, so the amplitude falls. Light damping: many oscillations with slowly falling amplitude. Critical damping: returns to equilibrium in the shortest time without oscillating (car suspension). Heavy damping: returns slowly without oscillating.

Forced oscillations take the driver’s frequency. Resonance is a maximum amplitude when the driving frequency equals the natural frequency. More damping lowers and broadens the peak and moves it to a slightly lower frequency. Useful: microwave ovens, MRI, tuning circuits. Harmful: bridges and machines shaking.

## Common mistakes
- Using f where ω is needed.
- Forgetting the minus sign in a = −ω²x: it shows the restoring direction.`, [
            ['A mass on a spring has period 0.50 s and amplitude 0.040 m. Find ω, the maximum speed and the maximum acceleration.', 'ω = 2π/T = 12.6 rad s⁻¹. v₀ = ωx₀ = 12.6 × 0.040 = 0.503 m s⁻¹. a_max = ω²x₀ = 158 × 0.040 = 6.32 m s⁻².'],
            ['For the same oscillator, find the speed at x = 0.020 m.', 'v = ω√(x₀² − x²) = 12.6 × √(0.0016 − 0.0004) = 12.6 × 0.0346 = 0.435 m s⁻¹.'],
            ['The mass is 0.20 kg. Find the total energy of the oscillation.', 'E = ½mω²x₀² = ½mv₀² = 0.5 × 0.20 × 0.503² = 0.0253 J.'],
            ['State the condition for simple harmonic motion and explain the minus sign.', 'Acceleration is proportional to displacement from a fixed point and always directed towards it: a = −ω²x. The minus sign shows the acceleration is opposite to the displacement.'],
            ['Explain how increasing the damping changes a resonance curve.', 'The peak amplitude is lower, the peak is broader, and the resonant frequency moves slightly below the natural frequency.'],
        ], [
            ['Defining equation of SHM', 'a = −ω²x: acceleration proportional to displacement and directed towards the equilibrium position.'],
            ['Speed in SHM', 'v = ±ω√(x₀² − x²); maximum v₀ = ωx₀ at the centre.'],
            ['Total energy in SHM', 'E = ½mω²x₀².'],
            ['Resonance', 'Maximum amplitude when the driving frequency equals the natural frequency.'],
        ]),
        unit(18, 'electric-fields', '18. Electric fields', `# Electric fields

## Field strength
An electric field is a region where a charge feels a force. Field strength E is the force per unit positive charge: E = F/q, in N C⁻¹ or V m⁻¹. Field lines run from positive to negative charge.

## Uniform fields
Between parallel plates the field is uniform: E = ΔV/Δd. Plates 4.0 mm apart with 2000 V across them give E = 5.0 × 10⁵ V m⁻¹, and an electron there feels F = eE = 8.0 × 10⁻¹⁴ N.

A charged particle entering at right angles to the field has constant velocity along the plates and constant acceleration across them, so it follows a parabola, like a projectile.

## Point charges
Coulomb’s law: F = Qq/(4πε₀r²), with ε₀ = 8.85 × 10⁻¹² F m⁻¹. The field of a point charge is E = Q/(4πε₀r²). A charged conducting sphere acts as a point charge at its centre for points outside it.

Example: Q = +2.0 nC. At r = 0.10 m, E = 1.80 × 10³ N C⁻¹.

## Potential
Electric potential V at a point is the work done per unit positive charge bringing a small test charge from infinity to the point. For a point charge, V = Q/(4πε₀r): positive near a positive charge, negative near a negative one. In the example, V = 180 V at 0.10 m. The field strength is the negative potential gradient: E = −ΔV/Δx.

Electric potential energy of two point charges is Eₚ = Qq/(4πε₀r). A charge q moved through a potential difference ΔV changes its energy by qΔV. An electron accelerated from rest through 500 V gains 8.0 × 10⁻¹⁷ J and reaches 1.33 × 10⁷ m s⁻¹.

## Comparing with gravity
Both follow inverse-square laws for points. Gravity only attracts and its potential is always negative; electric forces attract or repel, and potential can be either sign.

## Common mistakes
- Using d in mm in E = V/d.
- Forgetting that E is a vector: add fields from several charges as vectors, but add potentials as scalars.`, [
            ['Plates 4.0 mm apart have 2000 V across them. Find the field strength and the force on an electron between them.', 'E = V/d = 2000 ÷ 4.0 × 10⁻³ = 5.0 × 10⁵ V m⁻¹. F = eE = 1.60 × 10⁻¹⁹ × 5.0 × 10⁵ = 8.0 × 10⁻¹⁴ N.'],
            ['Find the field strength and potential 0.10 m from a +2.0 nC point charge.', 'E = Q/(4πε₀r²) = 2.0 × 10⁻⁹ ÷ (4π × 8.85 × 10⁻¹² × 0.010) = 1.80 × 10³ N C⁻¹. V = Q/(4πε₀r) = 180 V.'],
            ['An electron is accelerated from rest through 500 V. Find its kinetic energy and speed.', 'Eₖ = eV = 1.60 × 10⁻¹⁹ × 500 = 8.0 × 10⁻¹⁷ J. v = √(2Eₖ/m) = √(2 × 8.0 × 10⁻¹⁷ ÷ 9.11 × 10⁻³¹) = 1.33 × 10⁷ m s⁻¹.'],
            ['Describe the path of an electron entering a uniform field between parallel plates at right angles to the field.', 'It moves with constant velocity parallel to the plates and constant acceleration towards the positive plate, so it follows a parabola.'],
            ['State one similarity and two differences between gravitational and electric fields of point sources.', 'Both obey an inverse-square law. Gravity is always attractive while electric forces can repel; gravitational potential is always negative while electric potential can be positive or negative.'],
        ], [
            ['Electric field strength', 'Force per unit positive charge: E = F/q.'],
            ['Uniform field between plates', 'E = ΔV/Δd.'],
            ['Point charge field and potential', 'E = Q/(4πε₀r²) and V = Q/(4πε₀r).'],
            ['Electric potential', 'Work done per unit positive charge bringing a small test charge from infinity to the point.'],
        ]),
        unit(19, 'capacitance', '19. Capacitance', `# Capacitance

## Capacitors and capacitance
A capacitor stores charge: equal and opposite charges on two plates separated by an insulator. Capacitance is the charge stored per unit potential difference: C = Q/V, measured in farads (1 F = 1 C V⁻¹).

A 470 µF capacitor at 12 V stores Q = 470 × 10⁻⁶ × 12 = 5.64 × 10⁻³ C.

## Combinations
- Parallel: C = C₁ + C₂ + … (same p.d., charges add).
- Series: 1/C = 1/C₁ + 1/C₂ + … (same charge, p.d.s add).
2 µF and 3 µF give 5 µF in parallel and 1.2 µF in series.

## Energy stored
On a graph of V against Q the energy stored is the area under the line: W = ½QV = ½CV² = Q²/(2C). The 470 µF capacitor at 12 V stores ½ × 470 × 10⁻⁶ × 12² = 0.0338 J.

The battery that charged it supplied QV, twice this; half is dissipated in the resistance while charging.

## Discharging through a resistor
The current is proportional to the charge remaining, so the charge falls exponentially:

Q = Q₀e^(−t/RC), and likewise V = V₀e^(−t/RC) and I = I₀e^(−t/RC)

The time constant τ = RC is the time for the value to fall to 1/e (37%) of its starting value. The time to halve is τ ln 2 ≈ 0.69RC. For 470 µF and 100 kΩ, τ = 47 s and the half-time is 32.6 s. After one time constant a capacitor charged to 12 V is at 4.41 V.

To find τ in practice, plot ln V against t: the gradient is −1/RC.

## Common mistakes
- Swapping the series and parallel rules (they are the reverse of resistors).
- Forgetting the ½ in the energy formula.
- Using µF without converting to F.`, [
            ['A 470 µF capacitor is charged to 12 V. Find the charge and the energy stored.', 'Q = CV = 5.64 × 10⁻³ C. W = ½CV² = 0.5 × 470 × 10⁻⁶ × 144 = 0.0338 J.'],
            ['Find the combined capacitance of 2.0 µF and 3.0 µF in series and in parallel.', 'Series: 1/C = 1/2 + 1/3 gives C = 1.2 µF. Parallel: C = 2.0 + 3.0 = 5.0 µF.'],
            ['The 470 µF capacitor discharges through 100 kΩ. Find the time constant and the time for the voltage to halve.', 'τ = RC = 470 × 10⁻⁶ × 1.0 × 10⁵ = 47 s. t½ = τ ln 2 = 0.693 × 47 = 32.6 s.'],
            ['A capacitor charged to 12 V discharges for one time constant. What is the voltage now?', 'V = V₀e⁻¹ = 12 × 0.368 = 4.41 V.'],
            ['Explain how to find the time constant from discharge readings of V and t.', 'Plot ln V against t. Since ln V = ln V₀ − t/RC, the graph is a straight line with gradient −1/RC, so τ = −1/gradient.'],
        ], [
            ['Capacitance', 'Charge stored per unit potential difference: C = Q/V.'],
            ['Capacitors in series and parallel', 'Parallel: C = C₁ + C₂. Series: 1/C = 1/C₁ + 1/C₂.'],
            ['Energy in a capacitor', 'W = ½QV = ½CV².'],
            ['Time constant', 'τ = RC: time for charge, p.d. or current to fall to 1/e (37%) during discharge.'],
        ]),
        unit(20, 'magnetic-fields', '20. Magnetic fields', `# Magnetic fields

## Fields and flux density
A magnetic field is a region where a magnetic pole, a moving charge or a current-carrying conductor feels a force. Field patterns: long straight wire (concentric circles, right-hand grip rule), flat coil, solenoid (uniform inside). Ferrous cores strengthen the field.

Magnetic flux density B is defined by the force on a wire at right angles to the field: B = F/(IL), in tesla (1 T = 1 N A⁻¹ m⁻¹).

## Forces on currents and charges
- Wire: F = BIL sin θ. Fleming’s left-hand rule gives the direction. A 0.050 m wire carrying 3.0 A at right angles to 0.20 T feels 0.030 N.
- Moving charge: F = BQv sin θ, always perpendicular to the velocity, so it changes direction but not speed. A charge moving at right angles to B moves in a circle: r = mv/(BQ). An electron at 2.0 × 10⁷ m s⁻¹ in 1.0 mT has r = 0.114 m.
- Crossed fields (velocity selector): only particles with v = E/B pass undeflected.
- Hall voltage: in a thin slice of thickness t carrying current I, V_H = BI/(ntq). It is much larger in semiconductors, where the charge carrier density n is small, which is why Hall probes use them.
- Parallel wires carrying currents in the same direction attract; opposite directions repel.

## Electromagnetic induction
Magnetic flux Φ = BA (with B perpendicular to A); flux linkage is NΦ. Faraday’s law: the induced e.m.f. equals the rate of change of flux linkage, ε = −Δ(NΦ)/Δt. Lenz’s law (the minus sign): the induced e.m.f. drives a current that opposes the change causing it, a consequence of conservation of energy.

Example: a 200-turn coil of area 4.0 × 10⁻⁴ m² in 0.50 T is pulled out of the field in 0.10 s. ε = 200 × 0.50 × 4.0 × 10⁻⁴ ÷ 0.10 = 0.40 V.

## Common mistakes
- Using the right-hand rule for force (it is the left-hand rule for motors and forces).
- Forgetting that the magnetic force does no work on a moving charge.`, [
            ['A 0.050 m length of wire carries 3.0 A at right angles to a 0.20 T field. Find the force.', 'F = BIL = 0.20 × 3.0 × 0.050 = 0.030 N, perpendicular to both the wire and the field (Fleming’s left-hand rule).'],
            ['An electron moves at 2.0 × 10⁷ m s⁻¹ at right angles to a 1.0 mT field. Find the radius of its path.', 'BQv = mv²/r gives r = mv/(BQ) = 9.11 × 10⁻³¹ × 2.0 × 10⁷ ÷ (1.0 × 10⁻³ × 1.60 × 10⁻¹⁹) = 0.114 m.'],
            ['A velocity selector has E = 2.0 × 10⁴ V m⁻¹ and B = 0.010 T. What speed passes undeflected?', 'Forces balance when QE = BQv, so v = E/B = 2.0 × 10⁶ m s⁻¹.'],
            ['A 200-turn coil of area 4.0 × 10⁻⁴ m² is pulled from a 0.50 T field to zero field in 0.10 s. Find the average e.m.f.', 'Change in flux linkage = 200 × 0.50 × 4.0 × 10⁻⁴ = 0.040 Wb. ε = 0.040 ÷ 0.10 = 0.40 V.'],
            ['Explain why Hall probes use semiconductors rather than metals.', 'V_H = BI/(ntq). Semiconductors have a much smaller charge carrier density n, so the Hall voltage is much larger and easier to measure.'],
        ], [
            ['Magnetic flux density', 'B = F/(IL) for a wire at right angles to the field; unit tesla.'],
            ['Force on a moving charge', 'F = BQv sin θ, perpendicular to the velocity; circular path r = mv/(BQ).'],
            ['Faraday’s law', 'Induced e.m.f. equals the rate of change of magnetic flux linkage.'],
            ['Lenz’s law', 'The induced current opposes the change that causes it.'],
        ]),
        unit(21, 'alternating-currents', '21. Alternating currents', `# Alternating currents

## Describing sinusoidal a.c.
A sinusoidal current or voltage is described by its period, frequency, peak value and instantaneous value: x = x₀ sin ωt.

The root-mean-square (r.m.s.) value of an alternating current is the steady direct current that would produce the same mean power in a resistor. For a sinusoid, I_rms = I₀/√2 and V_rms = V₀/√2. Mains of 230 V r.m.s. has a peak of 325 V.

## Power
Instantaneous power in a resistor varies between 0 and I₀V₀. The mean power is half the peak: P = ½I₀V₀ = I_rms V_rms = I_rms²R.

A 46 Ω heater on 230 V r.m.s. draws I_rms = 5.0 A, with a mean power of 1150 W and a peak power of 2300 W.

## Rectification
- Half-wave: a single diode lets current through only in one half of each cycle.
- Full-wave: a bridge of four diodes makes the output current flow the same way through the load in both halves.
- Smoothing: a capacitor in parallel with the load charges near each peak and discharges through the load in between. A larger RC (bigger capacitor or larger load resistance) gives less ripple, because the capacitor discharges more slowly.

## Common mistakes
- Using peak values in P = VI for mean power.
- Thinking the mean value of a sinusoidal current is useful: over a full cycle it is zero.`, [
            ['Mains voltage is 230 V r.m.s. Find the peak voltage.', 'V₀ = √2 × V_rms = 1.414 × 230 = 325 V.'],
            ['A 46 Ω heater runs on 230 V r.m.s. Find the r.m.s. current, the mean power and the peak power.', 'I_rms = 230 ÷ 46 = 5.0 A. Mean power = I_rms V_rms = 1150 W. Peak power = I₀V₀ = 2 × 1150 = 2300 W.'],
            ['Define the root-mean-square value of an alternating current.', 'The value of the steady direct current that would dissipate energy at the same mean rate in a resistor.'],
            ['Explain how a bridge rectifier gives full-wave rectification.', 'Four diodes are arranged so that in each half-cycle two of them conduct, directing the current through the load in the same direction both times.'],
            ['Explain how a capacitor smooths a rectified output and how to reduce the ripple.', 'The capacitor charges near each peak and discharges through the load between peaks, keeping the voltage up. A larger capacitance or load resistance increases RC, so it discharges more slowly and the ripple is smaller.'],
        ], [
            ['r.m.s. value', 'The steady d.c. value giving the same mean power in a resistor: I_rms = I₀/√2.'],
            ['Mean power of sinusoidal a.c.', 'P = ½I₀V₀ = I_rms V_rms.'],
            ['Half-wave rectification', 'One diode: current flows in only one half of each cycle.'],
            ['Smoothing', 'A capacitor in parallel with the load; larger RC gives less ripple.'],
        ]),
        unit(22, 'quantum-physics', '22. Quantum physics', `# Quantum physics

## Photons
Electromagnetic radiation has a particulate nature: it is emitted and absorbed in discrete quanta called photons, each with energy E = hf = hc/λ and momentum p = E/c. A 500 nm photon has E = 3.98 × 10⁻¹⁹ J = 2.49 eV. The electronvolt is the energy gained by an electron accelerated through 1 V: 1 eV = 1.60 × 10⁻¹⁹ J.

## The photoelectric effect
Electrons are emitted from a metal surface when light above a threshold frequency shines on it. Key observations: emission is instant; below the threshold frequency no electrons are emitted however intense the light; the maximum kinetic energy depends on frequency, not intensity; intensity changes only the rate of emission.

Einstein’s equation: hf = Φ + ½mv²_max, where the work function Φ is the minimum energy needed to remove an electron from the surface. Threshold frequency f₀ = Φ/h.

Example: light of 400 nm (3.11 eV) on a metal with Φ = 2.3 eV gives electrons of maximum kinetic energy 0.81 eV.

This cannot be explained by a wave model, where enough intensity would eventually supply the energy at any frequency. It is evidence for photons.

## Wave–particle duality
Electron diffraction through thin graphite shows that particles have a wave nature. The de Broglie wavelength is λ = h/p. An electron accelerated through 100 V has p = √(2meV) and λ = 1.23 × 10⁻¹⁰ m, similar to atomic spacings, so it diffracts.

## Energy levels and spectra
Electrons in isolated atoms occupy discrete energy levels. A transition between levels emits or absorbs a photon with hf = E₁ − E₂. Emission spectra are bright lines on a dark background; absorption spectra are dark lines on a continuous spectrum at the same wavelengths. In hydrogen, the transition from −3.40 eV to −13.6 eV emits a 10.2 eV photon of wavelength 122 nm (ultraviolet).

## Common mistakes
- Saying brighter light gives faster electrons.
- Forgetting to convert eV to J (or the reverse) before using E = hc/λ.`, [
            ['Find the energy of a 500 nm photon in joules and electronvolts.', 'E = hc/λ = 6.63 × 10⁻³⁴ × 3.00 × 10⁸ ÷ 500 × 10⁻⁹ = 3.98 × 10⁻¹⁹ J. ÷ 1.60 × 10⁻¹⁹ = 2.49 eV.'],
            ['Light of wavelength 400 nm falls on a metal with work function 2.3 eV. Find the maximum kinetic energy of the photoelectrons.', 'Photon energy = hc/λ = 4.97 × 10⁻¹⁹ J = 3.11 eV. Eₖ(max) = 3.11 − 2.3 = 0.81 eV (1.3 × 10⁻¹⁹ J).'],
            ['Explain why the photoelectric effect is evidence for photons.', 'Below the threshold frequency no electrons are emitted even with very intense light, and the maximum kinetic energy depends only on frequency. One photon gives all its energy to one electron, so the photon energy hf, not the intensity, decides whether emission happens.'],
            ['Find the de Broglie wavelength of an electron accelerated from rest through 100 V.', 'p = √(2meV) = √(2 × 9.11 × 10⁻³¹ × 1.60 × 10⁻¹⁹ × 100) = 5.40 × 10⁻²⁴ kg m s⁻¹. λ = h/p = 1.23 × 10⁻¹⁰ m.'],
            ['A hydrogen atom drops from the −3.40 eV level to −13.6 eV. Find the photon wavelength.', 'ΔE = 10.2 eV = 1.63 × 10⁻¹⁸ J. λ = hc/ΔE = 1.22 × 10⁻⁷ m (122 nm), in the ultraviolet.'],
        ], [
            ['Photon energy', 'E = hf = hc/λ; momentum p = E/c.'],
            ['Work function', 'Minimum energy needed to release an electron from the surface of a metal.'],
            ['Photoelectric equation', 'hf = Φ + ½mv²_max.'],
            ['de Broglie wavelength', 'λ = h/p: particles such as electrons can diffract.'],
        ]),
        unit(23, 'nuclear-physics', '23. Nuclear physics', `# Nuclear physics

## Mass defect and binding energy
Mass and energy are equivalent: E = mc². The mass of a nucleus is less than the total mass of its separate protons and neutrons. The difference is the mass defect, and the binding energy is the energy needed to separate the nucleus completely into its nucleons: E = Δmc².

In atomic mass units, 1 u = 1.66 × 10⁻²⁷ kg, equivalent to 931.5 MeV. Helium-4 has a mass defect of about 0.0304 u, so its binding energy is 28.3 MeV, or 7.1 MeV per nucleon.

## Binding energy per nucleon
The graph of binding energy per nucleon against nucleon number rises steeply to a broad peak near iron-56 (about 8.8 MeV per nucleon), then falls slowly. Nuclei near the peak are the most stable.

- Fusion of light nuclei moves up the curve and releases energy (stars).
- Fission of heavy nuclei into medium nuclei also moves up the curve and releases energy (reactors).

## Radioactive decay
Decay is spontaneous (not affected by external conditions) and random (it is not possible to predict when a particular nucleus will decay). Count rates fluctuate for this reason.

The activity A is the number of decays per unit time, A = λN, where the decay constant λ is the probability per unit time that a nucleus decays. N, A and the count rate all fall exponentially: N = N₀e^(−λt). The half-life is the time for half the nuclei to decay: t½ = ln 2/λ.

Example: t½ = 8.0 days gives λ = ln 2 ÷ (8.0 × 86 400 s) = 1.00 × 10⁻⁶ s⁻¹. 1.0 × 10²⁰ such nuclei have an activity of 1.0 × 10¹⁴ Bq. After 24 days, three half-lives, ⅛ remain.

Carbon-14 (t½ = 5730 years): after 10 000 years e^(−λt) = 0.298 of the original remains.

## Common mistakes
- Using the half-life in years with λ in s⁻¹.
- Calling binding energy the energy stored in a nucleus: it is the energy needed to pull it apart.`, [
            ['Helium-4 has a mass defect of 0.0304 u. Find its binding energy and binding energy per nucleon.', 'E = 0.0304 × 931.5 = 28.3 MeV. Per nucleon: 28.3 ÷ 4 = 7.08 MeV.'],
            ['A nuclide has a half-life of 8.0 days. Find its decay constant in s⁻¹.', 'λ = ln 2/t½ = 0.693 ÷ (8.0 × 86 400) = 1.00 × 10⁻⁶ s⁻¹.'],
            ['A sample contains 1.0 × 10²⁰ nuclei with λ = 1.0 × 10⁻⁶ s⁻¹. Find its activity and the fraction left after three half-lives.', 'A = λN = 1.0 × 10¹⁴ Bq. After three half-lives (½)³ = ⅛ of the nuclei remain.'],
            ['What fraction of carbon-14 (t½ = 5730 years) remains after 10 000 years?', 'λ = ln 2 ÷ 5730 = 1.21 × 10⁻⁴ per year. N/N₀ = e^(−λt) = e^(−1.21) = 0.298.'],
            ['Use the binding energy per nucleon curve to explain why both fission and fusion release energy.', 'The products of both are nearer the peak around iron-56, so they have a higher binding energy per nucleon. The total binding energy increases and the difference is released.'],
        ], [
            ['Mass defect', 'Difference between the total mass of the separate nucleons and the mass of the nucleus.'],
            ['Binding energy', 'Energy needed to separate a nucleus into its individual nucleons: E = Δmc².'],
            ['Activity and decay constant', 'A = λN; λ is the probability per unit time that a nucleus decays.'],
            ['Half-life', 't½ = ln 2/λ; N = N₀e^(−λt).'],
        ]),
        unit(24, 'medical-physics', '24. Medical physics', `# Medical physics

## Ultrasound
Ultrasound is sound above 20 kHz; medical scanners use about 1–10 MHz. It is produced and detected by piezoelectric crystals: a p.d. makes the crystal change shape, and a pressure wave produces a p.d.

Pulses are reflected at boundaries between tissues. The acoustic impedance of a medium is Z = ρc (density × speed of sound). The intensity reflection coefficient is

I_R/I₀ = (Z₂ − Z₁)²/(Z₂ + Z₁)²

At a fat–muscle boundary (Z = 1.38 × 10⁶ and 1.70 × 10⁶ kg m⁻² s⁻¹) only 1.1% is reflected, enough to image. At an air–skin boundary about 99.9% would be reflected, so a gel is used to exclude air. The time of a returning echo gives the depth of a boundary.

## X-rays
X-rays are produced when high-speed electrons hit a metal target. The spectrum is a continuous braking-radiation background with sharp characteristic lines; the minimum wavelength is set by the accelerating voltage. Image sharpness improves with a smaller target area and a smaller beam; contrast improves with a suitable tube voltage and contrast media.

The beam is attenuated exponentially: I = I₀e^(−μx), where μ is the linear attenuation coefficient. With μ = 0.50 cm⁻¹, 3.0 cm of tissue transmits e^(−1.5) = 22% of the intensity; the half-value thickness is ln 2 ÷ μ = 1.39 cm. Bone attenuates far more strongly than soft tissue, which gives contrast.

A CT scan takes X-ray images from many directions around the patient and combines them into a three-dimensional image of attenuation, built from voxels.

## PET scanning
A tracer containing a positron-emitting nuclide is injected and collects in active tissue. Each positron annihilates with an electron, producing two gamma photons travelling in opposite directions, each with energy mₑc² = 8.2 × 10⁻¹⁴ J (0.511 MeV). Detectors that register two photons at the same time locate the annihilation along the line between them, and the arrival times narrow it down.

## Common mistakes
- Forgetting to square the bracket in the reflection coefficient.
- Saying PET photons are emitted by the tracer itself; they come from the annihilation.`, [
            ['Find the fraction of ultrasound intensity reflected at a fat–muscle boundary (Z = 1.38 × 10⁶ and 1.70 × 10⁶ kg m⁻² s⁻¹).', 'I_R/I₀ = (1.70 − 1.38)² ÷ (1.70 + 1.38)² = 0.32² ÷ 3.08² = 0.0108, about 1.1%.'],
            ['Explain why a gel is spread on the skin before an ultrasound scan.', 'Air and skin have very different acoustic impedances, so about 99.9% of the ultrasound would be reflected at an air gap. The gel has an impedance close to skin and removes the air, so most ultrasound enters the body.'],
            ['An X-ray beam passes through 3.0 cm of tissue with μ = 0.50 cm⁻¹. What fraction of the intensity emerges, and what is the half-value thickness?', 'I/I₀ = e^(−0.50 × 3.0) = e^(−1.5) = 0.223. Half-value thickness = ln 2 ÷ μ = 1.39 cm.'],
            ['Find the energy of each photon produced when a positron and an electron annihilate at rest.', 'Each photon carries mₑc² = 9.11 × 10⁻³¹ × (3.00 × 10⁸)² = 8.2 × 10⁻¹⁴ J, which is 0.511 MeV.'],
            ['Explain how a CT scan differs from a single X-ray image.', 'A single image is a two-dimensional shadow. A CT scanner takes images from many angles as the tube rotates and a computer combines them into a three-dimensional map of attenuation built from voxels.'],
        ], [
            ['Acoustic impedance', 'Z = ρc, density times the speed of sound in the medium.'],
            ['Intensity reflection coefficient', 'I_R/I₀ = (Z₂ − Z₁)²/(Z₂ + Z₁)².'],
            ['X-ray attenuation', 'I = I₀e^(−μx).'],
            ['PET annihilation photons', 'Two gamma photons of 0.511 MeV each, travelling in opposite directions.'],
        ]),
        unit(25, 'astronomy-cosmology', '25. Astronomy and cosmology', `# Astronomy and cosmology

## Luminosity and flux
The luminosity L of a star is the total power it radiates. The radiant flux intensity at distance d is F = L/(4πd²), an inverse-square law. A standard candle is an object of known luminosity, such as a Cepheid variable or a type Ia supernova; measuring its flux gives its distance.

For the Sun, L ≈ 3.95 × 10²⁶ W, which at 1.5 × 10¹¹ m gives about 1.40 × 10³ W m⁻².

## Stellar radii
Wien’s displacement law: λ_max T = 2.9 × 10⁻³ m K. A surface at 5800 K peaks at λ_max = 5.0 × 10⁻⁷ m.

Stefan–Boltzmann law: L = 4πσr²T⁴, with σ = 5.67 × 10⁻⁸ W m⁻² K⁻⁴. A star of radius 7.0 × 10⁸ m and surface temperature 5800 K has L = 3.95 × 10²⁶ W. Knowing T from Wien’s law and L from a standard candle lets you find a star’s radius.

## Redshift and the expanding Universe
Light from a source moving away is shifted to longer wavelengths. For speeds much less than c: Δλ/λ ≈ Δf/f ≈ v/c.

A hydrogen line emitted at 656.3 nm is observed at 663.0 nm. Δλ/λ = 0.0102, so the galaxy recedes at 3.06 × 10⁶ m s⁻¹.

Hubble’s law: v = H₀d. Distant galaxies show redshift that increases with distance, so the Universe is expanding, which supports the Big Bang theory. With H₀ = 70 km s⁻¹ Mpc⁻¹, the galaxy above is at about 43.8 Mpc. 1/H₀ estimates the age of the Universe: about 14 billion years for that value.

## Common mistakes
- Mixing km s⁻¹ and m s⁻¹ in Hubble’s law.
- Using λ_max in nm with Wien’s constant in m K.`, [
            ['Find the peak wavelength emitted by a star with surface temperature 5800 K.', 'λ_max = 2.9 × 10⁻³ ÷ 5800 = 5.0 × 10⁻⁷ m (500 nm).'],
            ['Find the luminosity of a star of radius 7.0 × 10⁸ m and surface temperature 5800 K.', 'L = 4πσr²T⁴ = 4π × 5.67 × 10⁻⁸ × (7.0 × 10⁸)² × 5800⁴ = 3.95 × 10²⁶ W.'],
            ['Find the radiant flux intensity of that star at 1.5 × 10¹¹ m.', 'F = L/(4πd²) = 3.95 × 10²⁶ ÷ (4π × (1.5 × 10¹¹)²) = 1.40 × 10³ W m⁻².'],
            ['A line emitted at 656.3 nm is observed at 663.0 nm. Find the recession speed and, with H₀ = 70 km s⁻¹ Mpc⁻¹, the distance.', 'v/c ≈ Δλ/λ = 6.7 ÷ 656.3 = 0.0102, so v = 3.06 × 10⁶ m s⁻¹ = 3060 km s⁻¹. d = v/H₀ = 3060 ÷ 70 = 43.8 Mpc.'],
            ['Explain how redshift supports the Big Bang theory.', 'Light from distant galaxies is redshifted, so they are receding, and the recession speed is proportional to distance (Hubble’s law). This means the Universe is expanding, so it was once much smaller, denser and hotter.'],
        ], [
            ['Luminosity', 'Total power radiated by a star; F = L/(4πd²).'],
            ['Wien’s displacement law', 'λ_max T = 2.9 × 10⁻³ m K.'],
            ['Stefan–Boltzmann law', 'L = 4πσr²T⁴.'],
            ['Hubble’s law', 'v = H₀d; redshift Δλ/λ ≈ v/c for v much less than c.'],
        ]),
    ],
};
