// Original FocusED questions for the Cambridge A Level Physics 9702 topics 12–25 (2025–2027 syllabus).
// Constants: g = 9.81 m s⁻², G = 6.67 × 10⁻¹¹ N m² kg⁻², e = 1.60 × 10⁻¹⁹ C, h = 6.63 × 10⁻³⁴ J s,
// c = 3.00 × 10⁸ m s⁻¹, k = 1.38 × 10⁻²³ J K⁻¹, ε₀ = 8.85 × 10⁻¹² F m⁻¹. Numbers were recomputed.

const mcq = (id, prompt, options, answer, explanation) => ({ id, prompt, options, answer, explanation });
const part = (question, ...points) => ({ question, points });
const level = 'A Level';

export const aLevelTopics = [
    {
        id: 'circular-motion', level,
        title: 'Motion in a circle',
        keywords: 'radian angular speed centripetal acceleration centripetal force vertical circle loop banked',
        intro: 'Use radians, angular speed and the centripetal force equation, including vertical circles.',
        mcq: [
            mcq('horizontal-string-tension', 'A 0.50 kg mass moves in a horizontal circle of radius 0.80 m on a smooth table, tied to the centre by a string. It makes 2.0 revolutions per second. What is the tension in the string?', ['10 N', '20 N', '63 N', '126 N'], 2, 'ω = 2π × 2.0 = 12.6 rad s⁻¹. T = mrω² = 0.50 × 0.80 × 12.6² = 63 N. 10 N is the speed in m s⁻¹, not a force.'),
            mcq('centripetal-direction', 'A car moves at constant speed round a circular bend. Which statement is correct?', ['Its velocity is constant', 'Its acceleration is zero', 'The resultant force on it points towards the centre of the bend', 'A centrifugal force balances the friction'], 2, 'The direction of the velocity changes, so there is an acceleration towards the centre, caused by a resultant force (friction) towards the centre.'),
            mcq('loop-top-force', 'A ball of mass m moves round the inside of a vertical loop of radius r. At the top its speed is √(2gr). What is the contact force from the track at the top?', ['0', 'mg', '2mg', '3mg'], 1, 'At the top N + mg = mv²/r = m × 2gr/r = 2mg, so N = mg, directed downwards.'),
        ],
        structured: {
            setup: 'A 1200 kg car travels over the top of a hump-backed bridge, which is an arc of radius 20 m.',
            parts: [
                part('Calculate the contact force from the road at the top when the car moves at 8.0 m s⁻¹.', 'mg − N = mv²/r, so N = 1200 × 9.81 − 1200 × 64 ÷ 20.', 'N = 11 772 − 3840 = 7.9 × 10³ N.'),
                part('Calculate the speed at which the car would just lose contact with the road.', 'Contact is lost when N = 0, so mg = mv²/r.', 'v = √(gr) = √(9.81 × 20) = 14.0 m s⁻¹.'),
                part('Explain why the passengers feel lighter at the top of the bridge.', 'Part of their weight provides the centripetal force towards the centre of the arc.', 'So the seat pushes up on them with less force than their weight.'),
            ],
        },
    },
    {
        id: 'gravitational-fields', level,
        title: 'Gravitational fields',
        keywords: 'gravitational field strength Newton law of gravitation potential potential energy orbit geostationary satellite Kepler',
        intro: 'Work with g = GM/r², potential, energy changes and circular orbits.',
        mcq: [
            mcq('planet-g', 'A planet has twice the mass and twice the radius of the Earth. What is the gravitational field strength at its surface?', ['4.9 N kg⁻¹', '9.8 N kg⁻¹', '19.6 N kg⁻¹', '2.5 N kg⁻¹'], 0, 'g = GM/r². Doubling M doubles g, doubling r divides it by 4, so g = 9.81 × 2 ÷ 4 = 4.9 N kg⁻¹.'),
            mcq('satellite-energy', 'How much energy is needed to raise a 1000 kg satellite from the Earth’s surface to a height equal to one Earth radius? (GM = 3.98 × 10¹⁴ N m² kg⁻¹, R = 6.37 × 10⁶ m)', ['3.1 × 10¹⁰ J', '6.2 × 10¹⁰ J', '6.2 × 10⁷ J', '1.6 × 10¹⁰ J'], 0, 'ΔEₚ = GMm(1/R − 1/2R) = GMm/2R = 3.98 × 10¹⁴ × 1000 ÷ (2 × 6.37 × 10⁶) = 3.1 × 10¹⁰ J. mgh with constant g would give double, because g falls with height.'),
            mcq('orbit-period-ratio', 'Satellite Q orbits at four times the orbital radius of satellite P. What is the ratio of the period of Q to the period of P?', ['2', '4', '8', '16'], 2, 'T² ∝ r³, so T ∝ r^1.5 = 4^1.5 = 8.'),
        ],
        structured: {
            setup: 'A satellite moves in a circular orbit around the Earth (mass 5.97 × 10²⁴ kg).',
            parts: [
                part('Show that the orbital speed is v = √(GM/r).', 'The gravitational force provides the centripetal force: GMm/r² = mv²/r.', 'Cancel m and one r to get v² = GM/r.'),
                part('Calculate the speed of a satellite orbiting just above the surface, r = 6.37 × 10⁶ m.', 'v = √(6.67 × 10⁻¹¹ × 5.97 × 10²⁴ ÷ 6.37 × 10⁶).', 'v = 7.9 × 10³ m s⁻¹.'),
                part('State two conditions for a geostationary orbit.', 'The period is 24 hours and the orbit is above the equator.', 'It moves in the same direction as the Earth rotates (west to east).'),
            ],
        },
    },
    {
        id: 'temperature', level,
        title: 'Temperature',
        keywords: 'thermal equilibrium kelvin absolute zero thermocouple thermistor specific heat capacity specific latent heat fusion vaporisation',
        intro: 'Use the kelvin scale, specific heat capacity and specific latent heat.',
        mcq: [
            mcq('mixing-water', '0.20 kg of water at 80 °C is mixed with 0.30 kg of water at 20 °C. No energy is lost. What is the final temperature?', ['44 °C', '50 °C', '56 °C', '32 °C'], 0, 'Energy lost by hot water = energy gained by cold: 0.20 × (80 − θ) = 0.30 × (θ − 20), so θ = 44 °C. 50 °C ignores the different masses.'),
            mcq('melting-time', 'A 100 W heater is placed in 0.050 kg of ice at 0 °C. The specific latent heat of fusion of ice is 3.34 × 10⁵ J kg⁻¹. Assuming all the energy goes to the ice, how long does it take to melt?', ['17 s', '167 s', '334 s', '1670 s'], 1, 't = mL/P = 0.050 × 3.34 × 10⁵ ÷ 100 = 167 s.'),
            mcq('absolute-zero', 'Which statement about absolute zero is correct?', ['It is the temperature at which a substance has minimum internal energy', 'It is the temperature at which water freezes', 'It is −100 °C', 'All substances are gases there'], 0, 'Absolute zero, 0 K or −273.15 °C, is the temperature of minimum internal energy.'),
        ],
        structured: {
            setup: 'A student finds the specific heat capacity of an aluminium block of mass 1.0 kg with a 50 W electrical heater.',
            parts: [
                part('The temperature rises by 15 K in 300 s. Calculate the specific heat capacity.', 'Energy supplied = Pt = 50 × 300 = 15 000 J.', 'c = 15 000 ÷ (1.0 × 15) = 1000 J kg⁻¹ K⁻¹.'),
                part('Explain whether energy losses make this value too high or too low.', 'Some of the 15 000 J heats the surroundings, so the block receives less than this.', 'The calculation assumes all of it heated the block, so the value is too high.'),
                part('Suggest two improvements to the method.', 'Insulate the block (for example with lagging) to reduce energy loss.', 'Start below room temperature and finish the same amount above it, or use a joulemeter to measure the energy directly.'),
            ],
        },
    },
    {
        id: 'ideal-gases', level,
        title: 'Ideal gases',
        keywords: 'ideal gas equation pV = nRT mole Avogadro Boltzmann kinetic theory mean square speed rms pressure molecules',
        intro: 'Use pV = nRT = NkT and link molecular kinetic energy to temperature.',
        mcq: [
            mcq('molecules-per-m3', 'How many molecules are there in 1.0 m³ of an ideal gas at 1.0 × 10⁵ Pa and 273 K?', ['2.7 × 10²⁵', '6.0 × 10²³', '4.4 × 10¹', '2.2 × 10⁻²'], 0, 'N = pV/kT = 1.0 × 10⁵ × 1.0 ÷ (1.38 × 10⁻²³ × 273) = 2.7 × 10²⁵. 44 is the number of moles (approximately), not molecules.'),
            mcq('rms-doubling', 'The thermodynamic temperature of an ideal gas is doubled. By what factor does the root-mean-square speed of its molecules change?', ['√2', '2', '4', '1/√2'], 0, '½m⟨c²⟩ = (3/2)kT, so ⟨c²⟩ ∝ T and c_rms ∝ √T. Doubling T multiplies c_rms by √2.'),
            mcq('kinetic-assumption', 'Which is an assumption of the kinetic theory of an ideal gas?', ['Molecules attract each other strongly', 'The volume of the molecules is negligible compared with the volume of the container', 'Collisions between molecules lose kinetic energy', 'All molecules have the same speed'], 1, 'Other assumptions: elastic collisions, no intermolecular forces except during collisions, random motion and collision time negligible compared with the time between collisions.'),
        ],
        structured: {
            setup: 'A sealed rigid container holds 0.020 m³ of an ideal gas at 27 °C and 1.5 × 10⁵ Pa.',
            parts: [
                part('Calculate the amount of gas in moles.', 'T = 27 + 273 = 300 K.', 'n = pV/RT = 1.5 × 10⁵ × 0.020 ÷ (8.31 × 300) = 1.2 mol.'),
                part('The gas is heated to 127 °C. Calculate the new pressure.', 'At constant volume p/T is constant, with T₂ = 400 K.', 'p₂ = 1.5 × 10⁵ × 400 ÷ 300 = 2.0 × 10⁵ Pa.'),
                part('Explain, in terms of molecules, why the pressure increases.', 'The molecules have a higher mean kinetic energy, so they move faster.', 'They hit the walls more often and with greater change in momentum, so the force per unit area is larger.'),
            ],
        },
    },
    {
        id: 'thermodynamics', level,
        title: 'Thermodynamics',
        keywords: 'internal energy first law of thermodynamics work done pΔV heating p-V graph cycle',
        intro: 'Apply ΔU = q + W with the right signs, and read work from p–V graphs.',
        mcq: [
            mcq('first-law-compression', '200 J of work is done on a gas while it releases 50 J of energy by heating. What is the change in its internal energy?', ['+150 J', '+250 J', '−150 J', '−250 J'], 0, 'ΔU = q + W = (−50) + (+200) = +150 J.'),
            mcq('rigid-container', 'A gas in a rigid container is heated with 120 J. Which row is correct?', ['W = 0, ΔU = +120 J', 'W = +120 J, ΔU = 0', 'W = −120 J, ΔU = 0', 'W = 0, ΔU = 0'], 0, 'The volume cannot change, so no work is done and all the energy supplied increases the internal energy.'),
            mcq('cycle-energy', 'A gas is taken round a closed cycle on a p–V graph and returns to its starting state. Which statement is correct?', ['The change in internal energy over the cycle is zero', 'No work is done over the cycle', 'No heat is exchanged over the cycle', 'The temperature is constant throughout'], 0, 'Internal energy depends only on the state, so ΔU = 0 for the cycle. The net work is the area enclosed by the loop.'),
        ],
        structured: {
            setup: 'An ideal gas is heated at a constant pressure of 1.0 × 10⁵ Pa. Its volume rises from 2.0 × 10⁻³ m³ to 5.0 × 10⁻³ m³ and 500 J of energy is supplied by heating.',
            parts: [
                part('Calculate the work done on the gas.', 'Work done by the gas = pΔV = 1.0 × 10⁵ × 3.0 × 10⁻³ = 300 J.', 'Work done on the gas W = −300 J.'),
                part('Calculate the change in internal energy.', 'ΔU = q + W = 500 + (−300).', 'ΔU = +200 J.'),
                part('State and explain what happens to the temperature of the gas.', 'The internal energy of an ideal gas is the kinetic energy of its molecules.', 'It increases, so the temperature rises.'),
            ],
        },
    },
    {
        id: 'oscillations', level,
        title: 'Oscillations',
        keywords: 'simple harmonic motion SHM angular frequency amplitude period displacement velocity acceleration energy damping critical resonance forced oscillation',
        intro: 'Use a = −ω²x and the SHM equations, energy, damping and resonance.',
        mcq: [
            mcq('spring-period', 'A 0.10 kg mass oscillates on a spring of stiffness 40 N m⁻¹. What is the period?', ['0.31 s', '3.2 s', '0.05 s', '1.6 s'], 0, 'ω = √(k/m) = √400 = 20 rad s⁻¹, so T = 2π/ω = 0.31 s. 3.2 is the frequency in Hz.'),
            mcq('shm-max-acceleration', 'An object performs SHM with frequency 2.0 Hz and amplitude 0.050 m. What is its maximum acceleration?', ['0.20 m s⁻²', '0.63 m s⁻²', '7.9 m s⁻²', '0.79 m s⁻²'], 2, 'ω = 2π × 2.0 = 12.6 rad s⁻¹. a_max = ω²x₀ = 158 × 0.050 = 7.9 m s⁻². 0.63 m s⁻¹ is the maximum speed.'),
            mcq('shm-phase', 'In simple harmonic motion, what is the phase relationship between acceleration and displacement?', ['In phase', 'Acceleration leads by π/2', 'In antiphase (π out of phase)', 'Acceleration lags by π/2'], 2, 'a = −ω²x, so acceleration is always opposite in direction to displacement.'),
        ],
        structured: {
            setup: 'A 0.20 kg mass on a spring oscillates with simple harmonic motion of period 0.50 s and amplitude 0.040 m.',
            parts: [
                part('Calculate the maximum speed.', 'ω = 2π ÷ 0.50 = 12.6 rad s⁻¹.', 'v₀ = ωx₀ = 12.6 × 0.040 = 0.503 m s⁻¹.'),
                part('Calculate the total energy of the oscillation.', 'E = ½mv₀².', 'E = 0.5 × 0.20 × 0.503² = 0.025 J.'),
                part('The oscillation is now lightly damped. Describe how the displacement–time graph changes.', 'The period stays (almost) the same.', 'The amplitude decreases gradually (exponentially) with time.'),
            ],
        },
    },
    {
        id: 'electric-fields', level,
        title: 'Electric fields',
        keywords: 'electric field strength Coulomb law point charge uniform field parallel plates potential potential energy electron deflection',
        intro: 'Use uniform and radial electric fields, potential and the motion of charges.',
        mcq: [
            mcq('coulomb-force', 'Two charges of +1.0 µC are 0.30 m apart in a vacuum. What is the force between them?', ['0.10 N attraction', '0.10 N repulsion', '0.030 N repulsion', '1.0 N repulsion'], 1, 'F = Qq/(4πε₀r²) = (1.0 × 10⁻⁶)² ÷ (4π × 8.85 × 10⁻¹² × 0.090) = 0.10 N. Like charges repel.'),
            mcq('proton-speed', 'A proton (mass 1.67 × 10⁻²⁷ kg) is accelerated from rest through 1000 V. What is its final speed?', ['4.4 × 10⁵ m s⁻¹', '1.9 × 10⁷ m s⁻¹', '1.9 × 10¹¹ m s⁻¹', '6.2 × 10³ m s⁻¹'], 0, '½mv² = eV gives v = √(2 × 1.60 × 10⁻¹⁹ × 1000 ÷ 1.67 × 10⁻²⁷) = 4.4 × 10⁵ m s⁻¹. 1.9 × 10⁷ m s⁻¹ would be an electron.'),
            mcq('field-potential-gradient', 'How is electric field strength related to potential?', ['E equals the potential', 'E is the negative of the potential gradient', 'E is the area under a potential–distance graph', 'E is independent of potential'], 1, 'E = −dV/dx: the field points in the direction in which potential decreases fastest.'),
        ],
        structured: {
            setup: 'Two parallel plates 4.0 mm apart have a potential difference of 2000 V. An electron enters midway between them, moving parallel to the plates.',
            parts: [
                part('Calculate the force on the electron.', 'E = V/d = 2000 ÷ 4.0 × 10⁻³ = 5.0 × 10⁵ V m⁻¹.', 'F = eE = 1.60 × 10⁻¹⁹ × 5.0 × 10⁵ = 8.0 × 10⁻¹⁴ N.'),
                part('Describe and explain the path of the electron between the plates.', 'The force is constant and towards the positive plate, while the velocity along the plates is unchanged.', 'So the path is a parabola curving towards the positive plate.'),
                part('State how the path changes if the electron enters with a greater speed.', 'It spends less time between the plates.', 'So it is deflected less.'),
            ],
        },
    },
    {
        id: 'capacitance', level,
        title: 'Capacitance',
        keywords: 'capacitor capacitance farad series parallel energy stored ½CV² discharge time constant RC exponential',
        intro: 'Combine capacitors, find stored energy and use exponential discharge.',
        mcq: [
            mcq('discharge-voltage', 'A 100 µF capacitor charged to 9.0 V discharges through a 10 kΩ resistor. What is the p.d. after 2.0 s?', ['1.2 V', '3.3 V', '4.5 V', '7.4 V'], 0, 'τ = RC = 1.0 s. V = 9.0e^(−2.0) = 1.2 V. 3.3 V is the value after one time constant.'),
            mcq('energy-doubling', 'The p.d. across a capacitor is doubled. By what factor does the energy stored change?', ['2', '4', '½', '√2'], 1, 'W = ½CV², so doubling V multiplies the energy by 4.'),
            mcq('series-capacitors', 'Three 6.0 µF capacitors are connected in series. What is the combined capacitance?', ['18 µF', '6.0 µF', '2.0 µF', '0.50 µF'], 2, '1/C = 3 × 1/6.0, so C = 2.0 µF. 18 µF is the parallel value.'),
        ],
        structured: {
            setup: 'A 470 µF capacitor is charged to 12 V and then discharged through a 100 kΩ resistor.',
            parts: [
                part('Calculate the energy stored at 12 V.', 'W = ½CV².', 'W = 0.5 × 470 × 10⁻⁶ × 12² = 0.034 J.'),
                part('Calculate the time constant and the time for the p.d. to halve.', 'τ = RC = 470 × 10⁻⁶ × 1.0 × 10⁵ = 47 s.', 't = τ ln 2 = 33 s.'),
                part('Explain why the current falls during discharge.', 'As charge leaves the capacitor, the p.d. across it falls.', 'The current through the resistor is V/R, so it falls too, in proportion to the charge remaining.'),
            ],
        },
    },
    {
        id: 'magnetic-fields', level,
        title: 'Magnetic fields',
        keywords: 'magnetic flux density tesla force on conductor BIL force on charge BQv circular path Hall voltage velocity selector Faraday Lenz induction flux linkage',
        intro: 'Find forces on currents and moving charges, and use Faraday’s and Lenz’s laws.',
        mcq: [
            mcq('proton-radius', 'A proton (mass 1.67 × 10⁻²⁷ kg) moves at 3.0 × 10⁶ m s⁻¹ at right angles to a 0.50 T field. What is the radius of its path?', ['0.063 m', '0.63 m', '6.3 m', '0.0063 m'], 0, 'r = mv/(BQ) = 1.67 × 10⁻²⁷ × 3.0 × 10⁶ ÷ (0.50 × 1.60 × 10⁻¹⁹) = 0.063 m.'),
            mcq('angled-wire', 'A 0.10 m wire carrying 2.0 A lies at 30° to a 0.50 T magnetic field. What is the force on it?', ['0.050 N', '0.087 N', '0.10 N', '0.025 N'], 0, 'F = BIL sin θ = 0.50 × 2.0 × 0.10 × sin 30° = 0.050 N.'),
            mcq('moving-rod-emf', 'A 0.20 m metal rod moves at 5.0 m s⁻¹ at right angles to a 0.40 T field. What e.m.f. is induced across its ends?', ['0.40 V', '4.0 V', '0.10 V', '2.0 V'], 0, 'ε = BLv = 0.40 × 0.20 × 5.0 = 0.40 V: the rate at which it sweeps out flux.'),
        ],
        structured: {
            setup: 'A 200-turn coil of area 4.0 × 10⁻⁴ m² lies at right angles to a uniform 0.50 T field. It is pulled out of the field in 0.10 s.',
            parts: [
                part('Calculate the initial flux linkage.', 'Φ = BA = 0.50 × 4.0 × 10⁻⁴ = 2.0 × 10⁻⁴ Wb.', 'Flux linkage NΦ = 200 × 2.0 × 10⁻⁴ = 0.040 Wb.'),
                part('Calculate the average induced e.m.f.', 'ε = change in flux linkage ÷ time.', 'ε = 0.040 ÷ 0.10 = 0.40 V.'),
                part('Use Lenz’s law to explain why a force is needed to pull the coil out.', 'The induced current flows in a direction that opposes the change in flux.', 'Its magnetic force opposes the motion, so work must be done, which becomes electrical energy.'),
            ],
        },
    },
    {
        id: 'alternating-currents', level,
        title: 'Alternating currents',
        keywords: 'alternating current sinusoidal peak rms root mean square mean power rectification half-wave full-wave bridge diode smoothing capacitor ripple',
        intro: 'Use peak and r.m.s. values, mean power, rectification and smoothing.',
        mcq: [
            mcq('ac-mean-power', 'A sinusoidal current of peak value 2.0 A passes through a 50 Ω resistor. What is the mean power?', ['50 W', '100 W', '141 W', '200 W'], 1, 'P = ½I₀²R = 0.5 × 4.0 × 50 = 100 W. 200 W is the peak power.'),
            mcq('rms-definition', 'Which describes the r.m.s. value of an alternating current?', ['The average current over one cycle', 'The steady direct current that would give the same mean power in a resistor', 'The peak current divided by 2', 'The current at the instant the voltage is zero'], 1, 'For a sinusoid it equals I₀/√2. The average over a full cycle is zero.'),
            mcq('smoothing-ripple', 'How can the ripple on a smoothed rectified output be reduced?', ['Use a capacitor of larger capacitance', 'Use a smaller load resistance', 'Use one diode instead of four', 'Lower the supply frequency'], 0, 'A larger RC means the capacitor discharges more slowly between peaks.'),
        ],
        structured: {
            setup: 'A 46 Ω heater is connected to a 230 V r.m.s., 50 Hz supply.',
            parts: [
                part('Calculate the peak voltage and the r.m.s. current.', 'V₀ = √2 × 230 = 325 V.', 'I_rms = 230 ÷ 46 = 5.0 A.'),
                part('Calculate the mean power and the peak power.', 'Mean power = I_rms V_rms = 1150 W.', 'Peak power = I₀V₀ = 2 × 1150 = 2300 W.'),
                part('State the time between successive peaks of power.', 'The power peaks twice each cycle.', 'Time = 1 ÷ (2 × 50) = 0.010 s.'),
            ],
        },
    },
    {
        id: 'quantum-physics', level,
        title: 'Quantum physics',
        keywords: 'photon energy hf photoelectric effect work function threshold frequency electronvolt de Broglie wavelength electron diffraction energy levels emission absorption spectra',
        intro: 'Use photon energy, the photoelectric equation, de Broglie wavelengths and energy levels.',
        mcq: [
            mcq('threshold-wavelength', 'A metal has a work function of 4.5 eV. What is the longest wavelength of light that releases electrons?', ['276 nm', '442 nm', '552 nm', '138 nm'], 0, 'λ₀ = hc/Φ = 6.63 × 10⁻³⁴ × 3.00 × 10⁸ ÷ (4.5 × 1.60 × 10⁻¹⁹) = 2.76 × 10⁻⁷ m.'),
            mcq('laser-photons', 'A 1.0 mW laser emits light of wavelength 633 nm. About how many photons does it emit each second?', ['3.2 × 10¹⁵', '3.2 × 10¹²', '3.1 × 10⁻¹⁹', '1.6 × 10¹⁹'], 0, 'Photon energy = hc/λ = 3.14 × 10⁻¹⁹ J. Number per second = 1.0 × 10⁻³ ÷ 3.14 × 10⁻¹⁹ = 3.2 × 10¹⁵.'),
            mcq('intensity-photoelectric', 'The intensity of light on a photoelectric surface is doubled, with frequency unchanged and above threshold. What happens?', ['The maximum kinetic energy doubles', 'The number of electrons emitted per second doubles', 'The work function halves', 'Nothing changes'], 1, 'More photons arrive per second, so more electrons are emitted. Each photon still has the same energy, so the maximum kinetic energy is unchanged.'),
        ],
        structured: {
            setup: 'Light of wavelength 400 nm falls on a metal surface with work function 2.3 eV.',
            parts: [
                part('Calculate the photon energy in eV.', 'E = hc/λ = 6.63 × 10⁻³⁴ × 3.00 × 10⁸ ÷ 400 × 10⁻⁹ = 4.97 × 10⁻¹⁹ J.', 'E = 4.97 × 10⁻¹⁹ ÷ 1.60 × 10⁻¹⁹ = 3.11 eV.'),
                part('Calculate the maximum kinetic energy of the emitted electrons.', 'Eₖ(max) = hf − Φ = 3.11 − 2.3.', 'Eₖ(max) = 0.81 eV (1.3 × 10⁻¹⁹ J).'),
                part('Explain why a wave model cannot explain the threshold frequency.', 'In a wave model, energy arrives continuously, so very intense light of any frequency should eventually release electrons.', 'Emission depends on frequency because each electron absorbs the energy hf of one photon.'),
            ],
        },
    },
    {
        id: 'nuclear-physics', level,
        title: 'Nuclear physics',
        keywords: 'mass defect binding energy per nucleon E = mc² fission fusion radioactive decay activity decay constant half-life exponential',
        intro: 'Find binding energies and use A = λN, N = N₀e^(−λt) and half-life.',
        mcq: [
            mcq('time-to-ten-percent', 'A nuclide has a half-life of 5.0 hours. How long does it take for its activity to fall to 10% of the starting value?', ['16.6 h', '25 h', '50 h', '10 h'], 0, 'e^(−λt) = 0.10 gives t = ln 10/λ = (ln 10/ln 2) × t½ = 3.32 × 5.0 = 16.6 h.'),
            mcq('random-decay', 'What does it mean to say radioactive decay is random?', ['It is not possible to predict when a particular nucleus will decay', 'It is affected by temperature', 'Every nucleus decays after one half-life', 'The count rate never changes'], 0, 'Each nucleus has a constant probability per unit time of decaying. Spontaneous means it is not affected by external conditions.'),
            mcq('energy-release', 'Why does the fission of uranium-235 release energy?', ['The products have a higher binding energy per nucleon than uranium-235', 'The products have more mass than uranium-235', 'Neutrons are converted into protons', 'The products have a lower binding energy per nucleon'], 0, 'The medium-mass products are nearer the peak of the binding energy curve. The mass of the products is less than that of the reactants.'),
        ],
        structured: {
            setup: 'A radioactive source contains 1.0 × 10²⁰ nuclei of a nuclide with half-life 8.0 days.',
            parts: [
                part('Calculate the decay constant in s⁻¹.', 'λ = ln 2 ÷ t½, with t½ = 8.0 × 86 400 s.', 'λ = 1.0 × 10⁻⁶ s⁻¹.'),
                part('Calculate the initial activity.', 'A = λN.', 'A = 1.0 × 10⁻⁶ × 1.0 × 10²⁰ = 1.0 × 10¹⁴ Bq.'),
                part('Calculate the number of nuclei left after 24 days.', '24 days is three half-lives.', 'N = 1.0 × 10²⁰ ÷ 8 = 1.25 × 10¹⁹.'),
            ],
        },
    },
    {
        id: 'medical-physics', level,
        title: 'Medical physics',
        keywords: 'ultrasound piezoelectric acoustic impedance reflection coefficient gel X-ray attenuation coefficient half-value thickness CT scan PET positron annihilation tracer',
        intro: 'Use acoustic impedance, X-ray attenuation and the physics of PET scans.',
        mcq: [
            mcq('muscle-bone-reflection', 'Muscle has acoustic impedance 1.7 × 10⁶ kg m⁻² s⁻¹ and bone 7.8 × 10⁶ kg m⁻² s⁻¹. What fraction of ultrasound intensity is reflected at the boundary?', ['0.41', '0.64', '0.22', '0.82'], 0, '(7.8 − 1.7)² ÷ (7.8 + 1.7)² = 6.1² ÷ 9.5² = 0.41. 0.64 forgets to square the ratio.'),
            mcq('half-value-thickness', 'A material has a linear attenuation coefficient of 0.693 cm⁻¹ for an X-ray beam. What is its half-value thickness?', ['1.0 cm', '0.69 cm', '0.50 cm', '1.4 cm'], 0, 'x½ = ln 2/μ = 0.693 ÷ 0.693 = 1.0 cm.'),
            mcq('pet-photons', 'In a PET scan, what is detected?', ['Two gamma photons travelling in opposite directions from a positron–electron annihilation', 'Positrons emitted from the body', 'Ultrasound echoes', 'X-rays that pass through the body'], 0, 'Each photon has energy mₑc² = 0.511 MeV. Detecting the pair at the same time locates the annihilation along a line.'),
        ],
        structured: {
            setup: 'An X-ray beam passes through 3.0 cm of soft tissue, which has a linear attenuation coefficient of 0.50 cm⁻¹.',
            parts: [
                part('Calculate the fraction of the intensity transmitted.', 'I/I₀ = e^(−μx) = e^(−0.50 × 3.0).', 'I/I₀ = e^(−1.5) = 0.22.'),
                part('Calculate the half-value thickness.', 'x½ = ln 2 ÷ μ.', 'x½ = 0.693 ÷ 0.50 = 1.4 cm.'),
                part('Explain why bone appears clearly on an X-ray image of a limb.', 'Bone has a much larger attenuation coefficient than soft tissue.', 'So much less X-ray intensity reaches the detector behind bone, giving high contrast.'),
            ],
        },
    },
    {
        id: 'astronomy-cosmology', level,
        title: 'Astronomy and cosmology',
        keywords: 'luminosity radiant flux intensity standard candle Wien displacement law Stefan-Boltzmann stellar radius redshift Hubble law expanding universe Big Bang',
        intro: 'Use luminosity, flux, Wien’s and Stefan’s laws, redshift and Hubble’s law.',
        mcq: [
            mcq('wien-hot-star', 'A star has a surface temperature of 10 000 K. At what wavelength is its emission greatest?', ['290 nm', '580 nm', '2.9 µm', '29 nm'], 0, 'λ_max = 2.9 × 10⁻³ ÷ 10 000 = 2.9 × 10⁻⁷ m = 290 nm, in the ultraviolet.'),
            mcq('luminosity-radius', 'Star X has twice the radius and the same surface temperature as star Y. What is the ratio of the luminosity of X to that of Y?', ['2', '4', '8', '16'], 1, 'L = 4πσr²T⁴, so with T the same, L ∝ r² and the ratio is 2² = 4.'),
            mcq('redshift-speed', 'A spectral line shows a fractional redshift Δλ/λ = 0.0030. What is the recession speed of the galaxy?', ['9.0 × 10⁵ m s⁻¹', '9.0 × 10⁸ m s⁻¹', '1.0 × 10⁸ m s⁻¹', '3.0 × 10³ m s⁻¹'], 0, 'v ≈ (Δλ/λ)c = 0.0030 × 3.00 × 10⁸ = 9.0 × 10⁵ m s⁻¹.'),
        ],
        structured: {
            setup: 'A hydrogen line emitted at 656.3 nm is observed at 663.0 nm in light from a distant galaxy. Take H₀ = 70 km s⁻¹ Mpc⁻¹.',
            parts: [
                part('Calculate the recession speed of the galaxy.', 'Δλ/λ = 6.7 ÷ 656.3 = 0.0102.', 'v = 0.0102 × 3.00 × 10⁸ = 3.1 × 10⁶ m s⁻¹.'),
                part('Calculate the distance to the galaxy.', 'd = v/H₀ with v = 3060 km s⁻¹.', 'd = 3060 ÷ 70 = 44 Mpc.'),
                part('Explain how observations like this support the Big Bang theory.', 'Galaxies are receding with speeds proportional to distance, so the Universe is expanding.', 'Running the expansion back means the Universe was once very small, dense and hot.'),
            ],
        },
    },
];
