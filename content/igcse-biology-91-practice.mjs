// Pearson Edexcel International GCSE Biology (9-1) had one unit, named "Book". This pack renames
// it after what it holds (the course book and a cells and transport lesson) and adds six more units
// so the course covers molecules to ecology. Each new unit has a lesson, worked questions and flashcards.
export const IGCSE_BIOLOGY_91_PACK = {
    subjectId: 'sub_17720347881728tp5vz',
    subjectName: 'Biology (9-1) · Edexcel International GCSE',
    idPrefix: 'focused-igcse91bio',
    summary: 'IGCSE Biology (9-1) had a single unit called Book. Rename it and add six units in course order, each with a lesson, worked questions and public flashcards.',
    units: [
        { id: 'unit_1773397714604d2gbbb', slug: 'cells-transport', name: 'Cells and transport (with course book)',
            questions: [],
            cards: [
                ['What is diffusion?', 'The net movement of particles from a region of higher concentration to a region of lower concentration.'],
                ['What is osmosis?', 'The net movement of water molecules through a partially permeable membrane, from a dilute solution to a more concentrated one.'],
                ['How is active transport different from diffusion?', 'It moves substances against a concentration gradient and needs energy from respiration.'],
            ] },
        { id: 'unit_focused_igcse91bio_molecules', create: true, slug: 'molecules', name: 'Biological molecules and enzymes',
            lesson: `# Biological molecules and enzymes

## Building blocks
- Carbohydrates: starch and glycogen are made of glucose.
- Proteins are made of amino acids.
- Lipids (fats and oils) are made of fatty acids and glycerol.

## Food tests
- Starch: iodine solution turns from orange-brown to blue-black.
- Reducing sugar (such as glucose): add Benedict's solution and heat in a water bath; blue turns green, yellow or brick red.
- Protein: biuret solution turns from blue to purple.
- Lipid: shake with ethanol, then add water; a cloudy white emulsion forms.

## Enzymes
Enzymes are proteins that act as biological catalysts. The substrate fits the active site (the "lock and key" model). Activity rises with temperature up to an optimum, about 37 °C for human enzymes. Above that the active site changes shape, the substrate no longer fits, and the enzyme is denatured. Each enzyme also has an optimum pH.

## Measuring rate
Rate = 1 ÷ time when you time how long a reaction takes. Change one variable (temperature or pH) and keep the others the same.`,
            questions: [
                ['Describe how to test a food sample for reducing sugar and give a positive result.', 'Add Benedict\'s solution to the sample and heat it in a water bath at about 80 °C for a few minutes. A positive result is a change from blue to green, yellow or brick red.'],
                ['Explain why the activity of a human enzyme falls sharply above about 45 °C.', 'The heat changes the shape of the active site, so the substrate no longer fits. The enzyme is denatured, and this cannot be reversed.'],
                ['Amylase takes 30 s to digest starch at 20 °C and 10 s at 40 °C. Compare the rates.', 'Rate = 1 ÷ time: 0.033 s⁻¹ at 20 °C and 0.10 s⁻¹ at 40 °C. The reaction is three times faster at 40 °C.'],
                ['Name the smaller molecules that make up starch, proteins and lipids.', 'Starch: glucose. Proteins: amino acids. Lipids: fatty acids and glycerol.'],
            ],
            cards: [
                ['Positive results of the iodine and biuret tests?', 'Iodine turns blue-black with starch. Biuret turns purple with protein.'],
                ['What is the lock and key model?', 'The substrate has a shape that fits the enzyme\'s active site exactly, like a key in a lock.'],
                ['What does "denatured" mean?', 'The enzyme\'s active site has changed shape, so the substrate cannot fit and the enzyme no longer works.'],
            ] },
        { id: 'unit_focused_igcse91bio_nutrition', create: true, slug: 'nutrition', name: 'Nutrition in plants and humans',
            lesson: `# Nutrition in plants and humans

## Photosynthesis
carbon dioxide + water → glucose + oxygen, using light energy absorbed by chlorophyll.
6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂

The rate is limited by whichever factor is in shortest supply: light intensity, carbon dioxide concentration or temperature. Leaves are thin and broad, with stomata for gas exchange and palisade cells packed with chloroplasts.

To test a leaf for starch: boil it in water, warm it in ethanol to remove the chlorophyll, rinse it, then add iodine.

## Human digestion
- Amylase: starch → maltose (mouth and small intestine).
- Protease (such as pepsin in the stomach): proteins → amino acids.
- Lipase: lipids → fatty acids and glycerol.

Bile, made in the liver and stored in the gall bladder, emulsifies fats into small droplets (more surface area for lipase) and neutralises stomach acid.

## Absorption
Villi in the small intestine give a large surface area. Their walls are one cell thick, and each villus has many capillaries and a lacteal, so digested food is absorbed quickly.`,
            questions: [
                ['Write the balanced symbol equation for photosynthesis.', '6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂, using light energy absorbed by chlorophyll.'],
                ['At low light intensity, adding more carbon dioxide does not increase the rate of photosynthesis. Explain why.', 'Light intensity is the limiting factor. The rate is held back by the factor in shortest supply, so raising carbon dioxide has no effect until there is more light.'],
                ['Give two roles of bile in digestion.', 'It emulsifies fats into small droplets, giving lipase a larger surface area. It is alkaline, so it neutralises stomach acid and gives a better pH for enzymes in the small intestine.'],
                ['Explain how villi are adapted for absorbing digested food.', 'They give a very large surface area, their walls are one cell thick for a short diffusion distance, and a rich blood supply keeps the concentration gradient steep.'],
            ],
            cards: [
                ['Products of amylase, protease and lipase?', 'Amylase: maltose. Protease: amino acids. Lipase: fatty acids and glycerol.'],
                ['Three limiting factors of photosynthesis?', 'Light intensity, carbon dioxide concentration and temperature.'],
                ['Why is a leaf boiled in ethanol before the starch test?', 'To remove the chlorophyll, so the colour change with iodine can be seen.'],
            ] },
        { id: 'unit_focused_igcse91bio_respiration', create: true, slug: 'respiration-circulation', name: 'Respiration, gas exchange and circulation',
            lesson: `# Respiration, gas exchange and circulation

## Respiration
Respiration releases energy from glucose in every living cell.
- Aerobic: glucose + oxygen → carbon dioxide + water. Releases a lot of energy.
- Anaerobic in muscles: glucose → lactic acid. Releases less energy and causes an oxygen debt.
- Anaerobic in yeast: glucose → ethanol + carbon dioxide.

## Gas exchange
Alveoli give a huge surface area, have walls one cell thick, and are surrounded by capillaries. Breathing and blood flow keep a steep concentration gradient for oxygen and carbon dioxide.

## The heart and circulation
Humans have a double circulation: blood passes through the heart twice per circuit.
Vena cava → right atrium → right ventricle → pulmonary artery → lungs → pulmonary vein → left atrium → left ventricle → aorta → body.
The left ventricle has a thicker wall because it pumps blood all round the body.

## Blood vessels
- Arteries: thick muscular, elastic walls to carry blood at high pressure away from the heart.
- Veins: thinner walls, wide lumen, valves to stop backflow.
- Capillaries: walls one cell thick so substances can be exchanged with tissues.`,
            questions: [
                ['Compare aerobic and anaerobic respiration in human muscle.', 'Aerobic uses oxygen and gives carbon dioxide and water, releasing a lot of energy. Anaerobic needs no oxygen, gives lactic acid and releases much less energy.'],
                ['Explain why arteries have thick, muscular and elastic walls.', 'Blood leaves the heart at high pressure. Thick walls withstand it, and elastic tissue stretches and recoils to smooth the flow.'],
                ['Give three ways alveoli are adapted for gas exchange.', 'A very large surface area; walls one cell thick, so a short diffusion distance; a dense capillary network that keeps the concentration gradient steep.'],
                ['Explain why the wall of the left ventricle is thicker than the right.', 'The left ventricle pumps blood all round the body, which needs a higher pressure. The right only pumps blood to the lungs.'],
            ],
            cards: [
                ['Products of anaerobic respiration in yeast?', 'Ethanol and carbon dioxide.'],
                ['Why do veins have valves?', 'Blood in veins is at low pressure; valves stop it flowing backwards.'],
                ['How are red blood cells adapted?', 'No nucleus and a biconcave shape give more room for haemoglobin and a larger surface area for oxygen to diffuse in.'],
            ] },
        { id: 'unit_focused_igcse91bio_coordination', create: true, slug: 'coordination', name: 'Coordination, response and homeostasis',
            lesson: `# Coordination, response and homeostasis

## Nerves and hormones
- Nervous system: electrical impulses along neurones. Fast, short-lived and targeted.
- Hormones: chemicals carried in the blood from glands. Slower, but longer lasting and can affect many organs.

## Reflex arc
Stimulus → receptor → sensory neurone → relay neurone (in the spinal cord) → motor neurone → effector → response. A reflex is fast and automatic. Neurones pass the signal across a synapse by releasing a chemical that diffuses across the gap.

## Homeostasis
Homeostasis keeps internal conditions constant.
- Blood glucose: if it rises, the pancreas releases insulin and the liver turns glucose into glycogen. If it falls, the pancreas releases glucagon and the liver turns glycogen back into glucose.
- Temperature: when too hot, you sweat and skin arterioles widen (vasodilation), so more heat is lost. When too cold, you shiver and skin arterioles narrow.

## Plant responses
Plants respond to light and gravity using auxin. Shoots grow towards light (positive phototropism) because auxin builds up on the shaded side and makes those cells elongate.`,
            questions: [
                ['Put these in order for a reflex arc: motor neurone, receptor, effector, relay neurone, sensory neurone.', 'Receptor → sensory neurone → relay neurone → motor neurone → effector.'],
                ['Give two differences between nervous and hormonal control.', 'Nervous control uses electrical impulses along neurones and is fast and short-lived. Hormonal control uses chemicals in the blood and is slower but lasts longer.'],
                ['After a meal, blood glucose rises. Describe how the body brings it back down.', 'The pancreas detects the rise and releases insulin. Insulin makes the liver and muscles take up glucose and store it as glycogen, so blood glucose falls.'],
                ['Explain how a shoot grows towards light.', 'Auxin collects on the shaded side of the shoot. It makes cells there elongate more, so the shoot bends towards the light.'],
            ],
            cards: [
                ['What is homeostasis?', 'Keeping internal conditions, such as temperature and blood glucose, constant.'],
                ['What does insulin do?', 'It lowers blood glucose by making the liver and muscles store glucose as glycogen.'],
                ['What happens at a synapse?', 'A chemical released by one neurone diffuses across the gap and starts an impulse in the next.'],
            ] },
        { id: 'unit_focused_igcse91bio_inheritance', create: true, slug: 'inheritance', name: 'Reproduction and inheritance',
            lesson: `# Reproduction and inheritance

## DNA and genes
DNA is a double helix. Its bases pair A with T and C with G. A gene is a section of DNA that codes for a protein. Different versions of a gene are called alleles.

## Key terms
- Genotype: the alleles an organism has, such as Tt.
- Phenotype: the characteristic it shows, such as tall.
- Homozygous: two identical alleles (TT or tt). Heterozygous: two different alleles (Tt).
- Dominant: shows whenever it is present. Recessive: shows only when there are two copies.

## Monohybrid crosses
Draw a Punnett square with each parent's gametes along the sides. Tt × Tt gives TT, Tt, Tt and tt: a 3 : 1 ratio of dominant to recessive phenotype.

## Cell division
- Mitosis: one division gives two genetically identical diploid cells, for growth, repair and asexual reproduction.
- Meiosis: two divisions give four genetically different haploid gametes.

## Sex determination
Females are XX and males XY. Every egg carries an X; half the sperm carry X and half carry Y, so each child has a 50% chance of being male.`,
            questions: [
                ['Tallness (T) is dominant to shortness (t). Two heterozygous tall plants are crossed. What ratio of offspring do you expect?', 'Gametes T and t from each parent give TT, Tt, Tt and tt. That is 3 tall : 1 short, so a 25% chance of a short plant.'],
                ['Define genotype, phenotype and homozygous.', 'Genotype: the alleles an organism has. Phenotype: the characteristic it shows. Homozygous: two identical alleles of a gene.'],
                ['Give two differences between mitosis and meiosis.', 'Mitosis gives two cells, meiosis four. Mitosis cells are diploid and genetically identical; meiosis cells are haploid and genetically different.'],
                ['Explain, with a genetic diagram in words, why there is a 50% chance a baby is a boy.', 'Mother XX makes only X eggs. Father XY makes X and Y sperm in equal numbers. Combinations: XX, XX, XY, XY, so half are XY (male).'],
            ],
            cards: [
                ['Which DNA bases pair together?', 'A with T, and C with G.'],
                ['What is an allele?', 'A different version of the same gene.'],
                ['What does meiosis produce?', 'Four genetically different haploid cells (gametes).'],
            ] },
        { id: 'unit_focused_igcse91bio_ecology', create: true, slug: 'ecology', name: 'Ecology and the environment',
            lesson: `# Ecology and the environment

## Feeding relationships
Food chains start with a producer (usually a green plant). Only about 10% of the energy at one level passes to the next. The rest is lost through respiration (as heat), movement, undigested waste and parts not eaten. That is why food chains rarely have more than four or five links, and why pyramids of biomass usually narrow towards the top.

## The carbon cycle
- Removes carbon dioxide from the air: photosynthesis.
- Returns it: respiration by plants, animals and decomposers, and combustion of fuels.

## Human impact
- Greenhouse gases (carbon dioxide, methane, water vapour) trap heat, and rising levels lead to global warming.
- Deforestation reduces photosynthesis, releases carbon when trees are burned, and destroys habitats.
- Eutrophication: fertiliser runs into a lake, algae grow quickly and block light, plants below die, decomposers break them down using oxygen, and fish die from lack of oxygen.

## Sampling
Use quadrats placed at random. Population ≈ mean number per m² × total area.`,
            questions: [
                ['Producers in a food chain contain 10 000 kJ and primary consumers 1000 kJ. Find the efficiency of transfer and give two ways energy is lost.', 'Efficiency = 1000 ÷ 10 000 × 100 = 10%. Energy is lost as heat from respiration, in movement, in undigested waste and in parts that are not eaten.'],
                ['Describe how fertiliser running into a lake can kill fish.', 'Nitrates cause rapid algal growth, which blocks light. Plants below die. Decomposers break them down and use up the oxygen in the water, so fish die.'],
                ['Name one process that removes carbon dioxide from the air and two that add it.', 'Removes: photosynthesis. Adds: respiration and combustion (decomposition also releases it through respiration by decomposers).'],
                ['Ten 0.25 m² quadrats in a 200 m² field contain 30 daisies in total. Estimate the number of daisies in the field.', 'Mean per quadrat = 3, so 3 ÷ 0.25 = 12 per m². Estimate = 12 × 200 = 2400 daisies.'],
            ],
            cards: [
                ['Roughly what fraction of energy passes to the next trophic level?', 'About 10%. The rest is lost mainly as heat from respiration.'],
                ['Name three greenhouse gases.', 'Carbon dioxide, methane and water vapour.'],
                ['Why should quadrats be placed at random?', 'To avoid bias, so the sample represents the whole area.'],
            ] },
    ],
};
