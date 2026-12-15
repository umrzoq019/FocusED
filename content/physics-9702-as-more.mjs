// Original FocusED questions for the remaining Cambridge AS Physics 9702 topics
// (2025–2027 syllabus): units and uncertainty, waves, superposition,
// electricity, d.c. circuits and particle physics. Numbers are worked to the
// significant figures shown.

const mcq = (id, prompt, options, answer, explanation) => ({ id, prompt, options, answer, explanation });
const part = (question, ...points) => ({ question, points });

export const physicalQuantitiesTopic = {
    id: 'physical-quantities',
    title: 'Physical quantities and units',
    keywords: 'SI base units homogeneity uncertainty percentage uncertainty scalars vectors micrometer zero error',
    intro: 'Express units in SI base units, combine uncertainties and separate scalars from vectors.',
    mcq: [
        mcq('newton-base-units', 'Which of the following expresses the newton in SI base units?', ['kg m s⁻¹', 'kg m s⁻²', 'kg m² s⁻²', 'kg m⁻¹ s⁻²'], 1, 'F = ma, so 1 N = 1 kg × 1 m s⁻² = 1 kg m s⁻². kg m² s⁻² is the joule and kg m⁻¹ s⁻² is the pascal.'),
        mcq('resistance-uncertainty', 'A potential difference of 6.0 ± 0.1 V drives a current of 2.00 ± 0.04 A through a resistor. Which value of resistance is stated with its uncertainty?', ['3.0 ± 0.05 Ω', '3.0 ± 0.1 Ω', '3.0 ± 0.2 Ω', '3.0 ± 0.3 Ω'], 1, 'R = 6.0 ÷ 2.00 = 3.0 Ω. For a quotient, add percentage uncertainties: 1.7% + 2.0% = 3.7%. 3.7% of 3.0 Ω is 0.11 Ω, which rounds to 0.1 Ω.'),
        mcq('only-vectors', 'Which list contains only vector quantities?', ['speed, displacement, force', 'acceleration, momentum, weight', 'mass, velocity, work', 'energy, impulse, power'], 1, 'Acceleration, momentum and weight all have direction. Speed, mass, work, energy and power are scalars.'),
    ],
    structured: {
        setup: 'A student measures the diameter of a wire with a micrometer screw gauge and records d = 0.50 ± 0.01 mm.',
        parts: [
            part('Calculate the cross-sectional area of the wire in m².', 'Use A = πd²/4 with d = 0.50 × 10⁻³ m.', 'Obtain 2.0 × 10⁻⁷ m² (1.96 × 10⁻⁷ m²).'),
            part('Determine the percentage uncertainty in the area.', 'Percentage uncertainty in d is 0.01 ÷ 0.50 × 100% = 2%.', 'Area depends on d², so its percentage uncertainty is 2 × 2% = 4%.'),
            part('Suggest two ways the student could make the diameter value more reliable.', 'Measure the diameter at several points and orientations along the wire and take the mean.', 'Check the micrometer for zero error and correct the readings.'),
        ],
    },
};

