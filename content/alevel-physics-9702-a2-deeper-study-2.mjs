// Cambridge 9702 Physics A Level units 19 to 25 had a short lesson (about 1 300–2 100 characters)
// and an exam practice sheet. Add a deeper lesson to each: definitions in mark-scheme wording, the
// derivations the syllabus asks for, the key graphs, practical skills and a multi-step example,
// plus four stretch questions and three flashcards. Every number was recomputed.
const unit = (key, slug, ord, name, lesson, questions, cards) => ({ id: `unit_focused_9702a2_${key}`, ord, slug, name, lesson, lessonTitle: `Deeper study: ${name.replace(/^\d+\.\s*/, '')}`, questions, cards });

export const PHYSICS_9702_A2_DEEPER_STUDY_2_PACK = {
    subjectId: 'sub_alevel_phys',
    idPrefix: 'focused-9702a2-deep',
    lessonSortOrder: 2,
    summary: 'Cambridge 9702 Physics A Level units 19 to 25 had a short lesson and an exam sheet. Add a deeper lesson to each (definitions, derivations, graphs, practical skills, a multi-step example), four stretch questions and three flashcards.',
    units: [
        unit('capacitance', 'capacitance', 19, '19. Capacitance', `# Deeper study: capacitance

## Definitions in mark-scheme wording
- **Capacitance**: the charge stored per unit potential difference, C = Q/V. One farad is one coulomb per volt.
- **Time constant** τ = RC: the time for the charge, p.d. or current to fall to 1/e (about 37%) of its initial value during discharge.

## Derivations
- **Energy stored.** Q is proportional to V, so the Q–V graph is a straight line through the origin. The work done charging it is the area under the graph: **W = ½QV = ½CV² = Q²/2C**.
- **Parallel.** Same p.d., charges add: Q = (C₁ + C₂)V, so **C = C₁ + C₂**.
- **Series.** Same charge on each, p.d.s add: V = Q/C₁ + Q/C₂, so **1/C = 1/C₁ + 1/C₂**.

## Discharge through a resistor
The current is proportional to the charge remaining, which gives exponential decay: **x = x₀ e^(−t/RC)**, where x is Q, V or I. The time to halve is RC ln 2 ≈ 0.69RC. Charging: V = V₀(1 − e^(−t/RC)), while the current still decays exponentially.

## Reading the graphs
- Q against V: gradient = C; area = energy stored.
- V against t on discharge: an exponential curve; after each time constant V falls to 37% of its previous value.
- ln V against t: a straight line with gradient −1/RC. This is the most accurate way to find C or R.

## Practical skills
Charge the capacitor, then discharge it through a known resistor, recording V every 5 s with a voltmeter (or a data logger for short time constants). Plot ln V against t; C = −1/(R × gradient). A large time constant (big R and C) makes hand timing reliable.

## Multi-step example
A 470 μF capacitor charged to 12 V discharges through 10 kΩ.
- τ = RC = 10 000 × 470 × 10⁻⁶ = 4.7 s.
- Initial charge Q₀ = CV = 5.64 × 10⁻³ C; initial energy = ½CV² = 0.034 J.
- After 3.0 s: V = 12e^(−3.0/4.7) = 6.3 V.
- Time for V to halve = 4.7 × ln 2 = 3.3 s.
`, [
            ['Capacitors of 4.0 μF and 12 μF are in series across 9.0 V. Find the combined capacitance, the charge and the p.d. across each.', '1/C = 1/4 + 1/12, so C = 3.0 μF. Q = 3.0 × 10⁻⁶ × 9.0 = 27 μC on each. V = 27/4.0 = 6.75 V and 27/12 = 2.25 V.'],
            ['A graph of ln V against t for a discharging capacitor has gradient −0.25 s⁻¹. The resistor is 20 kΩ. Find C.', 'Gradient = −1/RC, so RC = 4.0 s and C = 4.0 ÷ 20 000 = 2.0 × 10⁻⁴ F (200 μF).'],
            ['The p.d. across a capacitor is doubled. By what factor does the stored energy change?', 'W = ½CV², so the energy increases by a factor of 4.'],
            ['A 2200 μF capacitor at 6.0 V is connected to an identical uncharged capacitor. Find the final p.d. and the energy before and after.', 'The charge is shared over double the capacitance, so V = 3.0 V. Energy before = ½ × 2200 × 10⁻⁶ × 36 = 0.040 J. After = 2 × ½ × 2200 × 10⁻⁶ × 9 = 0.020 J. Half is dissipated in the connecting wires.'],
        ], [
            ['Capacitance', 'Charge stored per unit p.d.: C = Q/V.'],
            ['Time constant', 'τ = RC: time for Q, V or I to fall to 1/e (37%) during discharge.'],
            ['Energy in a capacitor', 'Area under the Q–V graph: W = ½QV = ½CV².'],
        ]),
        unit('magnetic_fields', 'magnetic-fields', 20, '20. Magnetic fields', `# Deeper study: magnetic fields

## Definitions in mark-scheme wording
- **Magnetic flux density**: the force per unit current per unit length on a straight conductor placed at right angles to the field. One tesla gives a force of 1 N on 1 m of wire carrying 1 A.
- **Magnetic flux**: Φ = BA, using the component of B normal to the area. **Flux linkage**: NΦ.
- **Faraday’s law**: the induced e.m.f. is proportional to the rate of change of magnetic flux linkage.
- **Lenz’s law**: the direction of the induced e.m.f. (or current) opposes the change that produces it.

## Forces
- On a wire: **F = BIL sin θ**. Direction from Fleming’s left-hand rule.
- On a moving charge: **F = BQv sin θ**. Derivation: the wire holds N = nAL charges and I = nAvq, so the force per charge is BIL ÷ nAL = Bvq.
- The magnetic force is perpendicular to the velocity, so it does no work. A charge moving perpendicular to a uniform field moves in a circle: Bqv = mv²/r gives **r = mv/(Bq)**.

## Velocity selection and the Hall effect
- With crossed electric and magnetic fields, a particle passes undeflected when qE = Bqv, so **v = E/B**, whatever its charge or mass.
- Hall voltage: charge carriers drift sideways until the electric force qV_H/d balances Bqv. With I = nAvq and A = td, **V_H = BI/(ntq)**. Semiconductors give much larger Hall voltages than metals because their carrier density n is much smaller.

## Reading the graphs
The induced e.m.f. equals the negative gradient of a flux linkage–time graph. When the flux linkage is at a maximum, the e.m.f. is zero, and vice versa.

## Multi-step example
An electron at 3.0 × 10⁶ m s⁻¹ enters a 2.0 mT field at right angles.
- r = mv/(Bq) = 9.11 × 10⁻³¹ × 3.0 × 10⁶ ÷ (2.0 × 10⁻³ × 1.6 × 10⁻¹⁹) = 8.5 × 10⁻³ m.
- Period = 2πm/(Bq) = 1.8 × 10⁻⁸ s, independent of speed.
- Its speed and kinetic energy stay constant because the force does no work.
`, [
            ['A 0.25 m wire carrying 3.0 A lies at 40° to a field of 0.12 T. Find the force on it.', 'F = BIL sin θ = 0.12 × 3.0 × 0.25 × sin 40° = 0.058 N.'],
            ['In a velocity selector, E = 3.0 × 10⁴ V m⁻¹ and B = 0.15 T. Which speed passes undeflected?', 'v = E/B = 3.0 × 10⁴ ÷ 0.15 = 2.0 × 10⁵ m s⁻¹.'],
            ['A 200-turn coil of area 4.0 × 10⁻³ m² is perpendicular to a field that falls uniformly from 0.30 T to zero in 0.050 s. Find the induced e.m.f.', 'e.m.f. = NΔ(BA)/Δt = 200 × 0.30 × 4.0 × 10⁻³ ÷ 0.050 = 4.8 V.'],
            ['Why is the Hall voltage much larger in a semiconductor than in a metal of the same size, current and field?', 'V_H = BI/(ntq). A semiconductor has a far smaller carrier density n, so the carriers drift faster for the same current and the Hall voltage is larger.'],
        ], [
            ['Tesla', 'Field giving 1 N on 1 m of wire carrying 1 A at right angles to it.'],
            ['Faraday’s law', 'Induced e.m.f. is proportional to the rate of change of magnetic flux linkage.'],
            ['Lenz’s law', 'The induced e.m.f. or current opposes the change that produces it.'],
        ]),
        unit('alternating_currents', 'alternating-currents', 21, '21. Alternating currents', `# Deeper study: alternating currents

## Definitions in mark-scheme wording
- **Root-mean-square (r.m.s.) value** of an alternating current: the value of the direct current that would produce the same mean power in a resistor.
- **Peak value**: the maximum value of the current or voltage. **Period**: the time for one complete cycle.
- **Rectification**: converting alternating current to direct current using diodes.

## Derivation: I_rms = I₀/√2
For I = I₀ sin ωt, the power in a resistor is P = I₀²R sin² ωt. The mean of sin² over a cycle is ½, so the mean power is ½I₀²R. Setting this equal to I_rms²R gives **I_rms = I₀/√2**, and likewise V_rms = V₀/√2. This holds only for sinusoidal waveforms.

## Reading the graphs
- The power–time graph for a resistor is a sin² curve between 0 and the peak power I₀²R, always positive, with mean ½I₀²R.
- On an oscilloscope, period = divisions per cycle × time-base; peak voltage = divisions from centre to peak × Y-gain.

## Rectification and smoothing
- **Half-wave** (one diode): only alternate half-cycles pass, so the output is zero for half the time.
- **Full-wave** (bridge of four diodes): both half-cycles pass in the same direction. The output repeats twice per input cycle.
- **Smoothing**: a capacitor across the load charges at each peak and discharges through the load between peaks. The ripple is smaller when the time constant RC is much longer than the time between peaks.

## Multi-step example
UK mains has a peak voltage of 325 V, and a 1.0 kW heater runs on 230 V r.m.s.
- V_rms = 325/√2 = 230 V.
- I_rms = P/V_rms = 4.35 A; peak current = 4.35 × √2 = 6.15 A.
- Resistance = V_rms²/P = 52.9 Ω. The instantaneous power peaks at 2.0 kW, twice the mean.
`, [
            ['An oscilloscope shows a sine wave 4.0 divisions from the centre to the peak at 5 V/div, and one cycle across 2.0 divisions at 10 ms/div. Find the r.m.s. voltage and frequency.', 'V₀ = 20 V, so V_rms = 20/√2 = 14 V. T = 20 ms, so f = 50 Hz.'],
            ['A sinusoidal supply of peak voltage 12 V is connected to a 100 Ω resistor. Find the mean power.', 'P = V₀²/(2R) = 144 ÷ 200 = 0.72 W.'],
            ['A bridge rectifier is used on a 50 Hz supply. How many diodes does it have, and what is the frequency of the output pulses?', 'Four diodes. Both half-cycles pass, so the output pulses at 100 Hz.'],
            ['A half-wave rectifier on a 50 Hz supply feeds a 1.0 kΩ load. What condition must the smoothing capacitor meet, and why?', 'RC must be much greater than the 20 ms between peaks, so C ≫ 20 μF. Then the capacitor discharges only a little between peaks and the ripple is small.'],
        ], [
            ['R.m.s. value', 'The direct current (or p.d.) that gives the same mean power in a resistor.'],
            ['Sinusoidal r.m.s.', 'I_rms = I₀/√2 and V_rms = V₀/√2; mean power = ½ × peak power.'],
            ['Smoothing capacitor', 'Ripple is small when RC is much longer than the time between peaks.'],
        ]),
        unit('quantum_physics', 'quantum-physics', 22, '22. Quantum physics', `# Deeper study: quantum physics

## Definitions in mark-scheme wording
- **Photon**: a quantum (discrete packet) of electromagnetic energy, E = hf.
- **Work function**: the minimum energy needed to remove an electron from the surface of a metal.
- **Threshold frequency**: the minimum frequency of radiation that releases electrons from the surface.
- **Electronvolt**: the energy gained by an electron accelerated through a p.d. of 1 V, 1 eV = 1.60 × 10⁻¹⁹ J.
- **de Broglie wavelength**: the wavelength of a particle with momentum p, λ = h/p.

## The photoelectric effect
**hf = Φ + ½mv²_max**. Each photon interacts with one electron. Below the threshold frequency no electrons are emitted, however intense the light, because no single photon has enough energy. Above it, emission is instantaneous. Increasing the intensity increases the number of photons per second and so the photocurrent, but not the maximum kinetic energy. These facts support the particle model of light; the wave model cannot explain them.

## Reading the graph
A graph of maximum kinetic energy against frequency is a straight line with gradient h, intercept on the frequency axis f₀ and intercept on the energy axis −Φ. Every metal gives a parallel line.

## Wave–particle duality
- Electron diffraction through a thin crystal (graphite) gives rings, so electrons behave as waves. A larger accelerating p.d. gives a shorter wavelength and smaller rings.
- For an electron accelerated through V: eV = p²/2m, so p = √(2meV) and λ = h/√(2meV).
- A photon also carries momentum: p = E/c = h/λ.

## Energy levels and spectra
Electrons in atoms occupy discrete energy levels. A transition between levels emits or absorbs a photon with hf = E₁ − E₂. An emission spectrum is bright lines on a dark background; an absorption spectrum is dark lines in a continuous spectrum, at the same wavelengths.

## Multi-step example
Light of wavelength 400 nm falls on a metal of work function 2.3 eV.
- Photon energy = hc/λ = 6.63 × 10⁻³⁴ × 3.00 × 10⁸ ÷ 4.00 × 10⁻⁷ = 4.97 × 10⁻¹⁹ J = 3.11 eV.
- Maximum kinetic energy = 3.11 − 2.3 = 0.81 eV, so the stopping potential is 0.81 V.
- v_max = √(2 × 0.81 × 1.60 × 10⁻¹⁹ ÷ 9.11 × 10⁻³¹) = 5.3 × 10⁵ m s⁻¹.
- Threshold wavelength = hc/Φ = 5.4 × 10⁻⁷ m (540 nm).
`, [
            ['Find the de Broglie wavelength of an electron accelerated from rest through 150 V.', 'p = √(2meV) = √(2 × 9.11 × 10⁻³¹ × 1.60 × 10⁻¹⁹ × 150) = 6.61 × 10⁻²⁴ kg m s⁻¹. λ = h/p = 1.0 × 10⁻¹⁰ m, similar to atomic spacing.'],
            ['An electron in hydrogen falls from the −3.40 eV level to the −13.6 eV level. Find the wavelength of the photon emitted.', 'E = 10.2 eV = 1.63 × 10⁻¹⁸ J. λ = hc/E = 1.22 × 10⁻⁷ m (ultraviolet).'],
            ['Find the momentum of a photon of wavelength 500 nm.', 'p = h/λ = 6.63 × 10⁻³⁴ ÷ 5.00 × 10⁻⁷ = 1.33 × 10⁻²⁷ kg m s⁻¹.'],
            ['Explain why very intense light below the threshold frequency releases no photoelectrons.', 'Each electron absorbs the energy of one photon. Below the threshold frequency hf is less than the work function, so no single photon can free an electron, however many photons arrive.'],
        ], [
            ['Work function', 'Minimum energy needed to remove an electron from the surface of a metal.'],
            ['Photoelectric equation', 'hf = Φ + ½mv²_max.'],
            ['de Broglie wavelength', 'λ = h/p; for an electron accelerated through V, λ = h/√(2meV).'],
        ]),
        unit('nuclear_physics', 'nuclear-physics', 23, '23. Nuclear physics', `# Deeper study: nuclear physics

## Definitions in mark-scheme wording
- **Mass defect**: the difference between the total mass of the separate nucleons and the mass of the nucleus.
- **Binding energy**: the energy needed to separate a nucleus into its individual protons and neutrons. It equals the mass defect × c².
- **Activity**: the number of nuclei that decay per unit time.
- **Decay constant** λ: the probability per unit time that a nucleus will decay.
- **Half-life**: the mean time for half of the undecayed nuclei of a nuclide to decay.
- Decay is **random** (it cannot be predicted which nucleus will decay next) and **spontaneous** (it is unaffected by external conditions such as temperature and pressure).

## Equations
- A = λN, and N = N₀e^(−λt); A and the count rate follow the same exponential.
- Half-life: t½ = ln 2/λ ≈ 0.693/λ.
- E = Δmc², with 1 u = 931.5 MeV.

## Reading the graph: binding energy per nucleon
Binding energy per nucleon rises steeply for light nuclei, peaks around iron-56 (about 8.8 MeV) and falls slowly for heavy nuclei. Fusion of light nuclei and fission of heavy nuclei both move towards the peak, so both release energy: the products are more tightly bound.

## Evidence for randomness
Repeated counts over equal times fluctuate about a mean, and the decay rate is unchanged by heating or pressure.

## Multi-step example: helium-4
Masses: helium-4 nucleus 4.001506 u, proton 1.007276 u, neutron 1.008665 u.
- Mass of the separate nucleons = 2 × 1.007276 + 2 × 1.008665 = 4.031882 u.
- Mass defect = 0.030376 u.
- Binding energy = 0.030376 × 931.5 = 28.3 MeV, so 7.07 MeV per nucleon.
`, [
            ['A sample of half-life 8.0 days has an activity of 6.4 × 10⁵ Bq. Find its activity after 24 days.', '24 days is three half-lives: 6.4 × 10⁵ ÷ 8 = 8.0 × 10⁴ Bq.'],
            ['Carbon-14 has a half-life of 5730 years (1 year = 3.16 × 10⁷ s). Find λ, and the number of nuclei that gives an activity of 0.25 Bq.', 'λ = 0.693 ÷ (5730 × 3.16 × 10⁷) = 3.8 × 10⁻¹² s⁻¹. N = A/λ = 0.25 ÷ 3.8 × 10⁻¹² = 6.5 × 10¹⁰.'],
            ['In a fission reaction the products have 0.186 u less mass than the reactants. Find the energy released in MeV.', '0.186 × 931.5 = 173 MeV.'],
            ['Explain why fusion of light nuclei and fission of heavy nuclei both release energy.', 'Both produce nuclei closer to the peak of the binding energy per nucleon curve (near iron-56). The products are more tightly bound, so their total mass is less, and the mass difference is released as energy.'],
        ], [
            ['Binding energy', 'Energy needed to separate a nucleus into its individual nucleons; mass defect × c².'],
            ['Decay constant', 'Probability per unit time that a nucleus decays; A = λN.'],
            ['Half-life', 'Mean time for half the undecayed nuclei to decay; t½ = ln 2/λ.'],
        ]),
        unit('medical_physics', 'medical-physics', 24, '24. Medical physics', `# Deeper study: medical physics

## Ultrasound
- Ultrasound is sound above 20 kHz (medical scans use 1–10 MHz). It is produced and detected by a **piezoelectric** crystal: an alternating p.d. makes it vibrate, and returning echoes make it produce a p.d.
- **Acoustic impedance**: Z = ρc (density × speed of sound in the medium).
- **Intensity reflection coefficient**: α = (Z₂ − Z₁)²/(Z₂ + Z₁)². A large difference in Z gives strong reflection. Air–skin reflects almost everything, so a coupling gel with impedance close to skin is used.
- **Attenuation**: I = I₀e^(−μx), where μ is the linear attenuation coefficient. Half-value thickness = ln 2/μ.
- The depth of a boundary = ½ × speed × echo time.

## X-rays
- Produced when high-speed electrons hit a metal target. Deceleration gives a continuous spectrum (braking radiation); inner-shell transitions give characteristic lines.
- The minimum wavelength is set by the tube voltage: eV = hc/λ_min.
- **Hardness** (penetration) increases with tube voltage. **Sharpness** improves with a smaller focal spot and less scatter. **Contrast** needs large differences in attenuation (bone against soft tissue); a contrast medium such as barium helps.
- **CT scanning**: X-ray images of a thin slice are taken from many angles and combined by computer into a 3D image made of voxels.

## PET scanning
A tracer containing a positron emitter (such as fluorine-18) builds up in active tissue. Each positron annihilates with an electron, producing two gamma photons travelling in opposite directions, each of energy mₑc² = 0.511 MeV. Detectors around the patient record photons arriving at the same time and trace the line between them to locate the source.

## Multi-step example
Find the fraction of ultrasound intensity reflected at a fat–muscle boundary (Z_fat = 1.38 × 10⁶, Z_muscle = 1.70 × 10⁶ kg m⁻² s⁻¹) and at an air–skin boundary (Z_air = 430, Z_skin = 1.70 × 10⁶).
- Fat–muscle: α = (0.32 ÷ 3.08)² = 0.011, about 1.1%, so most energy passes on to deeper boundaries.
- Air–skin: α = 0.999, so almost everything is reflected without gel.
`, [
            ['Ultrasound passes through 3.0 cm of tissue with μ = 0.50 cm⁻¹. What fraction of the intensity remains?', 'I/I₀ = e^(−0.50 × 3.0) = e^(−1.5) = 0.22.'],
            ['A material has a linear attenuation coefficient of 0.35 mm⁻¹ for X-rays. Find its half-value thickness.', 'x½ = ln 2/μ = 0.693 ÷ 0.35 = 2.0 mm.'],
            ['Find the minimum X-ray wavelength from a tube operating at 80 kV.', 'λ_min = hc/(eV) = 6.63 × 10⁻³⁴ × 3.00 × 10⁸ ÷ (1.60 × 10⁻¹⁹ × 80 000) = 1.6 × 10⁻¹¹ m.'],
            ['In PET scanning, find the energy and frequency of each annihilation photon.', 'E = mₑc² = 0.511 MeV = 8.18 × 10⁻¹⁴ J. f = E/h = 1.23 × 10²⁰ Hz. The two photons travel in opposite directions.'],
        ], [
            ['Acoustic impedance', 'Z = ρc; reflection is strong where Z changes a lot.'],
            ['Intensity reflection coefficient', 'α = (Z₂ − Z₁)²/(Z₂ + Z₁)².'],
            ['PET annihilation', 'Positron + electron → two 0.511 MeV gamma photons travelling in opposite directions.'],
        ]),
        unit('astronomy_cosmology', 'astronomy-cosmology', 25, '25. Astronomy and cosmology', `# Deeper study: astronomy and cosmology

## Definitions in mark-scheme wording
- **Luminosity**: the total power of electromagnetic radiation emitted by a star.
- **Radiant flux intensity**: the radiant power passing normally through unit area. At distance d from a star, F = L/(4πd²).
- **Standard candle**: an astronomical object of known luminosity, such as a Cepheid variable star or a type Ia supernova.
- **Wien’s displacement law**: λ_max T = constant, 2.9 × 10⁻³ m K. Hotter stars peak at shorter wavelengths.
- **Stefan–Boltzmann law**: L = 4πσr²T⁴.
- **Hubble’s law**: the recession speed of a distant galaxy is proportional to its distance, v = H₀d.

## Using the equations together
1. Measure F on Earth and use a standard candle’s known L to find its distance: d = √(L/4πF).
2. Measure λ_max to find the surface temperature T with Wien’s law.
3. Combine L and T in the Stefan–Boltzmann law to find the star’s radius.

## Redshift and the expanding Universe
For a source moving away at v ≪ c, Δλ/λ ≈ Δf/f ≈ v/c. Light from distant galaxies is redshifted, and the redshift increases with distance. This suggests the Universe is expanding and began in a hot, dense state: the Big Bang. The Hubble time 1/H₀ estimates the age of the Universe.

## Common mistakes
- Using the star’s radius instead of its distance in F = L/4πd².
- Forgetting to convert nm to m in Wien’s law.
- Treating H₀ in km s⁻¹ Mpc⁻¹ as if it were in s⁻¹; convert first.

## Multi-step example
A star of luminosity 4.0 × 10²⁸ W has a peak wavelength of 290 nm (σ = 5.67 × 10⁻⁸ W m⁻² K⁻⁴).
- T = 2.9 × 10⁻³ ÷ 2.9 × 10⁻⁷ = 1.0 × 10⁴ K.
- r = √(L/4πσT⁴) = √(4.0 × 10²⁸ ÷ (4π × 5.67 × 10⁻⁸ × 10¹⁶)) = 2.4 × 10⁹ m, about 3.4 times the Sun’s radius.
`, [
            ['The Sun’s luminosity is 3.8 × 10²⁶ W and the Earth is 1.5 × 10¹¹ m away. Find the radiant flux intensity at the Earth.', 'F = L/(4πd²) = 3.8 × 10²⁶ ÷ (4π × (1.5 × 10¹¹)²) = 1.3 × 10³ W m⁻².'],
            ['A hydrogen line emitted at 656.3 nm is observed at 662.9 nm from a galaxy. Find its recession speed and distance (H₀ = 2.2 × 10⁻¹⁸ s⁻¹).', 'Δλ/λ = 6.6 ÷ 656.3 = 0.0101, so v = 0.0101 × 3.00 × 10⁸ = 3.0 × 10⁶ m s⁻¹. d = v/H₀ = 1.4 × 10²⁴ m.'],
            ['Estimate the age of the Universe from H₀ = 2.2 × 10⁻¹⁸ s⁻¹.', '1/H₀ = 4.5 × 10¹⁷ s ÷ 3.16 × 10⁷ s per year = 1.4 × 10¹⁰ years.'],
            ['Explain how a standard candle is used to find the distance to a galaxy.', 'Its luminosity L is known. Measure its radiant flux intensity F on Earth, then d = √(L/4πF).'],
        ], [
            ['Luminosity', 'Total power of electromagnetic radiation emitted by a star.'],
            ['Wien’s displacement law', 'λ_max T = 2.9 × 10⁻³ m K.'],
            ['Hubble’s law', 'Recession speed is proportional to distance: v = H₀d.'],
        ]),
    ],
};
