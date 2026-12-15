// Cambridge 9702 Physics AS units 1 to 11 had a short lesson (about 2 000 characters) and an exam
// practice sheet. Add a second, deeper lesson to each: definitions in mark-scheme wording, the
// derivations the syllabus asks for, how to read the key graphs, Paper 3 practical skills and a
// multi-step worked example. Each unit also gets four stretch questions and three flashcards.
// Every number in the worked examples and answers was recomputed.
const unit = (slug, ord, name, lesson, questions, cards) => ({ id: `unit_alp_${slug}`, ord, slug, name, lesson, lessonTitle: `Deeper study: ${name.replace(/^\d+\.\s*/, '')}`, questions, cards });

export const PHYSICS_9702_AS_DEEPER_STUDY_PACK = {
    subjectId: 'sub_alevel_phys',
    idPrefix: 'focused-9702as-deep',
    lessonSortOrder: 2,
    summary: 'Cambridge 9702 Physics AS units 1 to 11 had a short lesson and an exam sheet. Add a deeper lesson to each (definitions, derivations, graphs, practical skills, a multi-step example), four stretch questions and three flashcards.',
    units: [
        unit('quantities', 1, '1. Physical quantities and units', `# Deeper study: physical quantities and units

## Definitions in mark-scheme wording
- **Random error**: an error that causes readings to be scattered about the true value.
- **Systematic error**: an error that causes all readings to differ from the true value by a fixed amount or proportion (for example a zero error).
- **Accuracy**: how close a measured value is to the true value.
- **Precision**: how close repeated measurements are to each other (the size of the smallest division also limits it).

## Deriving units
Write every quantity in base units, then rearrange.
- Gravitational constant from F = Gm₁m₂/r²: G = Fr²/(m₁m₂), so kg m s⁻² × m² ÷ kg² = m³ kg⁻¹ s⁻².
- Viscosity η from Stokes's law F = 6πηrv: η = F/(6πrv), so kg m s⁻² ÷ (m × m s⁻¹) = kg m⁻¹ s⁻¹. The number 6π has no unit.
- The Young modulus has the units of stress: Pa = kg m⁻¹ s⁻².

## Reading instruments
- Metre rule: resolution 1 mm. Vernier calipers: 0.1 mm (some 0.02 mm). Micrometer: 0.01 mm.
- A digital stopwatch reads to 0.01 s, but human reaction time (about 0.1–0.2 s) is the real uncertainty. Timing 20 oscillations divides it by 20.
- Oscilloscope: period = number of divisions for one cycle × time-base setting. Peak voltage = divisions from the centre line to the peak × Y-gain.

**Worked example.** One cycle spans 4.0 divisions at 2 ms/div, so T = 8.0 ms and f = 1/T = 125 Hz. The peak is 3.0 divisions at 0.5 V/div, so the amplitude is 1.5 V.

## Uncertainty from a graph
Draw error bars, the best-fit line and the worst acceptable line (the steepest or shallowest line that still passes through all the error bars). Uncertainty in the gradient = |best gradient − worst gradient|. Treat the intercept the same way.

## Practical skills (Paper 3)
- Record raw readings to the resolution of the instrument, with the same number of decimal places in a column.
- Column headings need a quantity and a unit, such as l / m or T / s.
- Give a calculated quantity to the same number of significant figures as the raw data, or one more.
- "Only two readings were taken, so a valid conclusion cannot be drawn" is a limitation; "take more readings and plot a graph" is its improvement.

## Multi-step example
A wire has mass 1.10 ± 0.01 g, length 50.0 ± 0.1 cm and diameter 0.56 ± 0.01 mm. Find its density with uncertainty.
- Volume = πd²L/4 = π × (0.56 × 10⁻³)² × 0.500 ÷ 4 = 1.23 × 10⁻⁷ m³.
- ρ = 1.10 × 10⁻³ ÷ 1.23 × 10⁻⁷ = 8.93 × 10³ kg m⁻³.
- Percentage uncertainty = 0.91% (mass) + 0.20% (length) + 2 × 1.79% (diameter) = 4.7%.
- ρ = (8.9 ± 0.4) × 10³ kg m⁻³. The diameter dominates the uncertainty because it is squared and is the smallest measurement.
`, [
            ['Find the SI base units of the viscosity η in Stokes’s law F = 6πηrv.', 'η = F ÷ (6πrv). Units: kg m s⁻² ÷ (m × m s⁻¹) = kg m⁻¹ s⁻¹.'],
            ['On an oscilloscope set to 5 ms/div and 2 V/div, one cycle covers 2.5 divisions and the peak-to-peak height is 6.0 divisions. Find the frequency and amplitude.', 'T = 2.5 × 5 = 12.5 ms, so f = 80 Hz. Peak-to-peak = 12 V, so the amplitude is 6.0 V.'],
            ['A pendulum gives l = 0.800 ± 0.002 m and T = 1.80 ± 0.02 s. Find g = 4π²l/T² with its absolute uncertainty.', 'g = 4π² × 0.800 ÷ 1.80² = 9.75 m s⁻². Percentage uncertainty = 0.25% + 2 × 1.11% = 2.5%, so ±0.24. g = 9.7 ± 0.2 m s⁻².'],
            ['A best-fit line has gradient 2.40 and the worst acceptable line has gradient 2.52. Find the absolute and percentage uncertainty in the gradient.', 'Absolute: 2.52 − 2.40 = 0.12. Percentage: 0.12 ÷ 2.40 × 100 = 5%.'],
        ], [
            ['Accuracy vs precision', 'Accuracy: how close a value is to the true value. Precision: how close repeated readings are to each other.'],
            ['Systematic error', 'Causes all readings to differ from the true value by a fixed amount or proportion; repeating does not remove it.'],
            ['Uncertainty in a gradient', '|best-fit gradient − worst acceptable gradient|, using a worst line that passes through all the error bars.'],
        ]),
        unit('kinematics', 2, '2. Kinematics', `# Deeper study: kinematics

## Definitions in mark-scheme wording
- **Displacement**: distance in a specified direction from a fixed point.
- **Velocity**: rate of change of displacement.
- **Acceleration**: rate of change of velocity.
- **Speed**: rate of change of distance (a scalar).

## Deriving the equations of uniformly accelerated motion
1. Acceleration a = (v − u)/t, so **v = u + at**.
2. Displacement is the area under the v–t graph, a trapezium: **s = ½(u + v)t**.
3. Substitute v = u + at into (2): **s = ut + ½at²**.
4. Eliminate t using t = (v − u)/a in (2): s = (v + u)(v − u)/2a, so **v² = u² + 2as**.
They hold only when the acceleration is constant.

## Reading the graphs
- Gradient of a displacement–time graph = velocity. A curve means changing velocity; find the instantaneous velocity from the gradient of a tangent.
- Gradient of a velocity–time graph = acceleration; the area under it = displacement (area below the axis counts as negative displacement).
- A ball dropped and bouncing: the v–t graph is a set of parallel straight lines of gradient −g (taking up as positive), with a near-vertical jump at each bounce.
- With air resistance, the gradient of the v–t graph decreases until it is zero at terminal velocity, when drag equals weight.

## Projectiles
Treat horizontal and vertical motion separately: they share only the time. Ignoring air resistance, the horizontal velocity is constant and the vertical acceleration is g downward. With air resistance, both the range and the maximum height are smaller and the path is no longer symmetrical.

## Practical skills (Paper 3)
Measuring g by free fall: release a ball from several heights s and time the fall t with light gates or an electromagnet and timer. Since s = ½gt², plot s against t²; the gradient is g/2. A delay in the release mechanism is a systematic error and gives a non-zero intercept; air resistance makes g too small.

With a light gate and a card of length L, the velocity is L ÷ (time the card blocks the beam). Two gates and the time between them give the acceleration.

## Multi-step example
A stone is thrown at 15 m s⁻¹, 30° above the horizontal, from the top of a 20 m cliff (g = 9.81 m s⁻²).
- Components: uₓ = 15 cos 30° = 13.0 m s⁻¹ and u_y = 15 sin 30° = 7.5 m s⁻¹.
- Vertically, with up positive: −20 = 7.5t − 4.905t². Solving 4.905t² − 7.5t − 20 = 0 gives t = 2.92 s.
- Range = 13.0 × 2.92 = 38.0 m.
- Final vertical velocity = 7.5 − 9.81 × 2.92 = −21.2 m s⁻¹, so the impact speed = √(13.0² + 21.2²) = 24.8 m s⁻¹ at 58° below the horizontal.
- Check with energy: v² = 15² + 2 × 9.81 × 20 = 617, v = 24.8 m s⁻¹.
`, [
            ['A ball is thrown vertically upwards at 12 m s⁻¹ from 1.5 m above the ground (g = 9.81 m s⁻²). How long until it hits the ground?', 'Up positive: −1.5 = 12t − 4.905t², so 4.905t² − 12t − 1.5 = 0. t = (12 + √(144 + 29.4)) ÷ 9.81 = 2.57 s.'],
            ['A car accelerates uniformly from rest to 18 m s⁻¹ in 6.0 s, then decelerates uniformly to rest in 4.0 s. Find the total distance and average speed.', 'Area of the v–t triangle = ½ × 10 × 18 = 90 m. Average speed = 90 ÷ 10 = 9.0 m s⁻¹.'],
            ['A 5.0 cm card passes light gate A in 0.050 s and light gate B in 0.020 s. It takes 0.30 s to travel from A to B. Find its acceleration.', 'v_A = 0.050 ÷ 0.050 = 1.0 m s⁻¹ and v_B = 0.050 ÷ 0.020 = 2.5 m s⁻¹. a = (2.5 − 1.0) ÷ 0.30 = 5.0 m s⁻².'],
            ['A ball is dropped and falls with air resistance. Describe and explain the shape of its velocity–time graph.', 'Initially the gradient is g because the drag is zero. As speed increases the drag increases, so the resultant force and the gradient decrease. The graph levels off at terminal velocity, when drag equals weight.'],
        ], [
            ['Acceleration (definition)', 'Rate of change of velocity.'],
            ['Area under a v–t graph', 'Displacement (area below the time axis counts as negative).'],
            ['Terminal velocity', 'Constant velocity reached when the drag (plus any upthrust) equals the weight, so the resultant force is zero.'],
        ]),
        unit('dynamics', 3, '3. Dynamics', `# Deeper study: dynamics

## Definitions in mark-scheme wording
- **Momentum**: the product of mass and velocity.
- **Newton’s second law**: the resultant force on an object is proportional to its rate of change of momentum (and in the direction of that change). With SI units, F = Δp/Δt.
- **Newton’s third law**: when body A exerts a force on body B, B exerts a force on A that is equal in magnitude and opposite in direction. The two forces are of the same type and act on different bodies.
- **Principle of conservation of momentum**: the total momentum of a system remains constant provided no resultant external force acts on it.
- **Mass** is the property of an object that resists changes in its motion. **Weight** is the gravitational force on it, W = mg.

## Derivation: F = ma
F = Δp/Δt = Δ(mv)/Δt. If the mass is constant, F = mΔv/Δt = ma. For a jet of fluid the mass changes, so use F = (Δm/Δt) × v instead.

## Collisions
- Momentum is conserved in every collision of an isolated system; kinetic energy is conserved only in an **elastic** collision.
- For an elastic collision, the relative speed of approach equals the relative speed of separation. Use this with momentum conservation to avoid solving a quadratic.
- In an inelastic collision, kinetic energy is transferred to internal energy, sound and deformation; total energy is still conserved.
- In two dimensions, conserve momentum separately along two perpendicular directions.

## Drag and terminal velocity
Drag increases with speed. For an object falling through a fluid: weight − upthrust − drag = ma. At terminal velocity the acceleration is zero, so drag = weight − upthrust.

## Practical skills
Two trolleys on a friction-compensated runway, each timed with a light gate, test conservation of momentum. Friction compensation means tilting the runway until a pushed trolley moves at constant speed. Sources of error: friction not fully compensated, light-gate card not perpendicular to the beam.

## Multi-step example (two dimensions)
A 0.40 kg puck at 3.0 m s⁻¹ hits a stationary 0.60 kg puck. Afterwards the 0.40 kg puck moves at 1.5 m s⁻¹ at 60° to its original direction. Find the velocity of the 0.60 kg puck.
- Along the original direction: 0.40 × 3.0 = 0.40 × 1.5 cos 60° + 0.60vₓ, so 1.2 = 0.30 + 0.60vₓ and vₓ = 1.5 m s⁻¹.
- Perpendicular: 0 = 0.40 × 1.5 sin 60° + 0.60v_y, so v_y = −0.866 m s⁻¹.
- v = √(1.5² + 0.866²) = 1.73 m s⁻¹ at 30° to the original direction, on the other side.
- Kinetic energy: 1.8 J before, 0.45 + 0.90 = 1.35 J after, so the collision is inelastic.
`, [
            ['A 2.0 kg trolley at 4.0 m s⁻¹ hits a stationary 3.0 kg trolley. Afterwards they move at −0.8 m s⁻¹ and 3.2 m s⁻¹. Show that momentum is conserved and that the collision is elastic.', 'Momentum: 8.0 before; 2.0 × (−0.8) + 3.0 × 3.2 = −1.6 + 9.6 = 8.0 after. Relative speed of approach = 4.0; of separation = 3.2 − (−0.8) = 4.0. They are equal, so the collision is elastic.'],
            ['Water hits a wall horizontally at 8.0 m s⁻¹ at a rate of 0.50 kg s⁻¹ and stops. Find the force on the wall.', 'F = (Δm/Δt)Δv = 0.50 × 8.0 = 4.0 N.'],
            ['A triangular force–time graph peaks at 600 N and lasts 0.020 s. It acts on a 0.15 kg ball initially at rest. Find the ball’s final speed.', 'Impulse = area = ½ × 0.020 × 600 = 6.0 N s = Δp. v = 6.0 ÷ 0.15 = 40 m s⁻¹.'],
            ['A book rests on a table. Explain why its weight and the normal contact force are not a Newton’s third law pair.', 'They act on the same body (the book) and are different types of force. The pair of the weight is the gravitational pull of the book on the Earth; the pair of the normal force is the book pushing down on the table.'],
        ], [
            ['Newton’s second law', 'Resultant force is proportional to the rate of change of momentum, in the same direction.'],
            ['Conservation of momentum', 'Total momentum of a system is constant provided no resultant external force acts.'],
            ['Elastic collision test', 'Kinetic energy is conserved; equivalently, relative speed of approach = relative speed of separation.'],
        ]),
        unit('forces', 4, '4. Forces, density and pressure', `# Deeper study: forces, density and pressure

## Definitions in mark-scheme wording
- **Moment of a force**: force × perpendicular distance from the pivot to the line of action of the force.
- **Couple**: a pair of forces that are equal in magnitude and opposite in direction, whose lines of action do not coincide; it produces rotation only.
- **Torque of a couple**: one of the forces × the perpendicular distance between their lines of action.
- **Principle of moments**: for an object in equilibrium, the sum of the clockwise moments about any point equals the sum of the anticlockwise moments about the same point.
- **Equilibrium**: there is no resultant force and no resultant moment.
- **Centre of gravity**: the point through which the whole weight of an object can be taken to act.
- **Pressure**: normal force per unit area.
- **Upthrust**: the upward force on an object in a fluid, equal to the weight of fluid displaced (Archimedes’ principle).

## Derivation: Δp = ρgΔh
A column of fluid of height h and cross-section A has volume Ah, mass ρAh and weight ρAhg. Pressure = weight ÷ area = ρgh. The pressure difference between two depths is Δp = ρgΔh.

## Derivation: upthrust = weight of fluid displaced
A block of area A has its top at depth h₁ and bottom at h₂. The upward force on the bottom is ρgh₂A and the downward force on the top is ρgh₁A. Net upward force = ρg(h₂ − h₁)A = ρgV, the weight of fluid with the block’s volume.

## Three forces in equilibrium
Drawn tip to tail, three coplanar forces in equilibrium form a closed triangle. Their lines of action must also pass through one point. Resolve in two perpendicular directions, or use the triangle with the sine and cosine rules.

## Practical skills
- Centre of gravity of a lamina: hang it from two different points with a plumb line and mark the vertical each time; the lines cross at the centre of gravity.
- Viscosity: time a ball bearing between two marks in a tall tube of oil, once it has reached terminal velocity. Place the first mark well below the surface, and use several marks to check the speed is constant.

## Multi-step example: a ladder
A uniform 5.0 m ladder of weight 200 N rests against a smooth wall with its foot 3.0 m from the wall on rough ground. Find the forces.
- The top is √(5.0² − 3.0²) = 4.0 m up the wall. A smooth wall exerts only a horizontal force R.
- Moments about the foot: R × 4.0 = 200 × 1.5, so R = 75 N.
- Horizontal equilibrium: friction at the foot = 75 N towards the wall. Vertical: normal force from the ground = 200 N.
- Minimum coefficient of friction = 75 ÷ 200 = 0.375.
`, [
            ['Two parallel forces of 15 N act in opposite directions on a steering wheel, with lines of action 0.40 m apart. Find the torque.', 'Torque of a couple = 15 × 0.40 = 6.0 N m.'],
            ['A 30 N weight hangs from two strings at 30° and 60° to the horizontal. Find the tension in each string.', 'Horizontal: T₁ cos 30° = T₂ cos 60°, so T₂ = 1.732T₁. Vertical: 0.5T₁ + 0.866 × 1.732T₁ = 2T₁ = 30, so T₁ = 15 N (the 30° string) and T₂ = 26 N (the 60° string).'],
            ['A metal block of volume 2.0 × 10⁻⁴ m³ and density 7800 kg m⁻³ hangs from a newton-meter fully submerged in water (1000 kg m⁻³). Find the reading (g = 9.81 m s⁻²).', 'Weight = 7800 × 2.0 × 10⁻⁴ × 9.81 = 15.3 N. Upthrust = 1000 × 2.0 × 10⁻⁴ × 9.81 = 1.96 N. Reading = 13.3 N.'],
            ['Find the pressure difference between two points 0.80 m apart vertically in oil of density 850 kg m⁻³ (g = 9.81 m s⁻²).', 'Δp = ρgΔh = 850 × 9.81 × 0.80 = 6.67 × 10³ Pa.'],
        ], [
            ['Couple', 'Two equal, opposite forces whose lines of action do not coincide. Torque = one force × perpendicular distance between them.'],
            ['Principle of moments', 'In equilibrium, sum of clockwise moments = sum of anticlockwise moments about any point.'],
            ['Upthrust', 'Upward force on an object in a fluid, equal to the weight of the fluid displaced; it comes from the pressure difference ρgΔh.'],
        ]),
        unit('energy', 5, '5. Work, energy and power', `# Deeper study: work, energy and power

## Definitions in mark-scheme wording
- **Work done**: force × displacement in the direction of the force.
- **Power**: work done (or energy transferred) per unit time.
- **Efficiency**: useful energy output ÷ total energy input (or useful power output ÷ total power input).
- **Principle of conservation of energy**: energy cannot be created or destroyed, only transferred from one form to another; the total energy of a closed system is constant.

## Derivations you can be asked for
- **Kinetic energy.** A constant force F accelerates mass m from rest through s: v² = 2as, so Fs = mas = ½mv². The work done becomes Eₖ = ½mv².
- **Gravitational potential energy.** Lifting m through Δh at constant speed needs a force mg, so the work done is ΔEₚ = mgΔh. This holds only where g is uniform (near the Earth’s surface).
- **Power and velocity.** P = W/t = Fs/t = Fv, for a force F moving its point of application at velocity v.
- **Work done by a gas.** A gas at constant pressure p pushes a piston of area A through x: W = Fx = pAx = pΔV.

## Reading the graphs
- Area under a force–displacement graph = work done.
- Area under a power–time graph = energy transferred.
- For a vehicle at maximum power, P = Fv: as speed rises the driving force falls, until it equals the resistive forces at top speed.

## Practical skills
Efficiency of a motor: the motor lifts a mass m through height h. Electrical energy input = VIt (from a voltmeter, ammeter and stopwatch); useful output = mgh. Efficiency = mgh ÷ VIt. Lift at a steady speed, and repeat for several masses.

## Multi-step example
A 1200 kg car climbs a 5.0° slope at a constant 20 m s⁻¹ against resistive forces of 800 N (g = 9.81 m s⁻²). Find the output power.
- Component of the weight down the slope = 1200 × 9.81 × sin 5.0° = 1030 N.
- At constant speed the driving force = 800 + 1030 = 1830 N.
- P = Fv = 1830 × 20 = 3.65 × 10⁴ W, about 37 kW.
`, [
            ['A gas expands at a constant pressure of 1.0 × 10⁵ Pa from 2.0 × 10⁻³ m³ to 3.5 × 10⁻³ m³. Find the work done by the gas.', 'W = pΔV = 1.0 × 10⁵ × 1.5 × 10⁻³ = 150 J.'],
            ['A motor runs at 12 V and 2.5 A for 8.0 s while lifting 4.0 kg through 1.5 m (g = 9.81 m s⁻²). Find its efficiency.', 'Input = 12 × 2.5 × 8.0 = 240 J. Useful output = 4.0 × 9.81 × 1.5 = 58.9 J. Efficiency = 58.9 ÷ 240 = 24.5%.'],
            ['Show that the kinetic energy of a mass m moving at speed v is ½mv².', 'A constant resultant force F accelerates m from rest through distance s. v² = 2as, so s = v²/2a. Work done = Fs = ma × v²/2a = ½mv², which becomes kinetic energy.'],
            ['A cyclist’s maximum power is 600 W and the resistive force is kv², with k = 0.30 kg m⁻¹. Find the maximum speed on level ground.', 'At maximum speed P = Fv = kv³: 0.30v³ = 600, so v³ = 2000 and v = 12.6 m s⁻¹.'],
        ], [
            ['Work done (definition)', 'Force × displacement in the direction of the force.'],
            ['Power (definition)', 'Work done or energy transferred per unit time; also P = Fv.'],
            ['Work done by a gas', 'W = pΔV at constant pressure.'],
        ]),
        unit('deformation', 6, '6. Deformation of solids', `# Deeper study: deformation of solids

## Definitions in mark-scheme wording
- **Hooke’s law**: the extension of an object is proportional to the force applied, provided the limit of proportionality is not exceeded.
- **Spring constant** k: force per unit extension, k = F/x.
- **Stress**: force per unit cross-sectional area. **Strain**: extension ÷ original length (no unit).
- **Young modulus**: stress ÷ strain, for a material in its linear region.
- **Elastic deformation**: the material returns to its original shape and size when the load is removed. **Plastic deformation**: the deformation is permanent.
- **Limit of proportionality**: the point beyond which force is no longer proportional to extension. **Elastic limit**: the point beyond which the deformation becomes plastic.

## Derivation: elastic potential energy
The work done stretching a spring is the area under the force–extension graph. Within the limit of proportionality the graph is a straight line through the origin, so the area is a triangle: E = ½Fx. Substituting F = kx gives E = ½kx².

## Springs in combination
Equal tension in series: extensions add, so 1/k = 1/k₁ + 1/k₂. Parallel springs share the load with equal extension, so k = k₁ + k₂.

## Reading the graphs
- Stress–strain: the gradient of the straight section is the Young modulus.
- A **brittle** material (glass) is linear up to fracture with no plastic region. A **ductile** material (copper) has a large plastic region.
- For rubber, the unloading curve lies below the loading curve; the area between them is energy dissipated as heat.

## Practical skills: measuring the Young modulus
- Use a long, thin wire, so the extension is large enough to measure.
- Measure the diameter with a micrometer at several points and orientations; take the mean.
- Measure the extension with a vernier scale against a reference wire (which cancels thermal expansion and sagging) or with a travelling microscope.
- Plot force against extension; E = gradient × L ÷ A. Check by unloading that the wire returns to its original length (elastic region).

## Multi-step example
A steel wire, 2.50 m long and 0.40 mm in diameter, carries 60 N. E = 2.0 × 10¹¹ Pa.
- A = π × (0.20 × 10⁻³)² = 1.26 × 10⁻⁷ m².
- Stress = 60 ÷ 1.26 × 10⁻⁷ = 4.77 × 10⁸ Pa.
- Strain = stress ÷ E = 2.39 × 10⁻³, so the extension = 2.39 × 10⁻³ × 2.50 = 5.97 × 10⁻³ m (about 6.0 mm).
- Energy stored = ½Fx = ½ × 60 × 5.97 × 10⁻³ = 0.18 J.
`, [
            ['A wire 1.80 m long and 0.35 mm in diameter gives a force–extension gradient of 1.2 × 10⁴ N m⁻¹. Find its Young modulus.', 'E = kL/A = 1.2 × 10⁴ × 1.80 ÷ (π × (0.175 × 10⁻³)²) = 2.2 × 10¹¹ Pa.'],
            ['A spring with k = 250 N m⁻¹ is stretched from an extension of 0.040 m to 0.10 m. How much extra energy is stored?', '½k(x₂² − x₁²) = 125 × (0.0100 − 0.0016) = 1.05 J.'],
            ['Distinguish the limit of proportionality from the elastic limit.', 'Beyond the limit of proportionality, force is no longer proportional to extension, but the deformation may still be elastic. Beyond the elastic limit, the material is permanently (plastically) deformed.'],
            ['Two identical springs with k = 40 N m⁻¹ support a 2.0 N load, first in series and then in parallel. Find the extension each time.', 'Series: k = 20 N m⁻¹, so x = 2.0 ÷ 20 = 0.10 m. Parallel: k = 80 N m⁻¹, so x = 0.025 m.'],
        ], [
            ['Young modulus', 'Stress ÷ strain in the linear region; gradient of the stress–strain line.'],
            ['Elastic vs plastic deformation', 'Elastic: returns to original shape when the load is removed. Plastic: permanent deformation.'],
            ['Elastic potential energy', 'Area under the force–extension graph; ½Fx = ½kx² within the limit of proportionality.'],
        ]),
        unit('waves', 7, '7. Waves', `# Deeper study: waves

## Definitions in mark-scheme wording
- **Displacement**: distance of a point from its equilibrium position, in a given direction.
- **Amplitude**: maximum displacement from the equilibrium position.
- **Wavelength**: distance between two adjacent points oscillating in phase (for example two crests).
- **Period**: time for one complete oscillation. **Frequency**: number of oscillations per unit time.
- **Phase difference**: the fraction of a cycle by which one oscillation leads or lags another, in degrees or radians.
- **Intensity**: power per unit area, normal to the direction of travel. Intensity ∝ amplitude².
- **Progressive wave**: transfers energy without transferring matter.

## Derivation: v = fλ
In one period T the wave moves forward one wavelength λ. Speed = distance ÷ time = λ/T, and since f = 1/T, v = fλ.

## Transverse, longitudinal and polarisation
Transverse waves oscillate perpendicular to the direction of energy transfer (light, waves on a string); longitudinal waves oscillate parallel to it, with compressions and rarefactions (sound). Only transverse waves can be polarised. Unpolarised light through a polariser loses half its intensity. Through a second polariser (analyser) at angle θ, Malus’s law gives I = I₀ cos²θ.

## The Doppler effect
When a source moves relative to an observer, the observed frequency changes. For a stationary observer and a source moving at vₛ: f₀ = fₛ v ÷ (v ∓ vₛ), using − when the source approaches and + when it recedes.

## Reading the graphs
A displacement–distance graph is a snapshot of the whole wave at one instant; its repeat length is λ. A displacement–time graph follows one point; its repeat length is T. Do not read λ from a time axis.

## Electromagnetic spectrum
All electromagnetic waves travel at 3.00 × 10⁸ m s⁻¹ in a vacuum. Approximate wavelengths: radio > 10⁻¹ m, microwaves 10⁻³–10⁻¹ m, infrared 7 × 10⁻⁷–10⁻³ m, visible 400–700 nm, ultraviolet 10⁻⁸–4 × 10⁻⁷ m, X-rays 10⁻¹³–10⁻⁸ m, gamma < 10⁻¹⁰ m (the X-ray and gamma ranges overlap).

## Multi-step example
A source emits 680 Hz and moves at 30 m s⁻¹; the speed of sound is 340 m s⁻¹.
- Approaching: f = 680 × 340 ÷ (340 − 30) = 746 Hz.
- Receding: f = 680 × 340 ÷ (340 + 30) = 625 Hz.
- The observer hears the pitch fall from 746 Hz to 625 Hz as the source passes.
`, [
            ['The amplitude of a wave is halved. What happens to its intensity?', 'Intensity ∝ amplitude², so it falls to one quarter.'],
            ['Two points on a wave of wavelength 0.60 m are 0.15 m apart. Find their phase difference.', '0.15 ÷ 0.60 = ¼ of a cycle, so 90° (π/2 rad).'],
            ['A siren of frequency 900 Hz is heard at 960 Hz as it approaches. The speed of sound is 340 m s⁻¹. Find the siren’s speed.', '960 = 900 × 340 ÷ (340 − vₛ), so 340 − vₛ = 318.75 and vₛ = 21 m s⁻¹.'],
            ['Plane-polarised light of intensity 12 W m⁻² passes through an analyser at 30° to its plane of polarisation. Find the transmitted intensity.', 'I = I₀ cos²θ = 12 × cos² 30° = 12 × 0.75 = 9.0 W m⁻².'],
        ], [
            ['Phase difference', 'Fraction of a cycle by which one oscillation leads or lags another, in degrees or radians.'],
            ['Intensity', 'Power per unit area normal to the wave direction; proportional to amplitude².'],
            ['Malus’s law', 'I = I₀ cos²θ for polarised light through an analyser at angle θ.'],
        ]),
        unit('superposition', 8, '8. Superposition', `# Deeper study: superposition

## Definitions in mark-scheme wording
- **Principle of superposition**: when two or more waves meet at a point, the resultant displacement is the sum of the individual displacements.
- **Coherent**: waves with a constant phase difference (and so the same frequency).
- **Diffraction**: the spreading of a wave as it passes through a gap or round an edge. It is most noticeable when the gap is similar in size to the wavelength.
- **Interference**: the superposition of coherent waves to give regions of maximum and minimum amplitude.
- **Stationary wave**: formed by two waves of the same frequency and speed travelling in opposite directions, usually a wave and its reflection. Energy is not transferred along it.

## Conditions for interference
For sources in phase: path difference = nλ gives constructive interference; (n + ½)λ gives destructive interference. Observable fringes need coherent sources of similar amplitude.

## Stationary waves
- **Nodes** have zero amplitude; **antinodes** have maximum amplitude. Adjacent nodes are λ/2 apart.
- All points between two adjacent nodes oscillate in phase; points in neighbouring loops are in antiphase.
- String fixed at both ends: nodes at both ends, so L = nλ/2.
- Tube closed at one end: node at the closed end and antinode at the open end, so L = λ/4, 3λ/4, 5λ/4. With two successive resonance lengths, λ/2 = L₂ − L₁, and the end correction cancels.

## Double slits and gratings
- Young’s double slits: λ = ax/D, for slit separation a, fringe separation x and slit-to-screen distance D (valid when D ≫ a).
- Diffraction grating: d sin θ = nλ, with d = 1/(lines per metre). Highest order n ≤ d/λ, rounded down. Gratings give sharper, brighter, more widely spaced maxima than double slits, so they measure λ more precisely.

## Practical skills
To reduce the uncertainty in fringe separation, measure across as many fringes as possible and divide. Measure D with a tape measure and a with a travelling microscope. With a grating, measure the angle to the maxima on both sides of the centre and halve the total.

## Multi-step example
A grating has 300 lines per mm and is lit with light of wavelength 590 nm.
- d = 1 ÷ 300 000 = 3.33 × 10⁻⁶ m.
- First order: sin θ = 590 × 10⁻⁹ ÷ 3.33 × 10⁻⁶ = 0.177, so θ = 10.2°.
- Second order: sin θ = 0.354, so θ = 20.7°.
- Highest order: d/λ = 5.65, so n = 5.
`, [
            ['Double slits 0.50 mm apart are 2.0 m from a screen. Ten fringe spacings measure 24 mm. Find the wavelength.', 'x = 2.4 mm. λ = ax/D = 0.50 × 10⁻³ × 2.4 × 10⁻³ ÷ 2.0 = 6.0 × 10⁻⁷ m.'],
            ['A 500 Hz tuning fork gives resonance in a closed tube at lengths of 0.170 m and 0.510 m. Find the speed of sound.', 'Successive resonances are λ/2 apart: λ = 2 × 0.340 = 0.680 m. v = fλ = 500 × 0.680 = 340 m s⁻¹.'],
            ['A string fixed at both ends, 0.90 m long, vibrates in three loops at 120 Hz. Find the wave speed and the fundamental frequency.', '3 × λ/2 = 0.90, so λ = 0.60 m and v = 120 × 0.60 = 72 m s⁻¹. Fundamental: λ = 1.80 m, f = 72 ÷ 1.80 = 40 Hz.'],
            ['Two loudspeakers emit in phase with wavelength 0.50 m. At point P the path difference is 1.25 m. What is heard at P?', '1.25 ÷ 0.50 = 2.5 wavelengths, an odd number of half-wavelengths, so destructive interference: a minimum of sound.'],
        ], [
            ['Coherent sources', 'Sources with a constant phase difference (and the same frequency).'],
            ['Principle of superposition', 'Where waves meet, the resultant displacement is the sum of the individual displacements.'],
            ['Node spacing in a stationary wave', 'Adjacent nodes (or antinodes) are λ/2 apart.'],
        ]),
        unit('electricity', 9, '9. Electricity', `# Deeper study: electricity

## Definitions in mark-scheme wording
- **Electric current**: the rate of flow of charge. **Coulomb**: the charge passing a point when a current of 1 A flows for 1 s.
- **Potential difference**: energy transferred from electrical to other forms per unit charge.
- **Electromotive force (e.m.f.)**: energy transferred from other forms to electrical per unit charge, around a complete circuit.
- **Resistance**: the ratio of p.d. across a component to the current through it, R = V/I. **Ohm**: one volt per ampere.
- **Resistivity**: ρ = RA/L, a property of the material at a given temperature.

## Derivation: I = Anvq
In time t, charge carriers moving at drift speed v travel a distance vt. The number passing a cross-section is the number in a volume Avt, which is nAvt. The charge is Q = nAvtq, so I = Q/t = Anvq.

## Power
P = VI. Substituting V = IR gives P = I²R; substituting I = V/R gives P = V²/R.

## I–V characteristics
- Metal wire at constant temperature: a straight line through the origin (ohmic).
- Filament lamp: the gradient falls as the current rises. The filament heats up, the lattice ions vibrate more, electrons collide with them more often, and the resistance increases.
- Semiconductor diode: almost no current in reverse bias; conducts once the forward p.d. exceeds about 0.6 V.
- An NTC thermistor’s resistance falls as temperature rises; an LDR’s resistance falls as light intensity rises.

## Practical skills: measuring resistivity
Measure the wire’s diameter with a micrometer at several points; find A = πd²/4. Measure R for several lengths L with an ammeter and voltmeter (keep the current small so the wire does not heat). Plot R against L: the gradient is ρ/A, so ρ = gradient × A. A non-zero intercept shows contact resistance, which the gradient method removes.

## Multi-step example
A copper wire of cross-section 1.0 mm² carries 2.0 A. Copper has n = 8.5 × 10²⁸ m⁻³.
- v = I ÷ (nAq) = 2.0 ÷ (8.5 × 10²⁸ × 1.0 × 10⁻⁶ × 1.6 × 10⁻¹⁹) = 1.5 × 10⁻⁴ m s⁻¹.
- The drift speed is tiny; a lamp lights almost at once because the electric field travels through the circuit at close to the speed of light and every free electron starts drifting together.
`, [
            ['A wire 1.50 m long and 0.30 mm in diameter has a resistance of 9.2 Ω. Find its resistivity.', 'A = π × (0.15 × 10⁻³)² = 7.07 × 10⁻⁸ m². ρ = RA/L = 9.2 × 7.07 × 10⁻⁸ ÷ 1.50 = 4.3 × 10⁻⁷ Ω m.'],
            ['A graph of R against L for a wire of diameter 0.25 mm has gradient 14 Ω m⁻¹. Find the resistivity.', 'ρ = gradient × A = 14 × π × (0.125 × 10⁻³)² = 6.9 × 10⁻⁷ Ω m.'],
            ['Wire B is made of the same metal as wire A but is twice as long with twice the diameter. Compare their resistances.', 'R ∝ L/A. Doubling L doubles R; doubling the diameter quadruples A. So R_B = R_A × 2 ÷ 4 = R_A/2.'],
            ['A 2.4 kW kettle runs on 230 V. Find the current, the element resistance and the energy used in 3.0 minutes.', 'I = 2400 ÷ 230 = 10.4 A. R = V²/P = 230² ÷ 2400 = 22.0 Ω. E = 2400 × 180 = 4.32 × 10⁵ J.'],
        ], [
            ['E.m.f. vs p.d.', 'E.m.f.: energy from other forms to electrical per unit charge. P.d.: energy from electrical to other forms per unit charge.'],
            ['Resistivity', 'ρ = RA/L; a property of the material at a given temperature.'],
            ['Filament lamp I–V curve', 'Gradient falls as current rises: the filament heats, lattice vibrations increase, resistance rises.'],
        ]),
        unit('circuits', 10, '10. D.C. circuits', `# Deeper study: D.C. circuits

## Definitions in mark-scheme wording
- **Kirchhoff’s first law**: the sum of the currents into a junction equals the sum of the currents out. It follows from conservation of charge.
- **Kirchhoff’s second law**: around any closed loop, the sum of the e.m.f.s equals the sum of the p.d.s. It follows from conservation of energy.
- **Internal resistance**: the resistance of the source itself, which causes "lost volts" Ir inside it.

## Derivations
- **Series.** The same current flows through each resistor. By the second law, V = IR₁ + IR₂ + … = IR, so R = R₁ + R₂ + …
- **Parallel.** The same p.d. is across each resistor. By the first law, I = V/R₁ + V/R₂ + … = V/R, so 1/R = 1/R₁ + 1/R₂ + …
- **Terminal p.d.** E = IR + Ir, so V = E − Ir.

## Reading the graph: V against I for a cell
Varying the load gives a straight line with gradient −r and y-intercept E. At high currents the terminal p.d. drops a lot because of the lost volts.

## Potential dividers
V_out = V_in × R₂ ÷ (R₁ + R₂), where V_out is taken across R₂. Replace R₂ with a thermistor or LDR to make a sensor whose output changes with temperature or light.

## Potentiometer
A potentiometer compares p.d.s using a uniform resistance wire with a steady current. At the balance point no current flows through the galvanometer, so the cell under test supplies no current and there are no lost volts: the balance length measures its e.m.f. e.m.f. = (balance length ÷ wire length) × p.d. across the wire.

## Practical skills
To find E and r, connect a variable resistor across the cell, with an ammeter in series and a voltmeter across the terminals. Record V and I for several settings and plot V against I. Keep the currents small and switch off between readings so the cell does not warm up and change its internal resistance.

## Multi-step example
A 9.0 V supply (negligible internal resistance) feeds a 2.0 kΩ resistor in series with a thermistor of resistance 4.0 kΩ at 20 °C. V_out is taken across the thermistor.
- V_out = 9.0 × 4.0 ÷ (2.0 + 4.0) = 6.0 V.
- As temperature rises the thermistor’s resistance falls, so it takes a smaller share of the p.d. and V_out falls.
- Swapping the positions of the thermistor and the fixed resistor makes V_out rise with temperature.
`, [
            ['A cell of e.m.f. 6.0 V and internal resistance 0.50 Ω is connected to a 2.5 Ω resistor. Find the current, terminal p.d. and lost volts.', 'I = 6.0 ÷ (2.5 + 0.50) = 2.0 A. Terminal p.d. = 2.0 × 2.5 = 5.0 V. Lost volts = 2.0 × 0.50 = 1.0 V.'],
            ['A V against I graph for a cell has intercept 1.52 V and gradient −0.80 Ω. State the e.m.f. and internal resistance.', 'E = 1.52 V (the intercept) and r = 0.80 Ω (minus the gradient).'],
            ['A 6.0 Ω resistor is in series with a parallel pair of 3.0 Ω and 6.0 Ω, across a 12 V supply. Find the total resistance and the current in the 3.0 Ω resistor.', 'Parallel pair: 3.0 × 6.0 ÷ 9.0 = 2.0 Ω, so the total is 8.0 Ω. I = 12 ÷ 8.0 = 1.5 A. The pair has 1.5 × 2.0 = 3.0 V across it, so the 3.0 Ω resistor carries 1.0 A.'],
            ['A 1.00 m potentiometer wire has 2.00 V across it. A cell balances at 62.0 cm. Find its e.m.f. and explain why the potentiometer measures e.m.f. rather than terminal p.d.', 'e.m.f. = 0.620 × 2.00 = 1.24 V. At balance no current flows through the cell, so there are no lost volts and its terminal p.d. equals its e.m.f.'],
        ], [
            ['Kirchhoff’s first law', 'Sum of currents into a junction = sum out; conservation of charge.'],
            ['Kirchhoff’s second law', 'Around a closed loop, sum of e.m.f.s = sum of p.d.s; conservation of energy.'],
            ['Terminal p.d.', 'V = E − Ir; from a V–I graph, intercept = E and gradient = −r.'],
        ]),
        unit('particles', 11, '11. Particle physics', `# Deeper study: particle physics

## Definitions and facts in mark-scheme wording
- **Nucleon number** A: the number of protons and neutrons. **Proton number** Z: the number of protons.
- **Isotopes**: nuclei of the same element with the same number of protons but different numbers of neutrons.
- **Hadrons** are made of quarks and feel the strong force: **baryons** (three quarks, such as the proton) and **mesons** (a quark and an antiquark). **Leptons** (electron, neutrino) are fundamental particles that do not feel the strong force.
- Quark charges: up +⅔e, down −⅓e, strange −⅓e. Antiquarks have the opposite charges. Proton = uud (+1); neutron = udd (0).
- Every particle has an antiparticle with the same mass and opposite charge.

## The alpha-particle scattering experiment
- Most alpha particles passed straight through the gold foil, so the atom is mostly empty space.
- A few were deflected through large angles (some over 90°), so the positive charge and most of the mass are concentrated in a tiny nucleus.

## Radioactive decay
- **Alpha**: helium nucleus, A falls by 4 and Z by 2. Strongly ionising, stopped by paper.
- **Beta-minus**: a neutron becomes a proton: n → p + e⁻ + ν̄ₑ. At quark level, d → u + e⁻ + ν̄ₑ. Z rises by 1.
- **Beta-plus**: a proton becomes a neutron: p → n + e⁺ + νₑ; at quark level, u → d + e⁺ + νₑ. Z falls by 1.
- **Gamma**: high-energy electromagnetic radiation; no change in A or Z.
- Alpha particles from one nuclide have discrete energies. Beta particles have a continuous range of energies, because the energy is shared with the (anti)neutrino. This was the evidence for the neutrino.

## Conservation rules
In every nuclear equation, nucleon number and charge are conserved. In particle interactions, check charge with the quark charges.

## Multi-step example
Uranium-238 (Z = 92) decays by α to thorium, which decays by β⁻.
- α: ²³⁸₉₂U → ²³⁴₉₀Th + ⁴₂He.
- β⁻: ²³⁴₉₀Th → ²³⁴₉₁Pa + ⁰₋₁e + ν̄ₑ.
- The charge of a meson made of u and s̄: +⅔ + ⅓ = +1 (the K⁺).
`, [
            ['An antiproton is made of ū ū d̄. Find its charge.', '−⅔ − ⅔ + ⅓ = −1 (in units of e).'],
            ['Write the equation for the β⁺ decay of carbon-11 (Z = 6).', '¹¹₆C → ¹¹₅B + ⁰₊₁e + νₑ.'],
            ['Explain what the alpha-particle scattering experiment showed about the atom.', 'Most alpha particles passed straight through, so the atom is mostly empty space. A few were deflected through large angles, so the positive charge and most of the mass are in a very small, dense nucleus.'],
            ['A nucleus emits an α particle followed by two β⁻ particles. Describe the change in its proton and nucleon numbers.', 'α lowers Z by 2 and A by 4; each β⁻ raises Z by 1. Overall Z is unchanged and A falls by 4, so the product is an isotope of the original element.'],
        ], [
            ['Quark make-up of proton and neutron', 'Proton uud (charge +1); neutron udd (charge 0).'],
            ['β⁻ decay at quark level', 'd → u + e⁻ + ν̄ₑ.'],
            ['Hadron vs lepton', 'Hadrons are made of quarks and feel the strong force (baryons qqq, mesons qq̄); leptons are fundamental and do not feel it.'],
        ]),
    ],
};
