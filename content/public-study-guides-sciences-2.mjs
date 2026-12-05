// Original FocusED teaching for two more Cambridge A Level science topics.
// Scope: Chemistry 9701 chemical equilibria (Kc and Le Chatelier's principle) and Biology 9700 enzymes. Not past papers, not complete topic coverage.
export const scienceStudyGuides2 = [
  {
    slug: 'equilibrium-constant-kc',
    title: 'Dynamic equilibrium and the equilibrium constant Kc',
    shortTitle: 'Equilibria and Kc',
    subject: 'Cambridge A Level Chemistry 9701',
    category: 'Science',
    minutes: 18,
    updatedAt: '2026-12-04',
    summary: 'Explain dynamic equilibrium, write and use the expression for Kc with its units, and predict what changes when concentration, pressure, temperature or a catalyst is altered.',
    prerequisites: 'Balanced equations and amount in moles; concentration in mol dm⁻³; exothermic and endothermic reactions.',
    outcomes: ['Describe a reversible reaction at equilibrium as dynamic, with equal forward and backward rates and constant concentrations.', 'Write the expression for Kc, work out its units and calculate it from equilibrium amounts.', 'Predict the effect of changing concentration, pressure, temperature or adding a catalyst on the position of equilibrium and on the value of Kc.'],
    introduction: 'Many reactions do not run to completion. In a closed container the products can turn back into reactants, and after a time the mixture stops changing in any way we can measure. This guide explains what is happening at that point, how to put a number on it with Kc, and how to predict what a change of conditions will do. Work in mol dm⁻³ throughout, and show the units of Kc in every answer unless they cancel.',
    sections: [
      {
        id: 'dynamic', title: '1. Equilibrium is balanced, not finished',
        paragraphs: [
          'In a reversible reaction the forward and backward reactions happen at the same time. At first only the forward reaction is fast, because only reactants are present. As products build up the backward reaction speeds up and the forward reaction slows as reactants are used. Equilibrium is reached when the two rates are equal.',
          'From that moment the concentrations of every substance stay constant, but both reactions continue. This is why the equilibrium is called dynamic. The concentrations are constant, not equal: a mixture can sit at equilibrium with 95% products or with 5% products. Equilibrium can only be reached in a closed system, where nothing can enter or leave. In an open container a gas can escape and the reaction keeps going forward.',
          'The position of equilibrium describes how much product there is in the mixture. A position that lies to the right has more products, and one that lies to the left has more reactants. A change in conditions can alter the position, and the mixture then moves until the forward and backward rates are equal again.',
        ],
        takeaway: 'At equilibrium the rates are equal and the concentrations are constant. Neither reaction has stopped.',
      },
      {
        id: 'kc', title: '2. Writing and using Kc',
        paragraphs: [
          'For a reaction aA + bB ⇌ cC + dD at equilibrium, Kc = [C]ᶜ[D]ᵈ ÷ [A]ᵃ[B]ᵇ. Square brackets mean the concentration at equilibrium in mol dm⁻³. Products go on the top, reactants on the bottom, and each concentration is raised to the power of its coefficient in the balanced equation. A large Kc means the position lies to the right, and a small Kc means it lies to the left.',
          'The units follow from the expression. Substitute mol dm⁻³ for every concentration and simplify. For H₂ + I₂ ⇌ 2HI the units cancel, so Kc has no units. For N₂O₄ ⇌ 2NO₂ the top has two concentrations multiplied and the bottom has one, so the units are mol dm⁻³. If you are given amounts in moles, divide by the volume in dm³ before substituting, unless the volume cancels in the expression.',
          'Pure solids and pure liquids that are not the solvent do not appear in the expression for a heterogeneous equilibrium, because their concentration does not change. For a given equation, Kc depends only on temperature. Changing a concentration or the pressure shifts the position, but the ratio in the expression returns to the same value once equilibrium is re-established.',
        ],
        takeaway: 'Kc = [products] ÷ [reactants], each raised to its coefficient. Work out the units every time. Kc changes only with temperature.',
      },
      {
        id: 'le-chatelier', title: '3. Predicting a change with Le Chatelier’s principle',
        paragraphs: [
          'Le Chatelier’s principle says that when a change is imposed on a system at equilibrium, the position shifts to oppose that change. Adding a reactant moves the position to the right to use some of it up. Removing a product does the same. Adding a product moves the position to the left.',
          'Raising the pressure of a gas mixture moves the position toward the side with fewer moles of gas, which lowers the pressure. If both sides have the same number of gas moles, as in H₂ + I₂ ⇌ 2HI, pressure has no effect on the position. Raising the temperature moves the position in the endothermic direction, which absorbs heat. This is the only one of these changes that alters the value of Kc: for an exothermic forward reaction, a higher temperature gives a smaller Kc.',
          'A catalyst speeds up the forward and backward reactions by the same factor. The mixture reaches equilibrium sooner, but the position and Kc are unchanged. When you explain a shift in an exam, name the change, state the direction in which the position moves, and say why that direction opposes the change.',
        ],
        takeaway: 'Concentration and pressure shift the position but not Kc. Temperature shifts both. A catalyst changes neither.',
      },
    ],
    examples: [
      {
        title: 'Kc for hydrogen iodide',
        prompt: 'At a fixed temperature, an equilibrium mixture of H₂ + I₂ ⇌ 2HI contains 0.020 mol dm⁻³ H₂, 0.020 mol dm⁻³ I₂ and 0.160 mol dm⁻³ HI. Calculate Kc and give its units.',
        steps: ['Write the expression: Kc = [HI]² ÷ ([H₂][I₂]).', 'Substitute: Kc = 0.160² ÷ (0.020 × 0.020) = 0.0256 ÷ 0.00040.', 'Work out the units: (mol dm⁻³)² ÷ (mol dm⁻³)² cancels completely.'],
        answer: 'Kc = 64, with no units.',
        reflection: 'The coefficient 2 on HI becomes a power. Squaring 0.160 before dividing is the step that is most often skipped.',
      },
      {
        title: 'Kc from amounts in moles',
        prompt: 'In a 2.0 dm³ vessel, 0.40 mol of N₂O₄ is left to reach equilibrium with NO₂ at a fixed temperature: N₂O₄ ⇌ 2NO₂. At equilibrium there is 0.20 mol of NO₂. Calculate Kc.',
        steps: ['Every 2 mol of NO₂ formed uses 1 mol of N₂O₄, so 0.20 mol NO₂ means 0.10 mol N₂O₄ has reacted. Remaining N₂O₄ = 0.40 − 0.10 = 0.30 mol.', 'Divide by the volume: [N₂O₄] = 0.30 ÷ 2.0 = 0.15 mol dm⁻³ and [NO₂] = 0.20 ÷ 2.0 = 0.10 mol dm⁻³.', 'Kc = [NO₂]² ÷ [N₂O₄] = 0.10² ÷ 0.15 = 0.067.', 'Units: (mol dm⁻³)² ÷ mol dm⁻³ = mol dm⁻³.'],
        answer: 'Kc = 0.067 mol dm⁻³.',
        reflection: 'The volume does not cancel here, because the top and bottom have different powers. Using moles directly would give a wrong answer.',
      },
    ],
    misconception: { claim: '“At equilibrium the reaction has stopped, and the amounts of reactants and products are equal.”', correction: 'Both reactions are still happening at equal rates, so nothing changes in the mixture that can be measured. The amounts are constant, which is not the same as equal. The value of Kc tells you how far the position lies to the right or left.' },
    questions: [
      { id: 'dynamic', prompt: 'Which statement describes a reversible reaction in dynamic equilibrium in a closed system?', hint: 'Think about what is equal and what is constant.', answer: 'b', choices: [
        { id: 'a', text: 'The forward and backward reactions have both stopped.', feedback: 'Neither reaction stops. If both stopped the equilibrium would be static, not dynamic.' },
        { id: 'b', text: 'The forward and backward reactions continue at equal rates, so concentrations are constant.', feedback: 'Equal rates mean there is no net change, so the concentrations stay constant while both reactions go on.' },
        { id: 'c', text: 'The concentrations of reactants and products are equal.', feedback: 'Constant does not mean equal. An equilibrium mixture can contain far more of one side than the other.' },
      ] },
      { id: 'expression', prompt: 'Which is the expression for Kc for N₂(g) + 3H₂(g) ⇌ 2NH₃(g)?', hint: 'Products on the top. Each concentration is raised to the power of its coefficient.', answer: 'c', choices: [
        { id: 'a', text: '[N₂][H₂] ÷ [NH₃]', feedback: 'This has the products and reactants the wrong way up and leaves out every power from the balanced equation.' },
        { id: 'b', text: '[NH₃]² ÷ ([N₂] × 3[H₂])', feedback: 'The coefficient 3 is an exponent, not a multiplier. Write [H₂]³ and not 3[H₂].' },
        { id: 'c', text: '[NH₃]² ÷ ([N₂][H₂]³)', feedback: 'Products over reactants, with each concentration raised to its coefficient. This is the correct expression.' },
      ] },
      { id: 'units', prompt: 'What are the units of Kc for N₂(g) + 3H₂(g) ⇌ 2NH₃(g) when concentrations are in mol dm⁻³?', hint: 'Count the powers on the top and the bottom, then simplify.', answer: 'a', choices: [
        { id: 'a', text: 'mol⁻² dm⁶', feedback: 'The top is (mol dm⁻³)² and the bottom is (mol dm⁻³)⁴. Dividing leaves (mol dm⁻³)⁻², which is mol⁻² dm⁶.' },
        { id: 'b', text: 'mol² dm⁻⁶', feedback: 'This is the inverse of the correct units. There are four concentration terms on the bottom and only two on the top.' },
        { id: 'c', text: 'It has no units.', feedback: 'The units only cancel when the number of concentration terms is equal on both sides, and here they are not.' },
      ] },
      { id: 'temperature', prompt: 'The forward reaction of an equilibrium is exothermic. What happens to Kc when the temperature is raised?', hint: 'Which direction absorbs heat? Only one change can alter Kc.', answer: 'b', choices: [
        { id: 'a', text: 'Kc increases because the reaction goes faster.', feedback: 'A higher temperature speeds both reactions. Kc depends on the position, and the position moves toward the endothermic side.' },
        { id: 'b', text: 'Kc decreases because the position moves toward the reactants.', feedback: 'The system opposes the heating by favouring the endothermic backward reaction, so less product forms and Kc falls.' },
        { id: 'c', text: 'Kc stays the same because it is a constant.', feedback: 'Kc is constant only at a fixed temperature. A change of temperature is the one change that alters its value.' },
      ] },
    ],
    next: { label: 'Continue with A Level chemical equilibria', href: '/exam-prep/a-level?subject=sub_alevel_chem&unit=unit_alc_equilibria&view=study' },
  },
  {
    slug: 'enzymes-and-reaction-rate',
    title: 'How enzymes work and what changes their rate',
    shortTitle: 'Enzymes and rate',
    subject: 'Cambridge A Level Biology 9700',
    category: 'Science',
    minutes: 18,
    updatedAt: '2026-12-04',
    summary: 'Explain how an enzyme lowers activation energy, interpret rate data for temperature, pH and concentration, and tell competitive from non-competitive inhibition.',
    prerequisites: 'Protein structure from primary to tertiary; the idea of a rate as a change per unit time.',
    outcomes: ['Explain how an active site lowers activation energy and why an enzyme is not used up.', 'Describe how temperature, pH, substrate concentration and enzyme concentration affect the rate, with reasons.', 'Calculate a rate from a progress curve or a table and decide whether an inhibitor is competitive or non-competitive.'],
    introduction: 'An enzyme is a biological catalyst, a protein that speeds up a reaction in a living cell without being used up. The questions in this topic follow a pattern: what is the enzyme doing, what does a change of conditions do to the active site or the number of collisions, and what does the data show? Answer each one in terms of the shape of the active site, not in general terms such as “the enzyme works better”.',
    sections: [
      {
        id: 'active-site', title: '1. The active site and activation energy',
        paragraphs: [
          'A substrate binds to the active site, a small region of the enzyme whose shape and chemical groups fit that substrate. The enzyme–substrate complex that forms provides an alternative pathway for the reaction with a lower activation energy. Fewer collisions need extra energy, so more of them are successful and the reaction is faster at the same temperature. The binding is often described by induced fit: the active site changes shape slightly as the substrate binds, which strains the bonds of the substrate.',
          'Once the products leave, the enzyme is unchanged and can bind another substrate molecule, so a small amount of enzyme can convert a large amount of substrate. An enzyme speeds the forward and backward reactions equally. It reaches the same equilibrium sooner, and it does not change the energy difference between substrate and product.',
          'Specificity comes from the tertiary structure. The sequence of amino acids folds the protein so that the active site has a particular shape and pattern of charges. A different substrate does not fit well enough to form the complex, which is why most enzymes act on only one reaction or a few closely related ones.',
        ],
        takeaway: 'The enzyme lowers activation energy by providing an alternative pathway. It is not used up and does not change the equilibrium.',
      },
      {
        id: 'factors', title: '2. Temperature, pH and concentration',
        paragraphs: [
          'As the temperature rises from a low value the rate increases, because molecules move faster and collide with more energy and more often. Above the optimum temperature the rate falls steeply. The extra thermal energy breaks the weak bonds, such as hydrogen bonds and ionic interactions, that hold the tertiary structure. The active site changes shape, the substrate no longer fits, and the enzyme is denatured. This is permanent for most enzymes, so cooling does not restore the activity.',
          'Each enzyme has an optimum pH. A change in pH alters the charges on the R groups of amino acids in and around the active site. Ionic and hydrogen bonds are disrupted, and the shape of the site changes. Pepsin works best in the acidity of the stomach, and amylase in the mouth works near neutral pH, so the optimum matches the place where the enzyme works.',
          'When the enzyme concentration is fixed and the substrate concentration is increased, the rate rises, because collisions with free active sites become more frequent. It then levels off. At that point every active site is occupied at any moment, the enzyme is saturated, and extra substrate cannot be converted faster. The enzyme concentration, or another factor, is now the limit. Doubling the enzyme concentration doubles the rate while substrate is in excess.',
        ],
        takeaway: 'Name the weak bonds and the shape of the active site when you explain denaturation. A plateau means saturation, not the end of the reaction.',
      },
      {
        id: 'inhibitors-rate', title: '3. Inhibitors and measuring initial rate',
        paragraphs: [
          'A competitive inhibitor has a shape similar to the substrate and binds to the active site, so the substrate cannot. Its effect is reduced when the substrate concentration is raised, because the substrate then wins more of the competition. A non-competitive inhibitor binds elsewhere on the enzyme and changes the shape of the active site. Raising the substrate concentration does not overcome it, because the number of working enzyme molecules has fallen.',
          'To compare rates fairly we use the initial rate. At the start the substrate concentration is known, the product has not accumulated, and conditions have not drifted. On a graph of product against time, draw a tangent to the curve at t = 0 and calculate its gradient, which is the change in product divided by the change in time. When only a table is available, divide the change in a measurement by the time interval, and say which interval you used.',
          'The curve flattens with time because the substrate is being used up, so the gradient falls. Always give the unit of the rate, such as cm³ s⁻¹ or mg s⁻¹. When you compare two conditions, calculate the rate for each and compare the numbers instead of describing the curves in words.',
        ],
        takeaway: 'More substrate can overcome a competitive inhibitor but not a non-competitive one. Use the gradient at t = 0 as the initial rate.',
      },
    ],
    examples: [
      {
        title: 'Rate from a table of results',
        prompt: 'The volume of oxygen released by catalase from a hydrogen peroxide solution was 0, 6.0, 10.0, 12.0 and 12.8 cm³ at 0, 10, 20, 30 and 40 s. Calculate the average rate in the first 10 s and in the last 10 s, and explain the difference.',
        steps: ['First 10 s: (6.0 − 0) ÷ 10 = 0.60 cm³ s⁻¹.', 'Last 10 s: (12.8 − 12.0) ÷ 10 = 0.080 cm³ s⁻¹.', 'Compare them: the first rate is 7.5 times the last, since 0.60 ÷ 0.080 = 7.5.', 'The substrate is used up as the reaction proceeds, so fewer enzyme–substrate complexes form per second.'],
        answer: '0.60 cm³ s⁻¹ in the first 10 s and 0.080 cm³ s⁻¹ in the last 10 s. The rate falls because the substrate concentration falls.',
        reflection: 'The first average slightly underestimates the true initial rate, because the curve is already bending. A tangent drawn at t = 0 is a little steeper.',
      },
      {
        title: 'Identifying an inhibitor',
        prompt: 'The rate of a reaction (arbitrary units) was measured at a low and a high substrate concentration. With no inhibitor the rates were 40 and 100. With inhibitor A they were 15 and 96. With inhibitor B they were 24 and 60. Identify the type of each inhibitor.',
        steps: ['Inhibitor A: at the low concentration the rate is 15 ÷ 40 = 0.375 of the uninhibited rate, but at the high concentration it is 96 ÷ 100 = 0.96. Extra substrate has almost removed the effect.', 'Inhibitor B: 24 ÷ 40 = 0.60 at the low concentration and 60 ÷ 100 = 0.60 at the high concentration. The reduction is the same proportion at both.', 'A shared active site gives an effect that substrate can overcome. A fixed proportion of enzyme being out of action gives an effect that it cannot.'],
        answer: 'Inhibitor A is competitive and inhibitor B is non-competitive.',
        reflection: 'The comparison that matters is each inhibited rate as a fraction of the uninhibited rate at the same substrate concentration.',
      },
    ],
    misconception: { claim: '“High temperature denatures an enzyme by breaking its peptide bonds.”', correction: 'The peptide bonds of the primary structure are strong and are not broken by the temperatures that denature an enzyme. Heat breaks the weak hydrogen bonds, ionic bonds and hydrophobic interactions that hold the tertiary structure, so the active site changes shape.' },
    questions: [
      { id: 'activation', prompt: 'How does an enzyme increase the rate of a reaction?', hint: 'Think about the energy needed for a collision to be successful.', answer: 'c', choices: [
        { id: 'a', text: 'It supplies energy so that more molecules reach the activation energy.', feedback: 'An enzyme does not provide energy. It changes the pathway so that less energy is needed.' },
        { id: 'b', text: 'It changes the equilibrium so that more product forms.', feedback: 'An enzyme speeds the forward and backward reactions equally, so the equilibrium position is not changed.' },
        { id: 'c', text: 'It provides an alternative pathway with a lower activation energy.', feedback: 'With a lower activation energy more collisions are successful, so the reaction is faster at the same temperature.' },
      ] },
      { id: 'denaturation', prompt: 'An enzyme works well at 37 °C and has almost no activity after being heated to 70 °C. Which explanation is correct?', hint: 'Which bonds hold the tertiary structure, and what does the active site need?', answer: 'a', choices: [
        { id: 'a', text: 'Weak bonds in the tertiary structure broke, so the shape of the active site changed and the substrate no longer fits.', feedback: 'This links the loss of weak bonds to the shape of the active site and so to the loss of the complex.' },
        { id: 'b', text: 'The peptide bonds were broken, so the enzyme was digested into its amino acids.', feedback: 'Peptide bonds are strong and are not broken by this heating. The weak bonds of the tertiary structure are the ones that fail.' },
        { id: 'c', text: 'The substrate molecules moved too fast to collide with the enzyme.', feedback: 'Faster molecules collide more often. The loss of activity is caused by the change in the enzyme’s shape.' },
      ] },
      { id: 'saturation', prompt: 'The enzyme concentration is fixed and the substrate concentration is raised until the rate stops increasing. What is the best explanation?', hint: 'Think about what is occupied at any moment.', answer: 'b', choices: [
        { id: 'a', text: 'The enzyme has been denatured by the high substrate concentration.', feedback: 'A high substrate concentration does not denature the enzyme. The rate has levelled because every active site is already in use.' },
        { id: 'b', text: 'All the active sites are occupied, so the enzyme concentration is now limiting.', feedback: 'When every active site is occupied, extra substrate cannot be converted faster. The enzyme is saturated.' },
        { id: 'c', text: 'The substrate has been used up.', feedback: 'The plateau appears at high substrate concentration, which means there is still plenty of substrate present.' },
      ] },
      { id: 'inhibitor', prompt: 'Which inhibitor has an effect that can be reduced by increasing the substrate concentration?', hint: 'Where does the inhibitor bind?', answer: 'a', choices: [
        { id: 'a', text: 'A competitive inhibitor, because it binds to the active site and substrate can compete with it.', feedback: 'A larger substrate concentration means the substrate occupies the active site more often than the inhibitor does.' },
        { id: 'b', text: 'A non-competitive inhibitor, because it binds away from the active site.', feedback: 'A non-competitive inhibitor changes the shape of the active site and lowers the number of working enzymes, whatever the substrate concentration.' },
        { id: 'c', text: 'Both, because substrate is always in competition with an inhibitor.', feedback: 'Only the competitive type binds the same site as the substrate. A non-competitive inhibitor binds somewhere else.' },
      ] },
    ],
    next: { label: 'Continue with AS Biology enzymes', href: '/exam-prep/a-level?subject=sub_1772034524775pfum2i&unit=unit_1772083187738pudle8&view=study' },
  },
];
