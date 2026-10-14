// Topics 1-5 for A-Level Chemistry (CIE 9701 / AQA)
// 50 Flashcards + 100 Exam-Style Questions

export const part1Flashcards = [
  // ==========================================
  // TOPIC 1: ATOMIC STRUCTURE (unit_alc_atomic)
  // ==========================================
  {
    id: "fc_alc_atom_01",
    unitId: "unit_alc_atomic",
    subjectId: "sub_alevel_chem",
    front: "Define first ionisation energy.",
    back: "The energy required to remove one mole of electrons from one mole of gaseous atoms to form one mole of gaseous singly charged positive ions: X(g) -> X+(g) + e-."
  },
  {
    id: "fc_alc_atom_02",
    unitId: "unit_alc_atomic",
    subjectId: "sub_alevel_chem",
    front: "Define relative atomic mass (Ar).",
    back: "The weighted average mass of naturally occurring atoms of an element on a scale where an atom of carbon-12 has a mass of exactly 12 units."
  },
  {
    id: "fc_alc_atom_03",
    unitId: "unit_alc_atomic",
    subjectId: "sub_alevel_chem",
    front: "State the three factors that affect first ionisation energy.",
    back: "1. Nuclear charge (number of protons in nucleus). 2. Atomic radius (distance between outer electron and nucleus). 3. Shielding / screening effect of inner electron shells."
  },
  {
    id: "fc_alc_atom_04",
    unitId: "unit_alc_atomic",
    subjectId: "sub_alevel_chem",
    front: "What are isotopes and why do they have identical chemical properties?",
    back: "Atoms of the same element with the same number of protons (atomic number Z) but different numbers of neutrons (mass number A). They have identical chemical properties because they have the same electron configuration."
  },
  {
    id: "fc_alc_atom_05",
    unitId: "unit_alc_atomic",
    subjectId: "sub_alevel_chem",
    front: "State the anomalous electron configurations of Chromium (Z=24) and Copper (Z=29).",
    back: "Cr: [Ar] 3d5 4s1 (half-filled 3d subshell provides extra stability). Cu: [Ar] 3d10 4s1 (completely filled 3d subshell provides extra stability)."
  },
  {
    id: "fc_alc_atom_06",
    unitId: "unit_alc_atomic",
    subjectId: "sub_alevel_chem",
    front: "Explain the dip in first ionisation energy from Magnesium to Aluminium.",
    back: "Mg has outer electron in 3s ([Ne] 3s2). Al has outer electron in 3p ([Ne] 3s2 3p1). The 3p orbital is higher in energy and shielded by the 3s electrons, requiring less energy to remove."
  },
  {
    id: "fc_alc_atom_07",
    unitId: "unit_alc_atomic",
    subjectId: "sub_alevel_chem",
    front: "Explain the dip in first ionisation energy from Phosphorus to Sulfur.",
    back: "P is 3p3 (three singly occupied 3p orbitals). S is 3p4 with one pair of spin-paired electrons in a 3p orbital. Mutual repulsion between the paired electrons in the same orbital reduces the energy needed to remove one."
  },
  {
    id: "fc_alc_atom_08",
    unitId: "unit_alc_atomic",
    subjectId: "sub_alevel_chem",
    front: "Define an atomic orbital.",
    back: "A region of space around the nucleus where there is a 95% probability of finding an electron. An orbital can hold a maximum of 2 electrons with opposite spins."
  },
  {
    id: "fc_alc_atom_09",
    unitId: "unit_alc_atomic",
    subjectId: "sub_alevel_chem",
    front: "How does a mass spectrometer determine relative molecular mass?",
    back: "Molecules are vaporised, ionised to form molecular ions (M+), accelerated, deflected in a magnetic field according to their mass-to-charge ratio (m/z), and detected. The peak with highest m/z (M+ peak) corresponds to the relative molecular mass."
  },
  {
    id: "fc_alc_atom_10",
    unitId: "unit_alc_atomic",
    subjectId: "sub_alevel_chem",
    front: "State Hund's Rule and the Pauli Exclusion Principle.",
    back: "Hund's Rule: Orbitals of equal energy (degenerate) are each singly occupied with parallel spins before any is doubly occupied. Pauli Exclusion: No two electrons in an atom can have the same four quantum numbers (max 2 electrons per orbital with opposite spins)."
  },

  // ==========================================
  // TOPIC 2: CHEMICAL BONDING (unit_alc_bonding)
  // ==========================================
  {
    id: "fc_alc_bond_01",
    unitId: "unit_alc_bonding",
    subjectId: "sub_alevel_chem",
    front: "Define electronegativity.",
    back: "The power of an atom to attract the shared pair of electrons in a covalent bond towards itself."
  },
  {
    id: "fc_alc_bond_02",
    unitId: "unit_alc_bonding",
    subjectId: "sub_alevel_chem",
    front: "Define a dative (coordinate) covalent bond.",
    back: "A covalent bond in which both electrons of the shared pair are provided by one of the bonding atoms (e.g. NH4+, H3O+, Al2Cl6)."
  },
  {
    id: "fc_alc_bond_03",
    unitId: "unit_alc_bonding",
    subjectId: "sub_alevel_chem",
    front: "State the shape and bond angle of methane (CH4), ammonia (NH3), and water (H2O).",
    back: "CH4: Tetrahedral (4 BP, 0 LP), 109.5°. NH3: Trigonal pyramidal (3 BP, 1 LP), 107°. H2O: Non-linear / bent (2 BP, 2 LP), 104.5°. Each lone pair reduces bond angle by ~2.5° due to greater repulsion."
  },
  {
    id: "fc_alc_bond_04",
    unitId: "unit_alc_bonding",
    subjectId: "sub_alevel_chem",
    front: "What is a hydrogen bond and what conditions are required for its formation?",
    back: "An electrostatic attraction between a hydrogen atom bonded to a highly electronegative atom (N, O, or F) and a lone pair of electrons on an electronegative atom (N, O, or F) in an adjacent molecule."
  },
  {
    id: "fc_alc_bond_05",
    unitId: "unit_alc_bonding",
    subjectId: "sub_alevel_chem",
    front: "Explain the difference between a sigma (σ) and pi (π) bond.",
    back: "A σ bond is formed by the direct head-on overlap of atomic orbitals along the internuclear axis. A π bond is formed by the sideways overlap of adjacent p orbitals above and below the internuclear axis."
  },
  {
    id: "fc_alc_bond_06",
    unitId: "unit_alc_bonding",
    subjectId: "sub_alevel_chem",
    front: "Why is BF3 non-polar despite having polar B-F bonds?",
    back: "BF3 has a trigonal planar geometry with 120° bond angles. Because of its symmetrical shape, the individual dipoles of the three B-F bonds cancel each other out, resulting in a zero net dipole moment."
  },
  {
    id: "fc_alc_bond_07",
    unitId: "unit_alc_bonding",
    subjectId: "sub_alevel_chem",
    front: "Describe metallic bonding.",
    back: "The electrostatic force of attraction between a regular lattice of positive metal ions (cations) and a delocalised 'sea' of mobile valence electrons."
  },
  {
    id: "fc_alc_bond_08",
    unitId: "unit_alc_bonding",
    subjectId: "sub_alevel_chem",
    front: "Explain why ice is less dense than liquid water at 0 °C.",
    back: "In ice, water molecules form a rigid, open, 3D tetrahedral lattice held by hydrogen bonds with relatively large open spaces. When ice melts, some H-bonds break and molecules pack closer together."
  },
  {
    id: "fc_alc_bond_09",
    unitId: "unit_alc_bonding",
    subjectId: "sub_alevel_chem",
    front: "State the order of repulsive strength between electron pairs according to VSEPR.",
    back: "Lone pair - lone pair > lone pair - bonding pair > bonding pair - bonding pair."
  },
  {
    id: "fc_alc_bond_10",
    unitId: "unit_alc_bonding",
    subjectId: "sub_alevel_chem",
    front: "Why does boiling point increase down the noble gases (He to Xe)?",
    back: "Number of electrons per atom increases from He to Xe. Larger electron clouds are more easily polarisable, creating stronger instantaneous dipole - induced dipole (London dispersion) forces requiring more thermal energy to overcome."
  },

  // ==========================================
  // TOPIC 3: STATES OF MATTER (unit_alc_states)
  // ==========================================
  {
    id: "fc_alc_state_01",
    unitId: "unit_alc_states",
    subjectId: "sub_alevel_chem",
    front: "State the ideal gas equation and give SI units for all variables.",
    back: "pV = nRT. p = pressure (Pa or N m-2), V = volume (m^3), n = amount of substance (mol), R = molar gas constant (8.314 J K-1 mol-1), T = absolute temperature (K)."
  },
  {
    id: "fc_alc_state_02",
    unitId: "unit_alc_states",
    subjectId: "sub_alevel_chem",
    front: "Under what conditions do real gases deviate most from ideal behaviour?",
    back: "At high pressure (gas molecules occupy a significant fraction of total volume) and low temperature (intermolecular attractions become significant as molecules move slowly)."
  },
  {
    id: "fc_alc_state_03",
    unitId: "unit_alc_states",
    subjectId: "sub_alevel_chem",
    front: "What are the two core assumptions of an ideal gas that fail for real gases?",
    back: "1. The volume of the gas particles themselves is negligible compared to the container volume. 2. There are zero intermolecular attractive or repulsive forces between gas particles."
  },
  {
    id: "fc_alc_state_04",
    unitId: "unit_alc_states",
    subjectId: "sub_alevel_chem",
    front: "Explain why graphite conducts electricity but diamond does not.",
    back: "In graphite, each carbon atom forms 3 covalent bonds (sp2), leaving one delocalised electron per atom free to move along layers. In diamond, each carbon is bonded to 4 others (sp3) with all valence electrons localised in sigma bonds."
  },
  {
    id: "fc_alc_state_05",
    unitId: "unit_alc_states",
    subjectId: "sub_alevel_chem",
    front: "Describe the structure and bonding in solid iodine (I2).",
    back: "Simple molecular lattice. Diatomic I2 molecules held internally by strong covalent bonds, but arranged in a regular lattice held together by weak instantaneous dipole - induced dipole forces."
  },
  {
    id: "fc_alc_state_06",
    unitId: "unit_alc_states",
    subjectId: "sub_alevel_chem",
    front: "How do you convert cm^3 and dm^3 to m^3 for pV = nRT calculations?",
    back: "1 dm^3 = 1 x 10^-3 m^3 (divide by 1,000). 1 cm^3 = 1 x 10^-6 m^3 (divide by 1,000,000)."
  },
  {
    id: "fc_alc_state_07",
    unitId: "unit_alc_states",
    subjectId: "sub_alevel_chem",
    front: "Why do ionic compounds have high melting points and conduct electricity only when molten or aqueous?",
    back: "High melting points due to strong electrostatic attractions across giant 3D ionic lattice. Non-conductive as solids because ions are fixed in lattice; conductive when molten/aqueous because ions become mobile charge carriers."
  },
  {
    id: "fc_alc_state_08",
    unitId: "unit_alc_states",
    subjectId: "sub_alevel_chem",
    front: "What is vaporisation and why is it an endothermic process?",
    back: "The phase change from liquid to gas. It is endothermic because thermal energy must be absorbed to overcome the intermolecular attractions holding molecules together in the liquid phase."
  },
  {
    id: "fc_alc_state_09",
    unitId: "unit_alc_states",
    subjectId: "sub_alevel_chem",
    front: "Describe the structure of buckminsterfullerene (C60).",
    back: "Simple molecular structure consisting of spherical C60 cages ('buckyballs') composed of 20 hexagons and 12 pentagons. Delocalised electrons within each cage, but weak intermolecular forces between separate cages."
  },
  {
    id: "fc_alc_state_10",
    unitId: "unit_alc_states",
    subjectId: "sub_alevel_chem",
    front: "Define vapor pressure of a liquid.",
    back: "The pressure exerted by a vapour in dynamic equilibrium with its liquid in a closed container at a given temperature."
  },

  // ==========================================
  // TOPIC 4: CHEMICAL ENERGETICS (unit_alc_energetics)
  // ==========================================
  {
    id: "fc_alc_enrg_01",
    unitId: "unit_alc_energetics",
    subjectId: "sub_alevel_chem",
    front: "Define standard enthalpy change of formation (ΔHf°).",
    back: "The enthalpy change when one mole of a compound is formed from its constituent elements in their standard states under standard conditions (298 K, 100 kPa)."
  },
  {
    id: "fc_alc_enrg_02",
    unitId: "unit_alc_energetics",
    subjectId: "sub_alevel_chem",
    front: "Define standard enthalpy change of combustion (ΔHc°).",
    back: "The enthalpy change when one mole of a substance is burned completely in excess oxygen under standard conditions (298 K, 100 kPa), all reactants and products in standard states."
  },
  {
    id: "fc_alc_enrg_03",
    unitId: "unit_alc_energetics",
    subjectId: "sub_alevel_chem",
    front: "State Hess's Law.",
    back: "The total enthalpy change for a chemical reaction is independent of the route by which the reaction takes place, provided initial and final conditions are the same."
  },
  {
    id: "fc_alc_enrg_04",
    unitId: "unit_alc_energetics",
    subjectId: "sub_alevel_chem",
    front: "Define bond energy and explain why bond enthalpies are always positive.",
    back: "The energy required to break one mole of a particular covalent bond in a gaseous molecule under standard conditions. Always positive because bond breaking is an endothermic process."
  },
  {
    id: "fc_alc_enrg_05",
    unitId: "unit_alc_energetics",
    subjectId: "sub_alevel_chem",
    front: "State the formula used to calculate heat energy in calorimetry.",
    back: "q = m c ΔT. q = heat transferred (J), m = mass of solution/water (g), c = specific heat capacity (4.18 J g-1 K-1 for water), ΔT = temperature change (K or °C)."
  },
  {
    id: "fc_alc_enrg_06",
    unitId: "unit_alc_energetics",
    subjectId: "sub_alevel_chem",
    front: "Define lattice energy (ΔHlatt°).",
    back: "The enthalpy change when one mole of an ionic compound is formed from its constituent gaseous ions under standard conditions: M+(g) + X-(g) -> MX(s). (Exothermic value in CIE)."
  },
  {
    id: "fc_alc_enrg_07",
    unitId: "unit_alc_energetics",
    subjectId: "sub_alevel_chem",
    front: "What two factors determine the magnitude of lattice energy?",
    back: "1. Ionic charge (higher charges = stronger electrostatic attraction = more exothermic lattice energy). 2. Ionic radius (smaller radii = ions pack closer = stronger attraction = more exothermic lattice energy)."
  },
  {
    id: "fc_alc_enrg_08",
    unitId: "unit_alc_energetics",
    subjectId: "sub_alevel_chem",
    front: "Define standard enthalpy change of neutralisation (ΔHneut°).",
    back: "The enthalpy change when an acid and alkali react to form one mole of water under standard conditions. For strong acid + strong base, ΔHneut° is approximately -57.1 kJ mol-1."
  },
  {
    id: "fc_alc_enrg_09",
    unitId: "unit_alc_energetics",
    subjectId: "sub_alevel_chem",
    front: "Define standard enthalpy of atomisation (ΔHat°).",
    back: "The enthalpy change when one mole of gaseous atoms is produced from an element in its standard state under standard conditions: 1/2 Cl2(g) -> Cl(g)."
  },
  {
    id: "fc_alc_enrg_10",
    unitId: "unit_alc_energetics",
    subjectId: "sub_alevel_chem",
    front: "What is first electron affinity (EA1) and is it exothermic or endothermic?",
    back: "The enthalpy change when one mole of electrons is added to one mole of gaseous atoms to form one mole of gaseous singly charged negative ions: X(g) + e- -> X-(g). EA1 is always exothermic (attraction between nucleus and added electron)."
  },

  // ==========================================
  // TOPIC 5: ELECTROCHEMISTRY (unit_alc_electrochem)
  // ==========================================
  {
    id: "fc_alc_elch_01",
    unitId: "unit_alc_electrochem",
    subjectId: "sub_alevel_chem",
    front: "Define standard electrode potential (E°).",
    back: "The electromotive force (EMF) of a cell consisting of the half-cell connected to a standard hydrogen electrode under standard conditions (298 K, 100 kPa, ion conc. 1.0 mol dm-3)."
  },
  {
    id: "fc_alc_elch_02",
    unitId: "unit_alc_electrochem",
    subjectId: "sub_alevel_chem",
    front: "Describe the components of the Standard Hydrogen Electrode (SHE).",
    back: "Hydrogen gas at 100 kPa bubbling over a platinised platinum electrode immersed in an aqueous solution of 1.0 mol dm-3 H+(aq) ions at 298 K. Its potential is arbitrarily defined as 0.00 V."
  },
  {
    id: "fc_alc_elch_03",
    unitId: "unit_alc_electrochem",
    subjectId: "sub_alevel_chem",
    front: "How do you calculate standard cell potential (E°cell)?",
    back: "E°cell = E°(reduction / cathode / positive electrode) - E°(oxidation / anode / negative electrode). A positive E°cell indicates thermodynamic feasibility under standard conditions."
  },
  {
    id: "fc_alc_elch_04",
    unitId: "unit_alc_electrochem",
    subjectId: "sub_alevel_chem",
    front: "State the relationship between charge (Q), current (I), and time (t).",
    back: "Q = I x t. Q = electric charge in coulombs (C), I = electric current in amperes (A), t = time in seconds (s)."
  },
  {
    id: "fc_alc_elch_05",
    unitId: "unit_alc_electrochem",
    subjectId: "sub_alevel_chem",
    front: "What is Faraday's constant (F) and how is it related to Avogadro's constant (L)?",
    back: "F = L x e. F is the charge carried by one mole of electrons (~96,500 C mol-1). L is the Avogadro constant (6.02 x 10^23 mol-1) and e is the elementary charge (1.60 x 10^-19 C)."
  },
  {
    id: "fc_alc_elch_06",
    unitId: "unit_alc_electrochem",
    subjectId: "sub_alevel_chem",
    front: "During electrolysis of dilute aqueous NaCl, what products are formed at the cathode and anode?",
    back: "Cathode: H2(g) (H+ has more positive E° than Na+, preferentially reduced). Anode: O2(g) (OH- has more negative oxidation potential than Cl- in dilute solution). Solution becomes alkaline (NaOH)."
  },
  {
    id: "fc_alc_elch_07",
    unitId: "unit_alc_electrochem",
    subjectId: "sub_alevel_chem",
    front: "During electrolysis of concentrated aqueous NaCl (brine), what is produced at the anode and why?",
    back: "Cl2(g) is discharged at the anode instead of O2. Although OH- is thermodynamically favoured, the high concentration of Cl- ions causes Cl- to be preferentially oxidised."
  },
  {
    id: "fc_alc_elch_08",
    unitId: "unit_alc_electrochem",
    subjectId: "sub_alevel_chem",
    front: "What is the function of the salt bridge in an electrochemical cell?",
    back: "Completes the electric circuit by allowing ions to flow between the two half-cells, maintaining electrical neutrality without allowing the solutions to mix. Typically filter paper soaked in saturated KNO3."
  },
  {
    id: "fc_alc_elch_09",
    unitId: "unit_alc_electrochem",
    subjectId: "sub_alevel_chem",
    front: "Write the half-cell reactions in an alkaline hydrogen-oxygen fuel cell.",
    back: "Anode (oxidation): 2H2(g) + 4OH-(aq) -> 4H2O(l) + 4e-. Cathode (reduction): O2(g) + 2H2O(l) + 4e- -> 4OH-(aq). Overall: 2H2(g) + O2(g) -> 2H2O(l)."
  },
  {
    id: "fc_alc_elch_10",
    unitId: "unit_alc_electrochem",
    subjectId: "sub_alevel_chem",
    front: "How does changing concentration from 1.0 mol dm-3 affect electrode potential according to Le Chatelier?",
    back: "For M^n+(aq) + ne- <=> M(s): Increasing [M^n+] shifts equilibrium right, favouring reduction, making E more positive. Decreasing [M^n+] shifts equilibrium left, making E less positive (more negative)."
  }
];

