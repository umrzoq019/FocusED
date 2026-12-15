// Pearson Edexcel International GCSE Chemistry (9-1) had one unit. This pack keeps it as the first
// unit and adds five more, so the course runs from atoms to organic chemistry. Every new unit has a
// short lesson, worked questions and flashcards. Calculations use Ar values from the periodic table,
// 24 dm³ for one mole of gas at room temperature and pressure, and c = 4.2 J/g/°C for water.
export const IGCSE_CHEMISTRY_91_PACK = {
    subjectId: 'sub_1772034801236wacyec',
    subjectName: 'Chemistry (9-1) · Edexcel International GCSE',
    idPrefix: 'focused-igcse91chem',
    summary: 'IGCSE Chemistry (9-1) had a single unit. Keep it first and add five units in course order, each with a lesson, worked questions and public flashcards.',
    units: [
        { id: 'unit_17723792049129g401n', slug: 'principles', name: 'Atoms, ions and bonding',
            questions: [],
            cards: [
                ['Relative mass and charge of a proton, neutron and electron?', 'Proton: mass 1, charge +1. Neutron: mass 1, charge 0. Electron: mass about 1/1836, charge −1.'],
                ['What are isotopes?', 'Atoms of the same element with the same number of protons but different numbers of neutrons.'],
                ['Why does sodium chloride have a high melting point?', 'It is a giant ionic lattice. Melting has to overcome strong electrostatic attraction between oppositely charged ions in every direction.'],
            ] },
        { id: 'unit_focused_igcse91chem_moles', create: true, slug: 'moles', name: 'Formulae, moles and calculations',
            lesson: `# Formulae, moles and calculations

## The mole
One mole of a substance has a mass equal to its relative formula mass (Mr) in grams.
- moles = mass ÷ Mr
- moles of gas = volume in dm³ ÷ 24 (at room temperature and pressure)
- moles in solution = concentration in mol/dm³ × volume in dm³

## Reacting masses
1. Write the balanced equation.
2. Turn the mass you know into moles.
3. Use the ratio in the equation to find moles of the substance you want.
4. Turn those moles back into a mass, volume or concentration.

## Empirical formula
Divide the mass (or percentage) of each element by its Ar, then divide every answer by the smallest one to get a whole-number ratio.

## Worked example
What mass of magnesium oxide forms when 6.0 g of magnesium burns? 2Mg + O₂ → 2MgO.
Moles of Mg = 6.0 ÷ 24 = 0.25. The ratio Mg : MgO is 2 : 2, so 0.25 mol of MgO forms. Mass = 0.25 × 40 = 10 g.

## Common mistakes
- Using cm³ in a concentration calculation. Divide by 1000 first.
- Skipping the ratio step when the equation is not 1 : 1.`,
            questions: [
                ['How many moles are in 4.4 g of carbon dioxide, and what volume does it occupy at room temperature and pressure?', 'Mr of CO₂ = 12 + 2 × 16 = 44. Moles = 4.4 ÷ 44 = 0.10 mol. Volume = 0.10 × 24 = 2.4 dm³.'],
                ['A compound contains 2.4 g of carbon and 0.6 g of hydrogen. Find its empirical formula.', 'C: 2.4 ÷ 12 = 0.2 mol. H: 0.6 ÷ 1 = 0.6 mol. Ratio 0.2 : 0.6 = 1 : 3, so the empirical formula is CH₃.'],
                ['25.0 cm³ of sodium hydroxide is neutralised by 20.0 cm³ of 0.100 mol/dm³ hydrochloric acid. Find the concentration of the sodium hydroxide.', 'Moles of HCl = 0.100 × 0.0200 = 0.00200 mol. NaOH + HCl → NaCl + H₂O is 1 : 1, so 0.00200 mol of NaOH. Concentration = 0.00200 ÷ 0.0250 = 0.0800 mol/dm³.'],
                ['Calcium carbonate decomposes: CaCO₃ → CaO + CO₂. A student heats 10.0 g and gets 4.2 g of calcium oxide. Find the percentage yield.', 'Moles of CaCO₃ = 10.0 ÷ 100 = 0.100, so the theoretical yield is 0.100 × 56 = 5.6 g of CaO. Percentage yield = 4.2 ÷ 5.6 × 100 = 75%.'],
            ],
            cards: [
                ['Three ways to calculate moles?', 'mass ÷ Mr; gas volume in dm³ ÷ 24; concentration (mol/dm³) × volume (dm³).'],
                ['How do you find an empirical formula?', 'Divide each mass by Ar, then divide by the smallest answer to get the simplest whole-number ratio.'],
                ['Percentage yield formula?', 'Actual yield ÷ theoretical yield × 100.'],
            ] },
        { id: 'unit_focused_igcse91chem_acids', create: true, slug: 'acids', name: 'Acids, salts and tests for ions',
            lesson: `# Acids, salts and tests for ions

## Acids and bases
An acid releases H⁺ ions in water; an alkali releases OH⁻ ions. Neutralisation is H⁺ + OH⁻ → H₂O. Acids have a pH below 7, neutral solutions 7, alkalis above 7.

## Making salts
- acid + metal → salt + hydrogen
- acid + base (metal oxide or hydroxide) → salt + water
- acid + carbonate → salt + water + carbon dioxide

For a soluble salt from an insoluble base: warm the acid, add the base until no more dissolves (excess), filter off the excess, heat the filtrate until crystals start to form, leave it to cool, then filter and dry the crystals.

## Tests for gases
- Hydrogen: lit splint gives a squeaky pop.
- Oxygen: relights a glowing splint.
- Carbon dioxide: turns limewater milky.
- Chlorine: bleaches damp litmus paper.
- Ammonia: turns damp red litmus paper blue.

## Tests for ions
- Flame tests: Li⁺ red, Na⁺ yellow, K⁺ lilac, Ca²⁺ orange-red, Cu²⁺ blue-green.
- Sulfate: acidified barium chloride gives a white precipitate.
- Halides: acidified silver nitrate gives white (Cl⁻), cream (Br⁻) or yellow (I⁻) precipitates.
- Carbonate: add dilute acid; the gas turns limewater milky.`,
            questions: [
                ['Write the equation for copper(II) oxide reacting with sulfuric acid and name the salt.', 'CuO + H₂SO₄ → CuSO₄ + H₂O. The salt is copper(II) sulfate.'],
                ['Describe how to make pure, dry crystals of copper(II) sulfate from copper(II) oxide.', 'Warm dilute sulfuric acid and add copper(II) oxide until some is left over. Filter off the excess. Heat the filtrate until crystals start to form, leave it to cool, then filter off the crystals and dry them between filter papers.'],
                ['A solution gives a white precipitate with acidified barium chloride and a yellow flame. Identify the compound.', 'White precipitate with barium chloride means sulfate ions; a yellow flame means sodium ions. The compound is sodium sulfate, Na₂SO₄.'],
                ['Write the equation for calcium carbonate reacting with hydrochloric acid. How would you show which gas is made?', 'CaCO₃ + 2HCl → CaCl₂ + H₂O + CO₂. Bubble the gas through limewater: it turns milky, so the gas is carbon dioxide.'],
            ],
            cards: [
                ['Products of acid + carbonate?', 'A salt, water and carbon dioxide.'],
                ['Silver nitrate test results for halides?', 'Chloride: white precipitate. Bromide: cream. Iodide: yellow. Acidify with nitric acid first.'],
                ['Flame test colours?', 'Li⁺ red, Na⁺ yellow, K⁺ lilac, Ca²⁺ orange-red, Cu²⁺ blue-green.'],
            ] },
        { id: 'unit_focused_igcse91chem_metals', create: true, slug: 'metals', name: 'Metals, extraction and electrolysis',
            lesson: `# Metals, extraction and electrolysis

## Reactivity series
Potassium, sodium, lithium, calcium, magnesium, aluminium, (carbon), zinc, iron, (hydrogen), copper, silver, gold. A more reactive metal displaces a less reactive one from its compounds.

## Oxidation and reduction
Oxidation is gain of oxygen or loss of electrons. Reduction is loss of oxygen or gain of electrons ("OIL RIG").

## Extraction
- Metals below carbon, such as iron, are extracted by reduction with carbon. In the blast furnace: Fe₂O₃ + 3CO → 2Fe + 3CO₂.
- Metals above carbon, such as aluminium, need electrolysis, which uses much more energy.

## Electrolysis
An ionic compound conducts when molten or dissolved because its ions can move. Positive ions go to the cathode and gain electrons; negative ions go to the anode and lose electrons.

## Rusting
Iron rusts when it has both water and oxygen. Barriers (paint, oil, plastic) keep them out; galvanising with zinc gives sacrificial protection because zinc is more reactive.

## Common mistakes
- Saying the cathode is where oxidation happens. Reduction is at the cathode.
- Forgetting that hydrogen sits in the reactivity series and decides which metals react with acids.`,
            questions: [
                ['Magnesium powder is added to blue copper(II) sulfate solution. Describe and explain what happens.', 'Magnesium is more reactive than copper, so it displaces it: Mg + CuSO₄ → MgSO₄ + Cu. The blue colour fades and brown copper forms. The mixture gets warmer.'],
                ['Explain why aluminium is extracted by electrolysis but iron is extracted with carbon.', 'Aluminium is more reactive than carbon, so carbon cannot remove oxygen from aluminium oxide. Iron is less reactive than carbon, so carbon (as CO) reduces iron oxide.'],
                ['Molten lead(II) bromide is electrolysed. Give the product and half-equation at each electrode.', 'Cathode: lead, Pb²⁺ + 2e⁻ → Pb. Anode: bromine, 2Br⁻ → Br₂ + 2e⁻.'],
                ['In Fe₂O₃ + 3CO → 2Fe + 3CO₂, which substance is reduced and which is oxidised?', 'Iron(III) oxide is reduced because it loses oxygen. Carbon monoxide is oxidised because it gains oxygen.'],
            ],
            cards: [
                ['What does OIL RIG stand for?', 'Oxidation Is Loss of electrons; Reduction Is Gain of electrons.'],
                ['What does iron need to rust?', 'Both water and oxygen.'],
                ['Why are alloys harder than pure metals?', 'Atoms of a different size disrupt the regular layers, so the layers cannot slide over each other as easily.'],
            ] },
        { id: 'unit_focused_igcse91chem_physical', create: true, slug: 'physical', name: 'Energetics, rates and equilibria',
            lesson: `# Energetics, rates and equilibria

## Energy changes
Exothermic reactions give out heat (ΔH is negative); endothermic reactions take it in (ΔH is positive). Breaking bonds takes in energy and making bonds gives it out.

To measure a heat change: Q = m × c × ΔT, with m the mass of water in grams and c = 4.2 J/g/°C. Then ΔH = −Q ÷ moles reacted when the temperature rises.

## Rates of reaction
Particles react when they collide with at least the activation energy. The rate goes up with:
- higher temperature: particles move faster, collide more often, and more collisions have enough energy;
- higher concentration or gas pressure: more particles in the same volume, so more frequent collisions;
- larger surface area: more particles exposed;
- a catalyst: an alternative route with a lower activation energy. The catalyst is not used up.

## Reversible reactions and equilibrium
In a closed system a reversible reaction reaches dynamic equilibrium: the forward and backward reactions happen at the same rate, so concentrations stay constant. If conditions change, the position of equilibrium shifts to oppose the change.

## Common mistakes
- Saying particles "collide harder" with a catalyst. A catalyst lowers the activation energy.
- Leaving the sign off ΔH.`,
            questions: [
                ['When 0.010 mol of a metal reacts with acid, 50 g of solution warms by 6.0 °C. Calculate ΔH in kJ/mol.', 'Q = 50 × 4.2 × 6.0 = 1260 J. ΔH = −1260 ÷ 0.010 = −126 000 J/mol = −126 kJ/mol. It is negative because the reaction is exothermic.'],
                ['Explain, using collision theory, why raising the temperature increases the rate of reaction.', 'Particles gain kinetic energy and move faster, so they collide more often. A greater proportion of collisions have at least the activation energy, so more collisions are successful each second.'],
                ['Why does powdered marble react faster with acid than marble chips of the same mass?', 'Powder has a larger surface area, so more particles are exposed to the acid and there are more frequent collisions.'],
                ['N₂ + 3H₂ ⇌ 2NH₃, and the forward reaction is exothermic. What happens to the yield of ammonia if the pressure is increased?', 'The equilibrium shifts towards the side with fewer gas molecules. There are 4 molecules on the left and 2 on the right, so it shifts right and the yield of ammonia increases.'],
            ],
            cards: [
                ['Sign of ΔH for an exothermic reaction?', 'Negative: energy is released to the surroundings.'],
                ['How does a catalyst speed up a reaction?', 'It provides an alternative pathway with a lower activation energy, and is not used up.'],
                ['What is dynamic equilibrium?', 'In a closed system, forward and backward reactions happen at the same rate, so the concentrations stay constant.'],
            ] },
        { id: 'unit_focused_igcse91chem_organic', create: true, slug: 'organic', name: 'Organic chemistry',
            lesson: `# Organic chemistry

## Homologous series
Members of a homologous series share a general formula and functional group, have similar chemical properties, and show a gradual trend in physical properties such as boiling point.
- Alkanes: CₙH₂ₙ₊₂, single C–C bonds only (saturated).
- Alkenes: CₙH₂ₙ, contain a C=C double bond (unsaturated).
- Alcohols: contain –OH, for example ethanol C₂H₅OH.

## Crude oil
Fractional distillation separates crude oil into fractions by boiling point. Cracking breaks long alkanes into shorter alkanes and alkenes, which are more useful.

## Combustion
Complete combustion gives carbon dioxide and water. With too little oxygen, incomplete combustion gives carbon monoxide (toxic, it binds to haemoglobin) or soot.

## Reactions of alkenes
Alkenes decolourise bromine water (orange to colourless); alkanes do not. Ethene + steam → ethanol (hydration, with a phosphoric acid catalyst). Many ethene molecules join into poly(ethene) by addition polymerisation: the double bond opens.

## Making ethanol
- Fermentation: glucose → ethanol + carbon dioxide, with yeast, about 30 °C, no oxygen. Uses renewable sugar but is slow and gives impure ethanol.
- Hydration of ethene: fast and continuous, gives pure ethanol, but uses ethene from crude oil.`,
            questions: [
                ['Give the molecular formulae of the alkane with 5 carbon atoms and the alkene with 3 carbon atoms.', 'Alkane: C₅H₁₂ (CₙH₂ₙ₊₂). Alkene: C₃H₆ (CₙH₂ₙ).'],
                ['Describe a test to tell hexane from hexene.', 'Shake each with bromine water. Hexene decolourises it (orange to colourless) because it has a C=C double bond. Hexane leaves it orange.'],
                ['Give one advantage and one disadvantage of making ethanol by fermentation rather than by hydration of ethene.', 'Advantage: it uses renewable sugar from plants. Disadvantage: it is slow and the ethanol is impure, so it must be distilled.'],
                ['Write the equation for the complete combustion of methane, and explain why incomplete combustion is dangerous.', 'CH₄ + 2O₂ → CO₂ + 2H₂O. Incomplete combustion can produce carbon monoxide, a toxic gas with no colour or smell that stops blood carrying oxygen.'],
            ],
            cards: [
                ['General formulae of alkanes and alkenes?', 'Alkanes CₙH₂ₙ₊₂ (saturated). Alkenes CₙH₂ₙ (unsaturated, C=C).'],
                ['Why is cracking useful?', 'It turns long-chain alkanes, which are in low demand, into shorter alkanes for fuel and alkenes for making polymers.'],
                ['What is addition polymerisation?', 'Many alkene monomers join as their C=C double bonds open, forming one long chain with no other product.'],
            ] },
    ],
};
