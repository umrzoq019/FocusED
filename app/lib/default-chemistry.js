// ============================================================================
// FocusED: selected Cambridge International 9701 teaching and exam-prep content.
// ============================================================================

import chemistryQA from './chemistry-qa.json';

export const CHEM_PREP_SUBJECTS = [
    { id: 'sub_alevel_chem', examType: 'A-level', name: 'Chemistry (9701)' }
];

export const CHEM_PREP_UNITS = [
    { id: 'unit_alc_atomic',           subjectId: 'sub_alevel_chem', name: '1. Atomic structure', ord: 1 },
    { id: 'unit_alc_bonding',          subjectId: 'sub_alevel_chem', name: '3. Chemical bonding', ord: 3 },
    { id: 'unit_alc_states',           subjectId: 'sub_alevel_chem', name: '4. States of matter', ord: 4 },
    { id: 'unit_alc_energetics',       subjectId: 'sub_alevel_chem', name: '5. Chemical energetics (selected A Level topic 23)', ord: 5 },
    { id: 'unit_alc_electrochem',      subjectId: 'sub_alevel_chem', name: '6. Electrochemistry (selected A Level topic 24)', ord: 6 },
    { id: 'unit_alc_equilibria',       subjectId: 'sub_alevel_chem', name: '7. Equilibria (selected A Level topic 25)', ord: 7 },
    { id: 'unit_alc_kinetics',         subjectId: 'sub_alevel_chem', name: '8. Reaction kinetics (selected A Level topic 26)', ord: 8 },
    { id: 'unit_alc_periodicity',      subjectId: 'sub_alevel_chem', name: '9–12. Periodicity, Groups 2 and 17, nitrogen and sulfur (selected A Level topic 27)', ord: 9 },
    { id: 'unit_alc_organic',          subjectId: 'sub_alevel_chem', name: '13–14. Organic foundations and hydrocarbons (selected A Level topics 29–30)', ord: 13 },
    { id: 'unit_alc_halogen_hydroxy',  subjectId: 'sub_alevel_chem', name: '15–16. Halogen and hydroxy compounds (selected A Level topics 31–32)', ord: 15 },
    { id: 'unit_alc_carbonyl_nitrogen',subjectId: 'sub_alevel_chem', name: '17–19. Carbonyl, carboxylic acid and nitrogen compounds (selected A Level topics 33–34)', ord: 17 },
];

export const CHEM_PREP_MATERIALS = [
    { id: 'mat_alc_01', unitId: 'unit_alc_atomic',           title: 'SaveMyExams homepage · general link, not a topic page', type: 'External homepage', url: 'https://www.savemyexams.com/' },
    { id: 'mat_alc_02', unitId: 'unit_alc_bonding',          title: 'Physics & Maths Tutor homepage · general link, not a topic page', type: 'External homepage', url: 'https://www.physicsandmathstutor.com/' },
    { id: 'mat_alc_03', unitId: 'unit_alc_states',           title: 'Cognito homepage · general link, not a topic page', type: 'External homepage', url: 'https://cognitoedu.org/' },
    { id: 'mat_alc_04', unitId: 'unit_alc_energetics',       title: 'Khan Academy homepage · general link, not a topic page', type: 'External homepage', url: 'https://khanacademy.org/' },
    { id: 'mat_alc_05', unitId: 'unit_alc_electrochem',      title: 'SaveMyExams homepage · general link, not a topic page', type: 'External homepage', url: 'https://www.savemyexams.com/' },
    { id: 'mat_alc_06', unitId: 'unit_alc_equilibria',       title: 'Physics & Maths Tutor homepage · general link, not a topic page', type: 'External homepage', url: 'https://www.physicsandmathstutor.com/' },
    { id: 'mat_alc_07', unitId: 'unit_alc_kinetics',         title: 'Cognito homepage · general link, not a topic page', type: 'External homepage', url: 'https://cognitoedu.org/' },
    { id: 'mat_alc_08', unitId: 'unit_alc_periodicity',      title: 'Khan Academy homepage · general link, not a topic page', type: 'External homepage', url: 'https://khanacademy.org/' },
    { id: 'mat_alc_09', unitId: 'unit_alc_organic',          title: 'SaveMyExams homepage · general link, not a topic page', type: 'External homepage', url: 'https://www.savemyexams.com/' },
    { id: 'mat_alc_10', unitId: 'unit_alc_halogen_hydroxy',  title: 'Physics & Maths Tutor homepage · general link, not a topic page', type: 'External homepage', url: 'https://www.physicsandmathstutor.com/' },
    { id: 'mat_alc_11', unitId: 'unit_alc_carbonyl_nitrogen',title: 'Cognito homepage · general link, not a topic page', type: 'External homepage', url: 'https://cognitoedu.org/' },
];

