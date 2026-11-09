// ============================================================================
// FocusED: selected Cambridge International 9702 teaching and exam-prep content.
// Provides out-of-the-box educational content for Courses and Exam Prep
// ============================================================================

import physicsQA from './physics-qa.json';

export const DEFAULT_PREP_SUBJECTS = [
    { id: 'sub_alevel_phys', examType: 'A-level', name: 'Physics (9702)' }
];

export const DEFAULT_PREP_UNITS = [
    { id: 'unit_alp_quantities', subjectId: 'sub_alevel_phys', name: '1. Physical quantities and units', ord: 1 },
    { id: 'unit_alp_kinematics', subjectId: 'sub_alevel_phys', name: '2. Kinematics', ord: 2 },
    { id: 'unit_alp_dynamics',   subjectId: 'sub_alevel_phys', name: '3. Dynamics', ord: 3 },
    { id: 'unit_alp_forces',     subjectId: 'sub_alevel_phys', name: '4. Forces, density and pressure', ord: 4 },
    { id: 'unit_alp_energy',     subjectId: 'sub_alevel_phys', name: '5. Work, energy and power', ord: 5 },
    { id: 'unit_alp_deformation',subjectId: 'sub_alevel_phys', name: '6. Deformation of solids', ord: 6 },
    { id: 'unit_alp_waves',      subjectId: 'sub_alevel_phys', name: '7. Waves', ord: 7 },
    { id: 'unit_alp_superposition', subjectId: 'sub_alevel_phys', name: '8. Superposition', ord: 8 },
    { id: 'unit_alp_electricity',subjectId: 'sub_alevel_phys', name: '9. Electricity', ord: 9 },
    { id: 'unit_alp_circuits',   subjectId: 'sub_alevel_phys', name: '10. D.C. circuits', ord: 10 },
    { id: 'unit_alp_particles',  subjectId: 'sub_alevel_phys', name: '11. Particle physics (AS) and selected 23. Nuclear physics (A Level)', ord: 11 },
];

export const DEFAULT_PREP_MATERIALS = [
    { id: 'mat_alp_01', unitId: 'unit_alp_quantities', title: 'Cambridge International homepage · general link, not a topic page', type: 'External homepage', url: 'https://www.cambridgeinternational.org/' },
    { id: 'mat_alp_02', unitId: 'unit_alp_kinematics', title: 'Cognito homepage · general link, not a topic page', type: 'External homepage', url: 'https://cognitoedu.org/' },
    { id: 'mat_alp_03', unitId: 'unit_alp_dynamics',   title: 'Khan Academy homepage · general link, not a topic page', type: 'External homepage', url: 'https://khanacademy.org/' },
    { id: 'mat_alp_04', unitId: 'unit_alp_forces',     title: 'SaveMyExams homepage · general link, not a topic page', type: 'External homepage', url: 'https://savemyexams.com/' },
    { id: 'mat_alp_05', unitId: 'unit_alp_energy',     title: 'Physics & Maths Tutor homepage · general link, not a topic page', type: 'External homepage', url: 'https://physicsandmathstutor.com/' },
    { id: 'mat_alp_06', unitId: 'unit_alp_deformation',title: 'Cognito homepage · general link, not a topic page', type: 'External homepage', url: 'https://cognitoedu.org/' },
    { id: 'mat_alp_07', unitId: 'unit_alp_waves',      title: 'Khan Academy homepage · general link, not a topic page', type: 'External homepage', url: 'https://khanacademy.org/' },
    { id: 'mat_alp_08', unitId: 'unit_alp_superposition', title: 'SaveMyExams homepage · general link, not a topic page', type: 'External homepage', url: 'https://savemyexams.com/' },
    { id: 'mat_alp_09', unitId: 'unit_alp_electricity',title: 'Physics & Maths Tutor homepage · general link, not a topic page', type: 'External homepage', url: 'https://physicsandmathstutor.com/' },
    { id: 'mat_alp_10', unitId: 'unit_alp_circuits',   title: 'Cognito homepage · general link, not a topic page', type: 'External homepage', url: 'https://cognitoedu.org/' },
    { id: 'mat_alp_11', unitId: 'unit_alp_particles',  title: 'Khan Academy homepage · general link, not a topic page', type: 'External homepage', url: 'https://khanacademy.org/' },
];

export const DEFAULT_COURSES = [
    {
        id: 'course_alp_9702',
        title: 'Cambridge International Physics 9702 · Selected Units',
        description: 'Selected original teaching and practice from Cambridge International AS & A Level Physics 9702. Nine course units do not cover all 11 AS and 14 A Level syllabus topics or the required practical skills; use the syllabus-linked topic labels to identify the included sections.'
    }
];

