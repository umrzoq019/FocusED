// Cambridge 9702 Physics AS units 1 to 11: a third lesson per unit on the wording that earns marks.
// "State" and "define" questions are marked against exact phrases, so each lesson lists the
// definitions in mark-scheme wording, the phrases that lose the mark, and one model "explain" answer.
const unit = (id, ord, slug, name, topic, lesson, questions, cards) => ({ id, ord, slug, name, lessonTitle: `Definitions and wording: ${topic}`, lesson, questions, cards });

export const PHYSICS_9702_AS_DEFINITIONS_PACK = {
    subjectId: 'sub_alevel_phys',
    idPrefix: 'focused-9702as-defs',
    // After the main lesson (1), the deeper study (2) and before exam practice (20000).
    lessonSortOrder: 10000,
    summary: 'Cambridge 9702 Physics AS units 1 to 11: add a lesson on definitions in mark-scheme wording, phrases that lose marks and a model explain answer, with define-and-explain questions and flashcards.',
    units: [
        unit('unit_alp_quantities', 1, 'quantities', '1. Physical quantities and units', 'physical quantities and units', `# Definitions and wording: physical quantities and units

## Definitions that earn the mark
- **Base quantity**: one of the seven quantities from which all others are derived. The five used in 9702 are mass, length, time, current and temperature (kg, m, s, A, K).
- **Derived unit**: a unit formed by multiplying or dividing base units, for example the newton, kg m s⁻².
- **Homogeneous equation**: every term has the same base units. Homogeneity is necessary but not enough to prove an equation correct, because it says nothing about numerical constants.
- **Scalar**: a quantity with magnitude only. **Vector**: a quantity with magnitude and direction.
- **Systematic error**: the readings differ from the true value by the same amount or the same fraction each time. Repeating does not reduce it.
- **Random error**: readings scatter unpredictably about the true value. Repeating and averaging reduces its effect.
- **Precision**: how close repeated readings are to each other. **Accuracy**: how close a reading or mean is to the true value.

## Phrases that lose the mark
- "Accuracy means how exact the value is." Name the true value: accuracy is closeness to the true value.
- "A vector has a direction." It must also have a magnitude.
- "Repeat readings to remove systematic error." Repeating removes neither kind; it reduces random error only.

## Model answer (explain, 2 marks)
Explain why a homogeneous equation may still be incorrect.
- The units on both sides being equal does not check pure numbers or dimensionless constants [1].
- A term may be missing or have the wrong numerical factor, for example s = ut + at² is homogeneous but wrong [1].`, [
            ['Define a systematic error and state how it can be reduced.', 'An error that makes every reading differ from the true value by the same amount or the same fraction. Repeating does not reduce it; correct for it, for example by checking the zero reading or recalibrating the instrument.'],
            ['Distinguish between precision and accuracy.', 'Precision is how close repeated readings are to each other (small scatter). Accuracy is how close a reading or mean value is to the true value.'],
            ['Show that s = ut + ½at² is homogeneous.', 's has unit m. ut has m s⁻¹ × s = m. at² has m s⁻² × s² = m. Every term has unit m, so the equation is homogeneous.'],
            ['State two scalar quantities and two vector quantities.', 'Scalars: mass, energy (also speed, time, distance). Vectors: force, velocity (also displacement, acceleration, momentum).'],
        ], [
            ['Wording: accuracy', 'How close a reading or mean is to the true value.'],
            ['Wording: homogeneous equation', 'Every term has the same base units; this cannot check numerical constants.'],
            ['Wording: random error', 'Readings scatter unpredictably about the true value; repeating and averaging reduces its effect.'],
        ]),
        unit('unit_alp_kinematics', 2, 'kinematics', '2. Kinematics', 'kinematics', `# Definitions and wording: kinematics

## Definitions that earn the mark
- **Displacement**: the distance moved in a stated direction from a fixed point.
- **Speed**: distance travelled per unit time. **Velocity**: rate of change of displacement.
- **Acceleration**: rate of change of velocity.
- The **gradient** of a displacement–time graph is velocity; the gradient of a velocity–time graph is acceleration; the **area** under a velocity–time graph is displacement.
- **Uniform acceleration**: the velocity changes by equal amounts in equal intervals of time.
- **Projectile**: with air resistance negligible, the horizontal velocity is constant and the vertical acceleration is g downwards.

## Phrases that lose the mark
- "Speed is how fast something moves." Say distance travelled per unit time.
- "Acceleration is the change in velocity." Leave out "per unit time" and the mark is lost.
- "At the top of its flight the ball has zero acceleration." Its vertical velocity is zero; its acceleration is still g.

## Model answer (explain, 3 marks)
A ball is thrown horizontally from a cliff. Explain why its path is curved.
- The horizontal velocity stays constant because no horizontal force acts (air resistance negligible) [1].
- The weight gives a constant vertical acceleration g, so the vertical velocity increases [1].
- The vertical distance fallen each second increases while the horizontal distance stays the same, so the path curves downwards (a parabola) [1].`, [
            ['Define acceleration.', 'Acceleration is the rate of change of velocity.'],
            ['State what the area under a velocity–time graph represents, and what the gradient represents.', 'The area is the displacement; the gradient is the acceleration.'],
            ['A ball is thrown vertically upwards. State its velocity and acceleration at the highest point.', 'Velocity zero; acceleration 9.81 m s⁻² downwards (g), since its weight still acts.'],
            ['Explain why a projectile with negligible air resistance has a constant horizontal velocity.', 'No horizontal force acts on it, so by Newton’s first law the horizontal component of velocity does not change.'],
        ], [
            ['Wording: displacement', 'The distance moved in a stated direction from a fixed point.'],
            ['Wording: velocity', 'The rate of change of displacement.'],
            ['Wording: highest point of a vertical throw', 'Velocity zero, acceleration still g downwards.'],
        ]),
        unit('unit_alp_dynamics', 3, 'dynamics', '3. Dynamics', 'dynamics', `# Definitions and wording: dynamics

## Definitions that earn the mark
- **Mass**: the property of a body that resists a change in its motion (inertia).
- **Weight**: the gravitational force acting on a body; W = mg.
- **Linear momentum**: the product of mass and velocity.
- **Force**: the rate of change of momentum (Newton’s second law, F = Δp ÷ Δt).
- **Newton’s first law**: a body stays at rest or moves with constant velocity unless a resultant force acts on it.
- **Newton’s third law**: if body A exerts a force on body B, then B exerts a force on A that is equal in magnitude and opposite in direction, and of the same type.
- **Principle of conservation of momentum**: the total momentum of a system stays constant provided no resultant external force acts on it.
- **Perfectly elastic collision**: kinetic energy is conserved; the relative speed of approach equals the relative speed of separation.
- **Terminal velocity**: the constant velocity reached when the drag force equals the weight (resultant force zero).

## Phrases that lose the mark
- "Third-law pairs cancel." They act on different bodies, so they never cancel.
- "Momentum is always conserved." Only when no resultant external force acts.
- "At terminal velocity there are no forces." The forces are balanced, not absent.

## Model answer (explain, 3 marks)
Explain why a skydiver reaches terminal velocity.
- At first the weight is greater than the air resistance, so the skydiver accelerates downwards [1].
- Air resistance increases with speed, so the resultant force and the acceleration decrease [1].
- When the air resistance equals the weight the resultant force is zero, so the velocity is constant [1].`, [
            ['State Newton’s third law of motion.', 'When body A exerts a force on body B, B exerts a force on A that is equal in magnitude, opposite in direction and of the same kind.'],
            ['State the principle of conservation of momentum.', 'The total momentum of a system remains constant provided no resultant external force acts on the system.'],
            ['Define force in terms of momentum.', 'Force is the rate of change of momentum.'],
            ['State what is conserved in a perfectly elastic collision, and give the speed relation it implies.', 'Both momentum and kinetic energy are conserved; the relative speed of approach equals the relative speed of separation.'],
        ], [
            ['Wording: linear momentum', 'The product of mass and velocity.'],
            ['Wording: Newton’s first law', 'A body stays at rest or at constant velocity unless a resultant force acts on it.'],
            ['Wording: third-law pair', 'Equal magnitude, opposite direction, same type of force, acting on different bodies.'],
        ]),
        unit('unit_alp_forces', 4, 'forces', '4. Forces, density and pressure', 'forces, density and pressure', `# Definitions and wording: forces, density and pressure

## Definitions that earn the mark
- **Moment of a force**: the force multiplied by the perpendicular distance from the pivot to the line of action of the force.
- **Couple**: a pair of forces equal in magnitude, opposite in direction, whose lines of action do not coincide.
- **Torque of a couple**: one of the forces multiplied by the perpendicular distance between their lines of action.
- **Principle of moments**: for a body in equilibrium, the sum of clockwise moments about any point equals the sum of anticlockwise moments about that point.
- **Equilibrium**: the resultant force is zero and the resultant moment is zero.
- **Centre of gravity**: the point at which the whole weight of a body may be considered to act.
- **Density**: mass per unit volume.
- **Pressure**: force per unit area, acting normal to the area.
- **Upthrust**: the upward force on a body in a fluid, caused by the pressure difference between its lower and upper surfaces; it equals the weight of fluid displaced (Archimedes’ principle).

## Phrases that lose the mark
- "Moment = force × distance." Say perpendicular distance from the pivot to the line of action.
- "Equilibrium means the forces balance." State both conditions: zero resultant force and zero resultant moment.
- "Upthrust is caused by the water pushing up." Name the pressure difference with depth.

## Model answer (explain, 2 marks)
Explain why there is an upthrust on a cube submerged in water.
- Pressure in a fluid increases with depth (Δp = ρgΔh), so the pressure on the bottom face is greater than on the top face [1].
- The upward force on the bottom face is therefore greater than the downward force on the top face, giving a resultant upward force [1].`, [
            ['Define the moment of a force.', 'The product of the force and the perpendicular distance from the pivot to the line of action of the force.'],
            ['State the two conditions for a body to be in equilibrium.', 'The resultant force on it is zero, and the resultant moment (torque) about any point is zero.'],
            ['Define a couple and state its effect.', 'Two forces of equal magnitude, opposite direction and with lines of action that do not coincide. It produces rotation only, with no resultant force.'],
            ['Define pressure and state its SI unit.', 'Force per unit area acting normal to the surface; the pascal, Pa = N m⁻².'],
        ], [
            ['Wording: centre of gravity', 'The point at which the whole weight of the body may be considered to act.'],
            ['Wording: principle of moments', 'In equilibrium, sum of clockwise moments = sum of anticlockwise moments about any point.'],
            ['Wording: torque of a couple', 'One force × perpendicular distance between the lines of action.'],
        ]),
        unit('unit_alp_energy', 5, 'energy', '5. Work, energy and power', 'work, energy and power', `# Definitions and wording: work, energy and power

## Definitions that earn the mark
- **Work done**: the force multiplied by the displacement in the direction of the force.
- **Energy**: the capacity to do work.
- **Principle of conservation of energy**: energy cannot be created or destroyed; it is transferred from one form to another and the total stays constant.
- **Gravitational potential energy**: the energy a mass has because of its position in a gravitational field; ΔEp = mgΔh near the Earth’s surface.
- **Kinetic energy**: the energy a mass has because of its motion; Ek = ½mv².
- **Power**: the rate of doing work, or the work done per unit time. P = Fv for a constant force F moving at speed v.
- **Efficiency**: useful energy (or power) output divided by total energy (or power) input.

## Phrases that lose the mark
- "Work = force × distance." Name the displacement in the direction of the force.
- "Power is energy." Power is a rate: per unit time.
- "Energy is lost." Say transferred to thermal energy in the surroundings.

## Model answer (derive, 3 marks)
Show that Ek = ½mv² for a mass accelerated from rest by a constant force F.
- Work done W = Fs and F = ma, so W = mas [1].
- From v² = u² + 2as with u = 0, as = ½v² [1].
- W = m × ½v² = ½mv², and the work done equals the kinetic energy gained [1].`, [
            ['Define work done.', 'The product of the force and the displacement in the direction of the force.'],
            ['Define power.', 'The rate of doing work (work done or energy transferred per unit time).'],
            ['Show that power P = Fv for a force F moving its point of application at constant speed v.', 'P = W ÷ t = Fs ÷ t, and s ÷ t = v, so P = Fv.'],
            ['State the principle of conservation of energy.', 'Energy cannot be created or destroyed; it can only be transferred from one form to another, so the total energy of a closed system is constant.'],
        ], [
            ['Wording: energy', 'The capacity to do work.'],
            ['Wording: efficiency', 'Useful output energy (or power) ÷ total input energy (or power).'],
            ['Wording: gravitational potential energy', 'Energy of a mass due to its position in a gravitational field.'],
        ]),
        unit('unit_alp_deformation', 6, 'deformation', '6. Deformation of solids', 'deformation of solids', `# Definitions and wording: deformation of solids

## Definitions that earn the mark
- **Hooke’s law**: the extension of a spring or wire is proportional to the applied force, provided the limit of proportionality is not exceeded.
- **Spring constant**: the force per unit extension, k = F ÷ x.
- **Stress**: force per unit cross-sectional area.
- **Strain**: extension per unit original length (no unit).
- **Young modulus**: stress divided by strain, in the region where Hooke’s law is obeyed.
- **Elastic deformation**: the material returns to its original shape and size when the load is removed.
- **Plastic deformation**: the material does not return to its original shape when the load is removed; it is permanently deformed.
- **Elastic limit**: the maximum force (or stress) beyond which the material no longer returns to its original length.
- **Elastic potential energy (strain energy)**: the energy stored in a deformed body; it is the area under the force–extension graph, ½Fx while Hooke’s law holds.

## Phrases that lose the mark
- "Stress is force over area." Say cross-sectional area.
- "Elastic means it stretches." It means it returns to its original shape when the load is removed.
- "The limit of proportionality and the elastic limit are the same point." They are often close but are defined differently.

## Model answer (describe, 3 marks)
Describe how to determine the Young modulus of a metal wire.
- Measure the original length L with a metre rule and the diameter at several points with a micrometer, averaging to find A = πd²/4 [1].
- Add known loads and measure each extension x with a vernier scale against a reference wire [1].
- Plot F against x; Young modulus = gradient × L ÷ A, using only the straight-line region [1].`, [
            ['State Hooke’s law.', 'The extension is proportional to the applied force, provided the limit of proportionality is not exceeded.'],
            ['Define the Young modulus.', 'The ratio of stress to strain for a material in the region where Hooke’s law applies.'],
            ['Distinguish between elastic and plastic deformation.', 'Elastic: the material returns to its original shape and size when the load is removed. Plastic: it is permanently deformed and does not return.'],
            ['State what the area under a force–extension graph represents.', 'The work done in stretching the sample, which is the elastic potential energy stored if the deformation is elastic.'],
        ], [
            ['Wording: stress', 'Force per unit cross-sectional area.'],
            ['Wording: strain', 'Extension per unit original length; it has no unit.'],
            ['Wording: elastic limit', 'The maximum load beyond which the material does not return to its original length.'],
        ]),
        unit('unit_alp_waves', 7, 'waves', '7. Waves', 'waves', `# Definitions and wording: waves

## Definitions that earn the mark
- **Progressive wave**: a wave that transfers energy from one place to another without transferring matter.
- **Displacement**: the distance of a point on the wave from its equilibrium position.
- **Amplitude**: the maximum displacement from the equilibrium position.
- **Wavelength**: the distance between two adjacent points on the wave that are in phase (for example two crests).
- **Period**: the time for one complete oscillation. **Frequency**: the number of oscillations per unit time.
- **Phase difference**: how far one oscillation is ahead of or behind another, measured as a fraction of a cycle in degrees or radians.
- **Intensity**: power per unit area. Intensity is proportional to amplitude squared.
- **Transverse wave**: the particles oscillate perpendicular to the direction of energy transfer. **Longitudinal wave**: the particles oscillate parallel to it.
- **Polarisation**: the oscillations are restricted to one plane that contains the direction of energy transfer. Only transverse waves can be polarised.
- **Doppler effect**: the change in observed frequency when the source moves relative to the observer.

## Phrases that lose the mark
- "Wavelength is the length of a wave." Give two adjacent points in phase.
- "Waves transfer particles." They transfer energy, not matter.
- "Intensity is proportional to amplitude." It is proportional to amplitude squared.

## Model answer (explain, 2 marks)
Explain why light can be polarised but sound in air cannot.
- Polarisation restricts oscillations to a single plane, which is only possible when the oscillations are perpendicular to the direction of travel [1].
- Light is transverse; sound in air is longitudinal, with oscillations along the direction of travel, so it cannot be polarised [1].`, [
            ['Define the wavelength of a progressive wave.', 'The distance between two adjacent points on the wave that are oscillating in phase, such as two adjacent crests.'],
            ['Define intensity and state how it depends on amplitude.', 'Intensity is power per unit area; it is proportional to the square of the amplitude.'],
            ['Distinguish between transverse and longitudinal waves.', 'In a transverse wave the particles oscillate perpendicular to the direction of energy transfer; in a longitudinal wave they oscillate parallel to it.'],
            ['State what is meant by plane-polarised light.', 'Light whose oscillations (of the electric field) are in one plane only, which contains the direction of travel.'],
        ], [
            ['Wording: progressive wave', 'Transfers energy from one place to another without transferring matter.'],
            ['Wording: phase difference', 'How far one oscillation is ahead of another, as a fraction of a cycle in degrees or radians.'],
            ['Wording: Doppler effect', 'The change in observed frequency when a source moves relative to the observer.'],
        ]),
        unit('unit_alp_superposition', 8, 'superposition', '8. Superposition', 'superposition', `# Definitions and wording: superposition

## Definitions that earn the mark
- **Principle of superposition**: when two or more waves meet at a point, the resultant displacement is the sum of the individual displacements.
- **Coherent sources**: sources that have a constant phase difference (and so the same frequency).
- **Interference**: the superposition of coherent waves to give a pattern of maxima and minima.
- **Path difference**: the difference in distance travelled by two waves from their sources to a point. Constructive interference for in-phase sources when it is nλ; destructive when it is (n + ½)λ.
- **Diffraction**: the spreading of a wave as it passes through a gap or around an edge. It is most noticeable when the gap width is similar to the wavelength.
- **Stationary wave**: formed by the superposition of two waves of the same frequency and speed travelling in opposite directions. It stores energy rather than transferring it.
- **Node**: a point of zero amplitude. **Antinode**: a point of maximum amplitude. Adjacent nodes are λ/2 apart.

## Phrases that lose the mark
- "Coherent means the same frequency." It means a constant phase difference.
- "Diffraction is the bending of light." Say spreading of a wave through a gap or around an obstacle.
- "A stationary wave has a node every wavelength." Nodes are half a wavelength apart.

## Model answer (explain, 3 marks)
Explain how a stationary wave forms on a stretched string.
- A wave travels along the string and is reflected at the fixed end [1].
- The incident and reflected waves have the same frequency, speed and amplitude and travel in opposite directions, so they superpose [1].
- At some points they always cancel, forming nodes, and at others they reinforce, forming antinodes [1].`, [
            ['State the principle of superposition.', 'When two or more waves meet at a point, the resultant displacement is the sum of the displacements of the individual waves.'],
            ['Explain what is meant by coherent sources.', 'Sources with a constant phase difference between them, which requires the same frequency.'],
            ['State two differences between a stationary wave and a progressive wave.', 'A stationary wave does not transfer energy, whereas a progressive wave does. In a stationary wave the amplitude varies from zero at nodes to a maximum at antinodes; in a progressive wave all points have the same amplitude.'],
            ['State the condition for diffraction through a gap to be significant.', 'The gap width should be of the same order of magnitude as the wavelength.'],
        ], [
            ['Wording: node', 'A point on a stationary wave with zero amplitude.'],
            ['Wording: path difference for a maximum', 'A whole number of wavelengths, nλ, for sources in phase.'],
            ['Wording: interference', 'Superposition of coherent waves giving a pattern of maxima and minima.'],
        ]),
        unit('unit_alp_electricity', 9, 'electricity', '9. Electricity', 'electricity', `# Definitions and wording: electricity

## Definitions that earn the mark
- **Electric current**: the rate of flow of charge, I = ΔQ ÷ Δt.
- **Coulomb**: the charge that passes a point when a current of one ampere flows for one second.
- **Potential difference**: the energy transferred from electrical to other forms per unit charge.
- **Volt**: one joule per coulomb.
- **Electromotive force (e.m.f.)**: the energy transferred from other forms to electrical energy per unit charge, in driving charge round a complete circuit.
- **Resistance**: the potential difference across a component divided by the current through it.
- **Ohm**: one volt per ampere.
- **Ohm’s law**: the current in a metallic conductor is proportional to the p.d. across it, provided the temperature and other physical conditions stay constant.
- **Resistivity**: ρ = RA ÷ L, a property of the material at a given temperature.

## Phrases that lose the mark
- "Current is the flow of charge." Say the rate of flow of charge.
- "Voltage is energy." Say energy per unit charge.
- "Resistance is the gradient of the I–V graph." It is V ÷ I at that point, not the gradient.

## Model answer (distinguish, 2 marks)
Distinguish between e.m.f. and potential difference.
- e.m.f. is the energy transferred from other forms (such as chemical) to electrical energy per unit charge [1].
- p.d. is the energy transferred from electrical to other forms (such as thermal) per unit charge [1].`, [
            ['Define electric current.', 'The rate of flow of charge.'],
            ['Define the potential difference between two points.', 'The energy transferred from electrical energy to other forms per unit charge passing between the points.'],
            ['State Ohm’s law, including the condition.', 'The current in a metallic conductor is proportional to the potential difference across it, provided its temperature (and other physical conditions) stays constant.'],
            ['Define the volt.', 'One joule per coulomb: the p.d. when one joule of energy is transferred per coulomb of charge.'],
        ], [
            ['Wording: e.m.f.', 'Energy transferred from other forms to electrical energy per unit charge.'],
            ['Wording: resistance', 'The p.d. across a component divided by the current through it.'],
            ['Wording: the coulomb', 'The charge passing a point when 1 A flows for 1 s.'],
        ]),
        unit('unit_alp_circuits', 10, 'circuits', '10. D.C. circuits', 'd.c. circuits', `# Definitions and wording: d.c. circuits

## Definitions that earn the mark
- **Kirchhoff’s first law**: the sum of the currents into a junction equals the sum of the currents out of it. It follows from conservation of charge.
- **Kirchhoff’s second law**: around any closed loop, the sum of the e.m.f.s equals the sum of the p.d.s. It follows from conservation of energy.
- **Internal resistance**: the resistance of the source itself, which causes energy to be dissipated inside it when current flows.
- **Terminal p.d.**: the p.d. across the terminals of a source; V = E − Ir.
- **Lost volts**: Ir, the energy per unit charge dissipated in the internal resistance.
- **Potential divider**: resistors in series across a supply, so that the supply p.d. is shared in the ratio of their resistances.
- **Potentiometer**: a uniform resistance wire carrying a steady current, used to compare p.d.s by finding a balance point where the galvanometer reads zero.

## Phrases that lose the mark
- "Kirchhoff’s first law is about current." Name the conservation law it represents: charge.
- "The terminal p.d. drops because the battery runs out." It drops because of the larger Ir across the internal resistance.
- "At balance no current flows." No current flows through the galvanometer; current still flows in the wire.

## Model answer (explain, 2 marks)
Explain why the terminal p.d. of a cell falls when the external resistance is decreased.
- A smaller external resistance gives a larger current [1].
- More energy per unit charge is dissipated in the internal resistance (lost volts Ir increase), so V = E − Ir decreases [1].`, [
            ['State Kirchhoff’s first law and the conservation law it is based on.', 'The sum of currents into a junction equals the sum of currents out. It is based on conservation of charge.'],
            ['State Kirchhoff’s second law and the conservation law it is based on.', 'Around any closed loop the sum of the e.m.f.s equals the sum of the p.d.s. It is based on conservation of energy.'],
            ['Explain what is meant by the internal resistance of a cell.', 'The resistance of the materials inside the cell, which dissipates some of the energy per unit charge when a current flows, so the terminal p.d. is less than the e.m.f.'],
            ['State an advantage of a potentiometer over a voltmeter for measuring an e.m.f.', 'At balance no current is drawn from the cell being tested, so there is no p.d. across its internal resistance and the e.m.f. is measured directly.'],
        ], [
            ['Wording: lost volts', 'Ir, the p.d. across the internal resistance of the source.'],
            ['Wording: potential divider', 'Resistors in series sharing the supply p.d. in the ratio of their resistances.'],
            ['Wording: potentiometer balance point', 'The galvanometer reads zero, so no current is drawn from the cell being tested.'],
        ]),
        unit('unit_alp_particles', 11, 'particles', '11. Particle physics', 'particle physics', `# Definitions and wording: particle physics

## Definitions that earn the mark
- **Nucleon**: a proton or a neutron. **Nucleon number** A: the number of protons plus neutrons. **Proton number** Z: the number of protons.
- **Isotopes**: nuclei of the same element with the same number of protons but different numbers of neutrons.
- **α-scattering conclusions**: most of the atom is empty space; the positive charge and almost all the mass are concentrated in a very small nucleus.
- **α-particle**: a helium nucleus (2 protons, 2 neutrons). **β⁻ particle**: a fast electron emitted when a neutron changes into a proton. **β⁺ particle**: a positron emitted when a proton changes into a neutron.
- **γ-radiation**: high-energy electromagnetic radiation emitted from an unstable nucleus.
- **Antiparticle**: a particle with the same mass as its particle but opposite charge (if charged).
- **Hadron**: a particle made of quarks; baryons have three quarks, mesons a quark and an antiquark. **Lepton**: a fundamental particle not made of quarks, such as the electron and the neutrino.
- In β⁻ decay a down quark changes into an up quark; in β⁺ decay an up quark changes into a down quark.

## Phrases that lose the mark
- "Isotopes have different numbers of protons." Same protons, different neutrons.
- "Most α-particles went through because the gold foil is thin." Say because most of the atom is empty space.
- "A neutrino is emitted in β⁻ decay." It is an electron antineutrino in β⁻ decay and an electron neutrino in β⁺ decay.

## Model answer (explain, 3 marks)
State what the α-particle scattering experiment showed and the evidence for each conclusion.
- Most α-particles passed straight through: the atom is mostly empty space [1].
- A few were deflected through large angles: the nucleus is positively charged and contains most of the mass [1].
- Only a very small fraction (about 1 in 8000) were deflected by more than 90°, so the nucleus is very small compared with the atom [1].`, [
            ['Define the term isotope.', 'Nuclei of the same element, with the same number of protons but different numbers of neutrons.'],
            ['State the quark composition of a proton and of a neutron.', 'Proton: up, up, down (uud). Neutron: up, down, down (udd).'],
            ['State the changes in quark flavour in β⁻ decay and in β⁺ decay.', 'β⁻: a down quark changes to an up quark (neutron to proton). β⁺: an up quark changes to a down quark (proton to neutron).'],
            ['Distinguish between a hadron and a lepton.', 'A hadron is made of quarks and feels the strong force (baryons and mesons). A lepton is a fundamental particle with no quarks, such as the electron or neutrino, and does not feel the strong force.'],
        ], [
            ['Wording: antiparticle', 'Same mass as the particle, opposite charge.'],
            ['Wording: lepton', 'A fundamental particle not made of quarks, such as the electron or the neutrino.'],
            ['Wording: α-scattering, large deflections', 'The positive charge and most of the mass are in a very small nucleus.'],
        ]),
    ],
};