export const laterAsTopics = [
    {
        id: 'waves',
        title: 'Waves',
        keywords: 'progressive waves wave speed frequency wavelength intensity amplitude Doppler polarisation Malus transverse longitudinal phase',
        intro: 'Link speed, frequency and wavelength, and use intensity, the Doppler effect and polarisation.',
        mcq: [
            mcq('intensity-amplitude', 'The amplitude of a wave at a point is halved. What happens to its intensity at that point?', ['It halves.', 'It falls to one quarter.', 'It doubles.', 'It is unchanged.'], 1, 'Intensity is proportional to amplitude squared, so (½)² = ¼ of the original intensity.'),
            mcq('doppler-approach', 'A source emitting sound of frequency 500 Hz moves at 20 m s⁻¹ directly towards a stationary observer. The speed of sound is 340 m s⁻¹. What frequency does the observer hear?', ['472 Hz', '500 Hz', '529 Hz', '531 Hz'], 3, 'f₀ = f v ÷ (v − vₛ) = 500 × 340 ÷ 320 = 531 Hz. 472 Hz uses v + vₛ (a receding source); 529 Hz is a small-speed approximation, not the Cambridge formula.'),
            mcq('malus-law', 'Plane-polarised light of intensity I₀ passes through a polarising filter whose transmission axis is at 60° to the plane of polarisation. What is the transmitted intensity?', ['0.87 I₀', '0.50 I₀', '0.25 I₀', '0.13 I₀'], 2, 'Malus’s law: I = I₀ cos²θ = I₀ × (0.50)² = 0.25 I₀. 0.50 I₀ forgets to square the cosine.'),
        ],
        structured: {
            setup: 'A progressive transverse wave travels along a rope. The source vibrates at 4.0 Hz and adjacent crests are 0.75 m apart.',
            parts: [
                part('Calculate the speed of the wave.', 'Use v = fλ with λ = 0.75 m.', 'Obtain 3.0 m s⁻¹.'),
                part('Calculate the period of the oscillation.', 'Use T = 1 ÷ f.', 'Obtain 0.25 s.'),
                part('State the phase difference between two points on the rope 0.375 m apart along the direction of travel.', '0.375 m is half a wavelength.', 'Phase difference is 180° (π rad).'),
            ],
        },
    },
    {
        id: 'superposition',
        title: 'Superposition',
        keywords: 'interference coherence path difference double slit Young fringe spacing diffraction grating stationary waves nodes antinodes',
        intro: 'Use path difference, fringe spacing and the grating equation, and describe stationary waves.',
        mcq: [
            mcq('fringe-spacing', 'Light of wavelength 600 nm passes through two slits 0.50 mm apart. Fringes are seen on a screen 2.0 m away. What is the fringe separation?', ['0.24 mm', '1.2 mm', '2.4 mm', '4.8 mm'], 2, 'x = λD ÷ a = (600 × 10⁻⁹ × 2.0) ÷ (0.50 × 10⁻³) = 2.4 × 10⁻³ m = 2.4 mm.'),
            mcq('grating-highest-order', 'Light of wavelength 500 nm is incident normally on a diffraction grating with 500 lines per millimetre. What is the highest order of maximum that can be observed?', ['2', '3', '4', '5'], 1, 'd = 1 ÷ 500 000 m = 2.0 × 10⁻⁶ m. n = d sinθ ÷ λ, and sinθ cannot exceed 1, so n ≤ 4. At n = 4, θ would be 90°, along the grating, so the highest observable order is 3.'),
            mcq('string-three-loops', 'A string 1.2 m long, fixed at both ends, forms a stationary wave with three loops. The wave speed on the string is 96 m s⁻¹. What is the frequency?', ['40 Hz', '80 Hz', '120 Hz', '240 Hz'], 2, 'Each loop is half a wavelength, so λ = 2 × 1.2 ÷ 3 = 0.80 m. f = v ÷ λ = 96 ÷ 0.80 = 120 Hz.'),
        ],
        structured: {
            setup: 'Two microwave sources emit in phase with wavelength 3.0 cm. At point P, the path difference between the two waves is 7.5 cm.',
            parts: [
                part('Express the path difference at P in wavelengths.', 'Divide 7.5 cm by 3.0 cm.', 'Path difference = 2.5 wavelengths.'),
                part('State and explain what is detected at P.', 'An odd number of half-wavelengths means the waves arrive in antiphase (phase difference 180°).', 'Destructive interference: a minimum of intensity.'),
                part('State two conditions needed for a stable interference pattern.', 'The sources are coherent: they have a constant phase difference.', 'The waves have similar amplitudes at P (and the same polarisation for transverse waves).'),
            ],
        },
    },
    {
        id: 'electricity',
        title: 'Electricity',
        keywords: 'charge current drift velocity potential difference resistance resistivity power I-V characteristics filament lamp diode',
        intro: 'Relate charge, current, resistance and resistivity, and explain non-ohmic I–V graphs.',
        mcq: [
            mcq('charge-from-current', 'A current of 0.25 A flows for 2.0 minutes. How much charge passes a point in the circuit?', ['0.50 C', '8.0 C', '30 C', '480 C'], 2, 'Q = It = 0.25 × 120 = 30 C. Using 2.0 instead of 120 s gives 0.50 C.'),
            mcq('wire-resistance', 'A wire is 5.0 m long with cross-sectional area 1.0 × 10⁻⁶ m². The resistivity of the metal is 1.7 × 10⁻⁸ Ω m. What is the resistance of the wire?', ['0.0085 Ω', '0.085 Ω', '0.85 Ω', '8.5 Ω'], 1, 'R = ρL ÷ A = 1.7 × 10⁻⁸ × 5.0 ÷ 1.0 × 10⁻⁶ = 0.085 Ω.'),
            mcq('lamp-resistance', 'A lamp is rated 12 V, 36 W. What is its resistance at normal brightness?', ['0.33 Ω', '3.0 Ω', '4.0 Ω', '432 Ω'], 2, 'R = V² ÷ P = 144 ÷ 36 = 4.0 Ω. 3.0 is the current in amperes, not the resistance.'),
        ],
        structured: {
            setup: 'A copper wire of cross-sectional area 1.0 × 10⁻⁶ m² carries a current of 2.0 A. Copper has 8.5 × 10²⁸ free electrons per m³. The elementary charge is 1.6 × 10⁻¹⁹ C.',
            parts: [
                part('Calculate the average drift speed of the electrons.', 'Use I = nAvq and rearrange for v.', 'Obtain 1.5 × 10⁻⁴ m s⁻¹.'),
                part('The wire is replaced by a copper wire of half the diameter carrying the same current. Determine the new drift speed.', 'Halving the diameter makes the area one quarter.', 'Drift speed is four times larger: 5.9 × 10⁻⁴ m s⁻¹.'),
                part('Explain why the I–V graph of a filament lamp is not a straight line through the origin.', 'As current increases, the filament temperature rises.', 'The lattice ions vibrate more, so resistance increases and the gradient I/V falls.'),
            ],
        },
    },
    {
        id: 'dc-circuits',
        title: 'D.C. circuits',
        keywords: 'Kirchhoff laws series parallel resistors potential divider emf internal resistance terminal potential difference thermistor LDR',
        intro: 'Combine resistors, apply Kirchhoff’s laws and use e.m.f. with internal resistance.',
        mcq: [
            mcq('parallel-pair', 'A 6.0 Ω resistor and a 3.0 Ω resistor are connected in parallel. What is the combined resistance?', ['0.50 Ω', '2.0 Ω', '4.5 Ω', '9.0 Ω'], 1, '1/R = 1/6.0 + 1/3.0 = 0.50 Ω⁻¹, so R = 2.0 Ω. 0.50 Ω forgets to take the reciprocal; 9.0 Ω is the series value.'),
            mcq('potential-divider', 'A 12 V supply of negligible internal resistance is connected across a 4.0 kΩ resistor in series with an 8.0 kΩ resistor. What is the potential difference across the 8.0 kΩ resistor?', ['4.0 V', '6.0 V', '8.0 V', '12 V'], 2, 'The p.d. divides in proportion to resistance: 12 × 8.0 ÷ (4.0 + 8.0) = 8.0 V.'),
            mcq('terminal-pd', 'A cell of e.m.f. 9.0 V and internal resistance 0.50 Ω is connected to a 4.0 Ω resistor. What is the terminal potential difference?', ['1.0 V', '8.0 V', '9.0 V', '9.5 V'], 1, 'I = E ÷ (R + r) = 9.0 ÷ 4.5 = 2.0 A. Terminal p.d. = IR = 2.0 × 4.0 = 8.0 V; the other 1.0 V is lost across the internal resistance.'),
        ],
        structured: {
            setup: 'A battery of e.m.f. 6.0 V and internal resistance 1.0 Ω is connected to a 10 Ω resistor and a 15 Ω resistor in parallel.',
            parts: [
                part('Calculate the combined resistance of the two parallel resistors.', 'Use 1/R = 1/10 + 1/15.', 'Obtain 6.0 Ω.'),
                part('Calculate the current from the battery.', 'Total resistance = 6.0 + 1.0 = 7.0 Ω; use I = E ÷ R.', 'Obtain 0.86 A.'),
                part('Calculate the current in the 10 Ω resistor.', 'p.d. across the parallel pair = 0.857 × 6.0 = 5.1 V.', 'Current = 5.14 ÷ 10 = 0.51 A.'),
            ],
        },
    },
    {
        id: 'particle-physics',
        title: 'Particle physics',
        keywords: 'atom nucleus alpha scattering nuclide notation isotopes radioactive decay alpha beta gamma quarks hadrons leptons neutrino',
        intro: 'Interpret alpha scattering, balance decay equations and describe particles in terms of quarks.',
        mcq: [
            mcq('alpha-scattering', 'In the alpha-particle scattering experiment, a very small fraction of alpha particles were deflected through more than 90°. What does this show?', ['The positive charge and most of the mass of the atom are concentrated in a tiny nucleus.', 'Electrons orbit the nucleus in fixed shells.', 'Most of the atom is empty space.', 'The nucleus contains neutrons.'], 0, 'Large deflections need a strong repulsion from a small, massive, positive region. "Most of the atom is empty space" comes from most particles passing straight through, a different observation.'),
            mcq('neutron-quarks', 'What is the quark composition of a neutron?', ['uud', 'udd', 'uds', 'ddd'], 1, 'Charges: up +⅔e, down −⅓e. udd gives ⅔ − ⅓ − ⅓ = 0. uud is the proton.'),
            mcq('beta-minus-quarks', 'Which equation describes β⁻ decay at quark level?', ['u → d + e⁺ + ν', 'd → u + e⁻ + ν̄', 'd → u + e⁺ + ν', 'u → d + e⁻ + ν̄'], 1, 'In β⁻ decay a neutron becomes a proton: a down quark becomes an up quark, emitting an electron and an electron antineutrino. Charge: −⅓ = ⅔ − 1 + 0.'),
        ],
        structured: {
            setup: 'A nucleus of radium-226, ²²⁶₈₈Ra, decays by emitting an alpha particle.',
            parts: [
                part('State the number of protons and neutrons in a radium-226 nucleus.', '88 protons.', '226 − 88 = 138 neutrons.'),
                part('State the nucleon number and proton number of the nucleus formed.', 'Nucleon number 226 − 4 = 222.', 'Proton number 88 − 2 = 86 (radon).'),
                part('Explain why alpha particles from this decay all have the same kinetic energy, while beta particles from a β⁻ source have a range of energies.', 'Alpha decay has two products, so the energy is shared in a fixed way.', 'In β⁻ decay an antineutrino also carries energy, so the electron’s share varies.'),
            ],
        },
    },
];