export const DEFAULT_COURSE_SUBTOPICS = [
    { id: 'csub_alp_01', courseId: 'course_alp_9702', title: 'Selected CIE topic 1 · Physical quantities and units', ord: 1 },
    { id: 'csub_alp_02', courseId: 'course_alp_9702', title: 'Selected CIE topic 2 · Kinematics', ord: 2 },
    { id: 'csub_alp_03', courseId: 'course_alp_9702', title: 'Selected CIE topic 3 · Dynamics', ord: 3 },
    { id: 'csub_alp_04', courseId: 'course_alp_9702', title: 'Selected CIE topic 5 · Work, energy, power and efficiency', ord: 4 },
    { id: 'csub_alp_05', courseId: 'course_alp_9702', title: 'Selected CIE topic 6 · Deformation of solids', ord: 5 },
    { id: 'csub_alp_06', courseId: 'course_alp_9702', title: 'Selected CIE topics 7–8 · Waves and superposition', ord: 6 },
    { id: 'csub_alp_07', courseId: 'course_alp_9702', title: 'Selected CIE topic 9 · Electricity', ord: 7 },
    { id: 'csub_alp_08', courseId: 'course_alp_9702', title: 'Selected CIE topic 10 · D.C. circuits', ord: 8 },
    { id: 'csub_alp_09', courseId: 'course_alp_9702', title: 'Selected CIE AS topic 11 and A Level topic 23 · Particle and nuclear physics', ord: 9 },
];

