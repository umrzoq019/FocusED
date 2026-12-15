// Cambridge International AS & A Level Physics 9702: the AS units 1 to 11 had worked questions but
// their only "lesson" was a link to a site's homepage. Each unit gets a full lesson (every syllabus
// subtopic, worked examples, common mistakes), extra worked questions and flashcards. Numbers in the
// worked examples were recomputed.
const unit = (id, ord, slug, name, lesson, questions, cards) => ({ id, ord, slug, name, lesson, questions, cards });

export const PHYSICS_9702_AS_LESSONS_PACK = {
    subjectId: 'sub_alevel_phys',
    idPrefix: 'focused-9702as',
    summary: 'Cambridge 9702 Physics AS units 1 to 11 had no lesson, only a homepage link. Add a full lesson, worked questions and public flashcards to each, and remove the homepage links.',
    units: [
        unit('unit_alp_quantities', 1, 'quantities', '1. Physical quantities and units', `# Physical quantities and units

## Quantities and SI units
A physical quantity is a number and a unit. The SI base quantities and units are mass (kg), length (m), time (s), current (A), temperature (K) and amount of substance (mol). Every other unit is derived from these: the newton is kg m s⁻², the joule kg m² s⁻², the pascal kg m⁻¹ s⁻², the coulomb A s and the volt kg m² s⁻³ A⁻¹.

Prefixes you must know: pico (10⁻¹²), nano (10⁻⁹), micro (10⁻⁶), milli (10⁻³), centi (10⁻²), deci (10⁻¹), kilo (10³), mega (10⁶), giga (10⁹), tera (10¹²).

## Homogeneity
An equation is homogeneous when every term has the same base units. For p = ρgh: ρgh has units kg m⁻³ × m s⁻² × m = kg m⁻¹ s⁻², the same as the pascal. A homogeneous equation can still be wrong, because pure numbers such as ½ or 2π have no units. Homogeneity is necessary, not sufficient.

## Estimates
Know rough values: mass of an adult about 70 kg, height of a room about 3 m, walking speed about 1.5 m s⁻¹, mass of a car about 1000 kg, power of a kettle about 2 kW.

## Errors and uncertainties
- Random errors scatter readings either side of the true value. Reduce them by repeating and averaging, or by measuring a larger quantity (time 20 oscillations, not one).
- Systematic errors shift every reading the same way, for example a zero error or reaction time in one direction. Repeating does not remove them; correct the instrument or the method.
- Precision is how close repeated readings are to each other. Accuracy is how close they are to the true value.

Combining uncertainties:
- Adding or subtracting: add absolute uncertainties.
- Multiplying or dividing: add percentage (fractional) uncertainties.
- A power: multiply the percentage uncertainty by the power (d² doubles it, √l halves it).

**Worked example.** V = 6.0 ± 0.1 V and I = 2.00 ± 0.04 A. R = V ÷ I = 3.0 Ω. Percentage uncertainties: 1.7% + 2.0% = 3.7%. Absolute uncertainty: 3.7% of 3.0 = 0.11 Ω, so R = 3.0 ± 0.1 Ω.

## Scalars and vectors
Scalars have magnitude only (mass, energy, speed, power). Vectors have magnitude and direction (displacement, velocity, force, momentum). Add vectors with a scale drawing or by components. Resolve a force F at angle θ to the horizontal into F cos θ horizontally and F sin θ vertically.

**Worked example.** Forces of 5.0 N east and 12 N north act on a point. Resultant = √(5.0² + 12²) = 13 N at tan⁻¹(12 ÷ 5.0) = 67° north of east.

## Common mistakes
- Adding absolute uncertainties when quantities are multiplied.
- Forgetting to double the percentage uncertainty of a squared diameter.
- Quoting an uncertainty to more than one or two significant figures, or a value to more decimal places than its uncertainty.`, [
            ['Express the volt in SI base units.', 'V = W ÷ Q. Joule = kg m² s⁻², coulomb = A s, so the volt is kg m² s⁻³ A⁻¹.'],
            ['A length is measured as 25.0 ± 0.1 cm and another as 12.5 ± 0.1 cm. State the difference with its uncertainty.', '12.5 ± 0.2 cm. When subtracting, absolute uncertainties add.'],
            ['The volume of a sphere is V = (4/3)πr³. The radius has a 2% uncertainty. What is the percentage uncertainty in V?', '3 × 2% = 6%. The constant 4/3 and π add no uncertainty.'],
            ['A stopwatch reads 0.2 s before it is started. Which type of error is this, and how is it dealt with?', 'A systematic (zero) error. Subtract 0.2 s from every reading; repeating does not remove it.'],
        ], [
            ['Six SI base units', 'kg, m, s, A, K, mol'],
            ['Uncertainty rule for products and quotients', 'Add percentage uncertainties'],
            ['Precision vs accuracy', 'Precision: readings close together. Accuracy: close to the true value.'],
            ['Components of F at θ above horizontal', 'F cos θ horizontal, F sin θ vertical'],
        ]),
        unit('unit_alp_kinematics', 2, 'kinematics', '2. Kinematics', `# Kinematics

## Definitions
- Distance (scalar) is the length of path. Displacement (vector) is the straight-line distance in a stated direction.
- Speed is distance ÷ time. Velocity is the rate of change of displacement.
- Acceleration is the rate of change of velocity.

## Graphs
- Displacement–time: the gradient is velocity.
- Velocity–time: the gradient is acceleration and the area under the line is displacement. Area below the time axis is displacement in the opposite direction.

## Equations of uniformly accelerated motion
Only for constant acceleration in a straight line:
- v = u + at
- s = ut + ½at²
- v² = u² + 2as
- s = ½(u + v)t

Choose a positive direction first and keep signs consistent. List s, u, v, a, t and pick the equation without the quantity you neither know nor need.

**Worked example.** A car at 20 m s⁻¹ brakes uniformly to rest in 50 m. v² = u² + 2as gives 0 = 400 + 2a(50), so a = −4.0 m s⁻². The negative sign means the acceleration is opposite to the motion.

## Free fall and measuring g
Near the Earth, an object falling without air resistance has acceleration g = 9.81 m s⁻². To measure g, drop a ball through two light gates, or time the fall over several heights with an electromagnet release and plot 2s against t²; the gradient is g.

## Projectiles
Horizontal and vertical motions are independent. Horizontal velocity stays constant (no air resistance). Vertical motion has acceleration g downwards.

**Worked example.** A ball is kicked from level ground at 15 m s⁻¹, 30° above the horizontal.
- Components: u_x = 15 cos 30° = 13.0 m s⁻¹, u_y = 15 sin 30° = 7.5 m s⁻¹.
- Time of flight: 0 = 7.5t − ½(9.81)t², so t = 1.53 s.
- Range: 13.0 × 1.53 = 19.9 m.
- Maximum height: 7.5² ÷ (2 × 9.81) = 2.87 m.

## Air resistance
Drag increases with speed. A falling object accelerates until drag equals weight, then falls at terminal velocity. With air resistance, a projectile's range and maximum height are smaller and its path is no longer symmetrical.

## Common mistakes
- Using the suvat equations when acceleration is not constant.
- Mixing up signs: take up as positive and then g = −9.81 m s⁻².
- Using the total speed instead of the vertical component to find time of flight.`, [
            ['A stone is thrown vertically upwards at 12 m s⁻¹. Find the time to reach its highest point.', 'v = u + at: 0 = 12 − 9.81t, so t = 1.22 s.'],
            ['A velocity–time graph is a straight line from 0 to 8.0 m s⁻¹ in 4.0 s. Find the displacement in this time.', 'Area of the triangle: ½ × 4.0 × 8.0 = 16 m.'],
            ['A ball rolls off a 1.25 m high table at 3.0 m s⁻¹. How far from the table does it land?', 'Fall time: 1.25 = ½(9.81)t², t = 0.505 s. Horizontal distance = 3.0 × 0.505 = 1.5 m.'],
            ['Explain why a skydiver reaches a terminal velocity.', 'Air resistance increases with speed until it equals the weight. The resultant force is then zero, so acceleration is zero and velocity is constant.'],
        ], [
            ['Gradient of a displacement–time graph', 'Velocity'],
            ['Area under a velocity–time graph', 'Displacement'],
            ['Projectile: horizontal velocity', 'Constant, if air resistance is negligible'],
            ['v² = u² + 2as is valid when', 'Acceleration is constant and motion is in a straight line'],
        ]),
        unit('unit_alp_dynamics', 3, 'dynamics', '3. Dynamics', `# Dynamics

## Mass, weight and Newton's laws
- Mass is the property of a body that resists changes in motion. Weight is the gravitational force on it: W = mg.
- First law: a body stays at rest or at constant velocity unless a resultant force acts.
- Second law: resultant force is proportional to the rate of change of momentum, F = Δp ÷ Δt. For constant mass, F = ma.
- Third law: if body A exerts a force on body B, B exerts an equal and opposite force of the same type on A. The pair acts on different bodies.

## Momentum
Linear momentum p = mv, a vector in kg m s⁻¹ (equivalently N s). Impulse is FΔt, equal to the change in momentum, and is the area under a force–time graph.

**Worked example.** A 1200 kg car moving at 15 m s⁻¹ is stopped in 0.10 s in a crash test. Average force = Δp ÷ Δt = (1200 × 15) ÷ 0.10 = 1.8 × 10⁵ N. Crumple zones increase the stopping time, which reduces the force.

## Conservation of momentum
In a closed system with no external resultant force, total momentum is constant. In every collision momentum is conserved. Total kinetic energy is conserved only in a perfectly elastic collision.

For a perfectly elastic collision between two bodies, the relative speed of approach equals the relative speed of separation.

**Worked example.** A 2.0 kg trolley at 3.0 m s⁻¹ hits a stationary 1.0 kg trolley and they stick together. Momentum: 2.0 × 3.0 = 3.0v, so v = 2.0 m s⁻¹. Kinetic energy falls from 9.0 J to 6.0 J, so the collision is inelastic; 3.0 J becomes thermal energy and sound.

## Drag and motion in a fluid
A body moving through a fluid experiences a drag force that increases with speed. With weight W, drag D and upthrust U on a falling sphere, terminal velocity is reached when W = D + U.

## Common mistakes
- Calling weight and the normal contact force a Newton's third-law pair. They act on the same body and are different types of force.
- Forgetting that momentum is a vector: velocities in opposite directions need opposite signs.
- Assuming kinetic energy is conserved in every collision.`, [
            ['A 0.15 kg ball hits a wall at 20 m s⁻¹ and rebounds at 15 m s⁻¹. Find the change in momentum.', 'Take the initial direction as positive: Δp = 0.15(−15) − 0.15(20) = −5.25 N s. Magnitude 5.3 N s, directed away from the wall.'],
            ['A resultant force of 30 N acts on a 6.0 kg mass at rest for 4.0 s. Find its final speed.', 'Impulse = 30 × 4.0 = 120 N s = Δp, so v = 120 ÷ 6.0 = 20 m s⁻¹.'],
            ['A 50 g bullet at 400 m s⁻¹ embeds in a 1.95 kg block at rest on ice. Find their common speed.', 'Momentum: 0.050 × 400 = 2.00v, so v = 10 m s⁻¹.'],
            ['State the condition for a collision to be perfectly elastic in terms of relative speeds.', 'The relative speed of approach equals the relative speed of separation (and total kinetic energy is conserved).'],
        ], [
            ['Newton’s second law in terms of momentum', 'Resultant force = rate of change of momentum'],
            ['Impulse', 'FΔt = change in momentum; area under a force–time graph'],
            ['Conserved in all collisions', 'Momentum (and total energy)'],
            ['Third-law pair forces', 'Equal, opposite, same type, act on different bodies'],
        ]),
        unit('unit_alp_forces', 4, 'forces', '4. Forces, density and pressure', `# Forces, density and pressure

## Types of force
Weight, friction, drag (air resistance and viscous forces), the normal contact force, tension, upthrust and electric forces. Draw free-body diagrams showing only the forces acting on the chosen body.

## Turning effects
- Moment of a force = force × perpendicular distance from the pivot to the line of action.
- A couple is a pair of equal, opposite forces whose lines of action do not coincide. Torque of a couple = one force × perpendicular distance between the forces. A couple produces rotation but no resultant force.
- Centre of gravity: the point where the whole weight appears to act.

## Equilibrium
A body is in equilibrium when the resultant force is zero and the resultant moment about any point is zero (principle of moments). For three coplanar forces in equilibrium, the force vectors form a closed triangle.

**Worked example.** A uniform 2.0 m beam of weight 60 N rests on supports at each end. A 40 N load sits 0.50 m from the left end. Moments about the left support: R × 2.0 = 60 × 1.0 + 40 × 0.50, so the right reaction R = 40 N. Vertical forces: left reaction = 100 − 40 = 60 N.

## Density and pressure
- Density ρ = m ÷ V (kg m⁻³).
- Pressure p = F ÷ A (Pa).
- In a fluid at rest, the pressure difference with depth is Δp = ρgΔh. It does not depend on the container's shape.

**Worked example.** The extra pressure 3.0 m below the surface of water (ρ = 1000 kg m⁻³) is 1000 × 9.81 × 3.0 = 2.9 × 10⁴ Pa.

## Upthrust
Upthrust arises because pressure on the bottom of an immersed object is greater than on the top. Archimedes' principle: upthrust = weight of fluid displaced, F = ρgV.

**Worked example.** A block of volume 2.0 × 10⁻⁴ m³ is fully submerged in water. Upthrust = 1000 × 9.81 × 2.0 × 10⁻⁴ = 1.96 N.

## Common mistakes
- Using the distance along the beam instead of the perpendicular distance to the line of action.
- Forgetting the weight of the beam itself, acting at its centre for a uniform beam.
- Using the density of the object instead of the fluid in F = ρgV.`, [
            ['Two forces of 15 N, 0.40 m apart, form a couple. Find its torque.', 'Torque = 15 × 0.40 = 6.0 N m.'],
            ['A force of 20 N acts at 30° to a 0.50 m spanner. Find its moment about the nut.', 'Perpendicular component: 20 sin 30° = 10 N. Moment = 10 × 0.50 = 5.0 N m.'],
            ['A diver goes from 2.0 m to 12 m below the surface of sea water (ρ = 1030 kg m⁻³). Find the increase in pressure.', 'Δp = ρgΔh = 1030 × 9.81 × 10 = 1.0 × 10⁵ Pa.'],
            ['A 0.50 kg object of volume 4.0 × 10⁻⁴ m³ is placed in water. Will it float? Explain.', 'Maximum upthrust = 1000 × 9.81 × 4.0 × 10⁻⁴ = 3.9 N, less than its weight of 4.9 N, so it sinks. (Its density, 1250 kg m⁻³, exceeds water’s.)'],
        ], [
            ['Moment of a force', 'Force × perpendicular distance from the pivot to the line of action'],
            ['Two conditions for equilibrium', 'Zero resultant force and zero resultant moment'],
            ['Pressure difference in a fluid', 'Δp = ρgΔh'],
            ['Archimedes’ principle', 'Upthrust equals the weight of fluid displaced'],
        ]),
        unit('unit_alp_energy', 5, 'energy', '5. Work, energy and power', `# Work, energy and power

## Work and energy
Work done = force × displacement in the direction of the force, W = Fs cos θ. One joule is the work done when a force of 1 N moves its point of application 1 m in the direction of the force. Energy is conserved: it is transferred, never created or destroyed.

When a gas expands at constant pressure, the work it does is W = pΔV.

## Gravitational potential and kinetic energy
- Change in gravitational potential energy in a uniform field: ΔEp = mgΔh.
- Kinetic energy: Ek = ½mv². Derivation: a constant force F accelerates m from rest over s; Fs = mas, and v² = 2as, so Fs = ½mv².

**Worked example.** A 0.20 kg ball is dropped from 5.0 m. Ignoring air resistance, its speed at the ground satisfies mgh = ½mv², so v = √(2 × 9.81 × 5.0) = 9.9 m s⁻¹. Mass cancels.

## Power and efficiency
- Power is the rate of doing work: P = W ÷ t. For a force moving at constant velocity, P = Fv.
- Efficiency = useful energy output ÷ total energy input (or useful power out ÷ power in).

**Worked example.** A motor lifts a 50 kg load through 12 m in 20 s. Useful work = 50 × 9.81 × 12 = 5.9 × 10³ J, so useful power = 294 W. With an electrical input of 400 W, efficiency = 294 ÷ 400 = 74%.

**Worked example.** A car moves at a steady 25 m s⁻¹ against total resistive forces of 600 N. The driving force equals 600 N, so the power needed is 600 × 25 = 1.5 × 10⁴ W.

## Common mistakes
- Using the total distance instead of the displacement along the force.
- Using mgh far from the Earth's surface, where g is not constant (that needs the A Level field equations).
- Giving efficiency above 100%, or as a decimal when a percentage was asked for.`, [
            ['A crate is pulled 8.0 m along the floor by a rope at 25° above the horizontal with tension 50 N. Find the work done by the tension.', 'W = Fs cos θ = 50 × 8.0 × cos 25° = 3.6 × 10² J.'],
            ['A 1500 kg car accelerates from 10 m s⁻¹ to 20 m s⁻¹. Find the increase in kinetic energy.', '½ × 1500 × (20² − 10²) = 2.25 × 10⁵ J.'],
            ['A pump raises 300 kg of water through 4.0 m each minute. Find the useful output power.', 'Work per minute = 300 × 9.81 × 4.0 = 1.18 × 10⁴ J. Power = 1.18 × 10⁴ ÷ 60 = 196 W.'],
            ['A gas expands from 2.0 × 10⁻³ m³ to 5.0 × 10⁻³ m³ at a constant pressure of 1.0 × 10⁵ Pa. Find the work done by the gas.', 'W = pΔV = 1.0 × 10⁵ × 3.0 × 10⁻³ = 300 J.'],
        ], [
            ['Work done', 'W = Fs cos θ'],
            ['Power for a force at constant velocity', 'P = Fv'],
            ['Kinetic energy', 'Ek = ½mv²'],
            ['Efficiency', 'Useful output ÷ total input'],
        ]),
        unit('unit_alp_deformation', 6, 'deformation', '6. Deformation of solids', `# Deformation of solids

## Tensile and compressive forces
A tensile force stretches a material; a compressive force squashes it. Deformation is elastic if the material returns to its original shape when the load is removed, and plastic if it does not.

## Hooke's law and springs
Up to the limit of proportionality, extension is proportional to load: F = kx, where k is the spring constant (N m⁻¹). Beyond the elastic limit, permanent deformation remains.
- Springs in series: 1/k = 1/k₁ + 1/k₂ (the combination is less stiff).
- Springs in parallel: k = k₁ + k₂ (the combination is stiffer).

**Worked example.** Two springs of 200 N m⁻¹: in series k = 100 N m⁻¹; in parallel k = 400 N m⁻¹.

## Stress, strain and the Young modulus
- Stress = force ÷ cross-sectional area (Pa).
- Strain = extension ÷ original length (no unit).
- Young modulus E = stress ÷ strain, a property of the material, not the sample.

**Required practical.** Use a long wire (about 2 m) to make the extension measurable. Measure the original length with a metre rule, the diameter at several points with a micrometer, and the extension with a vernier scale against a reference wire. Plot stress against strain; the gradient of the straight section is E. Wear eye protection in case the wire snaps.

## Elastic potential energy
The work done stretching a material is the area under the force–extension graph. Within Hooke's law: E = ½Fx = ½kx².

**Worked example.** A spring with k = 400 N m⁻¹ is stretched 0.050 m. Energy stored = ½ × 400 × 0.050² = 0.50 J.

For a loading–unloading loop beyond the elastic limit, the area between the curves is energy transferred to thermal energy.

## Common mistakes
- Using the diameter instead of the radius (or forgetting to square it) for the cross-sectional area.
- Using the total length instead of the original length in strain.
- Applying ½kx² beyond the limit of proportionality; use the area under the actual curve.`, [
            ['A 3.0 m steel wire of diameter 0.80 mm extends 1.5 mm under 120 N. Find the Young modulus.', 'A = π(0.40 × 10⁻³)² = 5.03 × 10⁻⁷ m². Stress = 120 ÷ 5.03 × 10⁻⁷ = 2.39 × 10⁸ Pa. Strain = 1.5 × 10⁻³ ÷ 3.0 = 5.0 × 10⁻⁴. E = 4.8 × 10¹¹ Pa.'],
            ['A 150 N m⁻¹ spring and a 300 N m⁻¹ spring are joined in series. Find the combined spring constant.', '1/k = 1/150 + 1/300 = 1/100, so k = 100 N m⁻¹.'],
            ['Why is a long, thin wire used to measure the Young modulus?', 'Long gives a larger extension, thin gives a larger stress for a given load; both make the extension large enough to measure with a small percentage uncertainty.'],
            ['A material is stretched beyond its elastic limit and unloaded. What does the area between the loading and unloading curves represent?', 'Energy transferred to the material as thermal energy (not recovered as elastic energy).'],
        ], [
            ['Hooke’s law', 'F = kx up to the limit of proportionality'],
            ['Young modulus', 'Stress ÷ strain'],
            ['Springs in parallel', 'k = k₁ + k₂'],
            ['Elastic potential energy within Hooke’s law', '½Fx = ½kx²'],
        ]),
        unit('unit_alp_waves', 7, 'waves', '7. Waves', `# Waves

## Describing progressive waves
A progressive wave transfers energy without transferring matter. Key terms: displacement, amplitude, wavelength λ, period T, frequency f = 1/T, phase difference and wave speed v = fλ.

Phase difference between two points Δx apart along a wave: φ = (Δx ÷ λ) × 360°. Points one wavelength apart are in phase; half a wavelength apart, in antiphase.

## Transverse and longitudinal waves
In transverse waves (light, waves on a string) the oscillations are perpendicular to the direction of energy transfer. In longitudinal waves (sound) they are parallel, forming compressions and rarefactions. Only transverse waves can be polarised.

## Measuring frequency with an oscilloscope
Count the divisions for one cycle and multiply by the time-base setting to get T.

**Worked example.** One cycle spans 4.0 divisions at 0.50 ms per division. T = 2.0 ms, so f = 1 ÷ 0.0020 = 500 Hz.

## Intensity
Intensity = power ÷ area (W m⁻²), and intensity ∝ amplitude². For a point source radiating equally in all directions, I = P ÷ 4πr².

**Worked example.** A 0.50 W source at 3.0 m: I = 0.50 ÷ (4π × 3.0²) = 4.4 × 10⁻³ W m⁻².

## Doppler effect for sound
When a source moves relative to a stationary observer, the observed frequency is f₀ = fₛ v ÷ (v ± vₛ): minus for an approaching source (higher frequency), plus for a receding source (lower).

**Worked example.** A 650 Hz siren moves away at 25 m s⁻¹ (v = 340 m s⁻¹). f₀ = 650 × 340 ÷ 365 = 605 Hz.

## Electromagnetic spectrum
All electromagnetic waves travel at 3.00 × 10⁸ m s⁻¹ in a vacuum. In order of decreasing wavelength: radio (> 10⁻¹ m), microwaves, infrared, visible (400–700 nm), ultraviolet, X-rays, gamma rays (< 10⁻¹¹ m).

## Polarisation
Plane-polarised waves oscillate in one plane only. Unpolarised light through a polariser halves in intensity. Polarised light through a second filter at angle θ: I = I₀ cos²θ (Malus's law).

## Common mistakes
- Using v + vₛ for an approaching source.
- Forgetting to square cos θ in Malus's law.
- Calling sound a transverse wave, or saying it can be polarised.`, [
            ['Two points on a wave of wavelength 0.80 m are 0.20 m apart. Find their phase difference.', '(0.20 ÷ 0.80) × 360° = 90° (π/2 rad).'],
            ['Unpolarised light of intensity 60 W m⁻² passes through a polariser and then a second filter at 30° to the first. Find the final intensity.', 'After the first filter: 30 W m⁻². After the second: 30 cos²30° = 22.5 W m⁻².'],
            ['A sound of frequency 170 Hz travels at 340 m s⁻¹. Find its wavelength.', 'λ = v ÷ f = 340 ÷ 170 = 2.0 m.'],
            ['The amplitude of a wave triples. By what factor does its intensity change?', 'Intensity ∝ amplitude², so it increases by 3² = 9 times.'],
        ], [
            ['Wave equation', 'v = fλ'],
            ['Intensity and amplitude', 'Intensity ∝ amplitude²'],
            ['Doppler: approaching source', 'f₀ = fₛ v ÷ (v − vₛ)'],
            ['Malus’s law', 'I = I₀ cos²θ'],
        ]),
        unit('unit_alp_superposition', 8, 'superposition', '8. Superposition', `# Superposition

## Principle of superposition
When two or more waves meet, the resultant displacement is the sum of the individual displacements.

## Stationary waves
A stationary wave forms when two progressive waves of the same frequency and speed travel in opposite directions and superpose. Nodes have zero amplitude; antinodes have maximum amplitude. Adjacent nodes are λ/2 apart. Unlike a progressive wave, it stores rather than transfers energy, and all points between adjacent nodes oscillate in phase.
- String fixed at both ends: nodes at each end; fundamental λ = 2L.
- Air column closed at one end: node at the closed end, antinode at the open end; fundamental λ = 4L.
- Air column open at both ends: antinodes at both ends; fundamental λ = 2L.

**Worked example (speed of sound).** A 512 Hz tuning fork gives its first resonance above a tube closed at one end when the air column is 0.166 m long. λ = 4 × 0.166 = 0.664 m, so v = 512 × 0.664 = 340 m s⁻¹ (ignoring the end correction).

Stationary microwaves (with a reflector) and sound (with a loudspeaker and a reflecting surface) can be used to find wavelength by measuring the distance between nodes.

## Diffraction
Diffraction is the spreading of waves through a gap or around an edge. It is most noticeable when the gap width is similar to the wavelength. A ripple tank shows this clearly.

## Interference and coherence
Two sources are coherent when they have a constant phase difference. Where waves from in-phase sources meet:
- path difference = nλ gives constructive interference (maximum);
- path difference = (n + ½)λ gives destructive interference (minimum).

## Young's double slit
Fringe spacing x = λD ÷ a, where a is the slit separation and D is the slit-to-screen distance. Measure across several fringes to reduce uncertainty.

## Diffraction grating
d sin θ = nλ, where d is the line spacing (1 ÷ lines per metre). The maximum order is the largest whole number below d ÷ λ.

**Worked example.** A grating has 300 lines per mm, so d = 3.33 × 10⁻⁶ m. For 600 nm light in the second order: sin θ = 2 × 600 × 10⁻⁹ ÷ 3.33 × 10⁻⁶ = 0.36, θ = 21°.

## Common mistakes
- Saying adjacent nodes are a whole wavelength apart.
- Using lines per mm directly as d.
- Forgetting that coherence, not equal frequency alone, is required for a stable pattern.`, [
            ['A pipe 0.25 m long is open at both ends. Find its fundamental frequency (v = 343 m s⁻¹).', 'λ = 2L = 0.50 m, f = 343 ÷ 0.50 = 686 Hz.'],
            ['The same 0.25 m pipe is closed at one end. Find the new fundamental frequency.', 'λ = 4L = 1.0 m, f = 343 Hz (half the open-pipe value).'],
            ['In a double-slit experiment, 10 fringe spacings measure 12 mm with D = 2.0 m and a = 0.50 mm. Find λ.', 'x = 1.2 mm. λ = ax ÷ D = 0.50 × 10⁻³ × 1.2 × 10⁻³ ÷ 2.0 = 3.0 × 10⁻⁷ m.'],
            ['State two differences between a stationary wave and a progressive wave.', 'A stationary wave stores energy, while a progressive wave transfers it. Points between adjacent nodes oscillate in phase with different amplitudes, while every point of a progressive wave has the same amplitude and a phase that varies along it.'],
        ], [
            ['Distance between adjacent nodes', 'λ/2'],
            ['Coherent sources', 'Constant phase difference'],
            ['Double-slit fringe spacing', 'x = λD ÷ a'],
            ['Diffraction grating equation', 'd sin θ = nλ'],
        ]),
        unit('unit_alp_electricity', 9, 'electricity', '9. Electricity', `# Electricity

## Current and charge
Electric current is the rate of flow of charge: I = Q ÷ t, so one coulomb is one ampere-second. Charge is quantised in multiples of e = 1.60 × 10⁻¹⁹ C. In a conductor, I = Anvq, where n is the number density of charge carriers and v their average drift speed.

## Potential difference and e.m.f.
Potential difference is the energy transferred from electrical to other forms per unit charge: V = W ÷ Q. E.m.f. is the energy transferred from other forms to electrical energy per unit charge by a source.

## Resistance and power
Resistance R = V ÷ I (ohm = V A⁻¹). Power P = VI = I²R = V² ÷ R.

**Worked example.** A 2.0 kW kettle runs on 230 V. I = P ÷ V = 8.7 A, and R = V² ÷ P = 26 Ω.

## I–V characteristics
- Metallic conductor at constant temperature: a straight line through the origin (ohmic).
- Filament lamp: the curve flattens because temperature rises with current and resistance increases.
- Semiconductor diode: almost no current in reverse; current rises sharply above a threshold of about 0.6 V in forward bias.
- NTC thermistor: resistance falls as temperature rises (more charge carriers are released).
- Light-dependent resistor: resistance falls as light intensity increases.

## Resistivity
R = ρL ÷ A, where ρ is the resistivity (Ω m), a property of the material.

**Worked example.** Nichrome wire (ρ = 1.1 × 10⁻⁶ Ω m), 1.5 m long and 0.40 mm in diameter: A = π(0.20 × 10⁻³)² = 1.26 × 10⁻⁷ m². R = 1.1 × 10⁻⁶ × 1.5 ÷ 1.26 × 10⁻⁷ = 13 Ω.

**Required practical.** Measure R for several lengths of the same wire with an ammeter and voltmeter (or an ohmmeter), measure the diameter with a micrometer at several points, and plot R against L. The gradient is ρ ÷ A.

## Common mistakes
- Using the diameter instead of the radius in the area.
- Stating that a filament lamp's resistance falls as it gets brighter.
- Confusing e.m.f. (energy given to charge) with p.d. (energy taken from charge).`, [
            ['How many electrons pass a point each second when the current is 2.0 mA?', 'Charge per second = 2.0 × 10⁻³ C. Electrons = 2.0 × 10⁻³ ÷ 1.60 × 10⁻¹⁹ = 1.25 × 10¹⁶.'],
            ['3.0 C of charge moves through a p.d. of 6.0 V. How much energy is transferred?', 'W = QV = 3.0 × 6.0 = 18 J.'],
            ['Explain why the resistance of an NTC thermistor falls as it warms up.', 'Higher temperature releases more free charge carriers, and this increase outweighs the extra lattice vibration, so the resistance falls.'],
            ['A wire is replaced by one of the same material, twice the length and twice the diameter. How does its resistance change?', 'Length ×2 doubles R; the area ×4 divides R by 4. Overall R halves.'],
        ], [
            ['Current', 'Rate of flow of charge, I = Q ÷ t'],
            ['Resistivity equation', 'R = ρL ÷ A'],
            ['Filament lamp I–V curve', 'Gradient falls; resistance increases as it heats'],
            ['Power', 'P = VI = I²R = V² ÷ R'],
        ]),
        unit('unit_alp_circuits', 10, 'circuits', '10. D.C. circuits', `# D.C. circuits

## E.m.f. and internal resistance
A real source has internal resistance r. With an external load R: E = I(R + r), and the terminal p.d. V = E − Ir. The "lost volts" Ir grow with current.

**Worked example.** A cell gives 1.40 V at 0.50 A and 1.25 V at 1.0 A. Then r = (1.40 − 1.25) ÷ (1.0 − 0.50) = 0.30 Ω, and E = 1.40 + 0.50 × 0.30 = 1.55 V. On a graph of V against I, the intercept is E and the gradient is −r.

## Kirchhoff's laws
- First law (conservation of charge): the sum of currents into a junction equals the sum out.
- Second law (conservation of energy): around any closed loop, the sum of e.m.f.s equals the sum of p.d.s.

From these: resistors in series R = R₁ + R₂ + …; in parallel 1/R = 1/R₁ + 1/R₂ + …

## Potential dividers
For two resistors across a supply V, the output across R₂ is V × R₂ ÷ (R₁ + R₂). Replace one resistor with a thermistor or LDR to make a sensor whose output changes with temperature or light.

**Worked example.** A 9.0 V supply feeds a 2.0 kΩ resistor in series with a thermistor of 1.0 kΩ when hot. The p.d. across the fixed resistor is 9.0 × 2.0 ÷ 3.0 = 6.0 V. As the thermistor cools and its resistance rises, this p.d. falls.

## Potentiometers and null methods
A potentiometer is a uniform resistance wire with a steady current from a driver cell, so p.d. is proportional to length. At the balance point a galvanometer reads zero, so no current is drawn from the cell being tested; this compares e.m.f.s without lost volts.

**Worked example.** A standard cell of e.m.f. 1.02 V balances at 0.680 m. An unknown cell balances at 0.500 m. E = 1.02 × 0.500 ÷ 0.680 = 0.75 V.

## Common mistakes
- Treating the terminal p.d. as the e.m.f. when current flows.
- Adding parallel resistances directly.
- Stating which way a sensor output changes without explaining the change in resistance first.`, [
            ['Two 6.0 Ω resistors in parallel are connected in series with a third 6.0 Ω resistor. Find the total resistance.', 'Parallel pair: 3.0 Ω. Total: 3.0 + 6.0 = 9.0 Ω.'],
            ['A battery of e.m.f. 4.5 V and internal resistance 1.5 Ω is connected to a 4.5 Ω resistor. Find the current and terminal p.d.', 'I = 4.5 ÷ 6.0 = 0.75 A. V = 0.75 × 4.5 = 3.4 V.'],
            ['2.0 A enters a junction. One branch leaving it carries 0.50 A. Find the current in the other branch.', 'By Kirchhoff’s first law: 2.0 − 0.50 = 1.5 A.'],
            ['An LDR is in a potential divider with the output taken across the LDR. What happens to the output when it gets dark? Explain.', 'The LDR’s resistance rises in the dark, so it takes a larger share of the supply p.d. The output rises.'],
        ], [
            ['Terminal p.d.', 'V = E − Ir'],
            ['Kirchhoff’s first law', 'Conservation of charge at a junction'],
            ['Kirchhoff’s second law', 'Conservation of energy around a loop'],
            ['Potential divider output', 'V × R₂ ÷ (R₁ + R₂)'],
        ]),
        unit('unit_alp_particles', 11, 'particles', '11. Particle physics (AS) and selected 23. Nuclear physics (A Level)', `# Particle physics

## The nuclear atom
In the alpha-particle scattering experiment, most alpha particles passed through gold foil with little deflection, so the atom is mostly empty space. A very small fraction were deflected by more than 90°, so the positive charge and most of the mass are concentrated in a tiny nucleus.

A nucleus contains protons and neutrons (nucleons). Nuclide notation ᴬ_Z X: A is the nucleon number and Z the proton number. Isotopes have the same Z but different numbers of neutrons.

## Radioactive decay
Decay is spontaneous and random. In every decay, nucleon number, charge and mass–energy are conserved.
- α: a helium nucleus (2 protons, 2 neutrons). A falls by 4 and Z by 2. Strongly ionising; stopped by paper or a few cm of air. Emitted with discrete energies.
- β⁻: an electron and an electron antineutrino. A unchanged, Z rises by 1. A neutron becomes a proton.
- β⁺: a positron and an electron neutrino. A unchanged, Z falls by 1. A proton becomes a neutron.
- γ: electromagnetic radiation from an excited nucleus; A and Z unchanged; weakly ionising.
β particles have a continuous range of energies because the (anti)neutrino carries away a variable share.

Energies are often in electronvolts: 1 eV = 1.60 × 10⁻¹⁹ J. So 5.0 MeV = 8.0 × 10⁻¹³ J.

## Fundamental particles
- Quarks: up (+⅔e), down (−⅓e), strange (−⅓e); each has an antiquark of opposite charge.
- Hadrons are made of quarks: baryons have three quarks (proton uud, neutron udd); mesons have a quark and an antiquark (for example u d̄, charge +1).
- Leptons are fundamental: the electron and the electron neutrino (and their antiparticles).
- In β⁻ decay, d → u + e⁻ + ν̄. In β⁺ decay, u → d + e⁺ + ν.

## Common mistakes
- Saying the β⁻ electron comes from the electron shells; it is created in the nucleus.
- Forgetting the antineutrino in β⁻ decay, or using a neutrino.
- Giving a meson three quarks.`, [
            ['How many protons and neutrons are in a nucleus of carbon-14 (¹⁴₆C)?', '6 protons and 14 − 6 = 8 neutrons.'],
            ['Write the decay of carbon-14 by β⁻ emission.', '¹⁴₆C → ¹⁴₇N + ⁰₋₁e + ν̄ (electron antineutrino).'],
            ['Find the charge of a baryon made of three strange quarks.', '3 × (−⅓e) = −1e.'],
            ['Why do alpha particles from one type of decay all have the same energy?', 'Alpha decay has only two products, so the released energy is shared in a fixed ratio and each alpha particle gets the same kinetic energy.'],
        ], [
            ['Quark composition of a proton', 'uud'],
            ['β⁺ decay at quark level', 'u → d + e⁺ + ν'],
            ['Meson', 'A quark and an antiquark'],
            ['1 electronvolt', '1.60 × 10⁻¹⁹ J'],
        ]),
    ],
};
