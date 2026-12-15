// Cambridge International AS & A Level Biology 9700: the A Level units 12 to 19 were empty. Each gets a
// lesson, worked questions and flashcards, keeping the syllabus names and positions.
const unit = (id, ord, slug, name, lesson, questions, cards) => ({ id, ord, slug, name, lesson, questions, cards });

export const BIOLOGY_9700_A2_PACK = {
    subjectId: 'sub_1772034524775pfum2i',
    idPrefix: 'focused-9700a2',
    summary: 'Cambridge 9700 Biology units 12 to 19 were empty. Add a lesson, worked questions and public flashcards to each, keeping the syllabus names and order.',
    units: [
        unit('unit_17720832754316hbfxb', 12, 'respiration', '12. Energy and respiration', `# Energy and respiration

## ATP
ATP is the universal energy currency. Hydrolysis to ADP and phosphate releases a small, usable amount of energy. ATP is made by substrate-level phosphorylation and, mostly, by oxidative phosphorylation.

## Aerobic respiration
- Glycolysis (cytoplasm): glucose is phosphorylated using 2 ATP, split into two triose phosphates, and oxidised to two pyruvate. Net gain per glucose: 2 ATP and 2 reduced NAD.
- Link reaction (mitochondrial matrix): pyruvate is decarboxylated and dehydrogenated, then joins coenzyme A to form acetyl coenzyme A. Produces CO₂ and reduced NAD.
- Krebs cycle (matrix): acetyl CoA combines with oxaloacetate to form citrate, which is broken down again. Each turn gives 2 CO₂, 3 reduced NAD, 1 reduced FAD and 1 ATP.
- Oxidative phosphorylation (inner mitochondrial membrane): reduced NAD and FAD give electrons to the electron transport chain. The energy pumps H⁺ into the intermembrane space; H⁺ flows back through ATP synthase, making ATP (chemiosmosis). Oxygen is the final electron acceptor and forms water.

## Anaerobic respiration
Without oxygen only glycolysis makes ATP. Reduced NAD is reoxidised by turning pyruvate into lactate (mammals) or into ethanol and CO₂ (yeast), so glycolysis can continue.

## Respiratory quotient
RQ = CO₂ produced ÷ O₂ used. Carbohydrate 1.0, protein about 0.9, lipid about 0.7.`, [
            ['An organism produces 102 cm³ of CO₂ while using 145 cm³ of O₂. Calculate the RQ and suggest the respiratory substrate.', 'RQ = 102 ÷ 145 = 0.70. This suggests lipid is being respired.'],
            ['Explain why oxygen is needed for oxidative phosphorylation.', 'Oxygen is the final electron acceptor. It combines with electrons and H⁺ to form water, so electrons keep flowing along the chain and H⁺ keeps being pumped to drive ATP synthase.'],
            ['Explain why anaerobic respiration releases much less ATP than aerobic respiration.', 'Only glycolysis produces ATP (net 2 per glucose). Without oxygen the link reaction, Krebs cycle and oxidative phosphorylation stop, and most of the energy stays in lactate or ethanol.'],
            ['State where each stage of aerobic respiration happens.', 'Glycolysis: cytoplasm. Link reaction and Krebs cycle: mitochondrial matrix. Oxidative phosphorylation: inner mitochondrial membrane (cristae).'],
        ], [
            ['RQ of carbohydrate, protein and lipid?', 'Carbohydrate 1.0, protein about 0.9, lipid about 0.7.'],
            ['Net products of glycolysis per glucose?', '2 pyruvate, 2 ATP and 2 reduced NAD.'],
            ['What is chemiosmosis?', 'H⁺ ions flow down their gradient through ATP synthase, and the energy is used to make ATP from ADP and phosphate.'],
        ]),
        unit('unit_1772083285793tizdyl', 13, 'photosynthesis', '13. Photosynthesis', `# Photosynthesis

## Light-dependent stage (thylakoid membranes)
Light excites electrons in chlorophyll in photosystems. As they pass along an electron transport chain, ATP is made (photophosphorylation). Photolysis splits water into H⁺, electrons and oxygen; NADP accepts the H⁺ and electrons to become reduced NADP.
- Non-cyclic photophosphorylation uses both photosystems and makes ATP, reduced NADP and oxygen.
- Cyclic photophosphorylation uses photosystem I only and makes ATP.

## Light-independent stage: the Calvin cycle (stroma)
- Rubisco fixes CO₂ by combining it with ribulose bisphosphate (RuBP), giving two molecules of glycerate 3-phosphate (GP).
- GP is reduced to triose phosphate (TP) using ATP and reduced NADP.
- Most TP regenerates RuBP (using ATP); some makes glucose, amino acids and lipids.

## Limiting factors
Light intensity, CO₂ concentration and temperature. The rate is set by whichever is in shortest supply.

## Chromatography
Rf = distance moved by the pigment ÷ distance moved by the solvent front.

## C4 plants
Maize and sorghum fix CO₂ in mesophyll cells with PEP carboxylase, which does not react with oxygen. The product is passed to bundle sheath cells, which are kept away from air spaces, so rubisco works at a high CO₂ concentration even when stomata are partly closed in hot conditions.`, [
            ['A pigment spot moves 4.2 cm while the solvent front moves 6.0 cm. Calculate its Rf value.', 'Rf = 4.2 ÷ 6.0 = 0.70.'],
            ['The light is switched off. Explain what happens to the levels of GP and RuBP.', 'GP rises and RuBP falls. Without ATP and reduced NADP from the light-dependent stage, GP cannot be reduced to TP, so RuBP is not regenerated, while CO₂ fixation still turns the remaining RuBP into GP.'],
            ['Describe photolysis and state what happens to each product.', 'Light energy splits water into H⁺, electrons and oxygen. Electrons replace those lost from chlorophyll; H⁺ reduces NADP; oxygen diffuses out of the leaf or is used in respiration.'],
            ['Explain how C4 plants keep photosynthesising in hot, bright conditions.', 'PEP carboxylase fixes CO₂ in mesophyll cells and does not bind oxygen. CO₂ is released in bundle sheath cells, kept away from air spaces, so rubisco has a high CO₂ concentration and little oxygen to compete with.'],
        ], [
            ['Where do the two stages of photosynthesis happen?', 'Light-dependent: thylakoid membranes. Light-independent (Calvin cycle): stroma.'],
            ['What does rubisco do?', 'It catalyses the fixation of CO₂ with RuBP to form two molecules of GP.'],
            ['Products of the light-dependent stage?', 'ATP, reduced NADP and oxygen.'],
        ]),
        unit('unit_17720832944383hcj06', 14, 'homeostasis', '14. Homeostasis', `# Homeostasis

## Negative feedback
A receptor detects a change, a coordinator responds, and effectors bring the value back towards the set point.

## Excretion and the kidney
Excess amino acids are deaminated in the liver, and the amine group becomes urea.
- Ultrafiltration (glomerulus): high blood pressure forces small molecules through the capillary endothelium, basement membrane and podocytes into the Bowman's capsule. Blood cells and plasma proteins stay behind.
- Selective reabsorption (proximal convoluted tubule): all glucose and amino acids and much water and salt are reabsorbed. Cells have microvilli and many mitochondria; glucose is cotransported with Na⁺.
- The loop of Henle builds a high solute concentration in the medulla, so water can leave the collecting duct by osmosis.

## Osmoregulation
Osmoreceptors in the hypothalamus detect a fall in blood water potential. The posterior pituitary releases ADH. ADH makes collecting duct cells insert aquaporins into their membranes, so more water is reabsorbed and a small volume of concentrated urine forms.

## Blood glucose
Insulin (β cells) lowers blood glucose: cells take up more glucose and the liver makes glycogen. Glucagon (α cells) raises it. Glucagon binds a receptor on liver cells and activates adenylyl cyclase, making cyclic AMP, a second messenger that starts an enzyme cascade leading to glycogen breakdown. Test strips detect glucose with glucose oxidase.

## Plants
Abscisic acid (ABA) closes stomata in drought by making guard cells lose ions and water.`, [
            ['A person is dehydrated. Describe how their body reduces water loss in urine.', 'Osmoreceptors in the hypothalamus detect the lower water potential. The posterior pituitary releases more ADH. ADH causes aquaporins to be inserted into collecting duct cell membranes, so more water is reabsorbed by osmosis and less, more concentrated urine is produced.'],
            ['Explain why glucose appears in the urine of a person with untreated diabetes.', 'Blood glucose is so high that more glucose is filtered than the carrier proteins in the proximal convoluted tubule can reabsorb. The carriers are saturated, so the excess stays in the filtrate.'],
            ['Explain the role of cyclic AMP in the action of glucagon.', 'Glucagon binds a receptor on the liver cell surface, activating adenylyl cyclase, which converts ATP to cyclic AMP. Cyclic AMP activates a cascade of enzymes that breaks glycogen down to glucose, amplifying the signal.'],
            ['Name two components of blood that are not filtered into the Bowman\'s capsule and explain why.', 'Red blood cells and plasma proteins. They are too large to pass through the basement membrane, which acts as the filter.'],
        ], [
            ['What is negative feedback?', 'A change from the set point triggers a response that reverses the change.'],
            ['Where and how is urea made?', 'In the liver, by deamination of excess amino acids.'],
            ['What does abscisic acid do to stomata?', 'It causes guard cells to lose water, closing the stomata and reducing water loss.'],
        ]),
        unit('unit_1772083300732o2xn3k', 15, 'coordination', '15. Control and coordination', `# Control and coordination

## Nerve impulses
- Resting potential, about −70 mV: the Na⁺/K⁺ pump moves 3 Na⁺ out and 2 K⁺ in, and the membrane is more permeable to K⁺, which leaks out.
- Action potential: voltage-gated Na⁺ channels open, Na⁺ floods in and the inside becomes positive (depolarisation). Then Na⁺ channels close and K⁺ channels open, so K⁺ leaves (repolarisation), briefly overshooting (hyperpolarisation).
- Refractory period: a short time when another action potential cannot start. It makes impulses discrete and one-way.
- Myelin insulates the axon, so action potentials jump between nodes of Ranvier (saltatory conduction), which is much faster.

## Cholinergic synapses
An action potential opens Ca²⁺ channels in the presynaptic knob. Ca²⁺ enters, vesicles fuse with the membrane and release acetylcholine, which diffuses across and binds receptors on the postsynaptic membrane, opening Na⁺ channels. Acetylcholinesterase breaks acetylcholine down.

## Muscle contraction
An impulse releases Ca²⁺ from the sarcoplasmic reticulum. Ca²⁺ binds troponin, which moves tropomyosin off the binding sites on actin. Myosin heads bind actin, pull (power stroke), and use ATP to detach and re-cock. The filaments slide past each other.

## Plant control
- Auxin makes cells elongate by stimulating proton pumps that acidify the cell wall (acid growth).
- Gibberellin in germinating seeds switches on the gene for amylase, which breaks starch down to maltose for the embryo.
- The Venus fly trap closes by fast electrical signals when its hairs are touched twice.`, [
            ['Explain why impulses travel faster along myelinated neurones.', 'Myelin insulates the axon, so depolarisation can only happen at the nodes of Ranvier. The action potential jumps from node to node (saltatory conduction) instead of travelling along the whole membrane.'],
            ['Explain why impulses only cross a synapse in one direction.', 'Vesicles of neurotransmitter are only in the presynaptic knob, and receptors are only on the postsynaptic membrane.'],
            ['Explain the role of calcium ions in muscle contraction.', 'Ca²⁺ released from the sarcoplasmic reticulum binds to troponin. This moves tropomyosin away from the myosin-binding sites on actin, so myosin heads can bind and the filaments slide.'],
            ['Describe the role of gibberellin in the germination of a cereal seed.', 'Gibberellin is released when the seed absorbs water. It causes the aleurone layer to make amylase, which breaks starch in the endosperm into maltose, giving the embryo sugar for respiration and growth.'],
        ], [
            ['Typical resting potential of a neurone?', 'About −70 mV, inside negative relative to outside.'],
            ['Why is the refractory period important?', 'It makes action potentials separate and ensures they travel in one direction only.'],
            ['What does acetylcholinesterase do?', 'It breaks down acetylcholine in the synaptic cleft so the signal stops and the transmitter can be recycled.'],
        ]),
        unit('unit_1772083304907c0grxe', 16, 'inheritance', '16. Inheritance', `# Inheritance

## Meiosis and variation
Meiosis halves the chromosome number. Variation comes from crossing over between homologous chromosomes in prophase I, independent assortment of homologous pairs in metaphase I (and of chromatids in metaphase II), and random fertilisation.

## Crosses
- Monohybrid: Aa × Aa gives 3 : 1.
- Dihybrid: AaBb × AaBb gives 9 : 3 : 3 : 1, if the genes are on different chromosomes.
- Codominance: both alleles are expressed, as in the ABO blood group alleles Iᴬ and Iᴮ (Iᴼ is recessive).
- Sex linkage: genes on the X chromosome, such as haemophilia. Males have one X, so one recessive allele shows.
- Autosomal linkage: genes close together on the same chromosome are inherited together unless crossing over separates them, so ratios differ from 9 : 3 : 3 : 1.
- Epistasis: one gene affects the expression of another.

## The chi-squared test
χ² = Σ (O − E)² ÷ E. Degrees of freedom = number of classes − 1. If χ² is below the critical value at p = 0.05, the difference from the expected ratio is not significant.

## Control of gene expression
In the lac operon of E. coli, a repressor protein binds the operator when lactose is absent, blocking RNA polymerase. Lactose binds the repressor and changes its shape, so it leaves the operator and the genes for lactose use are transcribed. In eukaryotes, transcription factors bind to DNA to switch genes on or off.`, [
            ['A woman who carries haemophilia (XᴴXʰ) has children with an unaffected man (XᴴY). What proportion of their sons are expected to have haemophilia?', 'Children: XᴴXᴴ, XᴴXʰ, XᴴY, XʰY. Half of the sons (XʰY) are expected to be affected, which is 25% of all children.'],
            ['Parents have blood groups A (IᴬIᴼ) and B (IᴮIᴼ). Give the possible blood groups of their children and the probability of each.', 'IᴬIᴮ (AB), IᴬIᴼ (A), IᴮIᴼ (B), IᴼIᴼ (O): each with a probability of 0.25.'],
            ['A cross gives 290 dominant and 110 recessive offspring; a 3 : 1 ratio is expected. Use the chi-squared test (critical value 3.84 at p = 0.05, 1 degree of freedom).', 'Expected: 300 and 100. χ² = 10²/300 + 10²/100 = 0.33 + 1.00 = 1.33. This is below 3.84, so the difference is not significant and the results fit a 3 : 1 ratio.'],
            ['Explain how the lac operon is switched on when lactose is present.', 'Lactose binds the repressor protein, changing its shape so it can no longer bind the operator. RNA polymerase can then bind the promoter and transcribe the structural genes, including the one for β-galactosidase.'],
        ], [
            ['Expected ratio from a dihybrid cross of two heterozygotes?', '9 : 3 : 3 : 1, if the genes are not linked.'],
            ['Three sources of genetic variation in sexual reproduction?', 'Crossing over, independent assortment, and random fertilisation.'],
            ['What is codominance?', 'Both alleles are expressed in the heterozygote, as with blood group AB.'],
        ]),
        unit('unit_1772083314574l5i8sp', 17, 'evolution', '17. Selection and evolution', `# Selection and evolution

## Variation
Continuous variation (height, mass) is controlled by many genes plus the environment and shows a range of values. Discontinuous variation (blood group) is controlled by one or a few genes and falls into distinct groups.

## Natural selection
Organisms produce more offspring than survive. Individuals with alleles that suit the environment survive and reproduce more, passing those alleles on, so allele frequencies change.
- Stabilising selection favours the average and removes extremes.
- Directional selection favours one extreme, as when bacteria become resistant to an antibiotic.
- Disruptive selection favours both extremes.

## Other changes in allele frequency
Genetic drift is a random change, strongest in small populations. The founder effect and bottlenecks leave a population with only part of the original gene pool.

## Hardy–Weinberg principle
p + q = 1 and p² + 2pq + q² = 1, where p and q are the frequencies of the dominant and recessive alleles. It applies to a large population with random mating, no selection, no mutation and no migration.

## Artificial selection and speciation
Breeders choose parents with desired traits, such as high milk yield or disease resistance. New species form when populations become reproductively isolated: geographically (allopatric speciation) or within the same area, for example by changes in behaviour or chromosome number (sympatric speciation).`, [
            ['In a population, 16% show a recessive phenotype. Use the Hardy–Weinberg equations to find the frequency of heterozygous carriers.', 'q² = 0.16, so q = 0.4 and p = 0.6. Carriers: 2pq = 2 × 0.6 × 0.4 = 0.48 (48%).'],
            ['Explain how allopatric speciation happens.', 'A geographical barrier splits a population. The two groups face different selection pressures and genetic drift, and mutations differ, so allele frequencies diverge. Eventually they cannot interbreed to produce fertile offspring, even if they meet again.'],
            ['Explain why antibiotic resistance is an example of directional selection.', 'The antibiotic kills most bacteria, but those at one extreme, with a resistance allele, survive and reproduce. The population shifts towards resistance over generations.'],
            ['Distinguish between continuous and discontinuous variation.', 'Continuous variation has a range of intermediate values, is controlled by many genes and is affected by the environment. Discontinuous variation has distinct categories and is controlled by one or a few genes.'],
        ], [
            ['The two Hardy–Weinberg equations?', 'p + q = 1 and p² + 2pq + q² = 1.'],
            ['What is genetic drift?', 'A random change in allele frequency, strongest in small populations.'],
            ['Three types of natural selection?', 'Stabilising, directional and disruptive.'],
        ]),
        unit('unit_1772083328028rroev2', 18, 'biodiversity', '18. Classification, biodiversity and conservation', `# Classification, biodiversity and conservation

## Classification
Three domains: Bacteria, Archaea and Eukarya. Eukarya contains four kingdoms: Protoctista, Fungi, Plantae and Animalia. The taxonomic ranks are domain, kingdom, phylum, class, order, family, genus, species. Viruses are not in the three domains; they are grouped by their nucleic acid (DNA or RNA, single- or double-stranded).

## Biodiversity
Biodiversity includes the range of ecosystems and habitats, the number of species and their relative abundance, and genetic diversity within species.

## Measuring it
- Random quadrats or belt transects for plants and slow-moving animals.
- Mark–release–recapture: population ≈ (number marked × number in second sample) ÷ number recaptured with a mark.
- Simpson's index of diversity: D = 1 − Σ(n/N)². Values near 1 mean high diversity.
- Spearman's rank or Pearson's correlation to test whether two variables are linked.

## Conservation
Protected areas such as national parks and marine reserves; zoos with captive breeding; botanic gardens and seed banks; frozen zoos with assisted reproduction (IVF, embryo transfer, surrogacy); CITES to control trade in endangered species; controlling invasive species.`, [
            ['40 beetles are marked and released. Later, 50 are caught and 10 of them are marked. Estimate the population.', 'Population ≈ (40 × 50) ÷ 10 = 200 beetles.'],
            ['A site has three species with 10, 10 and 20 individuals. Calculate Simpson\'s index of diversity.', 'N = 40. Σ(n/N)² = 0.25² + 0.25² + 0.5² = 0.0625 + 0.0625 + 0.25 = 0.375. D = 1 − 0.375 = 0.625.'],
            ['List the taxonomic ranks from largest to smallest.', 'Domain, kingdom, phylum, class, order, family, genus, species.'],
            ['Explain how seed banks help conserve plant species.', 'Seeds are dried and stored cold, so they stay viable for many years. They preserve genetic diversity and can be used to grow plants for reintroduction if wild populations decline.'],
        ], [
            ['The three domains?', 'Bacteria, Archaea and Eukarya.'],
            ['What does a high Simpson\'s index mean?', 'High diversity: many species with evenly spread numbers, so the community is more stable.'],
            ['Mark–release–recapture formula?', 'Population ≈ (number marked first × number caught second) ÷ number recaptured with a mark.'],
        ]),
        unit('unit_1772083334574pp6fqm', 19, 'genetic-technology', '19. Genetic technology', `# Genetic technology

## Making recombinant DNA
- Restriction enzymes cut DNA at specific sequences, often leaving single-stranded sticky ends.
- Reverse transcriptase makes complementary DNA (cDNA) from mRNA, giving a gene without introns.
- The same restriction enzyme cuts a plasmid vector, so its sticky ends are complementary to the gene's. DNA ligase joins them.
- Marker genes, such as one for green fluorescent protein (GFP) or antibiotic resistance, show which cells took up the plasmid.
- A promoter is included so the gene is transcribed.

## PCR
The polymerase chain reaction copies DNA: denature at about 95 °C to separate strands, anneal primers at about 55–65 °C, extend at about 72 °C with Taq polymerase, which is not denatured by heat. Each cycle doubles the DNA.

## Gel electrophoresis
DNA is negatively charged, so in an electric field it moves through the gel towards the positive electrode. Shorter fragments move further. This is used in genetic fingerprinting.

## Uses
- Producing human proteins such as insulin in bacteria.
- Genetic screening and microarrays to detect alleles or study gene expression.
- Gene therapy: inserting a working allele into cells, for example using viral vectors.
- GM crops: Bt maize makes its own insecticide; herbicide-resistant soya lets farmers control weeds.
There are social and ethical questions about cost, safety, consent and access.`, [
            ['How many DNA molecules are there after 10 cycles of PCR, starting from one?', 'Each cycle doubles the DNA: 2¹⁰ = 1024 molecules.'],
            ['Explain why the same restriction enzyme is used to cut both the gene and the plasmid.', 'It leaves complementary sticky ends on both, so they can base-pair and DNA ligase can join the gene into the plasmid.'],
            ['Explain how gel electrophoresis separates DNA fragments.', 'DNA is negatively charged because of its phosphate groups, so it moves towards the positive electrode. The gel resists larger fragments more, so smaller fragments travel further in the same time.'],
            ['Explain why cDNA made from mRNA is used to produce human insulin in bacteria.', 'Bacteria cannot remove introns. mRNA has already been spliced, so cDNA made from it with reverse transcriptase has only the coding sequence.'],
        ], [
            ['Why is Taq polymerase used in PCR?', 'It comes from a thermophilic bacterium and is not denatured at the high temperatures of each cycle.'],
            ['Why use a GFP marker gene?', 'Cells that took up the plasmid glow green under UV light, so they are easy to identify.'],
            ['What is gene therapy?', 'Treating a genetic disease by inserting a working copy of the allele into the patient\'s cells.'],
        ]),
    ],
};