export const part1Questions = [
  // ==========================================
  // TOPIC 1: ATOMIC STRUCTURE (20 questions)
  // ==========================================
  {
    id: "q_alc_atom_01",
    unitId: "unit_alc_atomic",
    subjectId: "sub_alevel_chem",
    question: "Define the term 'first ionisation energy' and write an equation, including state symbols, representing the first ionisation energy of sulfur. [3 marks]",
    answer: "1. Definition: The energy required to remove one mole of electrons from one mole of gaseous atoms [1 mark] to form one mole of gaseous singly charged positive ions [1 mark]. 2. Equation: S(g) -> S+(g) + e- [1 mark]."
  },
  {
    id: "q_alc_atom_02",
    unitId: "unit_alc_atomic",
    subjectId: "sub_alevel_chem",
    question: "A sample of gallium contains 60.11% 69Ga (atomic mass 68.926 u) and 39.89% 71Ga (atomic mass 70.925 u). Calculate the relative atomic mass of gallium to two decimal places. [3 marks]",
    answer: "Ar = [(60.11 x 68.926) + (39.89 x 70.925)] / 100 [1 mark]\n= (4143.14 + 2829.20) / 100 [1 mark]\n= 69.72 [1 mark]."
  },
  {
    id: "q_alc_atom_03",
    unitId: "unit_alc_atomic",
    subjectId: "sub_alevel_chem",
    question: "Write the full electronic configuration of: (i) an Fe2+ ion, (ii) a Cu atom. [2 marks]",
    answer: "(i) Fe atom is 1s2 2s2 2p6 3s2 3p6 3d6 4s2. When forming Fe2+, the 4s electrons are lost first: 1s2 2s2 2p6 3s2 3p6 3d6 [1 mark].\n(ii) Cu atom has anomalous configuration: 1s2 2s2 2p6 3s2 3p6 3d10 4s1 [1 mark]."
  },
  {
    id: "q_alc_atom_04",
    unitId: "unit_alc_atomic",
    subjectId: "sub_alevel_chem",
    question: "Explain why the first ionisation energy of oxygen is lower than that of nitrogen, despite oxygen having a higher nuclear charge. [3 marks]",
    answer: "1. Nitrogen has the electronic configuration 1s2 2s2 2p3, with three singly occupied 2p orbitals [1 mark].\n2. Oxygen has the configuration 1s2 2s2 2p4, containing one pair of electrons in a 2p orbital [1 mark].\n3. Spin-pair repulsion between the two paired electrons in the same 2p orbital raises their potential energy, so less energy is needed to remove an electron from oxygen [1 mark]."
  },
  {
    id: "q_alc_atom_05",
    unitId: "unit_alc_atomic",
    subjectId: "sub_alevel_chem",
    question: "Explain the general increase in first ionisation energy across Period 3 from sodium to argon. [3 marks]",
    answer: "1. Nuclear charge increases (number of protons increases from 11 to 18) [1 mark].\n2. Electrons are added to the same main energy level (3rd quantum shell), so shielding by inner shells remains approximately constant [1 mark].\n3. Atomic radius decreases and electrostatic attraction between the nucleus and the outermost electron increases, requiring more energy to remove an electron [1 mark]."
  },
  {
    id: "q_alc_atom_06",
    unitId: "unit_alc_atomic",
    subjectId: "sub_alevel_chem",
    question: "Successive ionisation energies for element X (in kJ mol-1) are: 578, 1817, 2745, 11578, 14831. Deduce the group of the periodic table to which element X belongs. Justify your answer. [3 marks]",
    answer: "1. Element X belongs to Group 13 (or Group 3) [1 mark].\n2. The first three ionisation energies (578, 1817, 2745 kJ mol-1) increase steadily, but there is a very large jump between the 3rd and 4th ionisation energies (from 2745 to 11578 kJ mol-1) [1 mark].\n3. This indicates that the 4th electron is being removed from an inner quantum shell closer to the nucleus experiencing significantly less shielding [1 mark]."
  },
  {
    id: "q_alc_atom_07",
    unitId: "unit_alc_atomic",
    subjectId: "sub_alevel_chem",
    question: "Sketch the 3D shapes of a 2s orbital and a 2px orbital, showing Cartesian axes. [2 marks]",
    answer: "1. 2s orbital: Spherical boundary surface centered at the origin of axes x, y, z [1 mark].\n2. 2px orbital: Dumbbell shape with two equal lobes oriented along the x-axis, with a nodal plane in the yz plane [1 mark]."
  },
  {
    id: "q_alc_atom_08",
    unitId: "unit_alc_atomic",
    subjectId: "sub_alevel_chem",
    question: "Define the term 'relative isotopic mass'. [2 marks]",
    answer: "The mass of an atom of an isotope [1 mark] compared to 1/12th of the mass of an atom of carbon-12 [1 mark]."
  },
  {
    id: "q_alc_atom_09",
    unitId: "unit_alc_atomic",
    subjectId: "sub_alevel_chem",
    question: "State the number of protons, neutrons, and electrons in a 79Br- ion. [3 marks]",
    answer: "Protons = 35 (atomic number of Br) [1 mark]. Neutrons = 79 - 35 = 44 [1 mark]. Electrons = 35 + 1 = 36 (singly charged anion) [1 mark]."
  },
  {
    id: "q_alc_atom_10",
    unitId: "unit_alc_atomic",
    subjectId: "sub_alevel_chem",
    question: "Explain why the first ionisation energy of aluminium is lower than that of magnesium. [3 marks]",
    answer: "1. Mg electron configuration is [Ne] 3s2; Al is [Ne] 3s2 3p1 [1 mark].\n2. The outermost electron in Al is in a 3p subshell, which is higher in energy than the 3s subshell [1 mark].\n3. The 3p electron also experiences additional shielding from the 3s2 electrons, making it easier to remove [1 mark]."
  },
  {
    id: "q_alc_atom_11",
    unitId: "unit_alc_atomic",
    subjectId: "sub_alevel_chem",
    question: "Chlorine has two isotopes: 35Cl (relative abundance 75.77%) and 37Cl (24.23%). How many peaks will appear in the mass spectrum of Cl2 gas corresponding to molecular ions (Cl2+), and what are their m/z values and approximate intensity ratios? [4 marks]",
    answer: "1. Three molecular ion peaks will appear [1 mark].\n2. m/z values: 70 (35Cl-35Cl+), 72 (35Cl-37Cl+ and 37Cl-35Cl+), and 74 (37Cl-37Cl+) [1 mark].\n3. Intensity ratio calculation: (3/4)^2 : 2(3/4)(1/4) : (1/4)^2 = 9/16 : 6/16 : 1/16 [1 mark].\n4. Ratio is 9 : 6 : 1 [1 mark]."
  },
  {
    id: "q_alc_atom_12",
    unitId: "unit_alc_atomic",
    subjectId: "sub_alevel_chem",
    question: "State the maximum number of electrons that can occupy: (i) the 3d subshell, (ii) the n = 4 principal energy level. [2 marks]",
    answer: "(i) 3d subshell has 5 orbitals, each holding 2 electrons = 10 electrons [1 mark].\n(ii) n = 4 level has 2n^2 = 2(4)^2 = 32 electrons (s=2, p=6, d=10, f=14) [1 mark]."
  },
  {
    id: "q_alc_atom_13",
    unitId: "unit_alc_atomic",
    subjectId: "sub_alevel_chem",
    question: "Explain why the radius of a sodium ion (Na+) is significantly smaller than the radius of a sodium atom (Na). [2 marks]",
    answer: "1. Na+ has lost its outermost 3s electron, so the ion has only two occupied quantum shells compared to three in the atom [1 mark].\n2. The remaining 10 electrons experience an effective nuclear charge of 11 protons, pulling the electrons closer to the nucleus [1 mark]."
  },
  {
    id: "q_alc_atom_14",
    unitId: "unit_alc_atomic",
    subjectId: "sub_alevel_chem",
    question: "Explain why the radius of a chloride ion (Cl-) is larger than that of a chlorine atom (Cl). [2 marks]",
    answer: "1. Cl- has one extra electron added to the 3p subshell with the same nuclear charge (17 protons) [1 mark].\n2. Increased electron-electron repulsion between the 18 electrons causes the electron cloud to expand [1 mark]."
  },
  {
    id: "q_alc_atom_15",
    unitId: "unit_alc_atomic",
    subjectId: "sub_alevel_chem",
    question: "Write an equation representing the third ionisation energy of aluminium, including state symbols. [2 marks]",
    answer: "Al2+(g) -> Al3+(g) + e- [1 mark for correct species and charges, 1 mark for state symbols (g)]."
  },
  {
    id: "q_alc_atom_16",
    unitId: "unit_alc_atomic",
    subjectId: "sub_alevel_chem",
    question: "Explain how evidence from successive ionisation energies supports the existence of electron shells in atoms. [3 marks]",
    answer: "1. Within a shell, successive ionisation energies increase steadily as electrons are removed from increasingly positive ions [1 mark].\n2. Sharp large jumps in ionisation energy occur when an electron is removed from a new shell closer to the nucleus [1 mark].\n3. The number of electrons removed before each large jump corresponds directly to the number of electrons in that shell [1 mark]."
  },
  {
    id: "q_alc_atom_17",
    unitId: "unit_alc_atomic",
    subjectId: "sub_alevel_chem",
    question: "Deduce the identity of the element in Period 2 whose third ionisation energy is much higher than its second, and write its full electronic configuration. [2 marks]",
    answer: "1. Element has 2 valence electrons in Period 2, so it is Beryllium (Be) [1 mark].\n2. Configuration: 1s2 2s2 [1 mark]."
  },
  {
    id: "q_alc_atom_18",
    unitId: "unit_alc_atomic",
    subjectId: "sub_alevel_chem",
    question: "A mass spectrometer recorded a peak at m/z = 44 with relative abundance 100, and a peak at m/z = 45 (the M+1 peak) with relative abundance 3.3. Calculate the number of carbon atoms in the molecule. [2 marks]",
    answer: "n = (abundance of M+1 peak / abundance of M peak) x (100 / 1.1) [1 mark]\nn = (3.3 / 100) x (100 / 1.1) = 3 carbon atoms (e.g. propane C3H8) [1 mark]."
  },
  {
    id: "q_alc_atom_19",
    unitId: "unit_alc_atomic",
    subjectId: "sub_alevel_chem",
    question: "Describe the trend in first ionisation energy down Group 2 from magnesium to barium. [3 marks]",
    answer: "1. First ionisation energy decreases down Group 2 [1 mark].\n2. Atomic radius increases as more electron shells are added [1 mark].\n3. Shielding by inner electron shells increases, weakening the net electrostatic attraction between the nucleus and the outermost s electrons despite increasing nuclear charge [1 mark]."
  },
  {
    id: "q_alc_atom_20",
    unitId: "unit_alc_atomic",
    subjectId: "sub_alevel_chem",
    question: "State the Aufbau principle and explain the order in which the 4s and 3d orbitals are filled and emptied. [3 marks]",
    answer: "1. Aufbau Principle states that electrons fill the lowest available energy orbital first [1 mark].\n2. The 4s orbital is lower in energy than the 3d orbitals in free atoms, so 4s fills before 3d [1 mark].\n3. Once 3d orbitals contain electrons, the 4s electrons are higher in energy and are lost first during ionisation [1 mark]."
  },

  // ==========================================
  // TOPIC 2: CHEMICAL BONDING (20 questions)
  // ==========================================
  {
    id: "q_alc_bond_01",
    unitId: "unit_alc_bonding",
    subjectId: "sub_alevel_chem",
    question: "Predict the shape and bond angle of phosphorus pentachloride (PCl5) in the gas phase using VSEPR theory. [3 marks]",
    answer: "1. P has 5 valence electrons, forms 5 bonding pairs with Cl, 0 lone pairs [1 mark].\n2. Shape: Trigonal bipyramidal [1 mark].\n3. Bond angles: 120° (equatorial-equatorial) and 90° (axial-equatorial) [1 mark]."
  },
  {
    id: "q_alc_bond_02",
    unitId: "unit_alc_bonding",
    subjectId: "sub_alevel_chem",
    question: "Explain why the bond angle in NH3 (107°) is less than in CH4 (109.5°), and even smaller in H2O (104.5°). [3 marks]",
    answer: "1. CH4 has 4 bonding pairs and 0 lone pairs, giving an ideal tetrahedral angle of 109.5° [1 mark].\n2. NH3 has 3 bonding pairs and 1 lone pair; H2O has 2 bonding pairs and 2 lone pairs [1 mark].\n3. Lone pair - bonding pair repulsion is stronger than bonding pair - bonding pair repulsion, compressing the bonding pairs inward by ~2.5° per lone pair [1 mark]."
  },
  {
    id: "q_alc_bond_03",
    unitId: "unit_alc_bonding",
    subjectId: "sub_alevel_chem",
    question: "Explain why ethanol (C2H5OH, Mr=46) has a boiling point of 78 °C, whereas methoxymethane (CH3OCH3, Mr=46) has a boiling point of -24 °C. [3 marks]",
    answer: "1. Ethanol molecules have a hydrogen atom directly bonded to an electronegative oxygen atom (O-H bond) [1 mark].\n2. This enables ethanol molecules to form strong intermolecular hydrogen bonds with each other [1 mark].\n3. Methoxymethane cannot form hydrogen bonds with itself (no O-H group) and only forms weaker permanent dipole-dipole attractions and London dispersion forces, requiring much less energy to separate [1 mark]."
  },
  {
    id: "q_alc_bond_04",
    unitId: "unit_alc_bonding",
    subjectId: "sub_alevel_chem",
    question: "Describe the formation of a dative covalent bond in the ammonium ion (NH4+). [2 marks]",
    answer: "1. An ammonia (NH3) molecule possesses a lone pair of electrons on its nitrogen atom [1 mark].\n2. The lone pair is donated into an empty 1s orbital of a hydrogen ion (H+), forming a coordinate bond identical in length and strength to the other N-H bonds [1 mark]."
  },
  {
    id: "q_alc_bond_05",
    unitId: "unit_alc_bonding",
    subjectId: "sub_alevel_chem",
    question: "Compare the structures and melting points of magnesium oxide (MgO) and sodium chloride (NaCl). Explain the difference in melting points. [4 marks]",
    answer: "1. Both possess giant 3D ionic lattices held by electrostatic attraction between oppositely charged ions [1 mark].\n2. In MgO, the ions are Mg2+ and O2-; in NaCl, the ions are Na+ and Cl- [1 mark].\n3. The charges on Mg2+ and O2- are double those on Na+ and Cl- (+2/-2 vs +1/-1) [1 mark].\n4. Additionally, Mg2+ and O2- have smaller ionic radii than Na+ and Cl-, resulting in vastly stronger electrostatic attraction and a much higher melting point for MgO (2852 °C vs 801 °C) [1 mark]."
  },
  {
    id: "q_alc_bond_06",
    unitId: "unit_alc_bonding",
    subjectId: "sub_alevel_chem",
    question: "Using hybridization theory, describe the bonding in an ethene (C2H4) molecule. [4 marks]",
    answer: "1. Each carbon atom undergoes sp2 hybridization, forming three planar sp2 hybrid orbitals at 120° angles and leaving one unhybridized 2p orbital [1 mark].\n2. Two sp2 orbitals on each carbon overlap head-on with 1s orbitals of hydrogen to form two C-H σ bonds [1 mark].\n3. One sp2 orbital on each carbon overlaps head-on to form a C-C σ bond along the internuclear axis [1 mark].\n4. The two parallel unhybridized 2p orbitals overlap sideways above and below the molecular plane to form a C=C π bond [1 mark]."
  },
  {
    id: "q_alc_bond_07",
    unitId: "unit_alc_bonding",
    subjectId: "sub_alevel_chem",
    question: "Explain why carbon tetrachloride (CCl4) is a non-polar molecule, even though each C-Cl bond is polar. [2 marks]",
    answer: "1. CCl4 has a regular, symmetrical tetrahedral geometry [1 mark].\n2. The four C-Cl bond dipole vectors cancel each other out completely, resulting in a zero resultant molecular dipole moment [1 mark]."
  },
  {
    id: "q_alc_bond_08",
    unitId: "unit_alc_bonding",
    subjectId: "sub_alevel_chem",
    question: "Describe the origin of London dispersion (instantaneous dipole - induced dipole) forces. [3 marks]",
    answer: "1. Electrons within an atom or molecule are in continuous motion [1 mark].\n2. At any given instant, an uneven distribution of electron density creates a temporary instantaneous dipole [1 mark].\n3. This temporary dipole induces an opposing dipole in an adjacent atom or molecule, producing a weak electrostatic attraction between them [1 mark]."
  },
  {
    id: "q_alc_bond_09",
    unitId: "unit_alc_bonding",
    subjectId: "sub_alevel_chem",
    front: "",
    question: "Predict the shape and bond angle of: (i) sulfur hexafluoride (SF6), (ii) chlorine trifluoride (ClF3). [4 marks]",
    answer: "(i) SF6: 6 bonding pairs, 0 lone pairs. Octahedral shape, bond angle 90° [2 marks].\n(ii) ClF3: Cl has 7 valence electrons, forms 3 BP and 2 LP (total 5 pairs, based on trigonal bipyramidal). Shape is T-shaped, bond angle ~87.5° (<90°) [2 marks]."
  },
  {
    id: "q_alc_bond_10",
    unitId: "unit_alc_bonding",
    subjectId: "sub_alevel_chem",
    question: "Explain why copper is malleable and an excellent electrical conductor. [3 marks]",
    answer: "1. Copper has a metallic structure: positive metal ions surrounded by a delocalised sea of electrons [1 mark].\n2. Electrical conductivity: The delocalised electrons are free to drift through the lattice when a potential difference is applied [1 mark].\n3. Malleability: Layers of positive ions can slide past each other without breaking metallic bonds because the delocalised electrons adapt to the new positions [1 mark]."
  },
  {
    id: "q_alc_bond_11",
    unitId: "unit_alc_bonding",
    subjectId: "sub_alevel_chem",
    question: "State the Pauling electronegativity values trend across Period 3 and explain why fluorine is the most electronegative element. [3 marks]",
    answer: "1. Electronegativity increases across Period 3 from Na to Cl [1 mark].\n2. Fluorine has a high nuclear charge relative to its small atomic radius (only two shells: 1s and 2s, 2p) [1 mark].\n3. Bonding electron pairs experience very little shielding and are very close to the fluorine nucleus, so they are attracted most strongly [1 mark]."
  },
  {
    id: "q_alc_bond_12",
    unitId: "unit_alc_bonding",
    subjectId: "sub_alevel_chem",
    question: "Explain why hydrogen fluoride (HF) has a higher boiling point than hydrogen chloride (HCl), but hydrogen iodide (HI) has a higher boiling point than HCl. [4 marks]",
    answer: "1. HF forms hydrogen bonds between molecules because fluorine is small and highly electronegative [1 mark].\n2. Hydrogen bonds are significantly stronger than permanent dipole-dipole forces, so HF has a higher boiling point than HCl [1 mark].\n3. Comparing HCl, HBr, and HI, neither forms hydrogen bonds [1 mark].\n4. HI has many more electrons than HCl (54 vs 18), resulting in much stronger London dispersion forces that outweigh dipole-dipole forces [1 mark]."
  },
  {
    id: "q_alc_bond_13",
    unitId: "unit_alc_bonding",
    subjectId: "sub_alevel_chem",
    question: "Draw a dot-and-cross diagram for aluminium chloride dimer (Al2Cl6), indicating all dative covalent bonds. [3 marks]",
    answer: "1. Two Al atoms, each bonded covalently to 2 terminal Cl atoms (single covalent bonds) [1 mark].\n2. Two bridging Cl atoms, each bonded covalently to one Al and donating a lone pair (dative bond) to the other Al atom [1 mark].\n3. Correct valence electrons shown for all chlorine atoms (3 lone pairs each) and correct coordinate arrows or pairs [1 mark]."
  },
  {
    id: "q_alc_bond_14",
    unitId: "unit_alc_bonding",
    subjectId: "sub_alevel_chem",
    question: "State the geometry and bond angle around the carbon atom in: (i) HCN, (ii) H2CO (methanal). [2 marks]",
    answer: "(i) HCN: Linear (2 electron regions: H-C σ bond and C≡N triple bond), bond angle 180° [1 mark].\n(ii) H2CO: Trigonal planar (3 electron regions: two C-H σ bonds and one C=O double bond), bond angle ~120° [1 mark]."
  },
  {
    id: "q_alc_bond_15",
    unitId: "unit_alc_bonding",
    subjectId: "sub_alevel_chem",
    question: "Explain why solid sodium chloride does not conduct electricity, but molten sodium chloride does. [2 marks]",
    answer: "1. In solid NaCl, Na+ and Cl- ions are held rigidly in fixed positions in the giant ionic lattice and cannot move [1 mark].\n2. In molten NaCl, the lattice is broken down and ions are free to move and carry electric charge [1 mark]."
  },
  {
    id: "q_alc_bond_16",
    unitId: "unit_alc_bonding",
    subjectId: "sub_alevel_chem",
    question: "State and explain the shape of the carbonate ion (CO3 2-). [3 marks]",
    answer: "1. Central carbon atom has 3 regions of electron density (resonance hybrid with 3 equivalent C-O bonds, 0 lone pairs) [1 mark].\n2. Shape: Trigonal planar [1 mark].\n3. Bond angle: Exactly 120° because all three bonds are identical due to delocalisation of negative charge [1 mark]."
  },
  {
    id: "q_alc_bond_17",
    unitId: "unit_alc_bonding",
    subjectId: "sub_alevel_chem",
    question: "Differentiate between intramolecular and intermolecular forces, giving an example of each. [2 marks]",
    answer: "1. Intramolecular forces are strong chemical bonds holding atoms together within a single molecule (e.g. covalent bond in H-Cl) [1 mark].\n2. Intermolecular forces are weaker attractions between separate molecules (e.g. dipole-dipole or London dispersion forces between HCl molecules) [1 mark]."
  },
  {
    id: "q_alc_bond_18",
    unitId: "unit_alc_bonding",
    subjectId: "sub_alevel_chem",
    question: "Explain why silicon dioxide (SiO2) has a very high melting point (1710 °C) while carbon dioxide (CO2) is a gas at room temperature (-78.5 °C sublimation). [3 marks]",
    answer: "1. SiO2 has a giant covalent lattice structure where every Si atom is bonded to 4 O atoms by strong covalent bonds in a 3D network [1 mark].\n2. Melting SiO2 requires breaking many strong covalent bonds throughout the lattice, requiring massive thermal energy [1 mark].\n3. CO2 is simple molecular, consisting of separate CO2 molecules held together only by weak London dispersion forces that require very little energy to overcome [1 mark]."
  },
  {
    id: "q_alc_bond_19",
    unitId: "unit_alc_bonding",
    subjectId: "sub_alevel_chem",
    question: "Predict whether a PH3 molecule is polar or non-polar. Explain your reasoning. [2 marks]",
    answer: "1. PH3 is polar [1 mark].\n2. It has a trigonal pyramidal shape (3 BP, 1 LP) which is asymmetrical; although P and H have very similar electronegativities, the lone pair creates an asymmetrical charge distribution and a dipole [1 mark]."
  },
  {
    id: "q_alc_bond_20",
    unitId: "unit_alc_bonding",
    subjectId: "sub_alevel_chem",
    question: "Explain the bonding in carbon monoxide (CO) using dot-and-cross representation. [3 marks]",
    answer: "1. C has 4 valence electrons, O has 6 valence electrons [1 mark].\n2. They share two covalent electron pairs (two normal covalent bonds) [1 mark].\n3. O donates a third electron pair to C, forming a dative (coordinate) covalent bond, giving both atoms a stable octet (triple bond C≡O) [1 mark]."
  },

  // ==========================================
  // TOPIC 3: STATES OF MATTER (20 questions)
  // ==========================================
  {
    id: "q_alc_stat_01",
    unitId: "unit_alc_states",
    subjectId: "sub_alevel_chem",
    question: "A 0.150 g sample of a volatile organic liquid was vaporised. At 95 °C and 101 kPa, the vapor occupied a volume of 55.4 cm^3. Calculate the relative molecular mass (Mr) of the liquid. (R = 8.314 J K-1 mol-1). [4 marks]",
    answer: "1. Convert units: T = 95 + 273.15 = 368.15 K; p = 101 x 10^3 Pa; V = 55.4 x 10^-6 m^3 [1 mark].\n2. Use pV = nRT -> n = pV / RT = (101,000 x 55.4 x 10^-6) / (8.314 x 368.15) [1 mark].\n3. n = 5.5954 / 3060.8 = 1.828 x 10^-3 mol [1 mark].\n4. Mr = m / n = 0.150 / (1.828 x 10^-3) = 82.1 g mol-1 (Mr = 82.1) [1 mark]."
  },
  {
    id: "q_alc_stat_02",
    unitId: "unit_alc_states",
    subjectId: "sub_alevel_chem",
    question: "State two reasons why carbon dioxide gas deviates from ideal gas behaviour at high pressure and low temperature. [2 marks]",
    answer: "1. At high pressure, the volume occupied by the gas molecules themselves is no longer negligible compared to the total volume [1 mark].\n2. At low temperature, molecules move slowly enough that intermolecular attractive forces become significant, pulling molecules closer and reducing the pressure exerted on the container walls [1 mark]."
  },
  {
    id: "q_alc_stat_03",
    unitId: "unit_alc_states",
    subjectId: "sub_alevel_chem",
    question: "Calculate the volume occupied by 2.20 g of carbon dioxide gas at 20 °C and 1.00 x 10^5 Pa. (Ar: C=12.0, O=16.0; R = 8.314 J K-1 mol-1). [3 marks]",
    answer: "1. Mr(CO2) = 12.0 + 32.0 = 44.0 g mol-1; n = 2.20 / 44.0 = 0.0500 mol [1 mark].\n2. T = 20 + 273 = 293 K; V = nRT / p = (0.0500 x 8.314 x 293) / (1.00 x 10^5) [1 mark].\n3. V = 121.8 / 100,000 = 1.22 x 10^-3 m^3 (= 1.22 dm^3) [1 mark]."
  },
  {
    id: "q_alc_stat_04",
    unitId: "unit_alc_states",
    subjectId: "sub_alevel_chem",
    question: "Describe and explain the electrical conductivity of: (i) graphite, (ii) diamond, (iii) copper, (iv) solid sodium chloride. [4 marks]",
    answer: "(i) Graphite: Conducts electricity because each carbon atom has one delocalised electron free to move along hexagonal sheets [1 mark].\n(ii) Diamond: Does not conduct because all 4 valence electrons per carbon are localised in tetrahedral σ bonds (no mobile charge carriers) [1 mark].\n(iii) Copper: Excellent conductor because delocalised valence electrons move freely through metallic lattice [1 mark].\n(iv) Solid NaCl: Does not conduct because ions are held firmly in fixed lattice sites [1 mark]."
  },
  {
    id: "q_alc_stat_05",
    unitId: "unit_alc_states",
    subjectId: "sub_alevel_chem",
    question: "Explain why ice floats on water, and discuss the biological importance of this property. [3 marks]",
    answer: "1. In ice, each water molecule forms four hydrogen bonds in an open, tetrahedral crystalline network, leaving large spaces in the lattice [1 mark].\n2. Consequently, solid ice has a lower density than liquid water at 0 °C and floats [1 mark].\n3. Biological importance: Floating ice forms an insulating layer on the surface of ponds/lakes, preventing the water beneath from freezing solid and preserving aquatic life during winter [1 mark]."
  },
  {
    id: "q_alc_stat_06",
    unitId: "unit_alc_states",
    subjectId: "sub_alevel_chem",
    question: "A cylinder containing 5.00 dm^3 of nitrogen gas at 2.50 x 10^5 Pa and 25 °C is heated to 100 °C while the volume is compressed to 2.00 dm^3. Calculate the new pressure of the gas. [3 marks]",
    answer: "1. T1 = 25 + 273 = 298 K; T2 = 100 + 273 = 373 K [1 mark].\n2. Use (p1 x V1) / T1 = (p2 x V2) / T2 [1 mark].\n3. p2 = (p1 x V1 x T2) / (V2 x T1) = (2.50 x 10^5 x 5.00 x 373) / (2.00 x 298) = 7.82 x 10^5 Pa [1 mark]."
  },
  {
    id: "q_alc_stat_07",
    unitId: "unit_alc_states",
    subjectId: "sub_alevel_chem",
    question: "Explain the differences in melting points of: sodium (98 °C), magnesium (650 °C), and aluminium (660 °C). [3 marks]",
    answer: "1. All three possess metallic lattices with positive ions surrounded by delocalised electrons [1 mark].\n2. Going from Na+ to Mg2+ to Al3+, ionic charge increases (+1 to +2 to +3) and ionic radius decreases [1 mark].\n3. The number of delocalised electrons per atom increases (1 to 2 to 3), creating progressively stronger electrostatic attraction between cations and electrons, requiring more thermal energy to break the lattice [1 mark]."
  },
  {
    id: "q_alc_stat_08",
    unitId: "unit_alc_states",
    subjectId: "sub_alevel_chem",
    question: "Contrast the crystal structures of iodine (I2) and diamond. [3 marks]",
    answer: "1. Iodine forms a simple molecular crystal consisting of discrete I2 molecules held by weak London dispersion forces [1 mark].\n2. Diamond forms a giant covalent lattice where every carbon atom is bonded to 4 others by strong covalent bonds in a 3D network [1 mark].\n3. Consequently, iodine sublimes easily at low temperatures, whereas diamond has an extremely high sublimation temperature (~3800 K) [1 mark]."
  },
  {
    id: "q_alc_stat_09",
    unitId: "unit_alc_states",
    subjectId: "sub_alevel_chem",
    question: "What is an electron density map, and how does it provide experimental evidence for: (i) ionic bonding, (ii) covalent bonding? [3 marks]",
    answer: "1. An electron density map is generated from X-ray diffraction data showing the distribution of electrons in a crystal [1 mark].\n2. Ionic bonding (e.g. NaCl): Shows spherical contour lines of electron density completely separated by regions of zero electron density between ions [1 mark].\n3. Covalent bonding (e.g. diamond): Shows electron density continuous between adjacent nuclei, with high density concentrated between the bonded atoms [1 mark]."
  },
  {
    id: "q_alc_stat_10",
    unitId: "unit_alc_states",
    subjectId: "sub_alevel_chem",
    question: "Define the term 'critical temperature' of a gas. [2 marks]",
    answer: "The temperature above which a gas cannot be liquefied, regardless of the amount of pressure applied [2 marks]."
  },
  {
    id: "q_alc_stat_11",
    unitId: "unit_alc_states",
    subjectId: "sub_alevel_chem",
    question: "Calculate the density of sulfur dioxide gas (SO2) in g dm^-3 at 30 °C and 98.0 kPa. (Ar: S=32.1, O=16.0; R = 8.314 J K-1 mol-1). [3 marks]",
    answer: "1. Mr(SO2) = 32.1 + 32.0 = 64.1 g mol-1; T = 30 + 273.15 = 303.15 K [1 mark].\n2. From pV = (m/Mr)RT -> density ρ = m/V = (p x Mr) / (RT) [1 mark].\n3. ρ = (98,000 x 64.1) / (8.314 x 303.15) = 6281800 / 2520.4 = 2492 g m^-3 = 2.49 g dm^-3 [1 mark]."
  },
  {
    id: "q_alc_stat_12",
    unitId: "unit_alc_states",
    subjectId: "sub_alevel_chem",
    question: "Explain why boiling point is a better measure of intermolecular force strength than melting point. [2 marks]",
    answer: "1. During boiling, intermolecular forces are completely broken as molecules separate into the gas phase [1 mark].\n2. During melting, intermolecular forces are only partially disrupted, and melting point is also heavily influenced by crystal packing efficiency [1 mark]."
  },
  {
    id: "q_alc_stat_13",
    unitId: "unit_alc_states",
    subjectId: "sub_alevel_chem",
    question: "State Graham's law of effusion and calculate the relative rate of effusion of helium compared to methane (CH4). [3 marks]",
    answer: "1. Graham's law: Rate of effusion is inversely proportional to the square root of molar mass: Rate ∝ 1/√(Mr) [1 mark].\n2. Rate(He) / Rate(CH4) = √(Mr(CH4) / Mr(He)) = √(16.0 / 4.00) [1 mark].\n3. = √4.0 = 2.0 (Helium effuses twice as fast as methane) [1 mark]."
  },
  {
    id: "q_alc_stat_14",
    unitId: "unit_alc_states",
    subjectId: "sub_alevel_chem",
    question: "Explain why real gas pressure is lower than ideal gas pressure at intermediate pressures. [2 marks]",
    answer: "1. Real gas molecules experience intermolecular attractive forces [1 mark].\n2. As a molecule approaches the wall, it is pulled backward by neighbouring molecules, decreasing the force and frequency of collisions with the wall [1 mark]."
  },
  {
    id: "q_alc_stat_15",
    unitId: "unit_alc_states",
    subjectId: "sub_alevel_chem",
    question: "Describe the structure of graphene and state two of its notable physical properties. [3 marks]",
    answer: "1. A single two-dimensional layer of carbon atoms arranged in a hexagonal honeycomb lattice with sp2 hybridization [1 mark].\n2. Properties: (i) Exceptionally high tensile strength due to strong C-C σ bonds, (ii) Exceptional electrical conductivity due to delocalised π electrons across the sheet [2 marks]."
  },
  {
    id: "q_alc_stat_16",
    unitId: "unit_alc_states",
    subjectId: "sub_alevel_chem",
    question: "A gas mixture contains 0.40 mol O2 and 1.60 mol N2 in a container at total pressure 200 kPa. Calculate the partial pressure of each gas. [3 marks]",
    answer: "1. Total moles = 0.40 + 1.60 = 2.00 mol [1 mark].\n2. Mole fraction: χ(O2) = 0.40/2.00 = 0.20; χ(N2) = 1.60/2.00 = 0.80 [1 mark].\n3. p(O2) = 0.20 x 200 = 40.0 kPa; p(N2) = 0.80 x 200 = 160 kPa [1 mark]."
  },
  {
    id: "q_alc_stat_17",
    unitId: "unit_alc_states",
    subjectId: "sub_alevel_chem",
    question: "Explain the difference between crystalline and amorphous solids with examples. [2 marks]",
    answer: "1. Crystalline solids have a regular, repeating long-range 3D arrangement of particles with sharp melting points (e.g. NaCl, quartz) [1 mark].\n2. Amorphous solids lack long-range periodic order, melting over a range of temperatures (e.g. glass, polymers) [1 mark]."
  },
  {
    id: "q_alc_stat_18",
    unitId: "unit_alc_states",
    subjectId: "sub_alevel_chem",
    question: "Calculate the root-mean-square speed (c_rms) of nitrogen molecules (N2) at 298 K. (M = 0.0280 kg mol-1; R = 8.314 J K-1 mol-1). [3 marks]",
    answer: "1. c_rms = √(3RT / M) [1 mark].\n2. c_rms = √[(3 x 8.314 x 298) / 0.0280] = √(7432.7 / 0.0280) = √265454 [1 mark].\n3. = 515 m s^-1 [1 mark]."
  },
  {
    id: "q_alc_stat_19",
    unitId: "unit_alc_states",
    subjectId: "sub_alevel_chem",
    question: "State how the van der Waals equation modifies the ideal gas equation pV = nRT for real gases. [2 marks]",
    answer: "1. Pressure correction: (p + an^2/V^2) accounts for attractive intermolecular forces [1 mark].\n2. Volume correction: (V - nb) accounts for the finite volume occupied by the gas molecules themselves [1 mark]."
  },
  {
    id: "q_alc_stat_20",
    unitId: "unit_alc_states",
    subjectId: "sub_alevel_chem",
    question: "Explain why boiling occurs at a specific temperature for a pure liquid at constant atmospheric pressure. [2 marks]",
    answer: "1. Boiling occurs when the vapor pressure of the liquid equals the external atmospheric pressure [1 mark].\n2. Vapor bubbles can then form throughout the liquid rather than just at the surface without being collapsed by atmospheric pressure [1 mark]."
  },

  // ==========================================
  // TOPIC 4: CHEMICAL ENERGETICS (20 questions)
  // ==========================================
  {
    id: "q_alc_enrg_01",
    unitId: "unit_alc_energetics",
    subjectId: "sub_alevel_chem",
    question: "In a calorimetry experiment, 50.0 cm^3 of 1.00 mol dm^-3 HCl was mixed with 50.0 cm^3 of 1.00 mol dm^-3 NaOH in an insulated cup. The temperature rose from 20.2 °C to 26.9 °C. Calculate the standard enthalpy change of neutralisation in kJ mol^-1. (Assume density = 1.00 g cm^-3, c = 4.18 J g^-1 K^-1). [4 marks]",
    answer: "1. Total mass m = 50.0 + 50.0 = 100.0 g; ΔT = 26.9 - 20.2 = 6.7 K [1 mark].\n2. Heat evolved q = m c ΔT = 100.0 x 4.18 x 6.7 = 2800.6 J = 2.801 kJ [1 mark].\n3. Moles of H2O formed = n(HCl) = c x V = 1.00 x 0.0500 = 0.0500 mol [1 mark].\n4. ΔHneut = -q / n = -2.801 / 0.0500 = -56.0 kJ mol^-1 (negative sign required for exothermic) [1 mark]."
  },
  {
    id: "q_alc_enrg_02",
    unitId: "unit_alc_energetics",
    subjectId: "sub_alevel_chem",
    question: "Use the following standard enthalpy changes of combustion to calculate the standard enthalpy change of formation of propane (C3H8): ΔHc°[C(s)] = -393.5 kJ mol^-1, ΔHc°[H2(g)] = -285.8 kJ mol^-1, ΔHc°[C3H8(g)] = -2219.2 kJ mol^-1. [4 marks]",
    answer: "1. Target equation: 3C(s) + 4H2(g) -> C3H8(g) [1 mark].\n2. Using Hess's law: ΔHf° = Σ ΔHc°(reactants) - Σ ΔHc°(products) [1 mark].\n3. ΔHf° = [3 x (-393.5) + 4 x (-285.8)] - (-2219.2) [1 mark].\n4. ΔHf° = [-1180.5 - 1143.2] + 2219.2 = -2323.7 + 2219.2 = -104.5 kJ mol^-1 [1 mark]."
  },
  {
    id: "q_alc_enrg_03",
    unitId: "unit_alc_energetics",
    subjectId: "sub_alevel_chem",
    question: "Use the following mean bond enthalpies to estimate the enthalpy change for the reaction: C2H4(g) + H2(g) -> C2H6(g). Bond enthalpies (kJ mol^-1): C=C: 612; C-C: 348; C-H: 412; H-H: 436. [4 marks]",
    answer: "1. Bonds broken: 1 x (C=C) + 1 x (H-H) = 612 + 436 = +1048 kJ mol^-1 [1 mark] (note: 4 C-H bonds can be cancelled from both sides).\n2. Bonds formed: 1 x (C-C) + 2 x (C-H) = 348 + 2(412) = 348 + 824 = -1172 kJ mol^-1 [1 mark].\n3. ΔH = Σ(bonds broken) - Σ(bonds formed) = +1048 - 1172 [1 mark].\n4. ΔH = -124 kJ mol^-1 [1 mark]."
  },
  {
    id: "q_alc_enrg_04",
    unitId: "unit_alc_energetics",
    subjectId: "sub_alevel_chem",
    question: "Define the term 'lattice energy' and write an equation representing the lattice energy of magnesium chloride (MgCl2). [3 marks]",
    answer: "1. Definition: The enthalpy change when one mole of an ionic compound is formed from its constituent gaseous ions under standard conditions [2 marks].\n2. Equation: Mg2+(g) + 2Cl-(g) -> MgCl2(s) [1 mark]."
  },
  {
    id: "q_alc_enrg_05",
    unitId: "unit_alc_energetics",
    subjectId: "sub_alevel_chem",
    question: "Calculate the lattice energy of sodium chloride (NaCl) using the following Born-Haber data (kJ mol^-1): ΔHf°(NaCl) = -411; ΔHat°(Na) = +108; IE1(Na) = +496; ΔHat°(Cl2) = +121; EA1(Cl) = -349. [4 marks]",
    answer: "1. Born-Haber relationship: ΔHf° = ΔHat(Na) + IE1(Na) + ΔHat(Cl) + EA1(Cl) + ΔHlatt [1 mark].\n2. -411 = +108 + 496 + 121 + (-349) + ΔHlatt [1 mark].\n3. -411 = +376 + ΔHlatt [1 mark].\n4. ΔHlatt = -411 - 376 = -787 kJ mol^-1 [1 mark]."
  },
  {
    id: "q_alc_enrg_06",
    unitId: "unit_alc_energetics",
    subjectId: "sub_alevel_chem",
    question: "Explain why the theoretical lattice energy of silver iodide (AgI) calculated using an electrostatic ionic model is significantly less exothermic than the experimental value obtained from a Born-Haber cycle. [3 marks]",
    answer: "1. The purely ionic model assumes point charges with 100% spherical ionic bonding [1 mark].\n2. The Ag+ cation has high polarising power due to its d10 electron configuration and polarises the large, easily polarisable iodide anion (I-) [1 mark].\n3. This creates significant covalent character in the bonding, providing additional bonding stability and making the experimental lattice energy more exothermic [1 mark]."
  },
  {
    id: "q_alc_enrg_07",
    unitId: "unit_alc_energetics",
    subjectId: "sub_alevel_chem",
    question: "Define enthalpy change of hydration (ΔHhyd°) and enthalpy change of solution (ΔHsol°). [3 marks]",
    answer: "1. ΔHhyd°: The enthalpy change when one mole of gaseous ions is completely dissolved in water to form an infinitely dilute solution: X+(g) + aq -> X+(aq) [1.5 marks].\n2. ΔHsol°: The enthalpy change when one mole of an ionic solid dissolves in excess solvent to give an infinitely dilute solution: XY(s) + aq -> X+(aq) + Y-(aq) [1.5 marks]."
  },
  {
    id: "q_alc_enrg_08",
    unitId: "unit_alc_energetics",
    subjectId: "sub_alevel_chem",
    question: "Given: ΔHlatt°(KCl) = -711 kJ mol^-1; ΔHhyd°(K+) = -322 kJ mol^-1; ΔHhyd°(Cl-) = -364 kJ mol^-1. Calculate the enthalpy change of solution of potassium chloride. [3 marks]",
    answer: "1. ΔHsol° = -ΔHlatt° + Σ ΔHhyd°(ions) [1 mark].\n2. ΔHsol° = -(-711) + (-322) + (-364) [1 mark].\n3. ΔHsol° = +711 - 686 = +25 kJ mol^-1 [1 mark]."
  },
  {
    id: "q_alc_enrg_09",
    unitId: "unit_alc_energetics",
    subjectId: "sub_alevel_chem",
    question: "Explain why the enthalpy of hydration becomes more exothermic from Na+ to Mg2+ to Al3+. [3 marks]",
    answer: "1. Ionic charge increases: Na+ (+1) < Mg2+ (+2) < Al3+ (+3) [1 mark].\n2. Ionic radius decreases: Na+ (102 pm) > Mg2+ (72 pm) > Al3+ (54 pm) [1 mark].\n3. Charge density increases dramatically, creating much stronger electrostatic attractions with the partial negative δ- oxygen atoms of surrounding water dipoles [1 mark]."
  },
  {
    id: "q_alc_enrg_10",
    unitId: "unit_alc_energetics",
    subjectId: "sub_alevel_chem",
    question: "Why does the second electron affinity of oxygen (O-(g) + e- -> O2-(g)) have an endothermic value (+798 kJ mol^-1)? [2 marks]",
    answer: "1. An electron is being added to an already negatively charged ion (O-) [1 mark].\n2. Electrostatic repulsion between like negative charges must be overcome, which requires an input of energy [1 mark]."
  },
  {
    id: "q_alc_enrg_11",
    unitId: "unit_alc_energetics",
    subjectId: "sub_alevel_chem",
    question: "Calculate the standard enthalpy of combustion of methanol (CH3OH(l)) using the following standard enthalpies of formation: ΔHf°[CH3OH(l)] = -239 kJ mol^-1; ΔHf°[CO2(g)] = -394 kJ mol^-1; ΔHf°[H2O(l)] = -286 kJ mol^-1. [4 marks]",
    answer: "1. Combustion equation: CH3OH(l) + 1.5 O2(g) -> CO2(g) + 2H2O(l) [1 mark].\n2. ΔHc° = Σ ΔHf°(products) - Σ ΔHf°(reactants) [1 mark].\n3. ΔHc° = [(-394) + 2(-286)] - [(-239) + 1.5(0)] [1 mark].\n4. ΔHc° = [-394 - 572] - (-239) = -966 + 239 = -727 kJ mol^-1 [1 mark]."
  },
  {
    id: "q_alc_enrg_12",
    unitId: "unit_alc_energetics",
    subjectId: "sub_alevel_chem",
    question: "Explain why enthalpy changes calculated using mean bond enthalpies differ from values obtained experimentally using standard enthalpies of formation. [2 marks]",
    answer: "1. Mean bond enthalpies are averaged over many different chemical environments in different molecules [1 mark].\n2. In a specific molecule, the exact strength of a bond is influenced by neighbouring atoms and resonance/delocalisation, and bond enthalpies only apply strictly to gaseous states [1 mark]."
  },
  {
    id: "q_alc_enrg_13",
    unitId: "unit_alc_energetics",
    subjectId: "sub_alevel_chem",
    question: "State two major sources of experimental error in a simple laboratory spirit burner calorimetry experiment. [2 marks]",
    answer: "1. Heat loss to the surroundings and to the copper calorimeter rather than water [1 mark].\n2. Incomplete combustion of fuel (producing soot/CO), or evaporation of fuel from the wick before weighing [1 mark]."
  },
  {
    id: "q_alc_enrg_14",
    unitId: "unit_alc_energetics",
    subjectId: "sub_alevel_chem",
    question: "Define entropy (S) and state whether entropy increases or decreases when ammonium chloride dissolves in water: NH4Cl(s) -> NH4+(aq) + Cl-(aq). [3 marks]",
    answer: "1. Entropy is a measure of the disorder or randomness of a system / number of possible arrangements of energy quanta and particles [2 marks].\n2. Entropy increases (ΔS > 0) because an ordered crystalline lattice breaks down into randomly distributed ions dispersed throughout the solution [1 mark]."
  },
  {
    id: "q_alc_enrg_15",
    unitId: "unit_alc_energetics",
    subjectId: "sub_alevel_chem",
    question: "For a reaction: ΔH = +178 kJ mol^-1 and ΔS = +161 J K^-1 mol^-1. Calculate the minimum temperature in Kelvin at which this reaction becomes feasible (spontaneous). [3 marks]",
    answer: "1. Feasibility requires ΔG = ΔH - TΔS <= 0, so at equilibrium T = ΔH / ΔS [1 mark].\n2. Convert ΔS to kJ K^-1 mol^-1: ΔS = 161 / 1000 = 0.161 kJ K^-1 mol^-1 [1 mark].\n3. T = 178 / 0.161 = 1106 K (reaction is feasible above 1106 K) [1 mark]."
  },
  {
    id: "q_alc_enrg_16",
    unitId: "unit_alc_energetics",
    subjectId: "sub_alevel_chem",
    question: "Explain why standard enthalpy of formation of an element in its standard state (e.g. O2(g)) is defined as zero. [2 marks]",
    answer: "1. Enthalpy of formation is defined relative to elements in their standard states [1 mark].\n2. Forming an element from itself involves zero chemical change and zero enthalpy change, making it the reference baseline of 0 kJ mol^-1 [1 mark]."
  },
  {
    id: "q_alc_enrg_17",
    unitId: "unit_alc_energetics",
    subjectId: "sub_alevel_chem",
    question: "State Gibbs free energy equation and explain how a reaction with an endothermic enthalpy change can still be spontaneous at room temperature. [3 marks]",
    answer: "1. ΔG = ΔH - TΔS [1 mark].\n2. For an endothermic reaction (ΔH > 0), the reaction can only be spontaneous (ΔG < 0) if ΔS is positive and sufficiently large [1 mark].\n3. At room temperature, if TΔS > ΔH, the overall ΔG is negative, driving spontaneity [1 mark]."
  },
  {
    id: "q_alc_enrg_18",
    unitId: "unit_alc_energetics",
    subjectId: "sub_alevel_chem",
    question: "Draw an enthalpy profile diagram for an exothermic reaction, labeling: reactants, products, activation energy (Ea), and enthalpy change (ΔH). [3 marks]",
    answer: "1. Reactants drawn at a higher energy level than products [1 mark].\n2. An upward curve from reactants to peak showing Activation Energy (Ea) labeled from reactant level to transition state peak [1 mark].\n3. Downward arrow from reactant level to product level labeled ΔH (negative) [1 mark]."
  },
  {
    id: "q_alc_enrg_19",
    unitId: "unit_alc_energetics",
    subjectId: "sub_alevel_chem",
    question: "Explain the trend in thermal stability of Group 2 carbonates (MgCO3 to BaCO3) down the group in terms of enthalpy and ionic polarization. [3 marks]",
    answer: "1. Thermal stability increases down Group 2 from MgCO3 to BaCO3 [1 mark].\n2. Cation radius increases (Mg2+ < Ca2+ < Sr2+ < Ba2+) while charge remains +2, so charge density decreases down the group [1 mark].\n3. Smaller cations (Mg2+) polarise the carbonate ion's C-O bonds more strongly, weakening them and facilitating decomposition into oxide and CO2 at lower temperatures [1 mark]."
  },
  {
    id: "q_alc_enrg_20",
    unitId: "unit_alc_energetics",
    subjectId: "sub_alevel_chem",
    question: "Calculate the energy change in kJ when 1.00 mole of water freezes at 0 °C. Given: enthalpy of fusion of ice = +6.01 kJ mol^-1. [2 marks]",
    answer: "1. Freezing is the exact reverse of melting (fusion) [1 mark].\n2. ΔH = -ΔHfus = -6.01 kJ mol^-1 (exothermic, releases 6.01 kJ of energy) [1 mark]."
  },

  // ==========================================
  // TOPIC 5: ELECTROCHEMISTRY (20 questions)
  // ==========================================
  {
    id: "q_alc_elch_01",
    unitId: "unit_alc_electrochem",
    subjectId: "sub_alevel_chem",
    question: "A standard electrochemical cell is set up using a Zn/Zn2+ half-cell (E° = -0.76 V) and a Cu/Cu2+ half-cell (E° = +0.34 V). (i) Calculate E°cell. (ii) State which electrode is the positive electrode. (iii) Write the overall ionic equation. [4 marks]",
    answer: "(i) E°cell = E°(cathode) - E°(anode) = +0.34 - (-0.76) = +1.10 V [1 mark].\n(ii) Cu electrode is the positive electrode (cathode / site of reduction) [1 mark].\n(iii) Zn is oxidised, Cu2+ is reduced: Zn(s) + Cu2+(aq) -> Zn2+(aq) + Cu(s) [2 marks]."
  },
  {
    id: "q_alc_elch_02",
    unitId: "unit_alc_electrochem",
    subjectId: "sub_alevel_chem",
    question: "A constant current of 2.50 A is passed through a solution of copper(II) sulfate (CuSO4) for 45.0 minutes. Calculate the mass of copper deposited at the cathode. (F = 96,500 C mol^-1, Ar(Cu) = 63.5). [4 marks]",
    answer: "1. Time in seconds: t = 45.0 x 60 = 2700 s [1 mark].\n2. Charge Q = I x t = 2.50 x 2700 = 6750 C [1 mark].\n3. Cathode reaction: Cu2+ + 2e- -> Cu; moles of electrons = 6750 / 96500 = 0.06995 mol [1 mark].\n4. Moles of Cu = 0.06995 / 2 = 0.03497 mol; mass = 0.03497 x 63.5 = 2.22 g [1 mark]."
  },
  {
    id: "q_alc_elch_03",
    unitId: "unit_alc_electrochem",
    subjectId: "sub_alevel_chem",
    question: "State the standard conditions under which standard electrode potentials are measured. [3 marks]",
    answer: "1. Temperature: 298 K (25 °C) [1 mark].\n2. Pressure: 100 kPa (or 1 atm) for all gases [1 mark].\n3. Solution concentration: 1.00 mol dm^-3 for all aqueous ions [1 mark]."
  },
  {
    id: "q_alc_elch_04",
    unitId: "unit_alc_electrochem",
    subjectId: "sub_alevel_chem",
    question: "Given: Fe3+(aq) + e- <=> Fe2+(aq) (E° = +0.77 V) and Cl2(g) + 2e- <=> 2Cl-(aq) (E° = +1.36 V). Predict whether chlorine gas will oxidise Fe2+ to Fe3+ under standard conditions. Justify your answer. [3 marks]",
    answer: "1. Yes, chlorine gas will oxidise Fe2+ to Fe3+ [1 mark].\n2. E°cell = E°(Cl2/Cl-) - E°(Fe3+/Fe2+) = +1.36 - (+0.77) = +0.59 V [1 mark].\n3. Because E°cell > 0, the forward reaction is thermodynamically feasible under standard conditions [1 mark]."
  },
  {
    id: "q_alc_elch_05",
    unitId: "unit_alc_electrochem",
    subjectId: "sub_alevel_chem",
    question: "Explain why standard electrode potential values alone cannot guarantee that a reaction will occur at a measurable rate in practice. [2 marks]",
    answer: "1. E° values indicate only thermodynamic feasibility, not the rate of reaction [1 mark].\n2. The reaction may have a very high activation energy (Ea), causing the reaction to be kinetically inert at room temperature [1 mark]."
  },
  {
    id: "q_alc_elch_06",
    unitId: "unit_alc_electrochem",
    subjectId: "sub_alevel_chem",
    question: "Describe how you would measure the standard electrode potential of an Fe3+/Fe2+ half-cell. [4 marks]",
    answer: "1. Connect an Fe3+/Fe2+ half-cell to a standard hydrogen electrode (SHE) using a high-resistance voltmeter [1 mark].\n2. Fe3+/Fe2+ half-cell consists of a platinum electrode dipped into an equimolar solution of 1.0 mol dm^-3 Fe2+(aq) and 1.0 mol dm^-3 Fe3+(aq) at 298 K [1 mark].\n3. Connect the two half-cells with a salt bridge (filter paper soaked in saturated KNO3) [1 mark].\n4. Read the potential difference on the voltmeter (+0.77 V) [1 mark]."
  },
  {
    id: "q_alc_elch_07",
    unitId: "unit_alc_electrochem",
    subjectId: "sub_alevel_chem",
    question: "During electrolysis of molten lead(II) bromide (PbBr2), write half-equations for the reactions at both electrodes and state observations. [4 marks]",
    answer: "1. Cathode: Pb2+(l) + 2e- -> Pb(l) [1 mark]; Observation: Silvery liquid metal pool forms at the bottom [1 mark].\n2. Anode: 2Br-(l) -> Br2(g) + 2e- [1 mark]; Observation: Brown/red-orange fumes of bromine gas evolved [1 mark]."
  },
  {
    id: "q_alc_elch_08",
    unitId: "unit_alc_electrochem",
    subjectId: "sub_alevel_chem",
    question: "Calculate the value of the Avogadro constant (L) if an electrolysis experiment showed that a current of 0.500 A for 32.0 minutes deposited 0.318 g of copper from a Cu2+ solution. (e = 1.60 x 10^-19 C; Ar(Cu) = 63.5). [4 marks]",
    answer: "1. Charge Q = I x t = 0.500 x (32.0 x 60) = 960 C [1 mark].\n2. Moles of Cu deposited = 0.318 / 63.5 = 5.008 x 10^-3 mol [1 mark].\n3. Moles of electrons = 2 x n(Cu) = 2 x (5.008 x 10^-3) = 0.010016 mol [1 mark].\n4. Total electrons = Q / e = 960 / (1.60 x 10^-19) = 6.00 x 10^21; L = 6.00 x 10^21 / 0.010016 = 5.99 x 10^23 mol^-1 [1 mark]."
  },
  {
    id: "q_alc_elch_09",
    unitId: "unit_alc_electrochem",
    subjectId: "sub_alevel_chem",
    question: "Explain the effect on cell EMF when water is added to the Zn2+ solution in a Zn/Zn2+ // Cu2+/Cu cell. [3 marks]",
    answer: "1. Adding water dilutes [Zn2+], decreasing its concentration [1 mark].\n2. According to Le Chatelier's principle, for Zn2+(aq) + 2e- <=> Zn(s), reducing [Zn2+] shifts equilibrium left, making E(Zn2+/Zn) more negative [1 mark].\n3. Since E°cell = E(Cu2+/Cu) - E(Zn2+/Zn), a more negative anode potential increases the overall cell EMF [1 mark]."
  },
  {
    id: "q_alc_elch_10",
    unitId: "unit_alc_electrochem",
    subjectId: "sub_alevel_chem",
    question: "Give two advantages and two disadvantages of hydrogen fuel cells compared to internal combustion engines. [4 marks]",
    answer: "Advantages: 1. Only water is produced as an exhaust byproduct (zero local emissions/pollution) [1 mark]. 2. Higher thermodynamic efficiency in converting chemical to electrical energy than combustion engines [1 mark].\nDisadvantages: 1. Hydrogen gas is difficult to store and transport safely (requires high pressure or cryogenic cooling) [1 mark]. 2. Current commercial hydrogen production relies heavily on steam reforming of methane (fossil fuels) [1 mark]."
  },
  {
    id: "q_alc_elch_11",
    unitId: "unit_alc_electrochem",
    subjectId: "sub_alevel_chem",
    question: "What volume of oxygen gas (measured at RTP: 24.0 dm^3 mol^-1) is liberated at the anode when 4.00 A is passed through dilute sulfuric acid for 1.50 hours? (F = 96,500 C mol^-1). [4 marks]",
    answer: "1. t = 1.50 x 3600 = 5400 s; Q = 4.00 x 5400 = 21600 C [1 mark].\n2. Anode reaction: 2H2O(l) -> O2(g) + 4H+(aq) + 4e- (4 moles of e- per mole of O2) [1 mark].\n3. n(e-) = 21600 / 96500 = 0.2238 mol; n(O2) = 0.2238 / 4 = 0.05596 mol [1 mark].\n4. Volume = 0.05596 x 24.0 dm^3 = 1.34 dm^3 [1 mark]."
  },
  {
    id: "q_alc_elch_12",
    unitId: "unit_alc_electrochem",
    subjectId: "sub_alevel_chem",
    question: "Write standard cell notation (IUPAC convention) for the cell made from Cr/Cr3+ (E° = -0.74 V) and Ag/Ag+ (E° = +0.80 V). [2 marks]",
    answer: "Cr(s) | Cr3+(aq, 1 mol dm^-3) || Ag+(aq, 1 mol dm^-3) | Ag(s) [2 marks - anode on left, cathode on right, phase boundaries | and salt bridge ||]."
  },
  {
    id: "q_alc_elch_13",
    unitId: "unit_alc_electrochem",
    subjectId: "sub_alevel_chem",
    question: "Explain why platinum is used as the electrode in a standard hydrogen electrode. [2 marks]",
    answer: "1. Platinum is chemically inert and does not react with the acid or hydrogen gas [1 mark].\n2. Platinised platinum provides a large, porous surface area that catalyses the adsorption of H2 gas and facilitates the equilibrium 2H+(aq) + 2e- <=> H2(g) [1 mark]."
  },
  {
    id: "q_alc_elch_14",
    unitId: "unit_alc_electrochem",
    subjectId: "sub_alevel_chem",
    question: "State how standard electrode potential relates to Gibbs free energy change (ΔG°). [2 marks]",
    answer: "1. ΔG° = -n F E°cell [1 mark].\n2. A positive E°cell yields a negative ΔG°, confirming thermodynamic feasibility [1 mark]."
  },
  {
    id: "q_alc_elch_15",
    unitId: "unit_alc_electrochem",
    subjectId: "sub_alevel_chem",
    question: "Calculate ΔG° in kJ mol^-1 for the Daniell cell at 298 K, given E°cell = +1.10 V and F = 96,500 C mol^-1. [2 marks]",
    answer: "1. Reaction transfers n = 2 electrons: Zn + Cu2+ -> Zn2+ + Cu [1 mark].\n2. ΔG° = - (2) x (96,500) x (1.10) = -212,300 J mol^-1 = -212 kJ mol^-1 [1 mark]."
  },
  {
    id: "q_alc_elch_16",
    unitId: "unit_alc_electrochem",
    subjectId: "sub_alevel_chem",
    question: "Explain what happens during the industrial diaphragm or membrane cell electrolysis of brine (concentrated NaCl). [3 marks]",
    answer: "1. Cathode: 2H2O + 2e- -> H2(g) + 2OH-(aq) (H2 gas collected) [1 mark].\n2. Anode: 2Cl-(aq) -> Cl2(g) + 2e- (Cl2 gas collected) [1 mark].\n3. Na+ ions migrate through the ion-selective membrane into the cathode compartment, forming pure aqueous sodium hydroxide (NaOH) [1 mark]."
  },
  {
    id: "q_alc_elch_17",
    unitId: "unit_alc_electrochem",
    subjectId: "sub_alevel_chem",
    question: "Predict the product at the cathode during electrolysis of an aqueous solution containing both Cu2+ (E° = +0.34 V) and Zn2+ (E° = -0.76 V). [2 marks]",
    answer: "1. Copper metal is deposited at the cathode [1 mark].\n2. Cu2+ has a much more positive reduction potential (+0.34 V vs -0.76 V), making it much more easily reduced than Zn2+ [1 mark]."
  },
  {
    id: "q_alc_elch_18",
    unitId: "unit_alc_electrochem",
    subjectId: "sub_alevel_chem",
    question: "Explain why potassium nitrate (KNO3) is suitable for a salt bridge, whereas barium chloride (BaCl2) is often unsuitable. [2 marks]",
    answer: "1. K+ and NO3- have similar ionic mobilities and form soluble salts with almost all cations and anions without precipitating [1 mark].\n2. Ba2+ would precipitate insoluble sulfates (BaSO4) and Cl- would precipitate insoluble silver/lead salts (AgCl, PbCl2) [1 mark]."
  },
  {
    id: "q_alc_elch_19",
    unitId: "unit_alc_electrochem",
    subjectId: "sub_alevel_chem",
    question: "Describe what is meant by disproportionation and give an example involving chlorine in alkaline solution. [3 marks]",
    answer: "1. Disproportionation is a redox reaction where the same element in a single substance is simultaneously oxidised and reduced [1 mark].\n2. Example: Cl2 + 2NaOH -> NaCl + NaClO + H2O (cold dilute alkali) [1 mark].\n3. Cl is oxidised from 0 to +1 in NaClO and reduced from 0 to -1 in NaCl [1 mark]."
  },
  {
    id: "q_alc_elch_20",
    unitId: "unit_alc_electrochem",
    subjectId: "sub_alevel_chem",
    question: "Calculate the time required in minutes to plate a 0.500 mm thick layer of silver (density = 10.5 g cm^-3) onto a piece of metal with surface area 20.0 cm^2 using a current of 1.20 A. (Ar(Ag) = 108, F = 96,500 C mol^-1). [4 marks]",
    answer: "1. Thickness = 0.0500 cm; Volume = 20.0 x 0.0500 = 1.00 cm^3 [1 mark].\n2. Mass m = Volume x density = 1.00 x 10.5 = 10.5 g [1 mark].\n3. n(Ag) = 10.5 / 108 = 0.09722 mol; Ag+ + e- -> Ag, so Q = n x F = 0.09722 x 96500 = 9382 C [1 mark].\n4. t = Q / I = 9382 / 1.20 = 7818 s = 130 minutes [1 mark]."
  }
];