export const CHEM_COURSES = [
    {
        id: 'course_alc_9701',
        title: 'Cambridge International Chemistry 9701 · Selected Units',
        description: 'Selected original teaching and practice from Cambridge International AS & A Level Chemistry 9701. Ten course units do not cover all 22 AS and 15 A Level syllabus topics or the required practical skills; use the syllabus-linked topic labels to identify the included sections.'
    }
];

export const CHEM_COURSE_SUBTOPICS = [
    { id: 'csub_alc_01', courseId: 'course_alc_9701', title: 'Selected CIE topic 1 · Atomic structure', ord: 1 },
    { id: 'csub_alc_02', courseId: 'course_alc_9701', title: 'Selected CIE topic 3 · Chemical bonding and molecular shape', ord: 2 },
    { id: 'csub_alc_03', courseId: 'course_alc_9701', title: 'Selected CIE topic 4 · States of matter and gas laws', ord: 3 },
    { id: 'csub_alc_04', courseId: 'course_alc_9701', title: 'Selected CIE topics 5 and 23 · Chemical energetics', ord: 4 },
    { id: 'csub_alc_05', courseId: 'course_alc_9701', title: 'Selected CIE topics 6 and 24 · Electrochemistry', ord: 5 },
    { id: 'csub_alc_06', courseId: 'course_alc_9701', title: 'Selected CIE AS topic 7 · Chemical equilibria', ord: 6 },
    { id: 'csub_alc_07', courseId: 'course_alc_9701', title: 'Selected CIE topics 8 and 26 · Reaction kinetics', ord: 7 },
    { id: 'csub_alc_08', courseId: 'course_alc_9701', title: 'Selected CIE topics 9–11 · Periodicity and Groups 2/17', ord: 8 },
    { id: 'csub_alc_09', courseId: 'course_alc_9701', title: 'Selected sections from CIE AS topics 13–19 and A Level topics 29–34 · Organic chemistry', ord: 9 },
    { id: 'csub_alc_10', courseId: 'course_alc_9701', title: 'Selected sections from CIE topics 20–22 and 35–37 · Synthesis, polymers and analytical techniques', ord: 10 },
];

