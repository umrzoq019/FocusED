// Cambridge IGCSE Physics 0625: the platform had no IGCSE Physics subject. This pack creates it with
// nine units that follow the syllabus topics (motion, forces and energy; thermal physics; waves;
// electricity and magnetism; nuclear physics; space physics). Each unit has a lesson, worked questions
// and flashcards. Every number was recomputed, with g = 9.8 N/kg unless a question states otherwise.
const unit = (slug, ord, name, lesson, questions, cards) => ({ id: 'unit_focused_igcse_0625_physics_' + slug.replaceAll('-', '_'), ord, slug, name, create: true, lesson, questions, cards });

export const IGCSE_PHYSICS_0625_PACK = {
    subjectId: 'focused-igcse-0625-physics',
    idPrefix: 'focused-igcse-0625-physics',
    createSubject: {
        examType: 'IGCSE', name: 'Physics 0625 · Cambridge IGCSE',
        description: '9 units of lessons, worked questions and flashcards covering the Cambridge IGCSE Physics 0625 syllabus: motion, forces, energy, thermal physics, waves, electricity, magnetism, nuclear and space physics.',
    },
    summary: 'Create Cambridge IGCSE Physics 0625 with nine syllabus units, each with a lesson, worked questions and flashcards, and an enrollable course linked to it.',
    units: [
        unit('motion', 1, '1. Motion', `# Motion

## Speed, velocity and acceleration
- Average speed = total distance ÷ total time. Unit: m/s.
- Velocity is speed in a given direction, so it is a vector. Speed is a scalar.
- Acceleration = change in velocity ÷ time taken: a = (v − u) ÷ t. Unit: m/s².
- A negative acceleration (deceleration) means the object is slowing down.

## Distance–time graphs
- The gradient is the speed.
- A straight sloping line means constant speed; a horizontal line means the object is at rest; a curve getting steeper means it is speeding up.

## Speed–time graphs
- The gradient is the acceleration.
- The area under the graph is the distance travelled.
- A horizontal line means constant speed, not rest.

**Worked example.** A car accelerates uniformly from 4 m/s to 20 m/s in 8 s. a = (20 − 4) ÷ 8 = 2 m/s². The distance is the area of a trapezium: ½ × (4 + 20) × 8 = 96 m.

## Free fall
Near the Earth’s surface, an object falling without air resistance accelerates at about 9.8 m/s². With air resistance, it speeds up until air resistance equals its weight and then falls at a constant terminal velocity.

## Common mistakes
- Reading a horizontal line on a speed–time graph as “stopped”.
- Using the total time when the question asks about one stage of a journey.
- Forgetting that the area under a speed–time graph gives distance, not speed.`, [
            ['A cyclist travels 4.5 km in 15 minutes. Calculate the average speed in m/s.', '4.5 km = 4500 m and 15 min = 900 s, so speed = 4500 ÷ 900 = 5.0 m/s.'],
            ['A train slows from 30 m/s to 12 m/s in 6.0 s. Calculate its acceleration.', 'a = (12 − 30) ÷ 6.0 = −3.0 m/s². The negative sign shows deceleration of 3.0 m/s².'],
            ['A speed–time graph shows an object accelerating from rest to 10 m/s in 5 s, then moving at 10 m/s for 10 s. Calculate the total distance travelled.', 'First stage: ½ × 5 × 10 = 25 m. Second stage: 10 × 10 = 100 m. Total = 125 m.'],
            ['Describe the motion shown by a distance–time graph that is a straight line with a steep gradient followed by a horizontal line.', 'The object first moves at a constant, high speed (constant gradient), then stops: a horizontal line means the distance is not changing.'],
            ['Explain why a skydiver reaches terminal velocity.', 'As speed increases, air resistance increases. When air resistance equals weight, the resultant force is zero, so acceleration is zero and the skydiver falls at constant (terminal) velocity.'],
        ], [
            ['What does the gradient of a speed–time graph represent?', 'Acceleration.'],
            ['What does the area under a speed–time graph represent?', 'Distance travelled.'],
            ['State the equation for acceleration.', 'a = (v − u) ÷ t, in m/s².'],
        ]),
        unit('forces-momentum-pressure', 2, '2. Mass, weight, forces, momentum and pressure', `# Mass, weight, forces, momentum and pressure

## Mass, weight and density
- Mass is the amount of matter in an object (kg). Weight is the gravitational force on it (N).
- W = mg, where g is the gravitational field strength (9.8 N/kg on Earth).
- Density ρ = m ÷ V. Unit: kg/m³ or g/cm³. An object floats in a liquid if its density is lower than the liquid’s.

## Forces and motion
- Resultant force F = ma (Newton’s second law). A zero resultant force means constant velocity or rest.
- Hooke’s law: extension is proportional to load, F = kx, up to the limit of proportionality.
- Moment of a force = force × perpendicular distance from the pivot. In equilibrium, clockwise moments = anticlockwise moments, and there is no resultant force.

**Worked example.** A see-saw has a 300 N child 1.2 m to the left of the pivot. To balance, a child 1.5 m to the right must weigh 300 × 1.2 ÷ 1.5 = 240 N.

## Momentum and impulse
- Momentum p = mv (kg m/s), a vector.
- Impulse = FΔt = change in momentum.
- In a collision or explosion with no external force, total momentum before = total momentum after.

## Pressure
- p = F ÷ A, in pascals (Pa = N/m²).
- Pressure in a liquid: Δp = ρgΔh. It increases with depth and acts in all directions.

## Common mistakes
- Giving weight in kilograms.
- Using the length of the lever instead of the perpendicular distance from the pivot.
- Forgetting that momentum has direction, so velocities in opposite directions need opposite signs.`, [
            ['A rock has mass 2.5 kg. Calculate its weight on Earth (g = 9.8 N/kg) and on the Moon (g = 1.6 N/kg).', 'Earth: W = 2.5 × 9.8 = 24.5 N. Moon: W = 2.5 × 1.6 = 4.0 N. The mass stays 2.5 kg.'],
            ['A 1200 kg car accelerates at 2.5 m/s². Calculate the resultant force.', 'F = ma = 1200 × 2.5 = 3000 N.'],
            ['A 0.050 kg ball moving at 20 m/s is stopped by a hand in 0.10 s. Calculate the average force on the ball.', 'Change in momentum = 0.050 × 20 = 1.0 kg m/s. F = 1.0 ÷ 0.10 = 10 N.'],
            ['A trolley of mass 2.0 kg moving at 3.0 m/s collides with and sticks to a stationary 1.0 kg trolley. Calculate their speed after the collision.', 'Momentum before = 2.0 × 3.0 = 6.0 kg m/s. After: 3.0 × v = 6.0, so v = 2.0 m/s.'],
            ['Calculate the extra pressure due to water at a depth of 12 m (density of water 1000 kg/m³, g = 9.8 N/kg).', 'Δp = ρgΔh = 1000 × 9.8 × 12 = 117 600 Pa ≈ 1.2 × 10⁵ Pa.'],
            ['A block of volume 40 cm³ has mass 108 g. Calculate its density and state whether it floats in water (1.0 g/cm³).', 'ρ = 108 ÷ 40 = 2.7 g/cm³. It is denser than water, so it sinks.'],
        ], [
            ['State the equation linking momentum, mass and velocity.', 'p = mv, in kg m/s.'],
            ['State the principle of moments.', 'For an object in equilibrium, the sum of clockwise moments about a pivot equals the sum of anticlockwise moments.'],
            ['What is the equation for pressure due to a liquid?', 'Δp = ρgΔh.'],
        ]),
        unit('energy-work-power', 3, '3. Energy, work and power', `# Energy, work and power

## Energy stores and transfers
Energy is stored as kinetic, gravitational potential, chemical, elastic (strain), nuclear, electrostatic and internal (thermal) energy. It is transferred mechanically (by forces), electrically, by heating and by waves. Energy is conserved: it is never created or destroyed.

## Key equations
- Kinetic energy: Ek = ½mv²
- Change in gravitational potential energy: ΔEp = mgΔh
- Work done = force × distance moved in the direction of the force: W = Fd (joules)
- Power = work done ÷ time = energy transferred ÷ time: P = W ÷ t (watts)
- Efficiency = useful energy output ÷ total energy input × 100%

**Worked example.** A 0.50 kg ball is dropped from 5.0 m. ΔEp = 0.50 × 9.8 × 5.0 = 24.5 J. Ignoring air resistance this all becomes kinetic energy: ½ × 0.50 × v² = 24.5, so v² = 98 and v = 9.9 m/s.

## Energy resources
- Non-renewable: fossil fuels and nuclear fuel. Reliable, but fossil fuels release carbon dioxide.
- Renewable: solar, wind, hydroelectric, tidal, geothermal, biofuels. Most do not release carbon dioxide while operating, but some are not available on demand.
- The Sun is the source of energy for most resources, apart from geothermal, nuclear and tidal.

## Common mistakes
- Forgetting to square the speed in ½mv².
- Using the total distance rather than the distance in the direction of the force.
- Giving efficiency greater than 100%.`, [
            ['A 60 kg runner moves at 8.0 m/s. Calculate her kinetic energy.', 'Ek = ½ × 60 × 8.0² = ½ × 60 × 64 = 1920 J.'],
            ['A crane lifts a 500 kg load through 12 m in 20 s. Calculate the work done and the useful power (g = 9.8 N/kg).', 'Work = mgh = 500 × 9.8 × 12 = 58 800 J. Power = 58 800 ÷ 20 = 2940 W.'],
            ['A motor uses 400 J of electrical energy and does 280 J of useful work. Calculate its efficiency and state what happens to the rest of the energy.', 'Efficiency = 280 ÷ 400 × 100 = 70%. The remaining 120 J is mainly transferred to the internal (thermal) store of the motor and surroundings.'],
            ['Give one advantage and one disadvantage of wind turbines as an energy resource.', 'Advantage: renewable and produce no carbon dioxide while operating. Disadvantage: output depends on wind, so not available on demand; can be noisy and change the landscape.'],
            ['A person pushes a box with a force of 150 N through 4.0 m along the floor. Calculate the work done.', 'W = Fd = 150 × 4.0 = 600 J.'],
        ], [
            ['State the equation for kinetic energy.', 'Ek = ½mv².'],
            ['Define power.', 'The rate of doing work or transferring energy: P = W ÷ t, in watts.'],
            ['Name three energy resources that do not originate from the Sun.', 'Geothermal, nuclear and tidal.'],
        ]),
        unit('thermal-physics', 4, '4. Thermal physics', `# Thermal physics

## Particle model
- Solids: particles closely packed in a regular pattern, vibrating about fixed positions.
- Liquids: particles close together but randomly arranged and able to move past one another.
- Gases: particles far apart, moving quickly and randomly.
- Gas pressure is caused by particles colliding with the container walls. Raising the temperature makes particles move faster, so collisions are more frequent and harder.
- For a fixed mass of gas at constant temperature, pV = constant (p₁V₁ = p₂V₂).
- Absolute zero (−273 °C, 0 K) is the temperature at which particles have the least kinetic energy. T(K) = θ(°C) + 273.

## Specific heat capacity
ΔE = mcΔθ, where c is the energy needed to raise 1 kg by 1 °C. Water: c = 4200 J/(kg °C).

**Worked example.** Heating 2.0 kg of water from 20 °C to 70 °C needs ΔE = 2.0 × 4200 × 50 = 420 000 J.

## Melting, boiling and evaporation
- During melting and boiling the temperature stays constant while energy breaks bonds between particles.
- Evaporation happens at the surface at any temperature; the most energetic particles escape, so the liquid cools. It is faster with higher temperature, larger surface area and air movement.

## Thermal energy transfer
- Conduction: particle vibrations (and free electrons in metals) pass energy through a solid.
- Convection: in fluids, warmer regions become less dense and rise.
- Radiation: infrared waves; no medium needed. Dull black surfaces are the best emitters and absorbers; shiny white surfaces are the worst.

## Common mistakes
- Saying particles themselves expand when heated; the spacing increases.
- Forgetting to convert °C to K in gas calculations that use absolute temperature.`, [
            ['A gas occupies 300 cm³ at a pressure of 100 kPa. It is compressed at constant temperature to 120 cm³. Calculate the new pressure.', 'p₁V₁ = p₂V₂: 100 × 300 = p₂ × 120, so p₂ = 250 kPa.'],
            ['Calculate the energy needed to raise the temperature of 0.50 kg of aluminium from 20 °C to 100 °C (c = 900 J/(kg °C)).', 'ΔE = mcΔθ = 0.50 × 900 × 80 = 36 000 J.'],
            ['Explain, using particles, why a gas exerts a greater pressure when it is heated in a sealed container.', 'Particles gain kinetic energy and move faster, so they hit the walls more often and with more force, increasing the force per unit area.'],
            ['Explain why evaporation cools a liquid.', 'The most energetic particles escape from the surface, so the average kinetic energy of the remaining particles falls, and the temperature decreases.'],
            ['Explain why a metal spoon feels colder than a wooden spoon at the same temperature.', 'Metal is a better thermal conductor (it has free electrons), so it transfers energy away from the hand faster.'],
        ], [
            ['State the equation for specific heat capacity.', 'ΔE = mcΔθ.'],
            ['Convert 27 °C to kelvin.', '27 + 273 = 300 K.'],
            ['Which surfaces are the best emitters of infrared radiation?', 'Dull, black surfaces.'],
        ]),
        unit('waves-light-sound', 5, '5. Waves, light and sound', `# Waves, light and sound

## General properties of waves
- Waves transfer energy without transferring matter.
- Transverse waves vibrate at right angles to the direction of travel (light, water waves). Longitudinal waves vibrate parallel to it (sound), with compressions and rarefactions.
- Wave speed v = fλ. Frequency f is in hertz (Hz); wavelength λ in metres.
- Reflection, refraction (change of speed and direction at a boundary) and diffraction (spreading through a gap). Diffraction is greatest when the gap is about the same size as the wavelength.

## Light
- Law of reflection: angle of incidence = angle of reflection, measured from the normal.
- Refraction: light slows and bends towards the normal entering a denser medium. Refractive index n = sin i ÷ sin r.
- Total internal reflection happens when light in the denser medium meets the boundary at an angle greater than the critical angle c, where sin c = 1 ÷ n. Used in optical fibres.
- A converging lens brings parallel rays to a focus at the principal focus.

**Worked example.** Light enters glass at 40° to the normal and refracts to 25°. n = sin 40° ÷ sin 25° = 0.643 ÷ 0.423 = 1.52.

## Electromagnetic spectrum
In order of increasing frequency: radio, microwaves, infrared, visible, ultraviolet, X-rays, gamma rays. All travel at 3.0 × 10⁸ m/s in a vacuum.

## Sound
- Sound needs a medium; it travels faster in solids than in liquids and gases (about 330–350 m/s in air).
- Loudness depends on amplitude; pitch depends on frequency. Human hearing: about 20 Hz to 20 000 Hz. Ultrasound is above 20 kHz.

## Common mistakes
- Measuring angles from the surface instead of from the normal.
- Thinking frequency changes when a wave enters a new medium; frequency stays the same, speed and wavelength change.`, [
            ['A wave has frequency 50 Hz and wavelength 6.8 m. Calculate its speed.', 'v = fλ = 50 × 6.8 = 340 m/s.'],
            ['Glass has refractive index 1.50. Calculate the critical angle.', 'sin c = 1 ÷ 1.50 = 0.667, so c = 41.8°.'],
            ['A ship sends an ultrasound pulse to the seabed and receives the echo 0.40 s later. The speed of sound in water is 1500 m/s. Calculate the depth.', 'Distance travelled = 1500 × 0.40 = 600 m, which is there and back, so depth = 300 m.'],
            ['State two differences between transverse and longitudinal waves, with an example of each.', 'Transverse vibrations are perpendicular to the direction of travel (e.g. light); longitudinal vibrations are parallel (e.g. sound). Longitudinal waves have compressions and rarefactions; transverse waves have peaks and troughs.'],
            ['Explain why it is possible to hear someone around a corner but not see them.', 'Sound has a wavelength similar to the width of a doorway, so it diffracts a lot; light has a much shorter wavelength, so it diffracts very little.'],
        ], [
            ['State the wave equation.', 'v = fλ.'],
            ['List the electromagnetic spectrum from lowest to highest frequency.', 'Radio, microwaves, infrared, visible, ultraviolet, X-rays, gamma rays.'],
            ['When does total internal reflection occur?', 'When light travels from a denser to a less dense medium and the angle of incidence is greater than the critical angle.'],
        ]),
        unit('electricity', 6, '6. Electricity', `# Electricity

## Charge and current
- Current is the rate of flow of charge: I = Q ÷ t (amperes, A; Q in coulombs).
- Electromotive force (e.m.f.) is the energy supplied per unit charge by a source; potential difference (p.d.) is the energy transferred per unit charge by a component. Both are in volts.
- Resistance R = V ÷ I (ohms, Ω). For a metal wire, resistance is proportional to length and inversely proportional to cross-sectional area.

## Series and parallel circuits
- Series: the same current everywhere; p.d.s add up to the supply e.m.f.; R_total = R₁ + R₂ + …
- Parallel: the same p.d. across each branch; currents add up; combined resistance is less than the smallest resistor. For two resistors, 1/R = 1/R₁ + 1/R₂.

**Worked example.** A 6.0 Ω and a 3.0 Ω resistor in parallel: 1/R = 1/6 + 1/3 = 1/2, so R = 2.0 Ω. With a 12 V supply the total current is 12 ÷ 2.0 = 6.0 A.

## Components and graphs
- A fixed resistor at constant temperature: straight-line I–V graph through the origin.
- A filament lamp: resistance increases as it heats up, so the graph curves.
- A diode lets current flow in one direction only.
- A thermistor’s resistance falls as temperature rises; an LDR’s resistance falls as light intensity rises.

## Power and energy
- P = IV = I²R; E = Pt = IVt. Cost of electricity uses kilowatt-hours: energy (kWh) = power (kW) × time (h).

## Safety
Fuses and circuit breakers break the circuit if the current is too high; earthing protects people when a metal case becomes live.

## Common mistakes
- Adding resistances in parallel as if they were in series.
- Forgetting to convert minutes to seconds in E = IVt.`, [
            ['A charge of 360 C flows through a lamp in 2.0 minutes. Calculate the current.', 't = 120 s, so I = 360 ÷ 120 = 3.0 A.'],
            ['A 4.0 Ω and an 8.0 Ω resistor are in series with a 6.0 V battery. Calculate the current and the p.d. across the 8.0 Ω resistor.', 'R = 12 Ω, I = 6.0 ÷ 12 = 0.50 A. V = 0.50 × 8.0 = 4.0 V.'],
            ['Calculate the combined resistance of a 12 Ω and a 4.0 Ω resistor in parallel.', '1/R = 1/12 + 1/4 = 1/12 + 3/12 = 4/12, so R = 3.0 Ω.'],
            ['A 2.0 kW heater is used for 3.0 hours each day. Electricity costs 15 cents per kWh. Calculate the daily cost.', 'Energy = 2.0 × 3.0 = 6.0 kWh. Cost = 6.0 × 15 = 90 cents.'],
            ['Explain why the I–V graph of a filament lamp is a curve.', 'As the current increases, the filament gets hotter; its resistance increases, so current increases less for each extra volt.'],
            ['A kettle is rated 230 V, 2300 W. Calculate the current and choose a suitable fuse from 3 A, 5 A and 13 A.', 'I = P ÷ V = 2300 ÷ 230 = 10 A. Choose the 13 A fuse, the smallest rating above the normal current.'],
        ], [
            ['State the equation linking current, charge and time.', 'I = Q ÷ t.'],
            ['How do you combine two resistors in parallel?', '1/R = 1/R₁ + 1/R₂.'],
            ['What happens to a thermistor’s resistance as temperature increases?', 'It decreases.'],
        ]),
        unit('magnetism-electromagnetism', 7, '7. Magnetism and electromagnetism', `# Magnetism and electromagnetism

## Magnets and fields
- Like poles repel; unlike poles attract. Magnetic field lines go from north to south; closer lines mean a stronger field.
- Soft iron is easily magnetised and demagnetised (used in electromagnets); steel keeps its magnetism (used in permanent magnets).

## Magnetic effect of a current
- A current-carrying wire has a circular field around it. A solenoid’s field is like a bar magnet’s; an iron core makes it stronger.
- Field strength increases with more current and more turns.

## Force on a current-carrying conductor
- A wire carrying a current in a magnetic field feels a force (the motor effect). Fleming’s left-hand rule: First finger = Field, seCond finger = Current, thuMb = Motion.
- The force increases with current and field strength. A d.c. motor uses a split-ring commutator to reverse the current every half turn so the coil keeps turning in one direction.

## Electromagnetic induction
- An e.m.f. is induced when a conductor cuts magnetic field lines or the field through a coil changes.
- The induced e.m.f. increases with faster movement, a stronger field and more turns. Its direction opposes the change that caused it.
- An a.c. generator uses slip rings.

## Transformers
- Vs ÷ Vp = Ns ÷ Np. Step-up transformers increase voltage; step-down transformers decrease it.
- For an ideal transformer, power in = power out: Ip × Vp = Is × Vs.
- Electricity is transmitted at high voltage so the current is small, reducing energy loss in cables (P = I²R).

**Worked example.** A transformer has 200 primary turns and 4000 secondary turns. With 230 V input, Vs = 230 × 4000 ÷ 200 = 4600 V.

## Common mistakes
- Using the right hand for the motor effect.
- Thinking transformers work with direct current; they need a changing field, so they need a.c.`, [
            ['A transformer steps 230 V down to 11.5 V. The primary coil has 2000 turns. Calculate the number of secondary turns.', 'Ns = Np × Vs ÷ Vp = 2000 × 11.5 ÷ 230 = 100 turns.'],
            ['An ideal transformer has input 230 V, 0.40 A. The output voltage is 12 V. Calculate the output current.', 'Power in = 230 × 0.40 = 92 W. Is = 92 ÷ 12 = 7.7 A.'],
            ['State three ways to increase the e.m.f. induced when a magnet is pushed into a coil.', 'Move the magnet faster, use a stronger magnet, use more turns on the coil.'],
            ['Explain why electricity is transmitted at very high voltages.', 'For the same power, a higher voltage means a lower current. Power loss in the cables is I²R, so a lower current greatly reduces energy wasted as heat.'],
            ['State the purpose of the split-ring commutator in a d.c. motor.', 'It reverses the direction of the current in the coil every half turn, so the forces keep turning the coil in the same direction.'],
        ], [
            ['State Fleming’s left-hand rule.', 'First finger = field, second finger = current, thumb = motion (force).'],
            ['State the transformer equation.', 'Vs ÷ Vp = Ns ÷ Np.'],
            ['Why is soft iron used in an electromagnet?', 'It is easily magnetised and demagnetised, so the magnet can be switched on and off.'],
        ]),
        unit('nuclear-physics', 8, '8. Nuclear physics', `# Nuclear physics

## The nuclear atom
- The nucleus contains protons and neutrons (nucleons); electrons orbit it. Proton number Z, nucleon number A, written ᴬ_Z X.
- Isotopes have the same number of protons but different numbers of neutrons.
- The Rutherford scattering experiment (alpha particles fired at gold foil) showed the nucleus is tiny, dense and positively charged.

## Radioactive decay
- Alpha (α): helium nucleus, ⁴₂He. Very ionising; stopped by paper; range a few cm in air. A decreases by 4, Z by 2.
- Beta (β⁻): fast electron from the nucleus when a neutron becomes a proton. Moderately ionising; stopped by a few mm of aluminium. Z increases by 1, A unchanged.
- Gamma (γ): electromagnetic radiation. Weakly ionising; reduced by thick lead or concrete. No change to A or Z.
- Decay is random and spontaneous. Background radiation comes from rocks, cosmic rays, food and medical uses; subtract it from readings.

## Half-life
The half-life is the time for half the unstable nuclei in a sample to decay, or for the count rate to halve.

**Worked example.** A source has a count rate of 800 counts/min and a half-life of 3 hours. After 9 hours (three half-lives) the count rate is 800 → 400 → 200 → 100 counts/min.

## Fission and fusion
- Fission: a large nucleus such as uranium-235 absorbs a neutron and splits, releasing energy and more neutrons (chain reaction).
- Fusion: light nuclei join, as in the Sun, releasing energy.

## Safety
Reduce exposure time, increase distance, use shielding; handle sources with tongs.

## Common mistakes
- Saying a beta particle comes from the electron shells; it comes from the nucleus.
- Forgetting to subtract background radiation before finding half-life.`, [
            ['Uranium-238 (²³⁸₉₂U) emits an alpha particle. Give the nucleon number and proton number of the new nucleus.', 'Nucleon number 238 − 4 = 234; proton number 92 − 2 = 90 (thorium-234).'],
            ['Carbon-14 (¹⁴₆C) decays by beta emission. Write the nucleon and proton numbers of the product.', 'Nucleon number stays 14; proton number becomes 7, so nitrogen-14 (¹⁴₇N).'],
            ['A sample has a half-life of 5 days. What fraction remains after 20 days?', '20 ÷ 5 = 4 half-lives, so (½)⁴ = 1/16 remains.'],
            ['A detector reads 530 counts/min near a source; background is 30 counts/min. After 8 hours the reading is 155 counts/min. Calculate the half-life.', 'Corrected: 500 → 125 counts/min, which is a quarter, so two half-lives in 8 hours. Half-life = 4 hours.'],
            ['Which type of radiation would be used to detect leaks in an underground water pipe? Explain.', 'Gamma: it penetrates the soil to reach a detector above ground and is weakly ionising. Alpha and beta would be absorbed by the soil.'],
        ], [
            ['What stops alpha radiation?', 'A sheet of paper or a few centimetres of air.'],
            ['Define half-life.', 'The time for half of the unstable nuclei in a sample to decay, or for the count rate to halve.'],
            ['What is nuclear fission?', 'The splitting of a large nucleus, such as uranium-235, into smaller nuclei, releasing energy and neutrons.'],
        ]),
        unit('space-physics', 9, '9. Space physics', `# Space physics

## The Earth and the Solar System
- The Earth rotates on its axis once every 24 hours, causing day and night. It orbits the Sun once in about 365 days. The tilt of its axis causes the seasons.
- The Moon orbits the Earth about once a month and shows phases because we see different amounts of its sunlit half.
- The Solar System contains the Sun, eight planets, dwarf planets, moons, asteroids and comets. The inner planets are small and rocky; the outer planets are large gas or ice giants.
- Orbital speed v = 2πr ÷ T. Gravity provides the force that keeps planets and moons in orbit. Comets have highly elliptical orbits and move fastest when closest to the Sun.
- Light from the Sun takes about 8 minutes to reach the Earth.

**Worked example.** The Earth orbits at r = 1.5 × 10¹¹ m with T = 365 days = 3.15 × 10⁷ s. v = 2π × 1.5 × 10¹¹ ÷ 3.15 × 10⁷ ≈ 3.0 × 10⁴ m/s.

## Stars and the Universe
- The Sun is a medium-sized star, mostly hydrogen and helium, releasing energy by nuclear fusion.
- Life cycle: a star forms from a cloud of gas and dust (nebula) pulled together by gravity, becomes a stable star, then a red giant (or red supergiant if massive). A smaller star ends as a white dwarf; a massive one explodes as a supernova, leaving a neutron star or black hole.
- A light-year is the distance light travels in a year (about 9.5 × 10¹⁵ m).
- Galaxies are moving away from us. Light from them is redshifted (longer wavelengths), and more distant galaxies have greater redshift. The cosmic microwave background radiation is evidence for the Big Bang.
- Hubble constant H₀ = v ÷ d; the age of the Universe is about 1 ÷ H₀.

## Common mistakes
- Saying seasons are caused by changing distance from the Sun; they are caused by the tilt of the Earth’s axis.
- Thinking a light-year is a time; it is a distance.`, [
            ['The Moon orbits the Earth at an average radius of 3.84 × 10⁸ m in 27.3 days. Calculate its orbital speed.', 'T = 27.3 × 86 400 = 2.36 × 10⁶ s. v = 2π × 3.84 × 10⁸ ÷ 2.36 × 10⁶ ≈ 1.02 × 10³ m/s.'],
            ['Light from the Sun takes 500 s to reach the Earth. Calculate the Earth–Sun distance (speed of light 3.0 × 10⁸ m/s).', 'd = 3.0 × 10⁸ × 500 = 1.5 × 10¹¹ m.'],
            ['Describe the life cycle of a star much more massive than the Sun.', 'Nebula → protostar → main sequence star → red supergiant → supernova → neutron star or black hole.'],
            ['Explain what redshift tells us about distant galaxies.', 'Their light is shifted to longer wavelengths, so they are moving away from us; greater redshift for more distant galaxies shows the Universe is expanding.'],
            ['Explain why the Earth has seasons.', 'The Earth’s axis is tilted. When a hemisphere is tilted towards the Sun, sunlight is more direct and days are longer, so it is summer there.'],
        ], [
            ['State the equation for orbital speed.', 'v = 2πr ÷ T.'],
            ['What is a light-year?', 'The distance light travels in one year, about 9.5 × 10¹⁵ m.'],
            ['Name two pieces of evidence for the Big Bang.', 'Redshift of distant galaxies and the cosmic microwave background radiation.'],
        ]),
    ],
};