export const DEFAULT_COURSE_LECTURES = [
    {
        id: 'lec_alp_01_1',
        subtopicId: 'csub_alp_01',
        title: '1.1 SI Base Units, Dimensional Homogeneity & Prefixes',
        videoUrl: 'https://www.youtube.com/watch?v=kYJvYg_Z96Y',
        content: `### SI Base Units and Homogeneity
The International System of Units (SI) is built upon 7 fundamental base quantities:
1. **Mass** — kilogram (kg)
2. **Length** — metre (m)
3. **Time** — second (s)
4. **Electric current** — ampere (A)
5. **Thermodynamic temperature** — kelvin (K)
6. **Amount of substance** — mole (mol)
7. **Luminous intensity** — candela (cd)

#### Homogeneity Rule
Every valid physical equation must be **dimensionally homogeneous**: the base units of the left-hand side must exactly match those of the right-hand side.
- For example, in $v^2 = u^2 + 2as$:
  - Units of $v^2$: $(\\text{m s}^{-1})^2 = \\text{m}^2 \\text{s}^{-2}$
  - Units of $2as$: $(\\text{m s}^{-2})(\\text{m}) = \\text{m}^2 \\text{s}^{-2}$
  - Both terms match, proving homogeneity.`,
        ord: 1
    },
    {
        id: 'lec_alp_01_2',
        subtopicId: 'csub_alp_01',
        title: '1.2 Scalars, Vectors & Resolving Forces',
        videoUrl: 'https://www.youtube.com/watch?v=ihNZlp7iUHE',
        content: `### Vectors vs Scalars
- **Scalar**: Magnitude only (e.g. mass, speed, distance, energy, temperature, pressure).
- **Vector**: Magnitude AND direction (e.g. displacement, velocity, acceleration, force, momentum).

#### Resolving Vectors
Any vector $F$ at angle $\\theta$ to the horizontal can be resolved into two perpendicular components:
$$F_x = F \\cos\\theta$$
$$F_y = F \\sin\\theta$$
The magnitude of the resultant is $R = \\sqrt{F_x^2 + F_y^2}$ and its direction is $\\theta = \\arctan(F_y / F_x)$.`,
        ord: 2
    },
    {
        id: 'lec_alp_02_1',
        subtopicId: 'csub_alp_02',
        title: '2.1 SUVAT Equations of Constant Acceleration',
        videoUrl: 'https://www.youtube.com/watch?v=aG_j8hA6mHw',
        content: `### The SUVAT Equations
For motion with **constant (uniform) acceleration** in a straight line:
1. $v = u + at$
2. $s = ut + \\frac{1}{2}at^2$
3. $v^2 = u^2 + 2as$
4. $s = \\frac{1}{2}(u + v)t$
5. $s = vt - \\frac{1}{2}at^2$

#### Important Problem-Solving Tips:
- Always choose a positive direction (e.g. upwards = positive, so $g = -9.81\\text{ m s}^{-2}$).
- At the maximum height of a vertical projectile, instantaneous vertical velocity $v_y = 0$.
- In horizontal projectile motion, horizontal acceleration $a_x = 0$ (constant velocity $v_x = u_x$).`,
        ord: 1
    },
    {
        id: 'lec_alp_02_2',
        subtopicId: 'csub_alp_02',
        title: '2.2 Projectile Motion & 2D Kinematics',
        videoUrl: 'https://www.youtube.com/watch?v=M_w37c76UqM',
        content: `### Two-Dimensional Projectile Motion
Projectiles move in a vertical plane under gravity with zero horizontal acceleration (ignoring air resistance):
- **Horizontal**: $x = (u \\cos\\theta)t$, with $v_x = u \\cos\\theta = \\text{constant}$
- **Vertical**: $y = (u \\sin\\theta)t - \\frac{1}{2}gt^2$, with $v_y = u \\sin\\theta - gt$

#### Key Derived Quantities:
- **Time to peak**: $t_{\\text{peak}} = \\frac{u \\sin\\theta}{g}$
- **Maximum height**: $H = \\frac{u^2 \\sin^2\\theta}{2g}$
- **Horizontal range**: $R = \\frac{u^2 \\sin(2\\theta)}{g}$ (maximum range occurs at $\\theta = 45^\\circ$).`,
        ord: 2
    },
    {
        id: 'lec_alp_03_1',
        subtopicId: 'csub_alp_03',
        title: "3.1 Newton's Laws of Motion & Momentum Conservation",
        videoUrl: 'https://www.youtube.com/watch?v=kKKM8Y-u7ds',
        content: `### Newton's Three Laws of Motion
1. **First Law**: A body remains at rest or moves with constant velocity unless acted upon by a resultant external force.
2. **Second Law**: The resultant force acting on a body is equal to the rate of change of its momentum:
$$F = \\frac{\\Delta p}{\\Delta t} = \\frac{d(mv)}{dt}$$
When mass $m$ is constant, this simplifies to $F = ma$.
3. **Third Law**: When body A exerts a force on body B, body B exerts an equal and opposite force on body A ($F_{AB} = -F_{BA}$).

#### Conservation of Momentum
$$\\sum p_{\\text{initial}} = \\sum p_{\\text{final}}$$
In an **elastic collision**, kinetic energy is conserved ($E_{k1} = E_{k2}$).
In an **inelastic collision**, kinetic energy is converted into other forms (heat, deformation).`,
        ord: 1
    },
    {
        id: 'lec_alp_04_1',
        subtopicId: 'csub_alp_04',
        title: '5.1 Work, Gravitational PE, Kinetic Energy & Power',
        videoUrl: 'https://www.youtube.com/watch?v=w4QFJb9a8vo',
        content: `### Work and Energy Principles
- **Work Done**: $W = F s \\cos\\theta$. Area under force-displacement graph.
- **Kinetic Energy**: $E_k = \\frac{1}{2}mv^2$
- **Gravitational Potential Energy**: $\\Delta E_p = mg\\Delta h$ (near Earth's surface)
- **Power**: $P = \\frac{W}{t} = Fv$
- **Efficiency**: $\\text{Efficiency} = \\frac{\\text{Useful Energy Output}}{\\text{Total Energy Input}} \\times 100\\%$`,
        ord: 1
    },
    {
        id: 'lec_alp_05_1',
        subtopicId: 'csub_alp_05',
        title: "6.1 Hooke's Law, Stress, Strain & Young's Modulus",
        videoUrl: 'https://www.youtube.com/watch?v=4b7x7_Z18Yw',
        content: `### Deformation of Solids
- **Hooke's Law**: $F = kx$ (where $k$ is stiffness / spring constant).
- **Tensile Stress**: $\\sigma = \\frac{F}{A}$ (measured in Pa or $\\text{N m}^{-2}$).
- **Tensile Strain**: $\\varepsilon = \\frac{\\Delta L}{L}$ (dimensionless ratio).
- **Young Modulus**:
$$E = \\frac{\\sigma}{\\varepsilon} = \\frac{F L}{A \\Delta L}$$
- **Strain Energy**: $E_{\\text{strain}} = \\frac{1}{2}Fx = \\frac{1}{2}kx^2 = \\frac{1}{2}\\sigma\\varepsilon \\times \\text{Volume}$`,
        ord: 1
    },
    {
        id: 'lec_alp_06_1',
        subtopicId: 'csub_alp_06',
        title: '7.1 Wave Characteristics, Doppler Effect & Polarisation',
        videoUrl: 'https://www.youtube.com/watch?v=TdQz38Du5j0',
        content: `### Progressive Waves
- Wave equation: $v = f\\lambda$
- Intensity: $I = \\frac{P}{A} \\propto A^2$ (amplitude squared)
- **Doppler Effect**:
$$f_o = f_s \\left( \\frac{v}{v \\pm v_s} \\right)$$
(- for approaching source, + for receding source).
- **Malus's Law** for plane polarised light:
$$I = I_0 \\cos^2\\theta$$`,
        ord: 1
    },
    {
        id: 'lec_alp_06_2',
        subtopicId: 'csub_alp_06',
        title: "8.1 Young's Double Slit & Diffraction Gratings",
        videoUrl: 'https://www.youtube.com/watch?v=Iuv6hY6zEY0',
        content: `### Superposition and Interference
- **Principle of Superposition**: When waves meet, resultant displacement is the vector sum of individual displacements.
- **Young's Double Slit**:
$$\\lambda = \\frac{ax}{D}$$
where $a$ is slit separation, $x$ is fringe spacing, $D$ is distance to screen.
- **Diffraction Grating**:
$$d \\sin\\theta = n\\lambda$$
where $d = 1/N$ is grating spacing and $n$ is order of diffraction.`,
        ord: 2
    },
    {
        id: 'lec_alp_07_1',
        subtopicId: 'csub_alp_07',
        title: '9.1 Electric Current, Drift Velocity & Resistivity',
        videoUrl: 'https://www.youtube.com/watch?v=3o8_EARoNd8',
        content: `### Electric Current and Conduction
- Current: $I = \\frac{\\Delta Q}{\\Delta t}$
- Drift velocity formula:
$$I = nAvq$$
where $n$ is carrier density ($\\text{m}^{-3}$), $A$ is area, $v$ is drift speed, $q = 1.60 \\times 10^{-19}\\text{ C}$.
- **Resistivity**:
$$\\rho = \\frac{RA}{L}$$
Measured in $\\Omega\\text{ m}$. Resistivity increases with temperature for metals, but decreases with temperature for semiconductors (NTC thermistors).`,
        ord: 1
    },
    {
        id: 'lec_alp_08_1',
        subtopicId: 'csub_alp_08',
        title: "10.1 Kirchhoff's Laws, Internal Resistance & Potential Dividers",
        videoUrl: 'https://www.youtube.com/watch?v=Z3kPcvQ63r8',
        content: `### Direct Current Circuits
- **Kirchhoff's 1st Law**: $\\sum I_{\\text{in}} = \\sum I_{\\text{out}}$ (Conservation of Charge)
- **Kirchhoff's 2nd Law**: $\\sum E = \\sum IR$ (Conservation of Energy)
- **Internal Resistance**:
$$E = V + Ir = I(R + r)$$
Terminal p.d. $V = E - Ir$.
- **Potential Divider**:
$$V_{\\text{out}} = V_{\\text{in}} \\left( \\frac{R_2}{R_1 + R_2} \\right)$$`,
        ord: 1
    },
    {
        id: 'lec_alp_09_1',
        subtopicId: 'csub_alp_09',
        title: 'Selected CIE topics 11 and 23 · Quarks, the Standard Model & Nuclear Decay',
        videoUrl: 'https://www.youtube.com/watch?v=mYcLuWHzfmE',
        content: `### Particle and Nuclear Physics
- **Hadrons**: Subject to Strong Nuclear Force.
  - **Baryons**: Made of 3 quarks ($qqq$). Proton = $uud$, Neutron = $udd$.
  - **Mesons**: Made of 1 quark and 1 antiquark ($q\\bar{q}$).
- **Leptons**: Fundamental, subject to Weak Force. Electron, Muon, Neutrinos.
- **Beta-minus decay**: $d \\to u + e^- + \\bar{\\nu}_e$ (down quark transforms to up quark).
- **Beta-plus decay**: $u \\to d + e^+ + \\nu_e$ (up quark transforms to down quark).
- **Mass-Energy Equivalence**: $E = mc^2$, where $1\\text{ u} = 931.5\\text{ MeV}/c^2$.`,
        ord: 1
    }
];

export const DEFAULT_PREP_FLASHCARDS = physicsQA.flashcards || [];
export const DEFAULT_PREP_QUESTIONS = physicsQA.questions || [];
