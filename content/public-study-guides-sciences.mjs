// Original FocusED teaching for two Cambridge A Level topics that the 9 November curriculum audit lists as lacking a lesson.
// Scope: Physics 9702 topics 4 and 12, Chemistry 9701 topic 2 and Biology 9700 topic 4. Not past papers, not complete topic coverage.
export const scienceStudyGuides = [
  {
    slug: 'forces-density-pressure',
    title: 'Balance, pressure and upthrust',
    shortTitle: 'Forces, density and pressure',
    subject: 'Cambridge A Level Physics 9702',
    category: 'Science',
    minutes: 18,
    updatedAt: '2026-11-28',
    summary: 'Use moments to test equilibrium, connect pressure to force and depth, and explain upthrust as a pressure difference.',
    prerequisites: 'Vectors and resultant forces; the equations ρ = m/V and p = F/A at GCSE or IGCSE level.',
    outcomes: ['Apply both conditions for equilibrium: zero resultant force and zero resultant moment.', 'Calculate density, pressure and the change in pressure with depth in a fluid.', 'Explain upthrust as the result of a pressure difference and use it to find apparent weight.'],
    introduction: 'This topic asks two questions about a body at rest. Will it stay still, and what does a fluid do to it? The first is answered with forces and moments. The second is answered by pressure, which links a force to the area it acts on. Work with SI units throughout, and take g = 9.81 N kg⁻¹ unless a question gives another value.',
    sections: [
      {
        id: 'two-balances', title: '1. A body at rest needs two balances',
        paragraphs: [
          'The first condition is that the resultant force is zero, so forces in every direction cancel. The second is that the resultant moment about any point is zero. The moment of a force about a point is the force multiplied by the perpendicular distance from the point to the line of action of the force. A body can have zero resultant force and still turn, as when two equal forces act in opposite directions along different lines. That pair is a couple, and its torque equals one of the forces multiplied by the perpendicular distance between the two lines.',
          'To solve a moments problem, choose a pivot, preferably one through which an unknown force acts, because that force then has no moment about it and drops out. Then write clockwise moments equal to anticlockwise moments. The weight of a uniform object acts at its centre, and the centre of gravity is the point where its whole weight may be taken to act.',
          'After the moments are balanced, return to forces. The support force must equal the total downward force if the body is not accelerating. Checking both conditions catches the most common error, which is to balance moments correctly and then forget a weight in the force total.',
        ],
        takeaway: 'Zero resultant force and zero resultant moment. Pick a pivot that removes an unknown force.',
      },
      {
        id: 'density-pressure', title: '2. Density, pressure and depth',
        paragraphs: [
          'Density is mass per unit volume, ρ = m/V, in kg m⁻³. Pressure is force per unit area, p = F/A, in pascals, where 1 Pa = 1 N m⁻². The same force gives a larger pressure on a smaller area, which is why a sharp point penetrates and a snowshoe does not sink. Convert areas to square metres before calculating; 1 cm² is 1.0 × 10⁻⁴ m².',
          'In a liquid at rest, pressure increases with depth because the liquid above has weight. For a change of depth Δh the pressure changes by Δp = ρgΔh. At depth h below the surface of an open liquid the total pressure is the pressure of the atmosphere above it plus ρgh. The pressure depends on the density of the liquid, g and the depth. It does not depend on the shape of the container or on the total amount of liquid.',
          'Keep the types of pressure separate. Atmospheric pressure is about 1.0 × 10⁵ Pa, so a diver feels the atmosphere plus the water. A gauge that reports only the water is giving the extra pressure, so state which you are calculating before you substitute numbers.',
        ],
        takeaway: 'Δp = ρgΔh. Add atmospheric pressure only when the total pressure is asked for.',
      },
      {
        id: 'upthrust', title: '3. Upthrust is a pressure difference',
        paragraphs: [
          'A fully submerged object has fluid pressing on its lower surface harder than on its upper surface, because the lower surface is deeper. The resultant of those forces points upward and is called upthrust. For a block with upper and lower faces of area A separated by a height Δh, the pressure difference is ρgΔh, so the upthrust is ρgΔh × A. The product AΔh is the volume of the block, so the upthrust is ρgV, which is the weight of the fluid it displaces.',
          'The value depends on the density of the fluid, g and the volume of fluid displaced. It does not depend on the density or weight of the object. A steel bolt and a plastic ball with the same volume receive the same upthrust when fully under water. What differs is whether the weight is larger than the upthrust.',
          'An object floats at rest when its weight equals the upthrust, which happens when it displaces a weight of fluid equal to its own weight. If it is fully submerged and its weight is larger than the largest possible upthrust, it sinks. The apparent weight, as shown on a newton meter, is the real weight minus the upthrust.',
        ],
        takeaway: 'Upthrust = ρgV for the volume of fluid displaced. The object’s own density matters only for comparing weight and upthrust.',
      },
    ],
    examples: [
      {
        title: 'A seesaw in equilibrium',
        prompt: 'A uniform plank of weight 200 N rests on a pivot at its centre. A child of weight 300 N sits 1.5 m from the pivot on the left. A second child of weight 450 N sits on the right. Where must the second child sit for the plank to balance, and what is the upward force from the pivot?',
        steps: ['Take moments about the pivot. The plank’s weight and the pivot force act through the pivot, so they have no moment.', 'Anticlockwise moment: 300 N × 1.5 m = 450 N m.', 'Clockwise moment: 450 N × d. Setting them equal gives d = 450 ÷ 450 = 1.0 m.', 'The pivot supports every weight: 300 + 450 + 200 = 950 N upward.'],
        answer: 'The second child sits 1.0 m from the pivot, and the pivot force is 950 N.',
        reflection: 'The plank’s weight is part of the force balance even though it contributes nothing to the moments.',
      },
      {
        title: 'Apparent weight in water',
        prompt: 'A solid block measures 0.20 m × 0.10 m × 0.050 m and has mass 2.4 kg. It is hung from a newton meter and lowered fully into fresh water of density 1.0 × 10³ kg m⁻³. What does the meter read?',
        steps: ['Volume: 0.20 × 0.10 × 0.050 = 1.0 × 10⁻³ m³.', 'Upthrust: ρgV = 1.0 × 10³ × 9.81 × 1.0 × 10⁻³ = 9.81 N.', 'Weight: mg = 2.4 × 9.81 = 23.5 N.', 'Apparent weight = 23.5 − 9.81 = 13.7 N, so the reading is 13.7 N.'],
        answer: 'The newton meter reads about 13.7 N.',
        reflection: 'The block’s density is 2.4 × 10³ kg m⁻³, which is greater than the water’s, so it sinks. The upthrust is the weight of 1.0 kg of water, not of the block.',
      },
    ],
    misconception: { claim: '“A heavier object gets more upthrust, and upthrust grows the deeper the object goes.”', correction: 'Upthrust equals the weight of the fluid displaced. Once an object is fully submerged, its depth does not change the volume of fluid it displaces, and its own weight does not enter the calculation.' },
    questions: [
      { id: 'moments', prompt: 'A uniform metre rule of weight 1.2 N balances on a pivot at the 30 cm mark when a weight W hangs from the 0 cm mark. What is W?', hint: 'The rule’s weight acts at the 50 cm mark. Find each distance from the pivot.', answer: 'b', choices: [
        { id: 'a', text: '1.8 N', feedback: 'This swaps the two distances. The rule’s weight is 0.20 m from the pivot and W is 0.30 m from it.' },
        { id: 'b', text: '0.80 N', feedback: 'Moments about the pivot: W × 0.30 = 1.2 × 0.20, so W = 0.24 ÷ 0.30 = 0.80 N.' },
        { id: 'c', text: '2.0 N', feedback: 'This uses 0.50 m, the distance from the end of the rule, for the rule’s weight. The distance that matters is from the pivot, which is 0.20 m.' },
      ] },
      { id: 'pressure', prompt: 'A force of 600 N acts perpendicular to an area of 0.0030 m². What is the pressure?', hint: 'Pressure is force divided by area.', answer: 'c', choices: [
        { id: 'a', text: '1.8 Pa', feedback: 'This multiplies force by area. Pressure divides the force by the area.' },
        { id: 'b', text: '2.0 × 10³ Pa', feedback: 'Dividing 600 by 0.30 would give this. The area is 0.0030 m², which is smaller, so the pressure is larger.' },
        { id: 'c', text: '2.0 × 10⁵ Pa', feedback: 'p = F/A = 600 ÷ 0.0030 = 2.0 × 10⁵ Pa. A small area gives a large pressure.' },
      ] },
      { id: 'depth', prompt: 'A submarine descends 5.0 m in sea water of density 1.03 × 10³ kg m⁻³. What is the increase in pressure? Use g = 9.81 N kg⁻¹.', hint: 'Use Δp = ρgΔh. The atmosphere does not change with this descent.', answer: 'a', choices: [
        { id: 'a', text: '5.05 × 10⁴ Pa', feedback: 'Δp = 1.03 × 10³ × 9.81 × 5.0 = 5.05 × 10⁴ Pa. This is the change, so atmospheric pressure is not added.' },
        { id: 'b', text: '5.15 × 10³ Pa', feedback: 'This leaves out g. The weight of the water, not its mass, creates pressure.' },
        { id: 'c', text: '1.5 × 10⁵ Pa', feedback: 'This adds atmospheric pressure to the change. The question asks only for the increase.' },
      ] },
      { id: 'upthrust', prompt: 'An object of volume 2.0 × 10⁻⁴ m³ is fully submerged in water of density 1.0 × 10³ kg m⁻³. What is the upthrust on it?', hint: 'Upthrust is the weight of the fluid displaced.', answer: 'b', choices: [
        { id: 'a', text: '0.20 N', feedback: 'This is the mass of the displaced water in kilograms, 0.20 kg. Multiply by g to get its weight.' },
        { id: 'b', text: '1.96 N', feedback: 'ρgV = 1.0 × 10³ × 9.81 × 2.0 × 10⁻⁴ = 1.96 N. Only the fluid’s density, g and the displaced volume are needed.' },
        { id: 'c', text: 'It cannot be found without the object’s weight.', feedback: 'The weight of the object is not needed for the upthrust. It is only needed to compare with the upthrust.' },
      ] },
    ],
    next: { label: 'Continue with AS Physics dynamics', href: '/exam-prep/a-level?subject=sub_alevel_phys&unit=unit_alp_dynamics&view=study' },
  },
  {
    slug: 'moles-and-equations',
    title: 'Moles, equations and yield',
    shortTitle: 'Moles and stoichiometry',
    subject: 'Cambridge A Level Chemistry 9701',
    category: 'Science',
    minutes: 18,
    updatedAt: '2026-11-28',
    summary: 'Count particles with the mole, read a balanced equation as a ratio, and find the limiting reagent and percentage yield.',
    prerequisites: 'Relative atomic masses, formulae and balancing simple equations.',
    outcomes: ['Convert between mass, amount in moles, solution concentration and gas volume.', 'Use the coefficients of a balanced equation as a mole ratio to find reacting amounts.', 'Identify the limiting reagent and calculate a percentage yield.'],
    introduction: 'Chemical equations describe how many particles react, but a laboratory measures masses, volumes and concentrations. The mole links the two. Almost every stoichiometry calculation follows one route: convert what you are given to moles, use the equation’s ratio, then convert to the quantity requested. Write the units at each step, because a wrong unit is usually the first sign of a wrong step.',
    sections: [
      {
        id: 'the-mole', title: '1. The mole is a counting unit',
        paragraphs: [
          'One mole contains 6.02 × 10²³ particles, the Avogadro constant. The mass of one mole of a substance is its molar mass M, in g mol⁻¹, and its numerical value equals the relative formula mass. So the amount in moles is n = m/M. For carbon dioxide, M = 12.0 + 2 × 16.0 = 44.0 g mol⁻¹, so 4.40 g is 0.100 mol.',
          'For solutions, the amount in moles is n = c × V, where c is the concentration in mol dm⁻³ and V is the volume in dm³. A volume given in cm³ must be divided by 1000 first. For gases at room temperature and pressure, one mole occupies 24 dm³, so V = n × 24 dm³. State the conditions when you use this value.',
          'Always say which particle a mole refers to. One mole of hydrogen atoms has half the mass of one mole of hydrogen molecules, H₂, because each molecule contains two atoms.',
        ],
        takeaway: 'n = m/M, n = cV with V in dm³, and V = 24n dm³ for a gas at r.t.p.',
      },
      {
        id: 'equation-ratio', title: '2. A balanced equation is a ratio of moles',
        paragraphs: [
          'The coefficients in a balanced equation give the ratio of the amounts that react. In CaCO₃ + 2HCl → CaCl₂ + H₂O + CO₂, one mole of calcium carbonate reacts with two moles of hydrochloric acid and produces one mole of carbon dioxide. They are not ratios of masses. A reaction between 100 g of calcium carbonate and 73 g of hydrogen chloride is one mole to two moles, but 100 g and 2 g are not in the ratio 1 : 2.',
          'Use a fixed plan. Convert the given quantity to moles. Multiply by the ratio of the wanted substance to the given one from the equation. Then convert the moles of the wanted substance into mass, volume or concentration. Write the ratio as a fraction, such as 1 mol CO₂ per 1 mol CaCO₃, so that you can see which way to multiply.',
          'Give answers to the number of significant figures of the least precise data, and keep extra figures in intermediate steps so that rounding does not accumulate.',
        ],
        takeaway: 'Grams → moles → ratio from the equation → moles → the requested unit.',
      },
      {
        id: 'limiting-yield', title: '3. Limiting reagent and percentage yield',
        paragraphs: [
          'When two reactants are mixed, one may run out first. That is the limiting reagent, and it fixes how much product can form. To find it, divide the moles of each reactant by its coefficient in the equation. The smaller result belongs to the limiting reagent. The other reactant is in excess, and some of it remains after the reaction.',
          'The theoretical yield is the amount of product predicted from the limiting reagent, assuming complete reaction. The actual yield is what is obtained. The percentage yield is actual yield divided by theoretical yield, multiplied by 100. Both must be in the same unit.',
          'A yield below 100% can come from an incomplete reaction, side reactions or losses during separation and transfer. A value above 100% means an error, such as a wet product that was weighed before drying, and the mistake should be traced rather than ignored.',
        ],
        takeaway: 'Compare moles ÷ coefficient. Percentage yield = actual ÷ theoretical × 100.',
      },
    ],
    examples: [
      {
        title: 'Gas volume from a carbonate',
        prompt: 'A student adds excess dilute hydrochloric acid to 2.50 g of calcium carbonate, CaCO₃ (M = 100.1 g mol⁻¹). What volume of carbon dioxide forms at room temperature and pressure?',
        steps: ['Moles of calcium carbonate: 2.50 ÷ 100.1 = 0.02498 mol.', 'The equation CaCO₃ + 2HCl → CaCl₂ + H₂O + CO₂ gives 1 mol CO₂ per 1 mol CaCO₃, so n(CO₂) = 0.02498 mol.', 'Volume: 0.02498 × 24 = 0.599 dm³.', 'Convert if required: 0.599 dm³ = 599 cm³.'],
        answer: 'About 0.599 dm³ (599 cm³) of carbon dioxide forms.',
        reflection: 'Because the acid is in excess, the calcium carbonate alone sets the amount of gas. The factor 2 in front of HCl does not enter this calculation.',
      },
      {
        title: 'Which reactant runs out?',
        prompt: 'Magnesium of mass 0.486 g (relative atomic mass 24.3) is added to 50.0 cm³ of 0.500 mol dm⁻³ hydrochloric acid. Mg + 2HCl → MgCl₂ + H₂. Find the limiting reagent and the volume of hydrogen at room temperature and pressure. If 270 cm³ is collected, what is the percentage yield?',
        steps: ['Moles of Mg: 0.486 ÷ 24.3 = 0.0200 mol. Moles of HCl: 0.500 × 0.0500 = 0.0250 mol.', 'Divide by coefficients: Mg 0.0200 ÷ 1 = 0.0200; HCl 0.0250 ÷ 2 = 0.0125. HCl is smaller, so HCl is limiting and Mg is in excess.', 'Hydrogen: 1 mol H₂ per 2 mol HCl gives 0.0125 mol, and 0.0125 × 24 = 0.300 dm³ = 300 cm³.', 'Percentage yield = 270 ÷ 300 × 100 = 90%.'],
        answer: 'Hydrochloric acid is limiting; 300 cm³ of hydrogen is the theoretical yield and 270 cm³ is a 90% yield.',
        reflection: 'The magnesium would need 0.0400 mol of acid to react completely, but only 0.0250 mol is present, so using the magnesium to calculate the gas would overestimate the answer.',
      },
    ],
    misconception: { claim: '“The numbers in front of formulae in a balanced equation tell you the masses that react.”', correction: 'The coefficients give the ratio of moles. One mole of CaCO₃ (100 g) reacts with two moles of HCl (73 g). Convert to moles first, use the ratio, then convert back to a mass if needed.' },
    questions: [
      { id: 'moles-mass', prompt: 'How many moles are in 4.40 g of carbon dioxide, CO₂ (M = 44.0 g mol⁻¹)?', hint: 'Use n = m/M.', answer: 'a', choices: [
        { id: 'a', text: '0.100 mol', feedback: 'n = 4.40 ÷ 44.0 = 0.100 mol. Dividing the mass by the molar mass gives the amount.' },
        { id: 'b', text: '10.0 mol', feedback: 'This multiplies mass by molar mass instead of dividing. A mass of 4.40 g is a small fraction of one mole.' },
        { id: 'c', text: '0.0100 mol', feedback: 'This is out by a factor of ten. Check the division: 44.0 goes into 4.40 exactly 0.100 times.' },
      ] },
      { id: 'solution', prompt: 'How many moles of NaOH are in 25.0 cm³ of a 0.200 mol dm⁻³ solution?', hint: 'Convert cm³ to dm³ before using n = cV.', answer: 'c', choices: [
        { id: 'a', text: '5.00 mol', feedback: 'This multiplies 0.200 by 25.0 without converting the volume. Divide 25.0 cm³ by 1000 to get dm³.' },
        { id: 'b', text: '0.125 mol', feedback: 'This divides the volume by the concentration. Concentration and volume are multiplied to give moles.' },
        { id: 'c', text: '5.00 × 10⁻³ mol', feedback: 'n = 0.200 × 0.0250 = 5.00 × 10⁻³ mol, using V = 25.0 ÷ 1000 = 0.0250 dm³.' },
      ] },
      { id: 'ratio', prompt: 'In 2H₂ + O₂ → 2H₂O, what mass of water forms from 4.0 g of hydrogen (M = 2.0 g mol⁻¹) with excess oxygen? M(H₂O) = 18.0 g mol⁻¹.', hint: 'Moles of H₂ first, then use the ratio 2 H₂ to 2 H₂O.', answer: 'b', choices: [
        { id: 'a', text: '72 g', feedback: 'This uses 4.0 mol of water. Hydrogen is 4.0 ÷ 2.0 = 2.0 mol, and the ratio to water is 1 : 1.' },
        { id: 'b', text: '36 g', feedback: 'n(H₂) = 2.0 mol, so n(H₂O) = 2.0 mol, and the mass is 2.0 × 18.0 = 36 g.' },
        { id: 'c', text: '18 g', feedback: 'This is one mole of water. The 4.0 g of hydrogen is 2.0 mol, which forms 2.0 mol of water.' },
      ] },
      { id: 'yield', prompt: 'The theoretical yield of a product is 8.0 g and the actual yield is 6.0 g. What is the percentage yield?', hint: 'Percentage yield is actual divided by theoretical, multiplied by 100.', answer: 'a', choices: [
        { id: 'a', text: '75%', feedback: '6.0 ÷ 8.0 × 100 = 75%. The actual amount is compared with the theoretical one.' },
        { id: 'b', text: '133%', feedback: 'This inverts the fraction. A yield above 100% would mean more product than the equation allows.' },
        { id: 'c', text: '25%', feedback: 'This is the percentage lost, not the percentage obtained. The yield is the amount obtained, 75% of the theoretical value.' },
      ] },
    ],
    next: { label: 'Continue with the A-level Chemistry practice course', href: '/exam-prep/a-level?subject=sub_alevel_chem&unit=unit_alc_atomic&view=study' },
  },
  {
    slug: 'membranes-and-transport',
    title: 'How substances cross a cell membrane',
    shortTitle: 'Membranes and transport',
    subject: 'Cambridge A Level Biology 9700',
    category: 'Science',
    minutes: 18,
    updatedAt: '2026-11-28',
    summary: 'Link membrane structure to diffusion, osmosis and active transport, and use water potential to predict which way water moves.',
    prerequisites: 'Cell structure and the idea that molecules are always moving.',
    outcomes: ['Explain which substances cross a phospholipid bilayer directly and which need a protein.', 'Predict the direction of water movement using water potential, including in plant cells.', 'Distinguish diffusion, facilitated diffusion, osmosis, active transport and bulk transport.'],
    introduction: 'A cell must take in nutrients and oxygen, remove waste and keep its internal conditions steady, all while separated from its surroundings by a membrane only a few molecules thick. Which substances can cross, and in which direction, follows from the structure of the membrane and from the energy available. When you answer a transport question, ask three things: what is the substance, which way does it need to go compared with its gradient, and is energy used?',
    sections: [
      {
        id: 'membrane-structure', title: '1. A membrane is selective because of its structure',
        paragraphs: [
          'The fluid mosaic model describes a membrane as a double layer of phospholipids with proteins embedded in it or attached to its surface. Each phospholipid has a hydrophilic head that faces the watery surroundings and two hydrophobic tails that face inward. The layer is fluid because the molecules can move sideways. Cholesterol sits between the phospholipids and helps to keep this fluidity within a useful range as the temperature changes.',
          'The hydrophobic centre lets small, uncharged molecules such as oxygen and carbon dioxide pass straight through. Charged particles such as sodium ions, and larger polar molecules such as glucose, cannot dissolve in the centre and cross only through channel proteins or carrier proteins. Each of these proteins is specific to the substance it moves, which is how the cell controls what enters and leaves.',
          'Glycoproteins and glycolipids have carbohydrate chains on the outer surface. They act in cell recognition and as receptors, so the same membrane both controls transport and receives signals.',
        ],
        takeaway: 'Small non-polar molecules cross the lipid bilayer directly. Ions and polar molecules need specific proteins.',
      },
      {
        id: 'down-gradient', title: '2. Moving down a gradient needs no energy from the cell',
        paragraphs: [
          'Diffusion is the net movement of particles from a region of higher concentration to a region of lower concentration, caused by their random movement. It is faster when the gradient is steeper, the distance is shorter and the surface area is larger. Facilitated diffusion is diffusion through a channel or carrier protein. It also follows the gradient and uses no metabolic energy, but its rate levels off when every protein is working at full capacity.',
          'Osmosis is the net movement of water molecules across a partially permeable membrane from a region of higher water potential to a region of lower water potential. Water potential, written ψ and measured in kPa, is the tendency of water to move. Pure water at standard pressure has ψ = 0, and dissolving a solute lowers it, so solutions have negative values. Water moves towards the more negative value.',
          'A plant cell has a wall, so it also has a pressure potential ψp, which is positive when the cell is turgid. Its water potential is ψ = ψs + ψp, where ψs is the solute potential, a negative number. In a solution with a more negative water potential than the cell, water leaves, the cell becomes flaccid and eventually the membrane pulls away from the wall in plasmolysis. In a solution with a less negative value, water enters and the wall limits the swelling.',
        ],
        takeaway: 'Water moves to the more negative water potential. For a plant cell, ψ = ψs + ψp.',
      },
      {
        id: 'against-gradient', title: '3. Against a gradient, or in bulk, the cell must work',
        paragraphs: [
          'Active transport moves a substance against its concentration gradient, from lower to higher concentration. It needs a carrier protein and energy from ATP, which is why it stops if respiration is inhibited. The sodium–potassium pump and the uptake of mineral ions by root hair cells are examples. A cell that must build up a high concentration of a substance, or keep one out, uses it.',
          'Large particles and volumes of liquid move in vesicles. In endocytosis the membrane folds inwards and pinches off a vesicle that carries material into the cell. In exocytosis a vesicle fuses with the membrane and releases its contents outside. Both processes use ATP and change the area of the membrane, which is later recovered.',
          'To compare mechanisms quickly, check the direction relative to the gradient, whether a protein is needed, and whether ATP is used. Simple diffusion needs no protein and no ATP, facilitated diffusion needs a protein but no ATP, and active transport needs both.',
        ],
        takeaway: 'Active transport needs a carrier and ATP and goes against the gradient. Bulk transport uses vesicles.',
      },
    ],
    examples: [
      {
        title: 'Which way does the water go?',
        prompt: 'A plant cell has a solute potential of −700 kPa and a pressure potential of +300 kPa. It is placed in a solution with a water potential of −200 kPa. Describe the movement of water and the result for the cell.',
        steps: ['Water potential of the cell: ψ = ψs + ψp = −700 + 300 = −400 kPa.', 'Compare with the solution: −200 kPa is less negative than −400 kPa, so the solution has the higher water potential.', 'Water moves by osmosis from the solution into the cell, down the water potential gradient.', 'The cell swells and ψp rises until the wall pressure balances the gradient, so the cell becomes more turgid.'],
        answer: 'Water enters the cell, which becomes more turgid.',
        reflection: 'The pressure potential made the cell’s water potential less negative than its solute potential alone. Using −700 kPa would still give the right direction here, but it would give wrong answers when comparing cells with different pressures.',
      },
      {
        title: 'Finding the concentration where there is no net change',
        prompt: 'Potato cylinders are weighed before and after 30 minutes in sucrose solutions. In 0.10 mol dm⁻³ sucrose the mass increases by 8.0%, and in 0.30 mol dm⁻³ it decreases by 4.0%. A cylinder of initial mass 2.50 g has a final mass of 2.20 g in a third solution. Calculate its percentage change, and estimate the concentration at which the mass would not change.',
        steps: ['Percentage change = (final − initial) ÷ initial × 100 = (2.20 − 2.50) ÷ 2.50 × 100 = −12.0%.', 'Between the two solutions the change goes from +8.0% to −4.0%, a fall of 12.0 percentage points over 0.20 mol dm⁻³.', 'Assuming a straight line, the zero point is 8.0 ÷ 12.0 of the way along: 0.10 + 0.20 × (8.0 ÷ 12.0) = 0.233 mol dm⁻³.', 'At that concentration the water potential of the solution equals that of the potato cells, so there is no net osmosis.'],
        answer: 'The third cylinder lost 12.0% of its mass, and the estimated concentration with no net change is about 0.23 mol dm⁻³.',
        reflection: 'Always divide by the starting mass, because percentage change allows cylinders of different sizes to be compared. The estimate assumes the relationship is linear between the two points, so a further measurement near 0.23 mol dm⁻³ would improve it.',
      },
    ],
    misconception: { claim: '“Water moves from the more concentrated solution to the less concentrated one.”', correction: 'Water moves from higher to lower water potential. This is usually from the more dilute solution, which has more water per unit volume, towards the more concentrated solution. Describing it with “concentration” without saying which substance often reverses the direction.' },
    questions: [
      { id: 'direct-crossing', prompt: 'Which substance can cross the phospholipid bilayer by simple diffusion without a membrane protein?', hint: 'Think about size, polarity and charge.', answer: 'b', choices: [
        { id: 'a', text: 'Sodium ions', feedback: 'Ions are charged and cannot pass through the hydrophobic centre. They need channel or carrier proteins.' },
        { id: 'b', text: 'Oxygen', feedback: 'Oxygen is small and non-polar, so it dissolves in the hydrophobic centre of the bilayer and diffuses directly.' },
        { id: 'c', text: 'Glucose', feedback: 'Glucose is large and polar. It crosses by facilitated diffusion through carrier proteins.' },
      ] },
      { id: 'water-direction', prompt: 'Cell X has a water potential of −250 kPa and cell Y has −400 kPa. They are in contact. What is the net movement of water?', hint: 'Water moves towards the more negative water potential.', answer: 'b', choices: [
        { id: 'a', text: 'From Y to X', feedback: 'Y has the lower water potential, so water moves towards Y. Compare −250 with −400: −250 is higher.' },
        { id: 'b', text: 'From X to Y', feedback: 'X has the higher water potential (−250 kPa) and Y the lower (−400 kPa), so water moves from X to Y.' },
        { id: 'c', text: 'There is no net movement because both values are negative', feedback: 'A negative value does not mean equal potential. The difference of 150 kPa drives net movement.' },
      ] },
      { id: 'plant-potential', prompt: 'A plant cell has a solute potential of −600 kPa and a pressure potential of +250 kPa. What is its water potential?', hint: 'Use ψ = ψs + ψp and keep the signs.', answer: 'c', choices: [
        { id: 'a', text: '−850 kPa', feedback: 'This subtracts the pressure potential. It is added, and its positive sign raises the water potential.' },
        { id: 'b', text: '+350 kPa', feedback: 'The solute potential is −600 kPa, so the total cannot be positive once +250 kPa is added.' },
        { id: 'c', text: '−350 kPa', feedback: 'ψ = −600 + 250 = −350 kPa. The turgor pressure raises the water potential above the solute potential.' },
      ] },
      { id: 'active', prompt: 'Which description identifies active transport?', hint: 'Check the direction against the gradient and whether ATP is used.', answer: 'a', choices: [
        { id: 'a', text: 'A carrier protein uses ATP to move a substance against its concentration gradient.', feedback: 'This is active transport. Movement against the gradient needs a carrier and energy from ATP.' },
        { id: 'b', text: 'A channel protein lets a substance move down its concentration gradient.', feedback: 'This is facilitated diffusion. It follows the gradient and needs no ATP.' },
        { id: 'c', text: 'Water moves across a partially permeable membrane to a lower water potential.', feedback: 'This is osmosis, a passive process that needs no ATP.' },
      ] },
    ],
    next: { label: 'Continue with AS Biology foundations', href: '/exam-prep/a-level?subject=sub_1772034524775pfum2i&unit=unit_1772083178851osdqvm&view=study' },
  },
  {
    slug: 'motion-in-a-circle',
    title: 'Why circular motion needs a force',
    shortTitle: 'Motion in a circle',
    subject: 'Cambridge A Level Physics 9702',
    category: 'Science',
    minutes: 18,
    updatedAt: '2026-11-28',
    summary: 'Describe circular motion with angular speed, find the centripetal acceleration and force, and identify what supplies it.',
    prerequisites: 'Newton’s laws, vectors, and radians as a measure of angle.',
    outcomes: ['Convert between frequency, period, angular speed and linear speed.', 'Use a = v²/r = rω² and F = mv²/r = mrω² to find the centripetal acceleration and force.', 'Identify the real force that provides the centripetal force in a given situation.'],
    introduction: 'An object moving round a circle at a steady speed is still accelerating, because its velocity changes direction all the time. Newton’s second law then requires a resultant force, pointing towards the centre of the circle. In this guide you describe the motion with angular quantities and then find which force plays that role. Work in radians and SI units throughout.',
    sections: [
      {
        id: 'describing', title: '1. Describe the motion with angles',
        paragraphs: [
          'An angle in radians is the arc length divided by the radius, θ = s/r, so a full turn is 2π rad. The angular speed ω is the angle turned per unit time. For one revolution in period T, ω = 2π/T, and with frequency f this is ω = 2πf. Its unit is rad s⁻¹. If a rotation rate is given in revolutions per minute, change it to revolutions per second first, then multiply by 2π.',
          'A point at radius r moves along an arc of length rθ, so its linear speed is v = rω. The speed has a constant size, but its direction is along the tangent and keeps changing. Points further from the centre move faster even though every point on a rigid wheel has the same ω.',
          'A common slip is to treat ω and v as interchangeable. Write the unit each time. Radians per second describe how fast the angle changes, and metres per second describe how fast the object moves along its path.',
        ],
        takeaway: 'ω = 2π/T = 2πf, and v = rω. Convert revolutions to radians.',
      },
      {
        id: 'centripetal', title: '2. A change of direction means a force',
        paragraphs: [
          'Because the velocity changes direction, there is an acceleration. Over a short interval the change in velocity points towards the centre, so the acceleration does too. Its size is a = v²/r, which can also be written a = rω². The resultant force needed is F = ma = mv²/r = mrω², directed towards the centre.',
          'Notice how the force depends on the quantities. At a fixed radius, doubling the speed makes the required force four times larger, because v is squared. Halving the radius at the same speed doubles it. These relationships are often tested in the form of proportional reasoning.',
          'The centripetal force is perpendicular to the velocity at every instant. A force perpendicular to the motion does no work, so the kinetic energy and speed stay constant, and only the direction changes. This is why a satellite in a circular orbit keeps a constant speed.',
        ],
        takeaway: 'F = mv²/r = mrω², towards the centre. It changes direction, not speed.',
      },
      {
        id: 'which-force', title: '3. Name the real force that supplies it',
        paragraphs: [
          'Centripetal force is not a new kind of force. It is the name for the resultant of the real forces in the direction of the centre. For a mass on a string in a horizontal circle it is the tension, or its horizontal component. For a car on a flat bend it is the sideways friction between tyres and road. For a planet or satellite it is the gravitational force.',
          'When you draw a free-body diagram, show only real forces such as weight, tension, friction and the normal contact force. Do not add a force labelled “centripetal” as well. Then write that the component or resultant towards the centre equals mv²/r.',
          'If the supply is not large enough, the object cannot follow the circle. If the friction on a bend is less than the required mv²/r, the car continues in a wider path. The maximum speed is found by setting the largest available force equal to mv²/r.',
        ],
        takeaway: 'Draw real forces only, then set the resultant towards the centre equal to mv²/r.',
      },
    ],
    examples: [
      {
        title: 'A mass on a string',
        prompt: 'A 0.20 kg mass moves in a horizontal circle of radius 0.80 m at a steady speed, with a period of 0.50 s. Find the angular speed, the linear speed and the centripetal force.',
        steps: ['Angular speed: ω = 2π/T = 2π ÷ 0.50 = 12.6 rad s⁻¹.', 'Linear speed: v = rω = 0.80 × 12.57 = 10.1 m s⁻¹.', 'Force: F = mrω² = 0.20 × 0.80 × (12.57)² = 0.16 × 157.9 = 25.3 N.', 'Check with F = mv²/r = 0.20 × (10.05)² ÷ 0.80 = 25.3 N, the same result.'],
        answer: 'ω = 12.6 rad s⁻¹, v = 10.1 m s⁻¹ and the force is about 25 N, supplied by the tension.',
        reflection: 'Using the two formulae for the force is a good check, because they come from different given quantities and should agree.',
      },
      {
        title: 'A car on a flat bend',
        prompt: 'A car of mass 1200 kg travels at 15 m s⁻¹ round a flat bend of radius 50 m. What sideways force is needed? The largest friction force the road can provide is 7200 N. What is the greatest speed the car can keep on the bend?',
        steps: ['Required force: F = mv²/r = 1200 × 15² ÷ 50 = 1200 × 225 ÷ 50 = 5400 N.', 'This is provided by friction between the tyres and the road, which is less than the 7200 N available.', 'At the limit, 7200 = 1200v²/50, so v² = 7200 × 50 ÷ 1200 = 300.', 'v = √300 = 17.3 m s⁻¹.'],
        answer: 'The car needs 5400 N, and the greatest speed is about 17 m s⁻¹.',
        reflection: 'At 15 m s⁻¹ only 75% of the available friction is used. The force grows with v², so a speed of 17.3 m s⁻¹ uses all of it.',
      },
    ],
    misconception: { claim: '“Centripetal force is an extra force pushing the object towards the centre, and an equal force pushes it outwards.”', correction: 'Centripetal force is the resultant of real forces towards the centre, such as tension, friction or gravity. There is no separate outward force acting on the object. The sensation of being pushed outward in a turning car is the passenger’s body tending to continue in a straight line.' },
    questions: [
      { id: 'angular-speed', prompt: 'A wheel turns at 120 revolutions per minute. What is its angular speed?', hint: 'Convert to revolutions per second, then multiply by 2π.', answer: 'b', choices: [
        { id: 'a', text: '2.0 rad s⁻¹', feedback: 'This is the frequency in revolutions per second. Multiply by 2π to convert revolutions to radians.' },
        { id: 'b', text: '12.6 rad s⁻¹', feedback: '120 rev min⁻¹ is 2.0 rev s⁻¹, and ω = 2π × 2.0 = 12.6 rad s⁻¹.' },
        { id: 'c', text: '754 rad s⁻¹', feedback: 'This multiplies by 2π but does not convert minutes to seconds. Divide 120 by 60 first.' },
      ] },
      { id: 'linear-speed', prompt: 'A point on a turntable is 0.30 m from the axis, and the turntable has an angular speed of 8.0 rad s⁻¹. What is the speed of the point?', hint: 'Use v = rω.', answer: 'a', choices: [
        { id: 'a', text: '2.4 m s⁻¹', feedback: 'v = rω = 0.30 × 8.0 = 2.4 m s⁻¹. Radius times angular speed gives the speed along the circle.' },
        { id: 'b', text: '27 m s⁻¹', feedback: 'This divides ω by r. The linear speed is the product of radius and angular speed.' },
        { id: 'c', text: '0.038 m s⁻¹', feedback: 'This divides r by ω. Multiply them to get the speed along the circle.' },
      ] },
      { id: 'speed-doubles', prompt: 'A car goes round a bend of fixed radius. By what factor does the required centripetal force change if its speed doubles?', hint: 'The force is proportional to v².', answer: 'c', choices: [
        { id: 'a', text: 'It doubles', feedback: 'The force depends on v², not v. Doubling the speed multiplies the force by 2², which is more than a doubling.' },
        { id: 'b', text: 'It stays the same', feedback: 'A faster car has a larger change of velocity per second, so it needs a greater force.' },
        { id: 'c', text: 'It increases by a factor of 4', feedback: 'F = mv²/r, so replacing v with 2v gives 4 times the force.' },
      ] },
      { id: 'orbit', prompt: 'A satellite moves at constant speed in a circular orbit. Which statement is correct?', hint: 'Think about the direction of the gravitational force compared with the velocity.', answer: 'b', choices: [
        { id: 'a', text: 'The gravitational force increases its speed.', feedback: 'The force would only change the speed if it had a component along the velocity. It does not.' },
        { id: 'b', text: 'The force is perpendicular to its velocity, so it does no work and the speed does not change.', feedback: 'A force perpendicular to the motion changes the direction of the velocity, not its magnitude, so no work is done.' },
        { id: 'c', text: 'An outward centrifugal force balances gravity.', feedback: 'If the forces balanced, there would be no resultant and the satellite would move in a straight line. The resultant gravitational force is the centripetal force.' },
      ] },
    ],
    next: { label: 'Continue with AS Physics dynamics', href: '/exam-prep/a-level?subject=sub_alevel_phys&unit=unit_alp_dynamics&view=study' },
  },
];