export const CHEM_COURSE_LECTURES = [
    {
        id: 'lec_alc_01_1',
        subtopicId: 'csub_alc_01',
        title: '1.1 Sub-Atomic Particles, Isotopes & Electron Configuration',
        videoUrl: 'https://www.youtube.com/watch?v=LDHg7Vgzses',
        content: `### Atomic Structure
#### Sub-Atomic Particles
| Particle | Relative Mass | Relative Charge | Location |
|----------|:---:|:---:|----------|
| Proton   | 1   | +1  | Nucleus  |
| Neutron  | 1   |  0  | Nucleus  |
| Electron | 1/1836 | -1 | Orbitals |

#### Key Definitions
- **Atomic number (Z)**: Number of protons in the nucleus.
- **Mass number (A)**: Total number of protons + neutrons.
- **Isotopes**: Atoms of the same element with the same Z but different A.

#### Electron Configuration
Electrons fill orbitals in order of increasing energy: $1s \\to 2s \\to 2p \\to 3s \\to 3p \\to 4s \\to 3d \\to 4p$

Rules:
1. **Aufbau Principle**: Fill lowest energy orbital first.
2. **Pauli Exclusion**: Max 2 electrons per orbital, with opposite spins.
3. **Hund's Rule**: Orbitals of equal energy are singly occupied before pairing.

Example: Iron (Fe, Z=26): $1s^2\\, 2s^2\\, 2p^6\\, 3s^2\\, 3p^6\\, 3d^6\\, 4s^2$`,
        ord: 1
    },
    {
        id: 'lec_alc_02_1',
        subtopicId: 'csub_alc_02',
        title: '3.1 Chemical Bonding: Ionic, Covalent & Metallic; Molecular Shape',
        videoUrl: 'https://www.youtube.com/watch?v=V93xhKDkqyc',
        content: `### Chemical Bonding

#### Types of Bonding
1. **Ionic**: Transfer of electrons from metal to non-metal forming cations and anions held by electrostatic attraction. E.g., NaCl.
2. **Covalent**: Sharing of electron pair(s) between non-metal atoms. E.g., H$_2$, CO$_2$.
3. **Dative (Coordinate)**: Both electrons in the shared pair come from one atom. E.g., NH$_4^+$, CO.
4. **Metallic**: Lattice of positive ions surrounded by a sea of delocalised electrons.

#### VSEPR Shapes
| Electron Pairs | Bonding | Lone | Shape | Bond Angle | Example |
|:---:|:---:|:---:|------|:---:|---------|
| 2 | 2 | 0 | Linear | 180° | CO$_2$ |
| 3 | 3 | 0 | Trigonal planar | 120° | BF$_3$ |
| 3 | 2 | 1 | Bent | ~117° | SO$_2$ |
| 4 | 4 | 0 | Tetrahedral | 109.5° | CH$_4$ |
| 4 | 3 | 1 | Trigonal pyramidal | ~107° | NH$_3$ |
| 4 | 2 | 2 | Bent (V-shape) | ~104.5° | H$_2$O |
| 6 | 6 | 0 | Octahedral | 90° | SF$_6$ |

#### Intermolecular Forces (weakest to strongest)
1. **London dispersion forces**: Temporary induced dipoles; increase with electron count.
2. **Permanent dipole-dipole**: Between polar molecules.
3. **Hydrogen bonding**: Special case — H bonded to N, O or F interacts with lone pair on neighbouring N, O or F.`,
        ord: 1
    },
    {
        id: 'lec_alc_03_1',
        subtopicId: 'csub_alc_03',
        title: '4.1 States of Matter: Ideal Gas Equation and Gas Laws',
        videoUrl: 'https://www.youtube.com/watch?v=BxUS1K7xu30',
        content: `### States of Matter

#### The Ideal Gas Equation
$$pV = nRT$$
where $p$ = pressure (Pa), $V$ = volume (m$^3$), $n$ = moles, $R$ = 8.314 J mol$^{-1}$ K$^{-1}$, $T$ = temperature (K).

**Assumptions of ideal gas behaviour:**
- Molecules have negligible volume compared to container.
- No intermolecular forces between molecules.
- Collisions are perfectly elastic.

Real gases deviate at high pressure (volume not negligible) and low temperature (intermolecular forces significant).

#### Lattice Structures
| Type | Particles | Forces | Melting Point | Conductivity |
|------|-----------|--------|:---:|:---:|
| Ionic | Ions | Electrostatic | High | Conducts when molten/dissolved |
| Giant covalent | Atoms | Covalent bonds | Very high | Usually insulator (except graphite) |
| Simple molecular | Molecules | Intermolecular | Low | Insulator |
| Metallic | Metal ions + e$^-$ | Metallic bonding | Variable (high) | Good conductor |`,
        ord: 1
    },
    {
        id: 'lec_alc_04_1',
        subtopicId: 'csub_alc_04',
        title: "5.1 / 23.1 Chemical Energetics: Enthalpy, Hess's Law & Born-Haber Cycles",
        videoUrl: 'https://www.youtube.com/watch?v=SV7U4yAXL5I',
        content: `### Chemical Energetics

#### Standard Enthalpy Definitions (at 298 K, 100 kPa)
- **$\\Delta H_f^\\circ$** (formation): Enthalpy change when 1 mol of compound is formed from its elements in standard states.
- **$\\Delta H_c^\\circ$** (combustion): Enthalpy change when 1 mol of substance burns completely in excess oxygen.
- **$\\Delta H_{\\text{neut}}^\\circ$** (neutralisation): Enthalpy change when an acid and base react to form 1 mol of water.
- **$\\Delta H_{\\text{at}}^\\circ$** (atomisation): Enthalpy change when 1 mol of gaseous atoms is formed from the element.

#### Hess's Law
The total enthalpy change for a reaction is independent of the route taken, provided the initial and final conditions are the same.

$$\\Delta H_{\\text{rxn}} = \\sum \\Delta H_f^\\circ(\\text{products}) - \\sum \\Delta H_f^\\circ(\\text{reactants})$$

#### Bond Energy Calculation
$$\\Delta H \\approx \\sum E(\\text{bonds broken}) - \\sum E(\\text{bonds formed})$$

#### Born-Haber Cycle (for ionic compounds)
Steps for NaCl:
1. Atomisation of Na(s): $\\Delta H_{\\text{at}}$
2. Ionisation of Na(g): IE$_1$
3. Atomisation of Cl$_2$(g): $\\frac{1}{2}$ bond energy
4. Electron affinity of Cl(g): $E_{\\text{ea}}$
5. Lattice formation: $\\Delta H_{\\text{latt}}$ (always exothermic)

Sum of all steps = $\\Delta H_f^\\circ$(NaCl)`,
        ord: 1
    },
    {
        id: 'lec_alc_05_1',
        subtopicId: 'csub_alc_05',
        title: 'Selected CIE topics 6 and 24 · Electrolysis, Electrode Potentials & Cells',
        videoUrl: 'https://www.youtube.com/watch?v=Ql6AKPUCEgY',
        content: `### Electrochemistry

#### Standard Electrode Potential ($E^\\circ$)
Measured relative to the Standard Hydrogen Electrode (SHE) at 298 K, 1 mol dm$^{-3}$, 1 atm.

$$\\text{Cell EMF} = E^\\circ(\\text{cathode}) - E^\\circ(\\text{anode})$$

If $E_{\\text{cell}}^\\circ > 0$, the reaction is feasible (thermodynamically spontaneous).

#### Electrolysis Rules
- **Cathode** (negative electrode): Cations gain electrons (reduction).
- **Anode** (positive electrode): Anions lose electrons (oxidation).
- At the cathode: the cation with the most positive $E^\\circ$ is preferentially discharged.
- At the anode: the anion with the most negative $E^\\circ$ is preferentially discharged (unless concentrated halide).

#### Faraday's Laws
$$Q = It \\quad \\text{and} \\quad n = \\frac{Q}{zF}$$
where $Q$ = charge (C), $I$ = current (A), $t$ = time (s), $z$ = electrons transferred, $F$ = 96485 C mol$^{-1}$.`,
        ord: 1
    },
    {
        id: 'lec_alc_06_1',
        subtopicId: 'csub_alc_06',
        title: "7.1 Chemical Equilibria, Kc, Kp & Le Chatelier's Principle (AS topic 7)",
        videoUrl: 'https://www.youtube.com/watch?v=g5wNg_dKsYY',
        content: `### Equilibria

#### Dynamic Equilibrium
In a closed system, equilibrium is reached when the rate of the forward reaction equals the rate of the reverse reaction. Concentrations remain constant.

#### Equilibrium Constants
For $aA + bB \\rightleftharpoons cC + dD$:

$$K_c = \\frac{[C]^c [D]^d}{[A]^a [B]^b}$$

$$K_p = \\frac{(p_C)^c (p_D)^d}{(p_A)^a (p_B)^b}$$

- $K$ only changes with **temperature**.
- A catalyst does NOT change $K$ — it speeds up both forward and reverse rates equally.

#### Le Chatelier's Principle
If a system at equilibrium is disturbed, the position shifts to counteract the change:
| Change | Effect on Position | Effect on K |
|--------|-------------------|-------------|
| Increase concentration of reactant | Shifts right | No change |
| Increase temperature (exothermic) | Shifts left | K decreases |
| Increase temperature (endothermic) | Shifts right | K increases |
| Increase pressure (fewer moles product side) | Shifts right | No change |
| Add catalyst | No shift | No change |`,
        ord: 1
    },
    {
        id: 'lec_alc_07_1',
        subtopicId: 'csub_alc_07',
        title: '8.1 / 26.1 Reaction Kinetics: Rate Equations, Orders, Arrhenius & Catalysis',
        videoUrl: 'https://www.youtube.com/watch?v=OttRV5ykP7A',
        content: `### Reaction Kinetics

#### Rate Equation
$$\\text{Rate} = k[A]^m[B]^n$$
- $k$ = rate constant; $m, n$ = orders (determined experimentally, NOT from stoichiometry).
- **Overall order** = $m + n$.

#### Determining Order
- If doubling $[A]$ has no effect on rate → zero order in A.
- If doubling $[A]$ doubles rate → first order in A.
- If doubling $[A]$ quadruples rate → second order in A.

#### Half-life
For a **first-order** reaction: $t_{1/2} = \\frac{\\ln 2}{k} = \\frac{0.693}{k}$ (constant, independent of concentration).

#### Arrhenius Equation
$$k = A e^{-E_a/RT}$$
$$\\ln k = \\ln A - \\frac{E_a}{RT}$$

Plot $\\ln k$ vs $1/T$: gradient = $-E_a/R$.

#### Catalysts
- **Homogeneous**: Same phase as reactants (e.g., $\\text{Fe}^{2+}$ in the reaction of $\\text{S}_2\\text{O}_8^{2-}$ with $\\text{I}^-$).
- **Heterogeneous**: Different phase (e.g., Fe in Haber process, V$_2$O$_5$ in Contact process).`,
        ord: 1
    },
    {
        id: 'lec_alc_08_1',
        subtopicId: 'csub_alc_08',
        title: '9.1 Selected Periodicity and Group 2 / Group 17 Chemistry (topics 9–11)',
        videoUrl: 'https://www.youtube.com/watch?v=XLFJRcWFtgs',
        content: `### The Periodic Table & Group Chemistry

#### Trends Across Period 3 (Na → Ar)
| Property | Trend | Explanation |
|----------|-------|-------------|
| Atomic radius | Decreases | More protons, same shielding → stronger nuclear attraction |
| First IE | Generally increases | Higher nuclear charge → harder to remove electron |
| Electronegativity | Increases | Greater nuclear charge attracts bonding electrons more |
| Melting point | Rises (Na→Si), then drops (P→Ar) | Metallic/giant covalent → simple molecular |

#### Group 2 (Alkaline Earth Metals)
- React with water: $\\text{Mg}(s) + 2\\text{H}_2\\text{O}(l) \\to \\text{Mg(OH)}_2(aq) + \\text{H}_2(g)$
- Reactivity **increases** down the group (lower IE).
- Hydroxides become **more soluble** down the group.
- Sulfates become **less soluble** down the group.

#### Group 17 (Halogens)
- Oxidising power **decreases** down the group (F$_2$ > Cl$_2$ > Br$_2$ > I$_2$).
- A more reactive halogen displaces a less reactive one from solution.
- HX acidity **increases** down the group (HF weakest acid, HI strongest).
- Ag$^+$ test: AgCl (white), AgBr (cream), AgI (yellow).`,
        ord: 1
    },
    {
        id: 'lec_alc_09_1',
        subtopicId: 'csub_alc_09',
        title: '13.1 Selected Organic Foundations: Nomenclature, Isomerism & Key Reactions',
        videoUrl: 'https://www.youtube.com/watch?v=K9fAIFpbyKY',
        content: `### Organic Chemistry

#### Key Functional Groups
| Name | Formula | Example |
|------|---------|---------|
| Alkane | C$_n$H$_{2n+2}$ | CH$_4$ (methane) |
| Alkene | C$_n$H$_{2n}$ | C$_2$H$_4$ (ethene) |
| Alcohol | –OH | C$_2$H$_5$OH (ethanol) |
| Aldehyde | –CHO | CH$_3$CHO (ethanal) |
| Ketone | –CO– | CH$_3$COCH$_3$ (propanone) |
| Carboxylic acid | –COOH | CH$_3$COOH (ethanoic acid) |
| Halogenoalkane | –X | CH$_3$Br (bromomethane) |
| Amine | –NH$_2$ | CH$_3$NH$_2$ (methylamine) |

#### Types of Isomerism
1. **Structural**: Same molecular formula, different structural formula (chain, position, functional group).
2. **Geometric (E/Z)**: Restricted rotation around C=C; different groups on each side.
3. **Optical**: Chiral carbon (4 different substituents); enantiomers rotate plane-polarised light.

#### Key Reaction Types
- **Combustion**: Alkane + O$_2$ → CO$_2$ + H$_2$O
- **Free radical substitution**: Alkane + halogen (UV light) → halogenoalkane
- **Electrophilic addition**: Alkene + HBr → bromoalkane (Markovnikov's rule)
- **Nucleophilic substitution**: Halogenoalkane + OH$^-$ → alcohol`,
        ord: 1
    },
    {
        id: 'lec_alc_10_1',
        subtopicId: 'csub_alc_10',
        title: 'Selected Organic Synthesis, Polymerisation & Analytical Techniques (topics 20–22, 35–37)',
        videoUrl: 'https://www.youtube.com/watch?v=2k1yv-r_H1w',
        content: `### Synthesis, Polymers & Analytical Techniques

#### Key Synthetic Routes
\`\`\`
Alkane → (UV + Cl2) → Halogenoalkane → (NaOH/H2O) → Alcohol
Alcohol → (K2Cr2O7/H+) → Aldehyde → (further oxidation) → Carboxylic Acid
Alcohol → (conc. H2SO4, heat) → Alkene → (HBr) → Halogenoalkane
Halogenoalkane → (KCN in ethanol) → Nitrile → (LiAlH4) → Amine
\`\`\`

#### Polymerisation
1. **Addition**: Alkene monomers join by breaking C=C double bonds. E.g., poly(ethene), PVC.
2. **Condensation**: Monomers join with loss of small molecule (usually H$_2$O).
   - **Polyesters**: Diol + dicarboxylic acid → ester links (–COO–)
   - **Polyamides**: Diamine + dicarboxylic acid → amide links (–CONH–). E.g., nylon-6,6.

#### Analytical Techniques
- **Mass Spectrometry**: Molecular ion peak gives $M_r$. Fragmentation pattern identifies structure.
- **IR Spectroscopy**: Key absorptions — O–H (broad, 2500-3300), N–H (3300-3500), C=O (1680-1750), O–H alcohol (3200-3600).
- **NMR Spectroscopy**: Number of peaks = number of non-equivalent H environments. Integration gives ratio. Splitting pattern: (n+1) rule.`,
        ord: 1
    }
];

export const CHEM_PREP_FLASHCARDS = chemistryQA.flashcards || [];
export const CHEM_PREP_QUESTIONS = chemistryQA.questions || [];
