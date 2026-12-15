// Cambridge International AS & A Level Chemistry 9701: the 11 units had worked questions but their
// only "lesson" was a link to a site's homepage. Each unit gets a full lesson (syllabus subtopics,
// worked examples, common mistakes), extra worked questions and flashcards. Three syllabus areas had
// no unit at all (stoichiometry, polymers/synthesis/analysis, transition elements) and are added.
// Every number in a worked example was recomputed.
const unit = (id, ord, slug, name, lesson, questions, cards, extra = {}) => ({ id, ord, slug, name, lesson, questions, cards, ...extra });
const create = { create: true };

export const CHEMISTRY_9701_LESSONS_PACK = {
    subjectId: 'sub_alevel_chem',
    idPrefix: 'focused-9701',
    summary: 'Cambridge 9701 Chemistry units had no lesson, only a homepage link. Add a full lesson, worked questions and flashcards to each, add the missing stoichiometry, polymers and analysis, and transition element units, and remove the homepage links.',
    units: [
        unit('unit_alc_atomic', 1, 'atomic', '1. Atomic structure', `# Atomic structure

## Particles in the atom
| Particle | Relative mass | Relative charge | Where |
|---|---|---|---|
| Proton | 1 | +1 | nucleus |
| Neutron | 1 | 0 | nucleus |
| Electron | 1/1836 | −1 | shells around the nucleus |

The nucleus holds almost all the mass in a tiny volume. Proton number Z is the number of protons; nucleon number A is protons plus neutrons. Isotopes have the same Z and different numbers of neutrons, so they have the same chemistry but different physical properties such as density.

In an electric field, protons bend towards the negative plate, electrons bend much more (tiny mass) towards the positive plate, and neutrons pass straight through.

## Relative atomic mass
Relative atomic mass Ar is the weighted mean mass of an atom of an element compared with 1/12 of the mass of a carbon-12 atom.

**Worked example.** Chlorine is 75.8% ³⁵Cl and 24.2% ³⁷Cl. Ar = (75.8 × 35 + 24.2 × 37) ÷ 100 = 35.5.

A mass spectrum of Cl₂ shows molecular ion peaks at m/z 70, 72 and 74 in the ratio 9 : 6 : 1, because each atom is ³⁵Cl three times out of four.

## Electron configuration
Shells contain subshells: s (1 orbital, 2 electrons), p (3 orbitals, 6), d (5 orbitals, 10). Fill in the order 1s 2s 2p 3s 3p 4s 3d 4p. Electrons occupy orbitals of equal energy singly, with parallel spins, before pairing.

- Fe: 1s² 2s² 2p⁶ 3s² 3p⁶ 3d⁶ 4s²
- Cr is [Ar] 3d⁵ 4s¹ and Cu is [Ar] 3d¹⁰ 4s¹ (a half-full or full d subshell is more stable).
- Ions of transition elements lose 4s electrons first: Fe²⁺ is [Ar] 3d⁶.

s orbitals are spherical; p orbitals are dumb-bell shaped along the x, y and z axes.

## Ionisation energy
First ionisation energy is the energy needed to remove one electron from each atom in one mole of gaseous atoms to form one mole of gaseous 1+ ions: X(g) → X⁺(g) + e⁻.

It depends on nuclear charge, distance of the outer electron from the nucleus, and shielding by inner shells.
- Across a period it generally rises: more protons, same shielding.
- Down a group it falls: the outer electron is further away and better shielded.
- Dips: Al is lower than Mg (3p electron is higher in energy than 3s); S is lower than P (pairing in a 3p orbital adds repulsion).

Successive ionisation energies jump when an electron is removed from a new, inner shell. A big jump between the 2nd and 3rd ionisation energies puts the element in Group 2.

## Atomic and ionic radius
Radius falls across a period (more nuclear charge pulling the same shells). Positive ions are smaller than their atoms (a shell lost, fewer electrons for the same protons). Negative ions are larger (extra electron repulsion).

## Common mistakes
- Writing Ar as a whole number when the data give a decimal.
- Forgetting the state symbols (g) in an ionisation equation.
- Removing 3d electrons before 4s when forming transition metal ions.`, [
            ['Gallium is 60.1% ⁶⁹Ga and 39.9% ⁷¹Ga. Calculate the relative atomic mass to three significant figures.', 'Ar = (60.1 × 69 + 39.9 × 71) ÷ 100 = (4146.9 + 2832.9) ÷ 100 = 69.8.'],
            ['Write the full electron configuration of Cr and of the Cr³⁺ ion.', 'Cr: 1s² 2s² 2p⁶ 3s² 3p⁶ 3d⁵ 4s¹. Cr³⁺ loses the 4s electron and two 3d electrons: 1s² 2s² 2p⁶ 3s² 3p⁶ 3d³.'],
            ['Explain why the first ionisation energy of sulfur is lower than that of phosphorus.', 'P has three unpaired 3p electrons. In S one 3p orbital holds a pair; the extra repulsion between the paired electrons makes one of them easier to remove, so less energy is needed even though S has one more proton.'],
            ['The successive ionisation energies of an element in kJ mol⁻¹ are 578, 1817, 2745, 11 577, 14 842. Which group is it in? Explain.', 'Group 13. The big jump is between the 3rd and 4th ionisation energies, so the 4th electron comes from a new inner shell: there are three outer electrons.'],
            ['Describe and explain how protons, neutrons and electrons behave in a beam passing between charged plates.', 'Protons deflect towards the negative plate. Electrons deflect towards the positive plate, by a much larger angle because their mass is about 1/1836 of a proton. Neutrons are uncharged and are not deflected.'],
        ], [
            ['Isotopes', 'Atoms of the same element (same proton number) with different numbers of neutrons. Same chemical properties, different mass and density.'],
            ['First ionisation energy', 'Energy to remove one electron from each atom in one mole of gaseous atoms: X(g) → X⁺(g) + e⁻.'],
            ['Why Al has a lower first ionisation energy than Mg', 'Al loses a 3p electron, which is higher in energy and slightly shielded by the 3s electrons.'],
            ['Configuration of Cu', '[Ar] 3d¹⁰ 4s¹: a full 3d subshell is more stable.'],
        ]),
        unit('unit_focused_9701_stoichiometry', 2, 'stoichiometry', '2. Atoms, molecules and stoichiometry', `# Atoms, molecules and stoichiometry

## The mole
One mole contains 6.02 × 10²³ particles (the Avogadro constant, L). Amount n = mass ÷ molar mass. Relative molecular mass Mr is the sum of the Ar values; for ionic compounds the same sum is called relative formula mass.

## Formulae
- The empirical formula is the simplest whole-number ratio of atoms.
- The molecular formula is the actual number of atoms of each element in a molecule; it is a whole-number multiple of the empirical formula.

**Worked example.** A compound is 40.0% C, 6.7% H and 53.3% O by mass. Divide by Ar: C 3.33, H 6.7, O 3.33. Divide by the smallest: 1 : 2 : 1, so the empirical formula is CH₂O. If Mr = 180, the molecular formula is C₆H₁₂O₆.

Know common ions: NH₄⁺, OH⁻, NO₃⁻, SO₄²⁻, CO₃²⁻, HCO₃⁻, PO₄³⁻. Water of crystallisation is written after a dot: CuSO₄·5H₂O.

## Concentration and titration
c = n ÷ V with V in dm³ (divide cm³ by 1000).

**Worked example.** 4.0 g of NaOH (Mr 40.0) is dissolved to make 250 cm³ of solution: n = 0.100 mol, c = 0.100 ÷ 0.250 = 0.400 mol dm⁻³.

**Titration.** 25.0 cm³ of 0.100 mol dm⁻³ NaOH needs 20.0 cm³ of HCl. n(NaOH) = 2.50 × 10⁻³ mol = n(HCl), so c(HCl) = 2.50 × 10⁻³ ÷ 0.0200 = 0.125 mol dm⁻³.

## Gas volumes
At room temperature and pressure one mole of any gas occupies 24.0 dm³. For other conditions use pV = nRT with p in Pa, V in m³ and T in K (R = 8.31 J K⁻¹ mol⁻¹).

**Worked example.** 0.500 g of a gas occupies 240 cm³ at 1.00 × 10⁵ Pa and 300 K. n = pV ÷ RT = (1.00 × 10⁵ × 2.40 × 10⁻⁴) ÷ (8.31 × 300) = 9.63 × 10⁻³ mol, so Mr = 0.500 ÷ 9.63 × 10⁻³ = 51.9.

## Yield and atom economy
- Percentage yield = actual mass ÷ theoretical mass × 100.
- Atom economy = Mr of the wanted product ÷ total Mr of all products × 100.

**Worked example.** 5.0 g of CaCO₃ (Mr 100.1) is heated: CaCO₃ → CaO + CO₂. Theoretical CaO = 5.0 ÷ 100.1 × 56.1 = 2.80 g. If 2.40 g forms, the yield is 85.7%. Atom economy = 56.1 ÷ 100.1 × 100 = 56.0%.

## Limiting reagent
Work out the moles of each reactant, divide by its coefficient in the equation, and the smallest result is the limiting reagent. The amount of product follows from the limiting reagent only.

## Common mistakes
- Using cm³ in c = n ÷ V.
- Rounding intermediate values too early; keep three or four significant figures until the end.
- Using 24.0 dm³ mol⁻¹ when the conditions are not room temperature and pressure.`, [
            ['0.24 g of magnesium (Ar 24.3) reacts with excess hydrochloric acid. Calculate the volume of hydrogen formed at room temperature and pressure.', 'Mg + 2HCl → MgCl₂ + H₂. n(Mg) = 0.24 ÷ 24.3 = 9.88 × 10⁻³ mol = n(H₂). V = 9.88 × 10⁻³ × 24.0 = 0.237 dm³ (237 cm³).'],
            ['Calculate the percentage by mass of nitrogen in NH₄NO₃ (Mr 80.0).', 'Two N atoms: 2 × 14.0 = 28.0. 28.0 ÷ 80.0 × 100 = 35.0%.'],
            ['6.0 g of ethanoic acid (Mr 60.0) reacts with excess ethanol and 6.6 g of ethyl ethanoate (Mr 88.0) is collected. Calculate the percentage yield.', 'n(acid) = 0.100 mol, so the theoretical mass of ester = 0.100 × 88.0 = 8.8 g. Yield = 6.6 ÷ 8.8 × 100 = 75%.'],
            ['A hydrocarbon is 85.7% carbon by mass and its Mr is 56. Find its molecular formula.', 'C: 85.7 ÷ 12.0 = 7.14; H: 14.3 ÷ 1.0 = 14.3. Ratio 1 : 2, empirical formula CH₂ (Mr 14). 56 ÷ 14 = 4, so C₄H₈.'],
            ['Explain why the atom economy of a reaction can be 100% while its percentage yield is low.', 'Atom economy depends only on the balanced equation (an addition reaction gives one product, so 100%). Yield depends on what happens in practice: incomplete reaction, side reactions, losses in transfer and purification.'],
        ], [
            ['Avogadro constant', '6.02 × 10²³ mol⁻¹: the number of particles in one mole.'],
            ['Molar gas volume at r.t.p.', '24.0 dm³ mol⁻¹.'],
            ['Atom economy', 'Mr of wanted product ÷ sum of Mr of all products × 100.'],
            ['Empirical formula', 'The simplest whole-number ratio of atoms of each element in a compound.'],
        ], create),
        unit('unit_alc_bonding', 3, 'bonding', '3. Chemical bonding', `# Chemical bonding

## Ionic bonding
Electrostatic attraction between oppositely charged ions in a giant lattice. Small, highly charged ions give stronger lattices (higher melting points): MgO melts far higher than NaCl.

## Covalent bonding
A shared pair of electrons attracted by both nuclei. A dative (coordinate) bond has both electrons from one atom, as in NH₄⁺ and the Al₂Cl₆ dimer. Some atoms expand their octet: SF₆, PCl₅.

- σ bonds come from head-on overlap of orbitals; π bonds from sideways overlap of p orbitals. A double bond is one σ and one π.
- Bond energy is the energy to break one mole of a bond in gaseous molecules. Shorter bonds are generally stronger.

## Shapes of molecules (VSEPR)
Electron pairs around the central atom repel and get as far apart as possible. Lone pairs repel more than bonding pairs, closing bond angles by about 2.5° each.

| Bonding pairs | Lone pairs | Shape | Angle | Example |
|---|---|---|---|---|
| 2 | 0 | linear | 180° | CO₂ |
| 3 | 0 | trigonal planar | 120° | BF₃ |
| 4 | 0 | tetrahedral | 109.5° | CH₄ |
| 3 | 1 | pyramidal | 107° | NH₃ |
| 2 | 2 | non-linear | 104.5° | H₂O |
| 5 | 0 | trigonal bipyramidal | 90°, 120° | PCl₅ |
| 6 | 0 | octahedral | 90° | SF₆ |

## Electronegativity and polarity
Electronegativity is the power of an atom to attract the bonding electrons in a covalent bond. It rises across a period and up a group (F is highest). Unequal sharing makes a polar bond. A molecule is polar only if its dipoles do not cancel: CO₂ is non-polar, H₂O is polar.

## Intermolecular forces
- Instantaneous dipole–induced dipole (London) forces exist between all molecules; they grow with the number of electrons.
- Permanent dipole–permanent dipole forces exist between polar molecules.
- Hydrogen bonds form when H is bonded to N, O or F and attracted to a lone pair on another N, O or F. They explain the high boiling point of water and why ice is less dense than water (open lattice).

## Metallic bonding
Positive ions in a sea of delocalised electrons. Metals conduct because the electrons move; they are malleable because layers of ions can slide without breaking the bonding.

## Structure and properties
| Structure | Example | Melting point | Conducts? |
|---|---|---|---|
| Giant ionic | NaCl | high | when molten or dissolved |
| Giant covalent | diamond, SiO₂ | very high | no (graphite yes) |
| Simple molecular | I₂, H₂O | low | no |
| Giant metallic | Cu | usually high | yes |

## Common mistakes
- Saying covalent bonds break when a simple molecular substance boils; only intermolecular forces are overcome.
- Forgetting lone pairs when predicting a shape.`, [
            ['Predict the shape and bond angle of PH₃ and explain.', 'P has 3 bonding pairs and 1 lone pair. The four pairs repel to a tetrahedral arrangement; the lone pair repels more strongly, so the shape is pyramidal with an angle of about 107°.'],
            ['Explain why the boiling point of H₂O (100 °C) is much higher than that of H₂S (−60 °C).', 'Water molecules form hydrogen bonds (H bonded to the very electronegative O, attracted to lone pairs on neighbouring O). S is not electronegative enough, so H₂S has only weaker permanent dipole and London forces. More energy is needed to separate water molecules.'],
            ['Explain why CCl₄ is non-polar although each C–Cl bond is polar.', 'The four C–Cl dipoles point to the corners of a regular tetrahedron and cancel, so there is no overall dipole.'],
            ['Explain why magnesium oxide has a much higher melting point than sodium chloride.', 'Both are giant ionic lattices, but Mg²⁺ and O²⁻ carry double charges and are smaller, so the electrostatic attraction between ions is much stronger and more energy is needed to break the lattice.'],
            ['Draw a dot-and-cross description of the ammonium ion and state its shape.', 'N forms three normal covalent bonds to H and one dative bond, where N supplies both electrons, to H⁺. Four bonding pairs and no lone pairs give a tetrahedral shape with 109.5° angles; all four N–H bonds are identical once formed.'],
        ], [
            ['Electronegativity', 'The power of an atom to attract the pair of electrons in a covalent bond.'],
            ['Conditions for hydrogen bonding', 'H bonded to N, O or F, and a lone pair on an N, O or F of another molecule.'],
            ['Shape of SF₆', 'Octahedral, 90°: six bonding pairs, no lone pairs.'],
            ['σ and π bonds', 'σ: head-on overlap along the bond axis. π: sideways overlap of p orbitals above and below the axis; weaker.'],
        ]),
        unit('unit_alc_states', 4, 'states', '4. States of matter', `# States of matter

## The gaseous state
An ideal gas has molecules of negligible volume with no intermolecular forces, moving randomly with perfectly elastic collisions. The ideal gas equation is pV = nRT.

Real gases behave least ideally at high pressure (molecular volume is no longer negligible) and low temperature (intermolecular forces matter as molecules move slowly). Small non-polar molecules such as He and H₂ are most ideal; polar molecules such as NH₃ deviate most.

**Worked example.** What volume does 0.0500 mol of gas occupy at 101 kPa and 25 °C? V = nRT ÷ p = 0.0500 × 8.31 × 298 ÷ 101 000 = 1.23 × 10⁻³ m³ = 1.23 dm³.

Unit traps: p in Pa (kPa × 1000), V in m³ (dm³ ÷ 1000, cm³ ÷ 10⁶), T in K (°C + 273).

## Finding Mr from gas data
Rearrange to Mr = mRT ÷ pV. A volatile liquid is injected into a gas syringe in an oven; the mass, volume, temperature and pressure give its Mr.

## The liquid state
Particles are close together but move past each other. Evaporation removes the most energetic molecules; vapour pressure rises with temperature. A liquid boils when its vapour pressure equals the external pressure.

## The solid state: lattice structures
| Type | Particles | Bonding | Example |
|---|---|---|---|
| Giant ionic | ions | ionic | NaCl, MgO |
| Simple molecular | molecules | weak intermolecular forces between, covalent within | I₂, ice |
| Giant molecular (covalent) | atoms | covalent | diamond, graphite, SiO₂ |
| Giant metallic | cations and electrons | metallic | Cu |

- Diamond: each C bonded to four others tetrahedrally; very hard, does not conduct.
- Graphite: layers of hexagons, each C bonded to three others, with delocalised electrons between layers; conducts along the layers, layers slide (London forces between layers).
- Graphene: a single layer of graphite; strong, conducts. Buckminsterfullerene C₆₀: simple molecules, low melting point compared with diamond.
- Ice: each water molecule hydrogen bonded to four others in an open lattice, so ice is less dense than liquid water.

## Common mistakes
- Using °C in pV = nRT.
- Saying diamond has "strong intermolecular forces"; it has no molecules, only covalent bonds throughout.`, [
            ['0.150 g of a volatile liquid gives 62.0 cm³ of vapour at 373 K and 101 kPa. Calculate its Mr.', 'n = pV ÷ RT = 101 000 × 6.20 × 10⁻⁵ ÷ (8.31 × 373) = 2.02 × 10⁻³ mol. Mr = 0.150 ÷ 2.02 × 10⁻³ = 74.3.'],
            ['State two assumptions of the kinetic theory for an ideal gas.', 'Any two: molecules have negligible volume compared with the container; there are no intermolecular forces; collisions are perfectly elastic; molecules move randomly in straight lines between collisions.'],
            ['Explain why ammonia deviates more from ideal behaviour than helium.', 'Ammonia molecules are polar and hydrogen bond, so there are significant attractions between them; they are also larger. Helium atoms are small with only very weak London forces.'],
            ['Explain why graphite conducts electricity but diamond does not.', 'In graphite each carbon uses three electrons in σ bonds; the fourth is delocalised across the layer and can move. In diamond all four electrons are in localised covalent bonds.'],
        ], [
            ['When gases are least ideal', 'High pressure and low temperature.'],
            ['Units for pV = nRT', 'p in Pa, V in m³, T in K, R = 8.31 J K⁻¹ mol⁻¹.'],
            ['Why ice floats', 'Hydrogen bonds hold water molecules in an open tetrahedral lattice, which is less dense than the liquid.'],
        ]),
        unit('unit_alc_energetics', 5, 'energetics', '5. Chemical energetics (selected A Level topic 23)', `# Chemical energetics

## Enthalpy change
ΔH is the heat energy change at constant pressure. Exothermic: ΔH negative, products lower in energy. Endothermic: ΔH positive. Standard conditions are 298 K and 101 kPa, with substances in their standard states.

Key definitions (all per mole, under standard conditions):
- ΔH(f): one mole of compound formed from its elements.
- ΔH(c): one mole of a substance burned completely in oxygen.
- ΔH(neut): one mole of water formed in a reaction between an acid and an alkali.
- ΔH(at): one mole of gaseous atoms formed from the element.

## Calorimetry
q = mcΔT, with m the mass of the solution (1 cm³ ≈ 1 g) and c = 4.18 J g⁻¹ K⁻¹.

**Worked example.** 25.0 cm³ of 1.00 mol dm⁻³ HCl and 25.0 cm³ of 1.00 mol dm⁻³ NaOH rise by 6.5 K. q = 50.0 × 4.18 × 6.5 = 1359 J. n(water) = 0.0250 mol. ΔH = −1359 ÷ 0.0250 = −54.3 kJ mol⁻¹. The sign is negative because the temperature rose.

## Hess's law
The enthalpy change of a reaction is independent of the route.

**Worked example.** Using ΔH(f): ethanol −277, CO₂ −394, H₂O(l) −286 kJ mol⁻¹. For C₂H₅OH + 3O₂ → 2CO₂ + 3H₂O: ΔH(c) = [2(−394) + 3(−286)] − (−277) = −1369 kJ mol⁻¹.

## Bond energies
ΔH = bonds broken − bonds made.

**Worked example.** CH₄ + 2O₂ → CO₂ + 2H₂O, with C–H 410, O=O 496, C=O 805, O–H 460 kJ mol⁻¹. Broken: 4(410) + 2(496) = 2632. Made: 2(805) + 4(460) = 3450. ΔH = −818 kJ mol⁻¹. It differs from the data-book value because bond energies are averages and water here is a gas.

## A Level: lattice energy and Born–Haber cycles
Lattice energy is the enthalpy change when one mole of an ionic solid forms from its gaseous ions (exothermic). It is more negative for smaller, more highly charged ions.

**Worked example (NaCl).** ΔH(f) = ΔH(at) Na + IE₁ Na + ΔH(at) Cl + EA Cl + LE. −411 = 107 + 496 + 122 + (−349) + LE, so LE = −787 kJ mol⁻¹.

Enthalpy of solution = −LE + sum of hydration enthalpies. Hydration is more exothermic for small, highly charged ions.

## A Level: entropy and Gibbs energy
Entropy S measures the number of ways particles and energy can be arranged; gases have much higher entropy than liquids and solids. ΔS = ΣS(products) − ΣS(reactants).

ΔG = ΔH − TΔS, with ΔS in kJ K⁻¹ mol⁻¹. A reaction is feasible when ΔG ≤ 0.

**Worked example.** CaCO₃ → CaO + CO₂ has ΔH = +178 kJ mol⁻¹ and ΔS = +161 J K⁻¹ mol⁻¹. It becomes feasible above T = 178 ÷ 0.161 = 1106 K.

## Common mistakes
- Using the volume of acid only for m in q = mcΔT.
- Forgetting to convert ΔS from J to kJ.
- Dropping the negative sign for an exothermic result.`, [
            ['Burning 0.46 g of ethanol (Mr 46.0) heats 200 g of water by 12.0 K. Calculate the experimental ΔH(c) and give one reason it is less exothermic than the data-book value.', 'q = 200 × 4.18 × 12.0 = 10 032 J. n = 0.0100 mol. ΔH(c) = −10.0 ÷ 0.0100 = −1003 kJ mol⁻¹ (about −1000). Heat is lost to the surroundings and the can; combustion may be incomplete.'],
            ['Use ΔH(f) values to find ΔH for 2NO₂ → N₂O₄. ΔH(f): NO₂ +33, N₂O₄ +9 kJ mol⁻¹.', 'ΔH = 9 − 2(33) = −57 kJ mol⁻¹.'],
            ['Explain why the lattice energy of MgO is more exothermic than that of NaF.', 'Mg²⁺ and O²⁻ have double the charge of Na⁺ and F⁻ and are a similar size or smaller, so the attraction between the ions is much stronger and more energy is released when the lattice forms.'],
            ['For a reaction ΔH = −92 kJ mol⁻¹ and ΔS = −199 J K⁻¹ mol⁻¹. Calculate ΔG at 298 K and the temperature above which the reaction stops being feasible.', 'ΔG = −92 − 298 × (−0.199) = −92 + 59.3 = −32.7 kJ mol⁻¹, feasible. ΔG = 0 when T = 92 ÷ 0.199 = 462 K; above 462 K it is not feasible.'],
            ['Calculate ΔH for H₂ + Cl₂ → 2HCl using H–H 436, Cl–Cl 242 and H–Cl 431 kJ mol⁻¹.', 'Broken: 436 + 242 = 678. Made: 2 × 431 = 862. ΔH = 678 − 862 = −184 kJ mol⁻¹.'],
        ], [
            ['Hess’s law', 'The total enthalpy change of a reaction is independent of the route, provided the start and end conditions are the same.'],
            ['Lattice energy', 'Enthalpy change when one mole of an ionic compound forms from its gaseous ions (always negative).'],
            ['Gibbs equation', 'ΔG = ΔH − TΔS; feasible when ΔG ≤ 0. Convert ΔS to kJ K⁻¹ mol⁻¹.'],
            ['Standard conditions', '298 K, 101 kPa, solutions at 1 mol dm⁻³, substances in standard states.'],
        ]),
        unit('unit_alc_electrochem', 6, 'electrochem', '6. Electrochemistry (selected A Level topic 24)', `# Electrochemistry

## Redox and oxidation numbers
Oxidation is loss of electrons or an increase in oxidation number; reduction is gain of electrons or a decrease. Rules: elements are 0; O is −2 (except in peroxides, −1); H is +1 (except in metal hydrides, −1); the numbers in an ion add to its charge.

Balancing a redox equation: write half-equations, balance O with H₂O, H with H⁺, charge with electrons, then multiply so electrons cancel.

**Example.** MnO₄⁻ + 8H⁺ + 5e⁻ → Mn²⁺ + 4H₂O and Fe²⁺ → Fe³⁺ + e⁻ combine to MnO₄⁻ + 8H⁺ + 5Fe²⁺ → Mn²⁺ + 5Fe³⁺ + 4H₂O.

## Electrolysis
- At the cathode (−) positive ions are reduced; in aqueous solutions H₂ forms unless the metal is less reactive than hydrogen (Cu, Ag).
- At the anode (+) negative ions are oxidised; halides give halogens (concentrated chloride gives Cl₂); otherwise O₂ forms from water.

## A Level: quantitative electrolysis
Q = It and F = Le = 96 500 C mol⁻¹.

**Worked example.** A current of 2.00 A for 30.0 min through CuSO₄(aq): Q = 2.00 × 1800 = 3600 C. n(e⁻) = 3600 ÷ 96 500 = 0.0373 mol. Cu²⁺ + 2e⁻ → Cu, so n(Cu) = 0.0187 mol and mass = 0.0187 × 63.5 = 1.18 g.

## A Level: electrode potentials
The standard electrode potential E° of a half-cell is the voltage measured against the standard hydrogen electrode (H₂ at 101 kPa, 1.00 mol dm⁻³ H⁺, platinum electrode, 298 K).

E°cell = E°(more positive, reduction) − E°(less positive). The half-cell with the more positive E° gains electrons; the other is oxidised.

**Worked example.** Zn²⁺/Zn −0.76 V, Cu²⁺/Cu +0.34 V. E°cell = 0.34 − (−0.76) = +1.10 V. ΔG° = −nFE° = −2 × 96 500 × 1.10 = −212 kJ mol⁻¹, so the reaction is feasible.

A positive E°cell means the reaction is feasible, but it may still be very slow (high activation energy) or the conditions may not be standard.

## A Level: the Nernst equation
E = E° + (0.059 ÷ z) log([oxidised] ÷ [reduced]). For a metal ion/metal half-cell the metal's concentration is not included.

**Worked example.** Cu²⁺/Cu with [Cu²⁺] = 0.010 mol dm⁻³: E = 0.34 + 0.0295 × log(0.010) = 0.34 − 0.059 = +0.28 V. Lower concentration of the oxidised form makes E less positive.

## Common mistakes
- Subtracting E° values the wrong way round.
- Multiplying E° by the number of electrons when balancing (never do this).
- Using minutes instead of seconds in Q = It.`, [
            ['What is the oxidation number of chromium in Cr₂O₇²⁻?', '2x + 7(−2) = −2, so 2x = 12 and x = +6.'],
            ['Calculate the time needed to deposit 0.500 g of silver (Ar 108) with a current of 0.250 A.', 'n(Ag) = 0.500 ÷ 108 = 4.63 × 10⁻³ mol; Ag⁺ + e⁻ → Ag, so n(e⁻) is the same. Q = 4.63 × 10⁻³ × 96 500 = 447 C. t = 447 ÷ 0.250 = 1790 s (about 30 min).'],
            ['E° values: Fe³⁺/Fe²⁺ +0.77 V, I₂/I⁻ +0.54 V. Will Fe³⁺ oxidise I⁻? Write the equation and E°cell.', 'Yes. Fe³⁺/Fe²⁺ is more positive, so Fe³⁺ is reduced and I⁻ oxidised: 2Fe³⁺ + 2I⁻ → 2Fe²⁺ + I₂. E°cell = 0.77 − 0.54 = +0.23 V.'],
            ['Predict the products of electrolysis of aqueous sodium sulfate with inert electrodes.', 'Cathode: hydrogen, because Na⁺ is not reduced in water (2H₂O + 2e⁻ → H₂ + 2OH⁻). Anode: oxygen, because sulfate is not oxidised (2H₂O → O₂ + 4H⁺ + 4e⁻).'],
            ['Use the Nernst equation to find E for Ag⁺/Ag (E° = +0.80 V) when [Ag⁺] = 0.0010 mol dm⁻³.', 'z = 1. E = 0.80 + 0.059 × log(0.0010) = 0.80 − 0.177 = +0.62 V.'],
        ], [
            ['Standard hydrogen electrode', 'H₂ gas at 101 kPa bubbled over platinum in 1.00 mol dm⁻³ H⁺ at 298 K; E° = 0.00 V.'],
            ['Faraday constant', 'F = Le = 96 500 C mol⁻¹: the charge on one mole of electrons.'],
            ['Feasibility from E°cell', 'E°cell positive means feasible; ΔG° = −nFE°cell. It says nothing about rate.'],
            ['Nernst equation', 'E = E° + (0.059/z) log([oxidised]/[reduced]).'],
        ]),
        unit('unit_alc_equilibria', 7, 'equilibria', '7. Equilibria (selected A Level topic 25)', `# Equilibria

## Dynamic equilibrium
In a closed system the forward and reverse rates are equal and concentrations stay constant; both reactions continue.

## Le Chatelier's principle
If a condition is changed, the position of equilibrium shifts to oppose the change.
- Concentration: adding reactant shifts right.
- Pressure: increasing pressure shifts towards fewer gas molecules.
- Temperature: increasing temperature shifts in the endothermic direction, and this is the only change that alters K.
- A catalyst speeds up both directions equally; equilibrium is reached faster but its position is unchanged.

## Kc and Kp
For aA + bB ⇌ cC + dD, Kc = [C]ᶜ[D]ᵈ ÷ [A]ᵃ[B]ᵇ. Kp uses partial pressures: p(A) = mole fraction × total pressure.

**Worked example.** H₂ + I₂ ⇌ 2HI at equilibrium: [H₂] = [I₂] = 0.020 and [HI] = 0.156 mol dm⁻³. Kc = 0.156² ÷ (0.020 × 0.020) = 60.8 (no units).

**Worked example.** N₂O₄ ⇌ 2NO₂ at 100 kPa total with mole fractions 0.60 NO₂ and 0.40 N₂O₄: Kp = 60² ÷ 40 = 90 kPa.

The Haber process (N₂ + 3H₂ ⇌ 2NH₃, ΔH −92 kJ mol⁻¹) runs at about 450 °C and 200 atm with an iron catalyst: a compromise between yield, rate and cost.

## Acids and bases
Brønsted–Lowry: an acid donates a proton, a base accepts one. Conjugate pairs differ by one H⁺. Strong acids dissociate fully; weak acids partially.

## A Level: pH calculations
pH = −log[H⁺]; Kw = [H⁺][OH⁻] = 1.00 × 10⁻¹⁴ mol² dm⁻⁶ at 298 K.
- 0.010 mol dm⁻³ HCl: pH = 2.00.
- 0.050 mol dm⁻³ NaOH: [H⁺] = 1.00 × 10⁻¹⁴ ÷ 0.050 = 2.0 × 10⁻¹³, pH = 12.70.
- Weak acid: [H⁺] = √(Ka × c). For 0.10 mol dm⁻³ ethanoic acid, Ka = 1.74 × 10⁻⁵: [H⁺] = 1.32 × 10⁻³, pH = 2.88.

## A Level: buffers
A buffer resists pH change when small amounts of acid or base are added: a weak acid with its conjugate base (ethanoic acid with sodium ethanoate). Added H⁺ reacts with the large reservoir of A⁻; added OH⁻ reacts with HA.

pH = pKa + log([A⁻] ÷ [HA]). With 0.10 mol dm⁻³ acid and 0.20 mol dm⁻³ salt: pH = 4.76 + log 2 = 5.06. Blood is buffered by H₂CO₃/HCO₃⁻.

## A Level: solubility product
Ksp for AgCl = [Ag⁺][Cl⁻]. With Ksp = 1.8 × 10⁻¹⁰ mol² dm⁻⁶, solubility = √(1.8 × 10⁻¹⁰) = 1.34 × 10⁻⁵ mol dm⁻³. Adding Cl⁻ (the common ion effect) lowers the solubility.

## Common mistakes
- Saying a catalyst increases yield.
- Including solids or water as a solvent in K expressions.
- Using √(Ka × c) for a strong acid.`, [
            ['For 2SO₂ + O₂ ⇌ 2SO₃ (ΔH negative), state and explain the effect of raising the temperature on the yield of SO₃ and on Kc.', 'The equilibrium shifts in the endothermic direction, to the left, to absorb the extra heat. The yield of SO₃ falls and Kc decreases.'],
            ['Calculate the pH of 0.020 mol dm⁻³ Ba(OH)₂.', 'Each formula unit gives two OH⁻: [OH⁻] = 0.040. [H⁺] = 1.00 × 10⁻¹⁴ ÷ 0.040 = 2.5 × 10⁻¹³. pH = 12.60.'],
            ['A buffer contains 0.050 mol dm⁻³ ethanoic acid (pKa 4.76) and 0.050 mol dm⁻³ sodium ethanoate. What is its pH, and why does it barely change when a drop of HCl is added?', 'Equal concentrations, so pH = pKa = 4.76. The added H⁺ is removed by the large reservoir of ethanoate: CH₃COO⁻ + H⁺ → CH₃COOH, so [H⁺] stays almost constant.'],
            ['Identify the conjugate acid–base pairs in NH₃ + H₂O ⇌ NH₄⁺ + OH⁻.', 'NH₄⁺/NH₃ (NH₃ is the base, NH₄⁺ its conjugate acid) and H₂O/OH⁻ (water acts as the acid, OH⁻ its conjugate base).'],
            ['The pH of 0.10 mol dm⁻³ of a weak acid HA is 3.00. Calculate Ka.', '[H⁺] = 1.0 × 10⁻³. Ka = [H⁺]² ÷ c = 1.0 × 10⁻⁶ ÷ 0.10 = 1.0 × 10⁻⁵ mol dm⁻³.'],
        ], [
            ['Le Chatelier’s principle', 'If a change is made to a system at equilibrium, the position of equilibrium shifts to oppose the change.'],
            ['What changes K', 'Only temperature.'],
            ['Buffer pH equation', 'pH = pKa + log([A⁻]/[HA]).'],
            ['Kw at 298 K', '1.00 × 10⁻¹⁴ mol² dm⁻⁶ = [H⁺][OH⁻].'],
        ]),
        unit('unit_alc_kinetics', 8, 'kinetics', '8. Reaction kinetics (selected A Level topic 26)', `# Reaction kinetics

## Collision theory
Particles react only when they collide with energy at least equal to the activation energy Ea and with the right orientation. Rate rises when collisions are more frequent or more of them succeed.
- Concentration or pressure: more particles per volume, more frequent collisions.
- Surface area: more particles exposed.
- Temperature: particles move faster, but mainly a much larger fraction have energy ≥ Ea.
- Catalyst: provides an alternative route with lower Ea, so more particles have enough energy.

## Boltzmann distribution
The curve of number of molecules against energy starts at the origin, has a peak, and never meets the energy axis. At a higher temperature the peak is lower and moves to the right; the area (total number of molecules) is the same. The area beyond Ea is the fraction that can react.

## Catalysts
- Homogeneous: same phase as the reactants, for example Fe²⁺/Fe³⁺ catalysing S₂O₈²⁻ + 2I⁻, and NO₂ in the oxidation of SO₂ in the atmosphere.
- Heterogeneous: different phase, for example iron in the Haber process. Reactants adsorb onto the surface, bonds weaken, products desorb.
- Enzymes are biological catalysts.

## A Level: rate equations
Rate = k[A]ᵐ[B]ⁿ. The orders m and n come from experiment, not from the equation. Overall order = m + n.
- Zero order: rate does not change with concentration.
- First order: doubling concentration doubles the rate.
- Second order: doubling concentration quadruples the rate.

**Worked example.** Doubling [A] doubles the rate; doubling [B] quadruples it. Rate = k[A][B]², third order overall. If rate = 3.0 × 10⁻³ mol dm⁻³ s⁻¹ when [A] = 0.10 and [B] = 0.20: k = 3.0 × 10⁻³ ÷ (0.10 × 0.040) = 0.75 dm⁶ mol⁻² s⁻¹.

## A Level: half-life and graphs
For a first-order reaction the half-life is constant: k = ln 2 ÷ t½. A half-life of 30 s gives k = 0.0231 s⁻¹.

Concentration–time graphs: zero order is a straight line down; first order has a constant half-life. Rate–concentration graphs: zero order is horizontal; first order is a straight line through the origin; second order is a curve.

## A Level: mechanisms and the Arrhenius equation
The rate-determining step is the slowest step; species in the rate equation appear in or before it. k = A e^(−Ea/RT). For Ea = 50 kJ mol⁻¹, warming from 300 K to 310 K multiplies k by e^(50 000/8.31 × (1/300 − 1/310)) = 1.91, close to the rule of thumb that rate doubles for a 10 K rise.

## Common mistakes
- Saying a catalyst lowers the energy of the particles; it lowers Ea.
- Drawing the Boltzmann curve meeting the energy axis.
- Reading orders from the stoichiometric equation.`, [
            ['Explain, using the Boltzmann distribution, why a 10 °C rise can roughly double the rate.', 'At the higher temperature the distribution flattens and shifts to higher energy. The area under the curve beyond Ea, the number of molecules with enough energy to react, roughly doubles, so the frequency of successful collisions roughly doubles.'],
            ['The rate equation is rate = k[NO]²[H₂]. What happens to the rate if [NO] is tripled and [H₂] halved?', 'Rate changes by 3² × 0.5 = 4.5 times.'],
            ['A first-order reaction has k = 4.6 × 10⁻³ s⁻¹. Calculate its half-life.', 't½ = ln 2 ÷ k = 0.693 ÷ 4.6 × 10⁻³ = 151 s.'],
            ['The rate equation for 2NO₂ + F₂ → 2NO₂F is rate = k[NO₂][F₂]. Suggest a two-step mechanism.', 'Slow step: NO₂ + F₂ → NO₂F + F (one NO₂ and one F₂, matching the rate equation). Fast step: NO₂ + F → NO₂F.'],
            ['Describe how a heterogeneous catalyst works.', 'Reactant molecules adsorb onto active sites on the surface; bonds in the reactants weaken and the molecules are held close together in a favourable orientation; the reaction occurs with lower Ea; products desorb, freeing the sites.'],
        ], [
            ['Activation energy', 'The minimum energy colliding particles need for a reaction to occur.'],
            ['First-order half-life', 'Constant; k = ln 2 / t½.'],
            ['Rate-determining step', 'The slowest step in a mechanism; the rate equation contains the species in or before it.'],
            ['Homogeneous catalyst', 'In the same phase as the reactants, for example Fe²⁺ in S₂O₈²⁻ + I⁻.'],
        ]),
        unit('unit_alc_periodicity', 9, 'periodicity', '9–12. Periodicity, Groups 2 and 17, nitrogen and sulfur (selected A Level topic 27)', `# Periodicity, Group 2, Group 17, nitrogen and sulfur

## Period 3 trends
- Atomic radius falls from Na to Ar (more protons, same shielding).
- Melting point rises from Na to Si (metallic then giant covalent), then falls sharply to P₄, S₈, Cl₂ and Ar (simple molecules, London forces; S₈ is highest of these).
- Electrical conductivity: Na, Mg and Al conduct (delocalised electrons, Al best); Si is a semiconductor; the rest do not.

## Period 3 oxides and chlorides
| Oxide | Bonding | With water | Nature |
|---|---|---|---|
| Na₂O | ionic | NaOH, pH 13–14 | basic |
| MgO | ionic | slightly soluble, pH about 9 | basic |
| Al₂O₃ | ionic with covalent character | insoluble | amphoteric |
| SiO₂ | giant covalent | insoluble | acidic (reacts with hot NaOH) |
| P₄O₁₀ | simple molecular | H₃PO₄, pH about 2 | acidic |
| SO₂, SO₃ | simple molecular | H₂SO₃, H₂SO₄, pH 1–2 | acidic |

NaCl and MgCl₂ are ionic and dissolve to give neutral or near-neutral solutions. AlCl₃, SiCl₄ and PCl₅ are covalent and hydrolyse in water, giving HCl fumes and acidic solutions: SiCl₄ + 2H₂O → SiO₂ + 4HCl.

## Group 2
- Reactivity increases down the group: the outer electrons are lost more easily.
- With water: Mg reacts slowly with cold water but burns in steam to give MgO + H₂; Ca, Sr and Ba give hydroxides and H₂.
- Solubility of hydroxides increases down the group; solubility of sulfates decreases (BaSO₄ is insoluble, used to test for sulfate).
- Thermal stability of carbonates and nitrates increases down the group: larger cations have lower charge density and polarise the anion less.
- Uses: Ca(OH)₂ (slaked lime) neutralises acidic soil; CaCO₃ in cement and as a flux.

## Group 17
- Colours: F₂ pale yellow, Cl₂ yellow-green, Br₂ red-brown liquid, I₂ grey-black solid (violet vapour).
- Boiling point rises down the group (more electrons, stronger London forces).
- Oxidising power falls down the group: Cl₂ displaces Br⁻ and I⁻; Br₂ displaces I⁻.
- Hydrogen halides: thermal stability falls from HF to HI as the H–X bond weakens.
- Halide tests with AgNO₃: AgCl white (dissolves in dilute NH₃), AgBr cream (dissolves in concentrated NH₃), AgI yellow (insoluble in NH₃).
- With concentrated H₂SO₄: NaCl gives HCl only; NaBr gives HBr, Br₂ and SO₂; NaI gives HI, I₂, SO₂, S and H₂S. Bromide and iodide are stronger reducing agents.
- Disproportionation: Cl₂ + 2NaOH (cold) → NaCl + NaClO + H₂O; with hot NaOH, 3Cl₂ + 6NaOH → 5NaCl + NaClO₃ + 3H₂O. Chlorine in water treatment forms HClO, which kills bacteria.

## Nitrogen and sulfur
- N₂ is unreactive because of its strong N≡N triple bond.
- Ammonia is a base: NH₃ + H⁺ → NH₄⁺. Ammonium salts release NH₃ when warmed with alkali (turns damp red litmus blue).
- Nitrogen oxides form in car engines (N₂ + O₂ at high temperature) and are removed by catalytic converters. NO₂ catalyses the oxidation of SO₂, contributing to acid rain.
- Excess nitrate fertiliser washed into rivers causes eutrophication.

## Common mistakes
- Calling Al₂O₃ basic; it is amphoteric.
- Forgetting that oxidising power and reducing power trend in opposite directions in Group 17.`, [
            ['Write equations to show that aluminium oxide is amphoteric.', 'With acid: Al₂O₃ + 6HCl → 2AlCl₃ + 3H₂O. With alkali: Al₂O₃ + 2NaOH + 3H₂O → 2NaAl(OH)₄.'],
            ['Explain why calcium carbonate decomposes at a lower temperature than barium carbonate.', 'Ca²⁺ is smaller than Ba²⁺ with the same charge, so it has a higher charge density. It polarises the carbonate ion more, weakening the C–O bonds, so less heat is needed to release CO₂.'],
            ['A solution gives a cream precipitate with acidified silver nitrate that dissolves in concentrated but not dilute ammonia. Identify the ion and write the ionic equation.', 'Bromide. Ag⁺(aq) + Br⁻(aq) → AgBr(s).'],
            ['Explain why sodium iodide reacts with concentrated sulfuric acid to give sulfur and hydrogen sulfide, but sodium chloride does not.', 'I⁻ is a much stronger reducing agent than Cl⁻ (larger ion, outer electron more easily lost). It reduces H₂SO₄ (S at +6) as far as S (0) and H₂S (−2). Cl⁻ cannot reduce H₂SO₄, so only an acid–base reaction gives HCl.'],
            ['Give the oxidation numbers of chlorine in the reaction of chlorine with cold dilute NaOH and name the type of reaction.', 'Cl₂ (0) goes to NaCl (−1) and NaClO (+1). Chlorine is both reduced and oxidised: disproportionation.'],
        ], [
            ['Amphoteric oxide in Period 3', 'Al₂O₃: reacts with both acids and bases.'],
            ['Group 2 sulfate solubility', 'Decreases down the group; BaSO₄ is insoluble.'],
            ['Silver halide colours', 'AgCl white, AgBr cream, AgI yellow.'],
            ['Why N₂ is unreactive', 'The N≡N triple bond is very strong (high bond energy).'],
        ]),
        unit('unit_alc_organic', 13, 'organic', '13–14. Organic foundations and hydrocarbons (selected A Level topics 29–30)', `# Organic foundations and hydrocarbons

## Formulae and naming
- General formula: alkanes CₙH₂ₙ₊₂, alkenes CₙH₂ₙ.
- Structural, displayed and skeletal formulae; in skeletal formulae each corner is a carbon and hydrogens on carbon are not drawn.
- Naming: the longest chain gives the stem (meth-, eth-, prop-, but-, pent-, hex-); number from the end that gives substituents the lowest numbers.

## Isomerism
- Structural: chain (butane and methylpropane), position (propan-1-ol and propan-2-ol), functional group (propanal and propanone).
- Geometric (cis/trans): needs a C=C with two different groups on each carbon; rotation about the π bond is restricted.
- Optical: a chiral carbon has four different groups; the two enantiomers are non-superimposable mirror images and rotate plane-polarised light in opposite directions.

## Reaction types
Addition, substitution, elimination, hydrolysis, condensation, oxidation, reduction. Bond fission: homolytic gives two radicals; heterolytic gives a cation and an anion. Nucleophiles donate an electron pair (OH⁻, CN⁻, NH₃); electrophiles accept one (H⁺, Br⁺, NO₂⁺).

## Alkanes
Unreactive (non-polar C–H and C–C bonds). Combustion gives CO₂ and H₂O, or CO and soot with limited oxygen. Cracking breaks long chains into shorter alkanes and alkenes.

**Free-radical substitution** of methane by chlorine in UV light:
- Initiation: Cl₂ → 2Cl•
- Propagation: CH₄ + Cl• → CH₃• + HCl; CH₃• + Cl₂ → CH₃Cl + Cl•
- Termination: two radicals join, for example CH₃• + Cl• → CH₃Cl.

Further substitution gives a mixture of products, a disadvantage of the method.

## Alkenes
The π bond is a region of high electron density, attacked by electrophiles.
- H₂ with a Ni catalyst gives alkanes (margarine).
- Steam with H₃PO₄ catalyst gives alcohols.
- HBr and Br₂ add by **electrophilic addition**. Bromine water decolourises (test for C=C).
- Markovnikov: H adds to the carbon that already has more H, because the more stable secondary or tertiary carbocation forms.
- Cold dilute acidified KMnO₄ gives a diol; hot concentrated KMnO₄ splits the C=C.

## A Level: arenes
Benzene has a ring of six delocalised π electrons. It is more stable than the Kekulé structure would suggest, so it undergoes **electrophilic substitution** rather than addition: nitration with concentrated HNO₃ and H₂SO₄ (NO₂⁺ electrophile, 55 °C), and halogenation with Br₂ and an AlBr₃ or FeBr₃ catalyst. Friedel–Crafts alkylation and acylation use AlCl₃.

## Common mistakes
- Drawing curly arrows from atoms instead of from bonds or lone pairs.
- Claiming cis/trans isomerism for but-1-ene (one carbon has two identical H atoms).`, [
            ['Draw and name the structural isomers of C₅H₁₂.', 'Three: pentane CH₃CH₂CH₂CH₂CH₃; 2-methylbutane CH₃CH(CH₃)CH₂CH₃; 2,2-dimethylpropane C(CH₃)₄.'],
            ['Explain why but-2-ene shows geometric isomerism but but-1-ene does not.', 'In but-2-ene each C of the C=C has two different groups (H and CH₃), and rotation about the double bond is restricted, so cis and trans forms exist. In but-1-ene one carbon of the double bond has two H atoms.'],
            ['Describe the mechanism of the reaction of propene with HBr and name the major product.', 'Electrophilic addition. The π electrons attack the δ+ H of HBr; the H–Br bond breaks heterolytically giving Br⁻. The more stable secondary carbocation CH₃C⁺HCH₃ forms; Br⁻ attacks it. Major product: 2-bromopropane.'],
            ['Write the propagation steps for the reaction of ethane with bromine in UV light.', 'C₂H₆ + Br• → C₂H₅• + HBr; C₂H₅• + Br₂ → C₂H₅Br + Br•.'],
            ['Why does benzene undergo substitution rather than addition with bromine?', 'Addition would destroy the delocalised π system, which is very stable. Substitution keeps the ring of delocalised electrons intact.'],
        ], [
            ['Chiral carbon', 'A carbon atom bonded to four different groups; gives optical isomers.'],
            ['Electrophile', 'A species that accepts a pair of electrons, for example H⁺ or NO₂⁺.'],
            ['Test for C=C', 'Bromine water turns from orange to colourless.'],
            ['Markovnikov’s rule', 'H adds to the C with more H atoms, via the more stable carbocation.'],
        ]),
        unit('unit_alc_halogen_hydroxy', 15, 'halogen-hydroxy', '15–16. Halogen and hydroxy compounds (selected A Level topics 31–32)', `# Halogen and hydroxy compounds

## Halogenoalkanes
Classified as primary, secondary or tertiary by the number of carbons attached to the C–X carbon. The C–X bond is polar (Cδ+), so nucleophiles attack.

**Nucleophilic substitution**
- Warm aqueous NaOH gives an alcohol.
- KCN in ethanol gives a nitrile, adding one carbon to the chain.
- Excess NH₃ in ethanol, heated in a sealed tube, gives an amine.

Mechanisms:
- SN2 (mostly primary): one step, the nucleophile attacks as the halide leaves; rate = k[RX][OH⁻].
- SN1 (mostly tertiary): the C–X bond breaks first to give a stable tertiary carbocation; rate = k[RX].

**Elimination**: hot ethanolic NaOH gives an alkene and HX.

Reactivity: C–I > C–Br > C–Cl, because the C–I bond is the weakest. Hydrolysis with aqueous AgNO₃ in ethanol shows this: yellow AgI appears first.

CFCs are unreactive, which made them useful as refrigerants, but UV light in the stratosphere releases Cl• radicals that destroy ozone.

## Alcohols
- Combustion; reaction with Na gives sodium alkoxide and H₂.
- Substitution to halogenoalkanes: HX, PCl₅, PCl₃ or SOCl₂.
- Dehydration with hot concentrated H₂SO₄ or Al₂O₃ gives an alkene.
- Esterification with a carboxylic acid and concentrated H₂SO₄ catalyst.

**Oxidation with acidified K₂Cr₂O₇** (orange to green):
- Primary alcohol → aldehyde (distil off as it forms) → carboxylic acid (heat under reflux).
- Secondary alcohol → ketone.
- Tertiary alcohol: no reaction, the solution stays orange.

The iodoform test (alkaline I₂, pale yellow precipitate of CHI₃) is positive for alcohols with CH₃CH(OH)– and for methyl ketones.

## A Level: phenol
The lone pair on O overlaps with the ring's π system, so phenol is a weak acid (stronger than an alcohol, weaker than a carboxylic acid): it reacts with NaOH but not Na₂CO₃. The ring is activated: bromine water gives a white precipitate of 2,4,6-tribromophenol without a catalyst, and dilute HNO₃ nitrates it at room temperature.

## Common mistakes
- Using aqueous NaOH when the question asks for elimination (it needs ethanolic NaOH and heat).
- Forgetting that a primary alcohol must be distilled immediately to stop at the aldehyde.`, [
            ['Explain why 2-bromo-2-methylpropane reacts by SN1 while 1-bromobutane reacts by SN2.', 'The tertiary halogenoalkane forms a stable tertiary carbocation (three electron-donating alkyl groups) and its carbon is crowded, blocking backside attack. The primary carbocation would be unstable, and the primary carbon is easy for the nucleophile to reach, so it reacts in one step.'],
            ['Give the reagents and conditions to convert bromoethane into propanoic acid in two steps.', '1) KCN in ethanol, heat under reflux, giving propanenitrile CH₃CH₂CN. 2) Heat under reflux with dilute HCl (acid hydrolysis), giving CH₃CH₂COOH.'],
            ['Three alcohols, propan-1-ol, propan-2-ol and 2-methylpropan-2-ol, are warmed with acidified potassium dichromate. Describe what you see and name each organic product.', 'Propan-1-ol: orange to green; propanal (if distilled) or propanoic acid (reflux). Propan-2-ol: orange to green; propanone. 2-methylpropan-2-ol: stays orange, no reaction.'],
            ['Explain why phenol reacts with bromine water much more readily than benzene does.', 'A lone pair on the oxygen is delocalised into the ring, increasing the electron density, especially at positions 2, 4 and 6. The ring attracts the electrophile more strongly, so no catalyst is needed.'],
            ['Explain why the C–I bond reacts faster than the C–Cl bond in hydrolysis, even though C–Cl is more polar.', 'Rate depends on breaking the C–X bond. C–I has the lowest bond enthalpy, so it breaks most easily; bond strength matters more than polarity here.'],
        ], [
            ['Elimination conditions for halogenoalkanes', 'Hot NaOH dissolved in ethanol, under reflux.'],
            ['Oxidation of a secondary alcohol', 'Gives a ketone; dichromate turns orange to green.'],
            ['SN1 rate equation', 'rate = k[RX]; carbocation intermediate.'],
            ['Iodoform test', 'Alkaline iodine gives a pale yellow CHI₃ precipitate with CH₃CO– or CH₃CH(OH)– groups.'],
        ]),
        unit('unit_alc_carbonyl_nitrogen', 17, 'carbonyl-nitrogen', '17–19. Carbonyl, carboxylic acid and nitrogen compounds (selected A Level topics 33–34)', `# Carbonyl, carboxylic acid and nitrogen compounds

## Aldehydes and ketones
The C=O bond is polar (Cδ+), so the carbonyl carbon is attacked by nucleophiles.

**Nucleophilic addition** of HCN (KCN with a little acid) gives a hydroxynitrile, adding a carbon. CN⁻ attacks the carbon, then the O⁻ picks up H⁺. With an aldehyde other than methanal the product is a racemic mixture, because the planar C=O can be attacked from either side.

Reduction with NaBH₄ gives an alcohol: primary from an aldehyde, secondary from a ketone.

**Tests**
| Test | Aldehyde | Ketone |
|---|---|---|
| 2,4-DNPH | orange precipitate | orange precipitate |
| Tollens’ reagent, warm | silver mirror | no change |
| Fehling’s solution, warm | blue to brick-red precipitate | no change |
| Acidified dichromate | orange to green | stays orange |

## Carboxylic acids
Made by oxidising primary alcohols or aldehydes, or by hydrolysing nitriles. They are weak acids and react with metals, bases and carbonates (fizzing with Na₂CO₃ is a test).
- Esters: carboxylic acid + alcohol, concentrated H₂SO₄, heat. Esters are hydrolysed by acid (reversible) or by NaOH (goes to completion, giving the carboxylate salt).
- Reduction with LiAlH₄ gives a primary alcohol.

## A Level: acyl chlorides
Made from carboxylic acids with SOCl₂, PCl₅ or PCl₃. Very reactive: with water they give the acid and HCl fumes; with alcohols they give esters (fast, not reversible); with ammonia and amines they give amides. Relative ease of hydrolysis: acyl chloride > chloroalkane > chlorobenzene.

## Nitrogen compounds
- Amines are bases: the N lone pair accepts H⁺. Ethylamine is a stronger base than ammonia (alkyl groups push electron density onto N); phenylamine is weaker (the lone pair is delocalised into the ring).
- Phenylamine is made by reducing nitrobenzene with tin and concentrated HCl, then adding NaOH.
- Diazotisation: phenylamine + HNO₂ (NaNO₂ + HCl) below 10 °C gives a diazonium salt, which couples with phenol in alkali to give an orange azo dye.
- Amides are hydrolysed by acid or alkali to the acid (or its salt) and the amine (or its salt).
- Amino acids exist as zwitterions; they join by peptide (amide) bonds. Electrophoresis separates them by charge at a set pH.

## Common mistakes
- Saying Tollens’ reagent oxidises ketones.
- Writing NaBH₄ reduction of a carboxylic acid; it needs LiAlH₄.`, [
            ['Describe the mechanism of the reaction of ethanal with HCN and explain why the product is not optically active.', 'Nucleophilic addition: CN⁻ attacks the δ+ carbonyl carbon, the π bond electrons move onto O, forming an alkoxide intermediate, which takes H⁺ from HCN (regenerating CN⁻). The product, 2-hydroxypropanenitrile, has a chiral carbon, but the planar C=O is attacked equally from both sides, giving a racemic mixture with no net rotation.'],
            ['How would you distinguish propanal from propanone using one test? Give the result for each.', 'Warm with Tollens’ reagent: propanal gives a silver mirror (oxidised to propanoate); propanone gives no change. Fehling’s or acidified dichromate also work.'],
            ['Write the equation for ethanoyl chloride reacting with methylamine and name the organic product.', 'CH₃COCl + 2CH₃NH₂ → CH₃CONHCH₃ + CH₃NH₃⁺Cl⁻. Product: N-methylethanamide.'],
            ['Place ammonia, ethylamine and phenylamine in order of base strength and explain.', 'Ethylamine > ammonia > phenylamine. The ethyl group donates electron density, making the N lone pair more available; in phenylamine the lone pair is delocalised into the benzene ring, making it less available to accept H⁺.'],
            ['Ethyl ethanoate is heated with aqueous NaOH. Name the products and explain why this hydrolysis goes to completion but acid hydrolysis does not.', 'Sodium ethanoate and ethanol. The carboxylate ion formed does not react with ethanol, so the reaction is not reversible; acid hydrolysis is an equilibrium.'],
        ], [
            ['2,4-DNPH test', 'Orange precipitate with any aldehyde or ketone (C=O group).'],
            ['Reducing agent for C=O', 'NaBH₄ reduces aldehydes and ketones; LiAlH₄ also reduces carboxylic acids.'],
            ['Why phenylamine is a weak base', 'The N lone pair is delocalised into the benzene ring.'],
            ['Azo dye formation', 'Diazonium salt (from phenylamine + HNO₂ below 10 °C) couples with phenol in alkali.'],
        ]),
        unit('unit_focused_9701_polymers_analysis', 20, 'polymers-analysis', '20–22. Polymerisation, organic synthesis and analytical techniques', `# Polymerisation, organic synthesis and analytical techniques

## Addition polymers
Alkenes join by breaking their π bonds: ethene gives poly(ethene), chloroethene gives PVC. The repeat unit has the two former C=C carbons with their side groups. Addition polymers are unreactive (saturated, non-polar backbone), so they do not biodegrade; burning them can release toxic gases such as HCl from PVC.

## A Level: condensation polymers
Two functional groups react with loss of a small molecule, usually water or HCl.
- Polyesters: a diol with a dicarboxylic acid (or diacyl chloride), for example Terylene (PET).
- Polyamides: a diamine with a dicarboxylic acid, for example nylon-6,6; proteins are polyamides of amino acids.
- Condensation polymers can be hydrolysed at the ester or amide links, so some are biodegradable.

## Organic synthesis
Plan a route by working forwards from the starting material and backwards from the target. Key conversions:
| From | To | Reagents and conditions |
|---|---|---|
| alkene | alcohol | steam, H₃PO₄, 300 °C, 6 MPa |
| halogenoalkane | alcohol | NaOH(aq), heat under reflux |
| halogenoalkane | nitrile (+1 C) | KCN in ethanol, reflux |
| nitrile | carboxylic acid | dilute HCl, reflux |
| nitrile | amine | H₂ with Ni, or LiAlH₄ |
| primary alcohol | aldehyde | K₂Cr₂O₇/H₂SO₄, distil |
| aldehyde/ketone | hydroxynitrile (+1 C) | HCN with KCN |
| carboxylic acid | acyl chloride | SOCl₂ |

## Analytical techniques
**Infrared spectroscopy**: bonds absorb at characteristic wavenumbers.
- O–H in alcohols: broad, 3200–3600 cm⁻¹
- O–H in carboxylic acids: very broad, 2500–3000 cm⁻¹
- C=O: sharp, 1670–1740 cm⁻¹
- N–H: 3300–3500 cm⁻¹

**Mass spectrometry**: the molecular ion peak (M⁺) gives Mr. An M+1 peak from ¹³C gives the number of carbons: n = 100 × (M+1 height) ÷ (1.1 × M height). An M+2 peak of one-third the M height means one Cl; equal M and M+2 means one Br. Fragments such as m/z 15 (CH₃⁺), 29 (C₂H₅⁺ or CHO⁺) and 43 (CH₃CO⁺ or C₃H₇⁺) identify parts of the molecule.

**A Level: NMR**: ¹³C NMR shows one peak per carbon environment. In ¹H NMR the number of peaks gives the number of proton environments, the relative areas give the ratio of protons, and splitting follows the n+1 rule (n is the number of H on adjacent carbons). O–H and N–H peaks disappear when D₂O is added. TMS is the reference (δ = 0).

**A Level: chromatography**: Rf = distance moved by spot ÷ distance moved by solvent. Gas chromatography separates by retention time.

## Common mistakes
- Drawing the repeat unit of an addition polymer with a double bond.
- Confusing the broad acid O–H with the alcohol O–H band.`, [
            ['Draw the repeat unit of poly(propene) and explain why it does not biodegrade.', 'Repeat unit –CH₂–CH(CH₃)–. Its backbone is made of strong, non-polar C–C and C–H bonds with no functional groups that enzymes or water can attack.'],
            ['A compound has M⁺ at m/z 74 and an M+1 peak 3.3% of the height of M⁺. How many carbon atoms does it have?', 'n = 3.3 ÷ 1.1 = 3 carbon atoms (for example propanoic acid, C₃H₆O₂, Mr 74).'],
            ['An IR spectrum shows a very broad absorption at 2500–3000 cm⁻¹ and a sharp one at 1710 cm⁻¹. What functional group is present?', 'A carboxylic acid: the very broad band is the acid O–H and the 1710 cm⁻¹ band is C=O.'],
            ['Describe a two-step synthesis of propylamine from bromoethane.', '1) KCN in ethanol under reflux, giving propanenitrile CH₃CH₂CN. 2) Reduce with H₂ and a Ni catalyst (or LiAlH₄ in dry ether), giving CH₃CH₂CH₂NH₂.'],
            ['In the ¹H NMR spectrum of ethanol, CH₃CH₂OH, predict the peaks and their splitting (ignoring coupling to OH).', 'Three peaks in ratio 3 : 2 : 1. CH₃ is a triplet (2 adjacent H); CH₂ is a quartet (3 adjacent H); OH is a singlet that disappears with D₂O.'],
        ], [
            ['Addition vs condensation polymer', 'Addition: alkene monomers, no other product. Condensation: two functional groups react, losing water or HCl.'],
            ['IR band for C=O', 'Sharp absorption at 1670–1740 cm⁻¹.'],
            ['M+2 peak equal to M', 'One bromine atom (⁷⁹Br and ⁸¹Br about 1 : 1).'],
            ['n+1 rule', 'A ¹H NMR peak splits into n+1 lines where n is the number of H atoms on adjacent carbons.'],
        ], create),
        unit('unit_focused_9701_transition', 28, 'transition', '28. Chemistry of transition elements', `# Chemistry of transition elements

## What makes a transition element
A transition element is a d-block element that forms one or more stable ions with an incomplete d subshell. Sc and Zn are not transition elements: Sc³⁺ is 3d⁰ and Zn²⁺ is 3d¹⁰.

Properties: variable oxidation states (the 4s and 3d energies are close), coloured compounds, catalytic activity, and complex ion formation.

## Complexes
A complex is a central metal ion surrounded by ligands, molecules or ions that donate a lone pair through dative bonds. The coordination number is the number of dative bonds.
- Monodentate ligands: H₂O, NH₃, Cl⁻, CN⁻.
- Bidentate: ethane-1,2-diamine (en), ethanedioate.
- Polydentate: EDTA⁴⁻ (hexadentate).

Shapes: six ligands, octahedral ([Cu(H₂O)₆]²⁺); four large ligands such as Cl⁻, tetrahedral ([CuCl₄]²⁻); square planar for some complexes such as cisplatin, [Pt(NH₃)₂Cl₂].

Isomerism: cis/trans in square planar and octahedral complexes (cisplatin is the cis isomer and is an anticancer drug); optical isomers in octahedral complexes with three bidentate ligands, such as [Ni(en)₃]²⁺.

## Ligand exchange
- [Cu(H₂O)₆]²⁺ (blue) + 4Cl⁻ ⇌ [CuCl₄]²⁻ (yellow-green) + 6H₂O, with concentrated HCl; the coordination number changes from 6 to 4.
- Adding NH₃ to [Cu(H₂O)₆]²⁺ first gives a pale blue precipitate of Cu(OH)₂(H₂O)₄, then in excess a deep blue solution of [Cu(NH₃)₄(H₂O)₂]²⁺.
- Replacing monodentate ligands with polydentate ones is favoured by an increase in entropy (more particles), so stability constants are larger.

## Colour
In a complex the d orbitals split into two energy levels. An electron absorbs light of energy ΔE = hf to move to the higher level; the colour seen is the complementary colour of the light absorbed. ΔE depends on the metal, its oxidation state, the ligand and the coordination number, so changing any of these changes the colour. No colour appears when the d subshell is empty or full (Sc³⁺, Zn²⁺).

## Redox titrations
Acidified KMnO₄ is self-indicating (purple to colourless, end point the first permanent pink). MnO₄⁻ + 8H⁺ + 5Fe²⁺ → Mn²⁺ + 5Fe³⁺ + 4H₂O.

**Worked example.** 25.0 cm³ of Fe²⁺ solution needs 22.50 cm³ of 0.0200 mol dm⁻³ KMnO₄. n(MnO₄⁻) = 4.50 × 10⁻⁴ mol, n(Fe²⁺) = 5 × 4.50 × 10⁻⁴ = 2.25 × 10⁻³ mol, c = 2.25 × 10⁻³ ÷ 0.0250 = 0.0900 mol dm⁻³.

## Common mistakes
- Saying the colour is the light absorbed; it is the light transmitted or reflected.
- Calling zinc a transition element.`, [
            ['Explain why zinc is a d-block element but not a transition element.', 'Its only ion, Zn²⁺, has the configuration [Ar] 3d¹⁰: a full d subshell. A transition element must form at least one stable ion with an incomplete d subshell.'],
            ['Explain why [Cu(H₂O)₆]²⁺ is coloured.', 'The ligands split the Cu²⁺ 3d orbitals into two sets of different energy. An electron absorbs visible light of energy equal to the gap and is promoted to the higher set. Red-orange light is absorbed, so the complementary colour, blue, is seen.'],
            ['Describe what you would observe when aqueous ammonia is added dropwise and then in excess to aqueous copper(II) sulfate, and write the formula of the final complex.', 'A pale blue precipitate of copper(II) hydroxide forms, which dissolves in excess ammonia to give a deep blue solution of [Cu(NH₃)₄(H₂O)₂]²⁺.'],
            ['Explain why the reaction [Ni(H₂O)₆]²⁺ + 3en → [Ni(en)₃]²⁺ + 6H₂O is favoured.', 'Four particles become seven, so entropy increases (ΔS positive). The Ni–N bonds are similar in strength to Ni–O, so ΔH is small; ΔG is negative and the product complex is more stable (the chelate effect).'],
            ['A 2.00 g iron tablet is dissolved and made up to 250 cm³. 25.0 cm³ portions need 12.0 cm³ of 0.00500 mol dm⁻³ KMnO₄. Calculate the percentage of iron in the tablet.', 'n(MnO₄⁻) = 6.00 × 10⁻⁵ mol; n(Fe²⁺) = 3.00 × 10⁻⁴ mol in 25.0 cm³, so 3.00 × 10⁻³ mol in 250 cm³. Mass = 3.00 × 10⁻³ × 55.8 = 0.167 g. Percentage = 0.167 ÷ 2.00 × 100 = 8.37%.'],
        ], [
            ['Transition element', 'A d-block element forming at least one stable ion with an incomplete d subshell.'],
            ['Ligand', 'A molecule or ion with a lone pair that forms a dative bond to a central metal ion.'],
            ['Why complexes are coloured', 'd orbitals split; electrons absorb visible light to jump the gap; the complementary colour is seen.'],
            ['Chelate effect', 'Polydentate ligands replacing monodentate ones increase the number of particles, so entropy rises and the complex is more stable.'],
        ], create),
    ],
};
