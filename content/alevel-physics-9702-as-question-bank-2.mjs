// Extra exam-style questions for Cambridge 9702 Physics AS units 1 to 11. Each unit had 28
// questions; these six per unit target syllabus points the existing set covers lightly
// (uncertainty in derived quantities, stopping distances, two-dimensional momentum, safety
// factors, measuring the speed of sound, loading of potential dividers, β⁺ decay in quarks).
// Numbers were recomputed (g = 9.81 m s⁻², c = 3.00 × 10⁸ m s⁻¹, e = 1.60 × 10⁻¹⁹ C).
const unit = (slug, ord, name, questions) => ({ id: `unit_alp_${slug}`, ord, slug, name, questions, cards: [] });

export const PHYSICS_9702_AS_QUESTION_BANK_2_PACK = {
    subjectId: 'sub_alevel_phys',
    idPrefix: 'focused-9702as-bank2',
    questionsOnly: true,
    summary: 'Cambridge 9702 Physics AS units 1 to 11: six more exam-style questions per unit on syllabus points the existing set covers lightly.',
    units: [
        unit('quantities', 1, '1. Physical quantities and units', [
            ['A wire has R = 5.2 ± 0.1 Ω, diameter 0.50 ± 0.01 mm and length 1.00 ± 0.01 m. Find its resistivity ρ = RA/L with its absolute uncertainty.', 'A = π(0.25 × 10⁻³)² = 1.96 × 10⁻⁷ m², so ρ = 5.2 × 1.96 × 10⁻⁷ ÷ 1.00 = 1.02 × 10⁻⁶ Ω m. Percentage uncertainty = 1.9% + 2 × 2.0% + 1.0% = 6.9%, so ρ = (1.02 ± 0.07) × 10⁻⁶ Ω m.'],
            ['Find (52.3 ± 0.2) cm − (48.1 ± 0.2) cm with its percentage uncertainty, and explain the problem it shows.', 'Difference = 4.2 ± 0.4 cm: absolute uncertainties add when subtracting. That is 9.5%, although each reading is only about 0.4% uncertain; subtracting two close values gives a large percentage uncertainty.'],
            ['Express the Young modulus unit, the pascal, in SI base units.', 'Pa = N m⁻² = kg m s⁻² × m⁻² = kg m⁻¹ s⁻².'],
            ['Write 0.000 045 A, 3 600 000 J and 2.5 × 10⁻¹⁰ m using suitable prefixes.', '45 μA, 3.6 MJ and 0.25 nm.'],
            ['An aircraft heads north at 200 m s⁻¹ relative to the air in a wind blowing towards the east at 50 m s⁻¹. Find its resultant velocity.', 'Speed = √(200² + 50²) = 206 m s⁻¹; direction tan⁻¹(50 ÷ 200) = 14° east of north.'],
            ['Why is the diameter of a wire measured several times, at different places and orientations, with a micrometer?', 'The wire may not be uniform or exactly circular, so averaging the readings gives a better mean value and reduces the effect of random errors. The micrometer should also be checked for zero error first.'],
        ]),
        unit('kinematics', 2, '2. Kinematics', [
            ['A driver travelling at 20 m s⁻¹ has a reaction time of 0.70 s and then brakes at 6.0 m s⁻². Find the stopping distance.', 'Thinking distance = 20 × 0.70 = 14 m. Braking distance = v²/2a = 400 ÷ 12 = 33 m. Stopping distance = 47 m.'],
            ['A ball dropped from 1.8 m rebounds to 1.25 m. Find its speed just before and just after the bounce.', 'Before: v = √(2gh) = √(2 × 9.81 × 1.8) = 5.9 m s⁻¹ downwards. After: √(2 × 9.81 × 1.25) = 5.0 m s⁻¹ upwards.'],
            ['How can g be found from a graph of distance fallen s against t² for an object dropped from rest?', 's = ½gt², so the graph is a straight line through the origin with gradient g/2; g = 2 × gradient. A non-zero intercept would show a systematic error, such as a delay in starting the timer.'],
            ['Two cars 900 m apart drive towards each other at 20 m s⁻¹ and 25 m s⁻¹. When and where do they meet?', 'They close at 45 m s⁻¹, so they meet after 900 ÷ 45 = 20 s, when the first car has gone 20 × 20 = 400 m.'],
            ['Sketch and describe the acceleration–time graph of a ball thrown upwards and caught at the same height, ignoring air resistance.', 'A horizontal line at a = −9.81 m s⁻² (taking upwards as positive) for the whole flight, including the top, where the velocity is momentarily zero but the acceleration is still g downwards.'],
            ['Why does air resistance make the best launch angle for maximum range less than 45°?', 'Air resistance reduces the horizontal velocity throughout the flight, and higher trajectories spend longer in the air, so they lose more range. A lower, faster trajectory travels further.'],
        ]),
        unit('dynamics', 3, '3. Dynamics', [
            ['A 2.0 kg object at rest explodes into a 0.50 kg piece moving at 12 m s⁻¹ and a 1.5 kg piece. Find the speed of the 1.5 kg piece and the kinetic energy released.', 'Momentum stays zero: 1.5v = 0.50 × 12, so v = 4.0 m s⁻¹ in the opposite direction. KE = ½ × 0.50 × 12² + ½ × 1.5 × 4.0² = 36 + 12 = 48 J.'],
            ['A 2.0 kg puck moving east at 3.0 m s⁻¹ hits a stationary 1.0 kg puck. Afterwards the 2.0 kg puck moves north at 1.5 m s⁻¹. Find the velocity of the 1.0 kg puck.', 'East: 2.0 × 3.0 = 1.0 × vₓ, so vₓ = 6.0 m s⁻¹. North: 0 = 2.0 × 1.5 + 1.0 × v_y, so v_y = −3.0 m s⁻¹. Speed = √(6.0² + 3.0²) = 6.7 m s⁻¹ at 27° south of east.'],
            ['A 0.010 kg sphere falls through air with drag F = kv², where k = 2.5 × 10⁻⁴ kg m⁻¹. Find its terminal velocity.', 'At terminal velocity drag equals weight: kv² = mg, so v = √(mg/k) = √(0.010 × 9.81 ÷ 2.5 × 10⁻⁴) = 20 m s⁻¹.'],
            ['A force of 200 N acts for 0.050 s on a 0.40 kg ball at rest. Find the impulse and the final speed.', 'Impulse = FΔt = 200 × 0.050 = 10 N s = Δp. v = 10 ÷ 0.40 = 25 m s⁻¹.'],
            ['Distinguish between mass and weight, and find the weight of a 70 kg astronaut on the Moon (g = 1.62 N kg⁻¹).', 'Mass is the property of a body that resists changes in motion, measured in kg, and is the same everywhere. Weight is the gravitational force on it, W = mg, in newtons. On the Moon W = 70 × 1.62 = 113 N.'],
            ['State Newton\'s first law and explain what it says about a car moving at constant velocity.', 'A body stays at rest or moves with constant velocity unless a resultant force acts on it. So the resultant force on the car is zero: the driving force balances friction and air resistance.'],
        ]),
        unit('forces', 4, '4. Forces, density and pressure', [
            ['A 3.0 kg block rests on a rough slope at 25° to the horizontal. Find the friction force and the normal contact force.', 'Friction balances the component of weight down the slope: mg sin 25° = 3.0 × 9.81 × 0.423 = 12 N. Normal force = mg cos 25° = 27 N.'],
            ['A 50 N picture hangs from two strings, each at 30° to the horizontal. Find the tension in each string.', 'The vertical components balance the weight: 2T sin 30° = 50, so T = 50 N.'],
            ['Derive Δp = ρgΔh for the pressure difference in a liquid.', 'A column of liquid of height Δh and area A has volume AΔh, mass ρAΔh and weight ρAΔhg. Pressure = force ÷ area = ρAΔhg ÷ A = ρgΔh.'],
            ['A 120 g block of alloy displaces 15 cm³ of water when submerged. Find its density in kg m⁻³.', 'Its volume equals the water displaced, 15 cm³. ρ = 120 ÷ 15 = 8.0 g cm⁻³ = 8.0 × 10³ kg m⁻³.'],
            ['A balloon of volume 0.010 m³ is filled with helium (0.18 kg m⁻³) in air (1.29 kg m⁻³). Ignoring the rubber, find the resultant upward force.', 'Upthrust − weight of helium = (1.29 − 0.18) × 0.010 × 9.81 = 0.11 N upwards.'],
            ['Define the centre of gravity, and explain how to find it for a flat irregular card.', 'The point through which the whole weight of the body appears to act. Hang the card from a point with a plumb line and mark the vertical line; repeat from a second point. The centre of gravity is where the lines cross.'],
        ]),
        unit('energy', 5, '5. Work, energy and power', [
            ['A motor takes 500 W and lifts a 40 kg load at a steady 0.90 m s⁻¹. Find its efficiency.', 'Useful power = mgv = 40 × 9.81 × 0.90 = 353 W. Efficiency = 353 ÷ 500 × 100 = 71%.'],
            ['A 2.0 kg block slides 5.0 m from rest down a slope at 30° against a friction force of 4.0 N. Find its speed at the bottom.', 'Loss of GPE = mgh = 2.0 × 9.81 × 2.5 = 49 J. Work against friction = 4.0 × 5.0 = 20 J. KE = 29 J, so v = √(2 × 29 ÷ 2.0) = 5.4 m s⁻¹.'],
            ['A pendulum bob is released from 0.20 m above its lowest point. Find its speed at the bottom, ignoring air resistance.', 'mgh = ½mv², so v = √(2gh) = √(2 × 9.81 × 0.20) = 2.0 m s⁻¹; the mass cancels.'],
            ['A 2.0 kW heater runs for 3.0 hours. Find the energy used in kW h and in joules.', 'E = Pt = 2.0 × 3.0 = 6.0 kW h = 6.0 × 3.6 × 10⁶ = 2.2 × 10⁷ J.'],
            ['Why is no work done on a bag carried horizontally at constant velocity?', 'The force from the arm is vertical, balancing the weight, while the displacement is horizontal. Work = Fs cos θ with θ = 90°, so it is zero.'],
            ['Define power and the watt.', 'Power is the rate of doing work (or transferring energy). One watt is a rate of one joule per second.'],
        ]),
        unit('deformation', 6, '6. Deformation of solids', [
            ['A steel cable of ultimate tensile stress 4.0 × 10⁸ Pa must hold 2.0 × 10⁴ N with a safety factor of 4. Find its minimum diameter.', 'Allowed stress = 4.0 × 10⁸ ÷ 4 = 1.0 × 10⁸ Pa. A = F/σ = 2.0 × 10⁻⁴ m². d = √(4A/π) = 0.016 m (16 mm).'],
            ['Springs of 150 N m⁻¹ and 300 N m⁻¹ are joined in parallel. Find the combined spring constant and the extension under 90 N.', 'In parallel the constants add: k = 450 N m⁻¹. x = F/k = 90 ÷ 450 = 0.20 m.'],
            ['A 2.0 m copper wire (E = 1.2 × 10¹¹ Pa) of diameter 1.0 mm carries 40 N. Find its extension.', 'A = π(0.50 × 10⁻³)² = 7.85 × 10⁻⁷ m²; stress = 5.1 × 10⁷ Pa; strain = 4.2 × 10⁻⁴; ΔL = 4.2 × 10⁻⁴ × 2.0 = 8.5 × 10⁻⁴ m (0.85 mm).'],
            ['How is the elastic potential energy found from a force–extension graph that is not a straight line?', 'It is the area under the graph up to that extension, found by counting squares (or splitting it into strips) and multiplying by the energy each square represents.'],
            ['Compare the stress–strain graphs of copper and rubber.', 'Copper is linear up to the limit of proportionality, then yields and deforms plastically, with a large extension before breaking. Rubber is non-linear from the start, stretches to many times its length, and returns to its shape, but the unloading curve lies below the loading curve.'],
            ['What does the area between the loading and unloading curves of rubber represent?', 'The energy dissipated as internal energy (heating) in the rubber in one cycle of stretching and relaxing.'],
        ]),
        unit('waves', 7, '7. Waves', [
            ['Find the frequency of X-rays of wavelength 1.0 × 10⁻¹⁰ m and of microwaves of wavelength 3.0 cm.', 'f = c/λ: X-rays 3.0 × 10⁸ ÷ 1.0 × 10⁻¹⁰ = 3.0 × 10¹⁸ Hz; microwaves 3.0 × 10⁸ ÷ 0.030 = 1.0 × 10¹⁰ Hz.'],
            ['Describe how the speed of sound can be measured with a signal generator, a loudspeaker, two microphones and an oscilloscope.', 'Display both microphone signals. Start with the traces in phase, then move one microphone away until they are in phase again; that distance is one wavelength (measure over several wavelengths for accuracy). Read f from the signal generator or time-base, and v = fλ.'],
            ['What does a displacement–distance graph of a wave show, compared with a displacement–time graph?', 'Displacement–distance is a snapshot of all the particles at one instant; the repeat length is the wavelength. Displacement–time shows one particle over time; the repeat time is the period.'],
            ['Does a wave of larger amplitude travel faster? Explain.', 'No. The speed depends on the medium, for example the tension and mass per unit length of a string. A larger amplitude carries more energy (intensity ∝ amplitude²) at the same speed.'],
            ['Define the intensity of a wave and state its unit.', 'The power transmitted per unit area at right angles to the direction of travel, measured in W m⁻².'],
            ['A sound wave of frequency 2.0 kHz travels in water at 1500 m s⁻¹. Find its wavelength, and what happens to f and λ when it passes into air.', 'λ = v/f = 1500 ÷ 2000 = 0.75 m. The frequency stays 2.0 kHz; in air the speed falls to about 340 m s⁻¹, so λ falls to about 0.17 m.'],
        ]),
        unit('superposition', 8, '8. Superposition', [
            ['A point is 5.2 m from one source and 4.6 m from another coherent source in phase, of wavelength 0.20 m. Is there a maximum or minimum there?', 'Path difference = 0.60 m = 3λ, a whole number of wavelengths, so the waves arrive in phase: a maximum.'],
            ['The angle between the two first-order lines on either side of the centre is 30.0° for a grating with 400 lines per mm. Find the wavelength.', 'θ = 15.0° for one first-order line; d = 1 ÷ 400 000 = 2.5 × 10⁻⁶ m. λ = d sin θ = 2.5 × 10⁻⁶ × sin 15° = 6.5 × 10⁻⁷ m (650 nm).'],
            ['Nodes on a vibrating string are 0.25 m apart at 120 Hz. Find the wave speed on the string.', 'Adjacent nodes are λ/2 apart, so λ = 0.50 m; v = fλ = 120 × 0.50 = 60 m s⁻¹.'],
            ['Microwaves reflected from a metal plate form a stationary wave with nodes 1.4 cm apart. Find their frequency.', 'λ = 2 × 1.4 = 2.8 cm; f = c/λ = 3.00 × 10⁸ ÷ 0.028 = 1.1 × 10¹⁰ Hz.'],
            ['How does the width of a gap affect the diffraction of waves passing through it?', 'Diffraction is most noticeable when the gap is about the same size as the wavelength. A gap much wider than the wavelength gives little spreading.'],
            ['State the conditions needed to observe a stable two-source interference pattern.', 'The sources must be coherent (constant phase difference), so of the same frequency, with similar amplitudes so minima are clear; for light, the slits must be narrow and close together so the beams overlap.'],
        ]),
        unit('electricity', 9, '9. Electricity', [
            ['A 60 W lamp works on 230 V. Find its resistance when lit and the charge through it in one minute.', 'R = V²/P = 230² ÷ 60 = 880 Ω. I = P/V = 0.26 A, so Q = It = 0.26 × 60 = 16 C.'],
            ['A phone battery is rated 3.7 V and 4000 mA h. Find the charge and energy it stores.', 'Q = 4.0 A × 3600 s = 1.44 × 10⁴ C. E = QV = 1.44 × 10⁴ × 3.7 = 5.3 × 10⁴ J.'],
            ['How can the resistivity of a wire be found from a graph of resistance against length?', 'R = ρL/A, so the graph is a straight line through the origin with gradient ρ/A. Measure the diameter with a micrometer to find A, then ρ = gradient × A.'],
            ['State Ohm\'s law and the condition under which it applies.', 'The current in a metallic conductor is proportional to the potential difference across it, provided the temperature and other physical conditions stay constant.'],
            ['What carries the current in a metal and in an electrolyte?', 'In a metal, free (delocalised) electrons. In an electrolyte, positive and negative ions moving in opposite directions.'],
            ['Define potential difference and the volt.', 'The p.d. between two points is the energy transferred from electrical to other forms per unit charge passing between them. One volt is one joule per coulomb.'],
        ]),
        unit('circuits', 10, '10. D.C. circuits', [
            ['A 9.0 V cell of internal resistance 1.5 Ω is connected to 6.0 Ω. Find the current, terminal p.d. and lost volts.', 'I = E/(R + r) = 9.0 ÷ 7.5 = 1.2 A. Terminal p.d. = IR = 7.2 V. Lost volts = Ir = 1.8 V.'],
            ['A supply of e.m.f. 12 V has internal resistance 2.0 Ω. Which load resistance receives most power, and how much?', 'Maximum power is delivered when R = r = 2.0 Ω. I = 12 ÷ 4.0 = 3.0 A, so P = I²R = 18 W.'],
            ['Find the total resistance of a 4.0 Ω resistor in series with a parallel pair of 6.0 Ω and 3.0 Ω.', 'Parallel: 1/R = 1/6 + 1/3, so R = 2.0 Ω. Total = 4.0 + 2.0 = 6.0 Ω.'],
            ['Two 10 kΩ resistors form a potential divider across 12 V. A voltmeter of resistance 10 kΩ is connected across the lower one. What does it read?', 'The lower resistor and voltmeter in parallel make 5.0 kΩ, so V = 12 × 5.0 ÷ 15 = 4.0 V, not the expected 6.0 V. A voltmeter must have a much higher resistance than the component.'],
            ['State the ideal resistances of an ammeter and a voltmeter, and why.', 'Ammeter: zero, so it does not reduce the current it measures in series. Voltmeter: infinite, so it takes no current from the part of the circuit it is connected across.'],
            ['Explain why Kirchhoff\'s first law follows from conservation of charge.', 'Charge cannot be created or destroyed or build up at a junction, so the total charge flowing in per second equals the total flowing out: the currents into a junction equal the currents out.'],
        ]),
        unit('particles', 11, '11. Particle physics', [
            ['Give the quark composition and charge of an antiproton.', 'ū ū d̄: (−⅔) + (−⅔) + (+⅓) = −1e.'],
            ['Describe β⁺ decay in terms of quarks, and write the change.', 'A proton becomes a neutron: an up quark changes to a down quark, emitting a positron and an electron neutrino: u → d + e⁺ + νₑ.'],
            ['Find the charge of a meson made of an up quark and an anti-down quark.', '+⅔ + ⅓ = +1e: this is the π⁺ meson.'],
            ['Name three leptons and state whether leptons are fundamental.', 'For example the electron, the muon and the electron neutrino (and their antiparticles). Leptons are fundamental particles: they are not made of smaller particles and do not feel the strong force.'],
            ['Convert an alpha particle energy of 5.0 MeV to joules.', '5.0 × 10⁶ × 1.60 × 10⁻¹⁹ = 8.0 × 10⁻¹³ J.'],
            ['Define isotopes and give an example.', 'Nuclei of the same element with the same number of protons but different numbers of neutrons, for example carbon-12 and carbon-14.'],
        ]),
    ],
};
