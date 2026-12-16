// Cambridge 9702 Physics A2 units 12 to 25: a lesson per unit on the wording that earns marks.
// Each lesson lists definitions and laws in mark-scheme wording, phrases that lose the mark, and one
// model "explain" answer, with define-and-explain questions and flashcards.
const unit = (ord, slug, name, topic, lesson, questions, cards) => ({ id: `unit_focused_9702a2_${slug.replaceAll('-', '_')}`, ord, slug, name, lessonTitle: `Definitions and wording: ${topic}`, lesson, questions, cards });

export const PHYSICS_9702_A2_DEFINITIONS_PACK = {
    subjectId: 'sub_alevel_phys',
    idPrefix: 'focused-9702a2-defs',
    // Before the exam-practice lesson (20000).
    lessonSortOrder: 10000,
    summary: 'Cambridge 9702 Physics A2 units 12 to 25: add a lesson on definitions and laws in mark-scheme wording, phrases that lose marks and a model explain answer, with define-and-explain questions and flashcards.',
    units: [
        unit(12, 'circular-motion', '12. Motion in a circle', 'motion in a circle', `# Definitions and wording: motion in a circle

## Definitions that earn the mark
- **Radian**: the angle subtended at the centre of a circle by an arc equal in length to the radius.
- **Angular displacement**: the angle through which an object has turned about the centre, in radians.
- **Angular speed ω**: the rate of change of angular displacement; ω = 2π ÷ T and v = rω.
- **Centripetal acceleration**: the acceleration of an object moving in a circle, directed towards the centre; a = v² ÷ r = rω².
- **Centripetal force**: the resultant force towards the centre that keeps an object moving in a circle; F = mv² ÷ r. It is provided by a real force such as tension, friction or gravity.

## Phrases that lose the mark
- "The centripetal force acts outwards." It acts towards the centre.
- "The object is moving at constant velocity." Its speed is constant but its velocity changes because the direction changes, so it accelerates.
- Drawing an extra "centripetal force" on a free-body diagram. It is the resultant of the real forces, not an additional force.

## Model answer (explain, 3 marks)
Explain why an object moving in a circle at constant speed is accelerating.
- Velocity is a vector, and the direction of motion changes continuously [1].
- So the velocity changes, which means there is an acceleration [1].
- The acceleration is towards the centre, caused by a resultant force towards the centre that is perpendicular to the velocity, so the speed does not change [1].`, [
            ['Define the radian.', 'The angle subtended at the centre of a circle by an arc of length equal to the radius.'],
            ['Define angular speed.', 'The rate of change of angular displacement (angle turned per unit time).'],
            ['Explain why the centripetal force does no work on an object in uniform circular motion.', 'The force is always perpendicular to the velocity, so there is no displacement in the direction of the force and the kinetic energy stays constant.'],
            ['State what provides the centripetal force for a car turning on a flat road and for a satellite in orbit.', 'For the car, friction between the tyres and the road. For the satellite, the gravitational force of the planet.'],
        ], [
            ['Wording: centripetal force', 'The resultant force towards the centre that keeps an object moving in a circle.'],
            ['Wording: angular displacement', 'The angle turned about the centre, measured in radians.'],
            ['Wording: uniform circular motion', 'Constant speed but changing velocity, so there is an acceleration towards the centre.'],
        ]),
        unit(13, 'gravitational-fields', '13. Gravitational fields', 'gravitational fields', `# Definitions and wording: gravitational fields

## Definitions that earn the mark
- **Gravitational field**: a region of space in which a mass experiences a force.
- **Gravitational field strength g**: the gravitational force per unit mass at a point.
- **Newton’s law of gravitation**: the force between two point masses is proportional to the product of their masses and inversely proportional to the square of their separation; F = Gm₁m₂ ÷ r².
- **Gravitational potential φ**: the work done per unit mass in bringing a small test mass from infinity to that point; φ = −GM ÷ r.
- **Gravitational potential energy**: the work done in bringing a mass from infinity to that point; Ep = −GMm ÷ r.
- **Geostationary orbit**: an equatorial orbit with a period of 24 hours, moving west to east, so the satellite stays above the same point on the Earth.

## Phrases that lose the mark
- "Potential is the energy of a mass." It is work done per unit mass, from infinity.
- "Potential is zero at the surface." It is zero at infinity, and negative everywhere else.
- "A geostationary satellite has a 24-hour orbit." Also state equatorial orbit and the same direction of rotation as the Earth.

## Model answer (explain, 2 marks)
Explain why gravitational potential is always negative.
- The potential is defined as zero at infinity [1].
- Gravitational forces are attractive, so work is done by the field as a mass moves in from infinity; the potential decreases below zero [1].`, [
            ['Define gravitational field strength at a point.', 'The gravitational force per unit mass acting on a small mass placed at that point.'],
            ['Define gravitational potential at a point.', 'The work done per unit mass in bringing a small test mass from infinity to that point.'],
            ['State Newton’s law of gravitation.', 'The gravitational force between two point masses is proportional to the product of their masses and inversely proportional to the square of their separation.'],
            ['State three features of a geostationary orbit.', 'It is above the equator, it has a period of 24 hours, and the satellite moves in the same direction as the Earth rotates (west to east), so it stays above the same point.'],
        ], [
            ['Wording: gravitational field', 'A region of space where a mass experiences a force.'],
            ['Wording: gravitational potential energy', 'Work done in bringing a mass from infinity to the point; Ep = −GMm ÷ r.'],
            ['Wording: zero of gravitational potential', 'At infinity; the potential is negative everywhere else.'],
        ]),
        unit(14, 'temperature', '14. Temperature', 'temperature', `# Definitions and wording: temperature

## Definitions that earn the mark
- **Thermal equilibrium**: there is no net transfer of thermal energy between bodies in contact, because they are at the same temperature.
- **Thermodynamic (Kelvin) scale**: a scale that does not depend on the property of any particular substance; absolute zero is 0 K. T/K = θ/°C + 273.15.
- **Absolute zero**: the temperature at which a substance has minimum internal energy.
- **Specific heat capacity c**: the energy needed per unit mass to raise the temperature by one degree; Q = mcΔθ.
- **Specific latent heat L**: the energy needed per unit mass to change the state of a substance without any change in temperature; Q = mL.
- **Thermometric property**: a physical property that varies with temperature, such as the resistance of a thermistor or the e.m.f. of a thermocouple.

## Phrases that lose the mark
- "Absolute zero is where particles stop moving." Say minimum internal energy.
- "Specific heat capacity is the energy to heat something by 1 °C." Include per unit mass.
- "Latent heat is the energy to melt." Include per unit mass and no change in temperature.

## Model answer (explain, 2 marks)
Explain why the temperature of water stays constant while it boils, although energy is still supplied.
- The energy supplied is used to break intermolecular bonds and separate the molecules, increasing their potential energy [1].
- The mean kinetic energy of the molecules does not increase, so the temperature stays constant [1].`, [
            ['Define specific heat capacity.', 'The energy required per unit mass to raise the temperature of a substance by one kelvin (or one degree Celsius).'],
            ['Define specific latent heat of vaporisation.', 'The energy required per unit mass to change a substance from liquid to gas without any change in temperature.'],
            ['State what is meant by thermal equilibrium.', 'There is no net transfer of thermal energy between the bodies, because they are at the same temperature.'],
            ['State why the thermodynamic scale is described as an absolute scale.', 'It does not depend on the property of any particular substance, and its zero is absolute zero, where internal energy is a minimum.'],
        ], [
            ['Wording: absolute zero', 'The temperature at which a substance has minimum internal energy.'],
            ['Wording: thermometric property', 'A physical property that varies with temperature, such as thermistor resistance.'],
            ['Wording: specific latent heat', 'Energy per unit mass to change state with no change in temperature.'],
        ]),
        unit(15, 'ideal-gases', '15. Ideal gases', 'ideal gases', `# Definitions and wording: ideal gases

## Definitions that earn the mark
- **Mole**: the amount of substance containing as many particles as there are atoms in 12 g of carbon-12 (6.02 × 10²³, the Avogadro constant).
- **Ideal gas**: a gas that obeys pV = nRT (or pV ∝ T) at all pressures, volumes and temperatures.
- **Assumptions of kinetic theory**: a large number of molecules in random motion; the volume of the molecules is negligible compared with the volume of the gas; there are no intermolecular forces except during collisions; collisions are perfectly elastic; the time of a collision is negligible compared with the time between collisions.
- **Pressure of a gas**: caused by molecules colliding with the walls; each collision changes the momentum of the molecule, so the wall exerts a force, and the force per unit area is the pressure.
- pV = ⅓Nm⟨c²⟩, and the mean kinetic energy of a molecule is ½m⟨c²⟩ = (3/2)kT.

## Phrases that lose the mark
- "Molecules hit the wall, which causes pressure." Mention the change in momentum, the force, and force per unit area.
- "Molecules have no volume." Their volume is negligible compared with the volume of the container.
- "Collisions are elastic." Say perfectly elastic, so kinetic energy is conserved.

## Model answer (explain, 3 marks)
Use the kinetic theory to explain how a gas exerts a pressure on its container.
- Molecules collide with the walls and rebound, so each undergoes a change in momentum [1].
- The rate of change of momentum means the wall exerts a force on the molecules, and by Newton’s third law the molecules exert a force on the wall [1].
- Many collisions give a steady total force; pressure is this force per unit area of the wall [1].`, [
            ['State what is meant by an ideal gas.', 'A gas that obeys the equation pV = nRT at all values of pressure, volume and temperature.'],
            ['State four assumptions of the kinetic theory of gases.', 'Four of: molecules are in random motion; the volume of molecules is negligible compared with the gas volume; there are no intermolecular forces except during collisions; collisions are perfectly elastic; collision time is negligible compared with the time between collisions; there is a large number of molecules.'],
            ['State the relationship between the mean kinetic energy of a gas molecule and the thermodynamic temperature.', 'Mean kinetic energy = (3/2)kT, so it is proportional to the thermodynamic temperature.'],
            ['Define the Avogadro constant.', 'The number of particles in one mole of a substance, 6.02 × 10²³ mol⁻¹: the number of atoms in 12 g of carbon-12.'],
        ], [
            ['Wording: mole', 'Amount of substance with as many particles as atoms in 12 g of carbon-12.'],
            ['Wording: gas pressure', 'Molecules change momentum on hitting walls; force per unit area on the wall.'],
            ['Wording: molecule volume in kinetic theory', 'Negligible compared with the volume of the container.'],
        ]),
        unit(16, 'thermodynamics', '16. Thermodynamics', 'thermodynamics', `# Definitions and wording: thermodynamics

## Definitions that earn the mark
- **Internal energy**: the sum of the random distribution of kinetic and potential energies of the molecules in a system.
- For an ideal gas there are no intermolecular forces, so the internal energy is kinetic only and is proportional to the thermodynamic temperature.
- **First law of thermodynamics**: ΔU = q + W, where ΔU is the increase in internal energy, q is the thermal energy supplied to the system and W is the work done on the system.
- **Work done on a gas** at constant pressure: W = −pΔV (positive when the gas is compressed).

## Phrases that lose the mark
- "Internal energy is the kinetic energy of the molecules." It is the sum of random kinetic and potential energies.
- "W is the work done by the gas." In 9702, W is the work done on the system; get the sign right.
- "Heat and temperature are the same." Heat (thermal energy) is energy transferred because of a temperature difference.

## Model answer (explain, 3 marks)
A gas is compressed quickly so that no thermal energy is transferred. Explain why its temperature rises.
- No thermal energy is transferred, so q = 0 [1].
- Work is done on the gas during compression, so W is positive and ΔU = W, an increase [1].
- For an ideal gas the internal energy is the random kinetic energy of the molecules, so the temperature increases [1].`, [
            ['Define internal energy.', 'The sum of the random distribution of kinetic and potential energies of the molecules in a system.'],
            ['State the first law of thermodynamics, defining each symbol.', 'ΔU = q + W: ΔU is the increase in internal energy, q is the thermal energy transferred to the system and W is the work done on the system.'],
            ['Explain why the internal energy of an ideal gas depends only on its temperature.', 'An ideal gas has no intermolecular forces, so its molecules have no potential energy; internal energy is only random kinetic energy, which is proportional to thermodynamic temperature.'],
            ['A gas expands at a constant pressure of 1.0 × 10⁵ Pa from 2.0 × 10⁻³ m³ to 5.0 × 10⁻³ m³. Calculate the work done on the gas.', 'W = −pΔV = −1.0 × 10⁵ × 3.0 × 10⁻³ = −300 J (the gas does 300 J of work on the surroundings).'],
        ], [
            ['Wording: internal energy', 'Sum of the random kinetic and potential energies of the molecules.'],
            ['Wording: first law (9702 signs)', 'ΔU = q + W, with q supplied to and W done on the system.'],
            ['Wording: internal energy of an ideal gas', 'Kinetic only, so it is proportional to thermodynamic temperature.'],
        ]),
        unit(17, 'oscillations', '17. Oscillations', 'oscillations', `# Definitions and wording: oscillations

## Definitions that earn the mark
- **Simple harmonic motion**: the acceleration is proportional to the displacement from a fixed point and always directed towards that point; a = −ω²x.
- **Amplitude**: the maximum displacement from the equilibrium position. **Period**: the time for one complete oscillation. **Frequency**: oscillations per unit time.
- **Angular frequency ω**: ω = 2πf.
- **Damping**: the loss of energy from an oscillating system caused by resistive forces, which reduces the amplitude. Light, critical and heavy damping.
- **Critical damping**: the system returns to equilibrium in the shortest time without oscillating.
- **Forced oscillation**: the system is made to oscillate by a periodic driving force.
- **Resonance**: the amplitude of a forced oscillation is a maximum when the driving frequency equals the natural frequency of the system.

## Phrases that lose the mark
- "SHM is when acceleration is proportional to displacement." Add "and directed towards the equilibrium position" (opposite to the displacement).
- "Resonance is when the object vibrates a lot." State maximum amplitude when the driving frequency equals the natural frequency.
- "Damping reduces the frequency." Its main effect is reducing the amplitude through energy loss.

## Model answer (explain, 3 marks)
Explain what happens to the amplitude-frequency graph of a forced oscillator when damping increases.
- The amplitude at every frequency decreases, and the peak becomes lower [1].
- The peak becomes broader (flatter) [1].
- The resonant frequency shifts slightly lower [1].`, [
            ['Define simple harmonic motion.', 'Motion in which the acceleration is proportional to the displacement from a fixed point and is always directed towards that point.'],
            ['State what is meant by resonance.', 'The amplitude of a forced oscillation is at its maximum when the driving frequency equals the natural frequency of the oscillating system.'],
            ['Describe critical damping.', 'The oscillating system returns to its equilibrium position in the shortest possible time without oscillating.'],
            ['A mass oscillates in SHM with amplitude 0.040 m and frequency 2.0 Hz. Calculate its maximum speed.', 'ω = 2πf = 4π rad s⁻¹. v_max = ωx₀ = 4π × 0.040 = 0.50 m s⁻¹.'],
        ], [
            ['Wording: damping', 'Loss of energy to resistive forces, reducing the amplitude.'],
            ['Wording: forced oscillation', 'The system oscillates at the frequency of a periodic driving force.'],
            ['Wording: angular frequency', 'ω = 2πf.'],
        ]),
        unit(18, 'electric-fields', '18. Electric fields', 'electric fields', `# Definitions and wording: electric fields

## Definitions that earn the mark
- **Electric field**: a region of space in which a charge experiences a force.
- **Electric field strength E**: the force per unit positive charge acting on a stationary charge at that point.
- **Coulomb’s law**: the force between two point charges is proportional to the product of the charges and inversely proportional to the square of their separation; F = Q₁Q₂ ÷ 4πε₀r².
- **Electric potential V**: the work done per unit positive charge in bringing a small test charge from infinity to that point; V = Q ÷ 4πε₀r.
- **Electric potential energy**: the work done in bringing a charge from infinity to that point.
- **Uniform field** between parallel plates: E = ΔV ÷ Δd; the field lines are parallel and equally spaced.
- The electric field strength equals the negative of the potential gradient: E = −dV/dx.

## Phrases that lose the mark
- "Field strength is the force on a charge." Say per unit positive charge.
- "Field lines show where charges move." They show the direction of the force on a positive charge.
- "Potential is the energy at a point." Say work done per unit positive charge from infinity.

## Model answer (compare, 3 marks)
State one similarity and two differences between gravitational and electric fields of point sources.
- Similarity: both field strengths follow an inverse-square law with distance [1].
- Difference: gravitational forces are always attractive; electric forces can be attractive or repulsive [1].
- Difference: gravitational fields act on mass, electric fields on charge [1].`, [
            ['Define electric field strength.', 'The force per unit positive charge acting on a small stationary charge placed at that point.'],
            ['Define electric potential at a point.', 'The work done per unit positive charge in bringing a small test charge from infinity to that point.'],
            ['State Coulomb’s law.', 'The force between two point charges is proportional to the product of their charges and inversely proportional to the square of their separation.'],
            ['State the relationship between electric field strength and potential gradient.', 'The field strength is equal to the negative of the potential gradient, E = −dV/dx.'],
        ], [
            ['Wording: electric field', 'A region of space where a charge experiences a force.'],
            ['Wording: uniform electric field', 'Same strength and direction everywhere; parallel, equally spaced field lines.'],
            ['Wording: electric potential energy', 'Work done in bringing a charge from infinity to the point.'],
        ]),
        unit(19, 'capacitance', '19. Capacitance', 'capacitance', `# Definitions and wording: capacitance

## Definitions that earn the mark
- **Capacitance**: the charge stored per unit potential difference; C = Q ÷ V.
- **Farad**: one coulomb per volt.
- **Energy stored**: the area under the p.d.–charge graph; W = ½QV = ½CV².
- **Capacitors in parallel**: C = C₁ + C₂ + … **Capacitors in series**: 1/C = 1/C₁ + 1/C₂ + …
- **Time constant τ = RC**: the time for the charge, p.d. or current during discharge to fall to 1/e (about 37%) of its initial value.
- Discharge: x = x₀e^(−t/RC), where x is the charge, current or p.d.

## Phrases that lose the mark
- "Capacitance is the charge stored." Say charge per unit p.d.
- "The time constant is the time to discharge." It is the time to fall to 1/e (37%) of the initial value.
- "A capacitor stores current." It stores separated charge and energy in an electric field.

## Model answer (explain, 2 marks)
Explain why the energy stored in a capacitor is ½QV and not QV.
- As charge is added, the p.d. across the capacitor increases from zero to V, so each additional charge needs more work [1].
- The work done is the area under the V–Q graph, a triangle of area ½QV [1].`, [
            ['Define capacitance.', 'The charge stored per unit potential difference between the plates.'],
            ['Define the time constant of a capacitor discharging through a resistor.', 'The time taken for the charge (or p.d. or current) to fall to 1/e, about 37%, of its initial value; it equals RC.'],
            ['A 470 μF capacitor is charged to 12 V. Calculate the energy stored.', 'W = ½CV² = 0.5 × 470 × 10⁻⁶ × 144 = 0.034 J.'],
            ['Calculate the combined capacitance of 2.0 μF and 3.0 μF in series.', '1/C = 1/2.0 + 1/3.0 = 5/6, so C = 1.2 μF.'],
        ], [
            ['Wording: farad', 'One coulomb per volt.'],
            ['Wording: energy stored in a capacitor', 'Area under the V–Q graph: ½QV = ½CV².'],
            ['Wording: time constant', 'RC, the time to fall to 1/e (about 37%) of the initial value.'],
        ]),
        unit(20, 'magnetic-fields', '20. Magnetic fields', 'magnetic fields', `# Definitions and wording: magnetic fields

## Definitions that earn the mark
- **Magnetic field**: a region of space in which a magnet, a magnetic material or a moving charge experiences a force.
- **Magnetic flux density B**: the force per unit current per unit length on a straight conductor placed at right angles to the field; F = BIL sin θ.
- **Tesla**: the flux density that produces a force of 1 N on a wire 1 m long carrying 1 A at right angles to the field.
- **Magnetic flux Φ**: the product of the flux density and the area perpendicular to the field; Φ = BA. **Magnetic flux linkage**: NΦ.
- **Hall voltage**: the p.d. across a conductor carrying a current in a magnetic field, caused by charge carriers being pushed to one side; V_H = BI ÷ ntq.
- **Faraday’s law**: the induced e.m.f. is proportional to the rate of change of magnetic flux linkage.
- **Lenz’s law**: the direction of the induced e.m.f. is such that it tends to oppose the change that causes it.

## Phrases that lose the mark
- "Flux density is the strength of the field." Define it as force per unit current per unit length, perpendicular to the field.
- "The induced e.m.f. depends on the flux." It depends on the rate of change of flux linkage.
- "Lenz’s law: the current opposes the magnet." Say the induced e.m.f. opposes the change producing it.

## Model answer (explain, 3 marks)
Explain why a charged particle moving perpendicular to a uniform magnetic field moves in a circle.
- The magnetic force F = Bqv is always perpendicular to the velocity [1].
- So it does no work, and the speed of the particle is constant [1].
- A constant-magnitude force perpendicular to the velocity provides a centripetal force, so the path is a circle of radius r = mv ÷ Bq [1].`, [
            ['Define magnetic flux density.', 'The force per unit current per unit length acting on a straight current-carrying conductor placed at right angles to the magnetic field.'],
            ['State Faraday’s law of electromagnetic induction.', 'The magnitude of the induced e.m.f. is proportional to the rate of change of magnetic flux linkage.'],
            ['State Lenz’s law.', 'The direction of the induced e.m.f. is such that it tends to oppose the change producing it.'],
            ['Define magnetic flux.', 'The product of the magnetic flux density and the area normal to the field through which it passes, Φ = BA.'],
        ], [
            ['Wording: tesla', 'Flux density giving 1 N on 1 m of wire carrying 1 A at right angles to the field.'],
            ['Wording: magnetic flux linkage', 'NΦ, the number of turns times the flux through each turn.'],
            ['Wording: Hall voltage', 'p.d. across a current-carrying conductor in a magnetic field, as carriers are pushed to one side.'],
        ]),
        unit(21, 'alternating-currents', '21. Alternating currents', 'alternating currents', `# Definitions and wording: alternating currents

## Definitions that earn the mark
- **Alternating current**: a current that changes direction periodically. For a sinusoidal supply x = x₀ sin ωt.
- **Peak value**: the maximum value of the current or voltage.
- **Root-mean-square (r.m.s.) value**: the value of the direct current (or p.d.) that would produce the same mean power in a resistor as the alternating current; for a sinusoid, I_rms = I₀ ÷ √2.
- **Mean power** in a resistor supplied by a sinusoidal a.c. is half the peak power: ⟨P⟩ = ½I₀V₀.
- **Rectification**: converting alternating current to direct current. Half-wave uses one diode; full-wave uses a bridge of four diodes.
- **Smoothing**: a capacitor in parallel with the load reduces the variation (ripple) in the output; a larger time constant RC gives smoother output.

## Phrases that lose the mark
- "r.m.s. is the average value." The average of a sinusoid over a cycle is zero; r.m.s. is defined by equal heating effect.
- "The capacitor stores the current." It charges at the peaks and discharges through the load between peaks.
- "Full-wave rectification doubles the voltage." It uses both halves of the cycle; the peak value stays the same.

## Model answer (explain, 3 marks)
Explain how a capacitor smooths the output of a rectifier.
- When the rectified p.d. rises, the capacitor charges up to the peak value [1].
- As the rectified p.d. falls, the capacitor discharges through the load, keeping the p.d. across it high [1].
- If the time constant RC is much larger than the time between peaks, the p.d. falls only slightly before the next peak, so the ripple is small [1].`, [
            ['Define the root-mean-square value of an alternating current.', 'The value of steady direct current that would dissipate the same mean power in a resistor as the alternating current.'],
            ['A sinusoidal supply has a peak voltage of 325 V. Calculate its r.m.s. voltage.', 'V_rms = 325 ÷ √2 = 230 V.'],
            ['State the difference between half-wave and full-wave rectification.', 'Half-wave passes only one half of each cycle (one diode). Full-wave converts both halves into current in the same direction (diode bridge).'],
            ['State how the ripple of a smoothed output changes when the capacitance is increased.', 'The time constant RC increases, so the capacitor discharges less between peaks and the ripple decreases.'],
        ], [
            ['Wording: rectification', 'Converting alternating current into direct current.'],
            ['Wording: mean power of sinusoidal a.c. in a resistor', 'Half the peak power, ½I₀V₀.'],
            ['Wording: peak value', 'The maximum value of the alternating current or voltage.'],
        ]),
        unit(22, 'quantum-physics', '22. Quantum physics', 'quantum physics', `# Definitions and wording: quantum physics

## Definitions that earn the mark
- **Photon**: a quantum (discrete packet) of electromagnetic energy; E = hf. Its momentum p = E ÷ c.
- **Photoelectric effect**: the emission of electrons from a metal surface when electromagnetic radiation above a certain frequency falls on it.
- **Work function Φ**: the minimum energy needed to remove an electron from the surface of a metal.
- **Threshold frequency f₀**: the minimum frequency of radiation that causes photoelectric emission; Φ = hf₀.
- **Einstein’s photoelectric equation**: hf = Φ + ½mv²_max.
- **Electron volt**: the energy gained by an electron accelerated through a p.d. of one volt; 1 eV = 1.60 × 10⁻¹⁹ J.
- **de Broglie wavelength**: λ = h ÷ p, showing that particles have wave properties (evidence: electron diffraction).
- **Energy levels**: electrons in atoms have discrete energies. A transition between levels emits or absorbs a photon with hf = E₁ − E₂, producing line spectra.

## Phrases that lose the mark
- "Brighter light gives faster electrons." Intensity changes the number of photons per second, so the rate of emission; maximum kinetic energy depends on frequency.
- "Work function is the energy to remove an electron." Say minimum energy, from the surface.
- "Electrons absorb several photons to escape." One photon interacts with one electron.

## Model answer (explain, 3 marks)
Explain why the photoelectric effect provides evidence for the particulate nature of light.
- Below the threshold frequency no electrons are emitted, however intense the light [1].
- Emission is instantaneous, with no time delay for energy to build up [1].
- Each photon gives all its energy hf to one electron, so emission depends on photon energy (frequency), which a wave model cannot explain [1].`, [
            ['Define the work function of a metal.', 'The minimum energy needed to remove an electron from the surface of the metal.'],
            ['Explain why increasing the intensity of light above the threshold frequency does not increase the maximum kinetic energy of photoelectrons.', 'Intensity increases the number of photons per second, so more electrons are emitted per second, but each photon still has energy hf, so the maximum kinetic energy is unchanged.'],
            ['State the evidence that electrons behave as waves.', 'Electron diffraction: a beam of electrons passing through a thin crystal or graphite film produces a diffraction pattern of rings.'],
            ['Explain how line emission spectra show that atoms have discrete energy levels.', 'Only certain wavelengths are emitted. Each line corresponds to a photon of energy hf = E₁ − E₂ from a transition between two levels, so only certain energy differences, and therefore levels, exist.'],
        ], [
            ['Wording: photon', 'A quantum of electromagnetic energy, E = hf.'],
            ['Wording: threshold frequency', 'Minimum frequency of radiation that causes photoelectric emission.'],
            ['Wording: electron volt', 'Energy gained by an electron accelerated through 1 V; 1.60 × 10⁻¹⁹ J.'],
        ]),
        unit(23, 'nuclear-physics', '23. Nuclear physics', 'nuclear physics', `# Definitions and wording: nuclear physics

## Definitions that earn the mark
- **Mass defect**: the difference between the total mass of the separate nucleons and the mass of the nucleus.
- **Binding energy**: the energy needed to separate a nucleus completely into its individual nucleons; E = Δmc².
- **Binding energy per nucleon**: a measure of the stability of a nucleus; it peaks near iron-56.
- **Nuclear fission**: a large nucleus splits into two smaller nuclei of similar mass, releasing energy (and neutrons).
- **Nuclear fusion**: two light nuclei join to form a heavier nucleus, releasing energy.
- **Radioactive decay** is **spontaneous** (not affected by external factors such as temperature) and **random** (it cannot be predicted which nucleus will decay next or when).
- **Activity A**: the number of decays per unit time; A = λN.
- **Decay constant λ**: the probability that a nucleus will decay per unit time.
- **Half-life t½**: the time taken for the number of undecayed nuclei (or the activity) to fall to half; t½ = ln 2 ÷ λ.

## Phrases that lose the mark
- "Binding energy is the energy holding the nucleus together." Say the energy needed to separate the nucleus into separate nucleons.
- "Half-life is half the time for all the nuclei to decay." Say the time for the number of undecayed nuclei to halve.
- "Random means it happens at different rates." Random means it is impossible to predict which nucleus will decay or when.

## Model answer (explain, 3 marks)
Explain how both fission and fusion release energy.
- In both, the products have a higher binding energy per nucleon than the original nuclei [1].
- So the total mass of the products is less than the total mass before (a mass defect) [1].
- This mass difference is released as energy, E = Δmc², for fusion of light nuclei and fission of heavy nuclei on either side of the iron-56 peak [1].`, [
            ['Define the binding energy of a nucleus.', 'The energy required to separate a nucleus completely into its individual protons and neutrons.'],
            ['Define the decay constant.', 'The probability per unit time that a given nucleus will decay.'],
            ['Explain what is meant by the spontaneous and random nature of radioactive decay.', 'Spontaneous: decay is not affected by external factors such as temperature or pressure. Random: it is impossible to predict which nucleus will decay next or when.'],
            ['A sample has a half-life of 8.0 days. Calculate its decay constant in s⁻¹.', 'λ = ln 2 ÷ t½ = 0.693 ÷ (8.0 × 24 × 3600) = 1.0 × 10⁻⁶ s⁻¹.'],
        ], [
            ['Wording: mass defect', 'Mass of separate nucleons minus mass of the nucleus.'],
            ['Wording: half-life', 'Time for the number of undecayed nuclei to halve.'],
            ['Wording: activity', 'The number of decays per unit time, A = λN.'],
        ]),
        unit(24, 'medical-physics', '24. Medical physics', 'medical physics', `# Definitions and wording: medical physics

## Definitions that earn the mark
- **Piezoelectric transducer**: a crystal that produces an e.m.f. when deformed and deforms when a p.d. is applied; it generates and detects ultrasound.
- **Specific acoustic impedance Z**: the product of the density of a medium and the speed of sound in it; Z = ρc.
- **Intensity reflection coefficient**: the fraction of incident intensity reflected at a boundary; I_R ÷ I₀ = (Z₂ − Z₁)² ÷ (Z₂ + Z₁)².
- **Attenuation**: the reduction in intensity as a beam passes through a medium; for X-rays and ultrasound I = I₀e^(−μx).
- **X-ray production**: electrons accelerated through a high p.d. strike a metal target; deceleration produces a continuous spectrum and electron transitions produce characteristic lines.
- **CT scan**: X-ray images of a slice are taken from many angles and combined by computer to build a 3D image.
- **PET scan**: a tracer emits positrons that annihilate with electrons, producing two gamma photons travelling in opposite directions, which are detected to locate the tracer.

## Phrases that lose the mark
- "Gel removes air." Say it prevents air between transducer and skin, matching impedance so most ultrasound is transmitted rather than reflected.
- "The CT scan is a 3D X-ray." It is built from many 2D images of slices taken at different angles.
- "Annihilation produces one gamma ray." It produces two photons travelling in opposite directions to conserve momentum.

## Model answer (explain, 2 marks)
Explain why a coupling gel is used in ultrasound imaging.
- Air and skin have very different acoustic impedances, so almost all the ultrasound would be reflected at an air–skin boundary [1].
- The gel has an impedance close to that of skin and removes the air, so most ultrasound is transmitted into the body [1].`, [
            ['Define specific acoustic impedance.', 'The product of the density of a medium and the speed of sound in that medium, Z = ρc.'],
            ['Explain how a piezoelectric transducer produces ultrasound.', 'An alternating p.d. at ultrasound frequency is applied across the crystal, which expands and contracts at that frequency, producing a pressure wave.'],
            ['State why two gamma photons are produced travelling in opposite directions in a PET scan.', 'When a positron annihilates with an electron, the total momentum is about zero, so two photons of equal energy must travel in opposite directions to conserve momentum.'],
            ['Explain why X-ray images show bone clearly against soft tissue.', 'Bone has a much larger linear attenuation coefficient than soft tissue, so far fewer X-rays pass through bone, giving good contrast.'],
        ], [
            ['Wording: attenuation', 'Reduction in intensity as a beam passes through a medium.'],
            ['Wording: CT scan', 'X-ray images of slices from many angles, combined by computer into a 3D image.'],
            ['Wording: PET tracer', 'Emits positrons that annihilate with electrons to give two gamma photons.'],
        ]),
        unit(25, 'astronomy-cosmology', '25. Astronomy and cosmology', 'astronomy and cosmology', `# Definitions and wording: astronomy and cosmology

## Definitions that earn the mark
- **Luminosity L**: the total power of electromagnetic radiation emitted by a star.
- **Radiant flux intensity F**: the radiant power passing normally through unit area; F = L ÷ 4πd².
- **Standard candle**: an object of known luminosity, such as a Cepheid variable or a type Ia supernova, used to find distance.
- **Wien’s displacement law**: the peak wavelength of black-body radiation is inversely proportional to the thermodynamic temperature; λ_max ∝ 1/T.
- **Stefan–Boltzmann law**: L = 4πσr²T⁴.
- **Redshift**: the increase in wavelength of light from a receding source; Δλ/λ ≈ Δf/f ≈ v/c.
- **Hubble’s law**: the recession speed of a galaxy is proportional to its distance; v = H₀d.
- Hubble’s law suggests the universe is expanding, which supports the Big Bang theory.

## Phrases that lose the mark
- "Luminosity is how bright a star looks." That is radiant flux intensity; luminosity is the total power emitted.
- "Redshift shows galaxies are moving." Say moving away, with speed proportional to distance.
- "A standard candle is a bright star." It is an object of known luminosity.

## Model answer (explain, 3 marks)
Explain how a standard candle is used to find the distance to a galaxy.
- The luminosity L of the standard candle is known [1].
- Its radiant flux intensity F is measured at the Earth [1].
- The distance is found from F = L ÷ 4πd², so d = √(L ÷ 4πF) [1].`, [
            ['Define the luminosity of a star.', 'The total power of electromagnetic radiation emitted by the star.'],
            ['State Wien’s displacement law.', 'The wavelength at which a black body emits maximum power is inversely proportional to its thermodynamic temperature.'],
            ['State Hubble’s law and what it suggests about the universe.', 'The recession speed of a galaxy is proportional to its distance from us. It suggests the universe is expanding from a single point, supporting the Big Bang theory.'],
            ['A spectral line of wavelength 656 nm is observed at 663 nm from a galaxy. Calculate its recession speed.', 'v = cΔλ/λ = 3.00 × 10⁸ × 7 ÷ 656 = 3.2 × 10⁶ m s⁻¹.'],
        ], [
            ['Wording: radiant flux intensity', 'Radiant power passing normally through unit area, F = L ÷ 4πd².'],
            ['Wording: standard candle', 'An object of known luminosity used to find distance.'],
            ['Wording: redshift', 'Increase in observed wavelength from a receding source.'],
        ]),
    ],
};
