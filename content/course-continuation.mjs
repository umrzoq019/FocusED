// Original FocusED teaching. Syllabus links identify scope; no publisher text or papers are reproduced.
export const COURSE_CONTINUATION_NAMESPACE = 'focused-continuation-v1';
export const COURSE_CONTINUATION_SCOPE = Object.freeze({
    checkedOn: '2026-11-04',
    coverage: 'Eight original foundation lessons: three AS Biology topics, two IGCSE science supplements, and three IB Mathematics: analysis and approaches SL topics. These are limited additions, not complete courses or official examination papers.',
    sources: [
        { key: 'as-biology', title: 'Cambridge AS & A Level Biology 9700: 2025–2027 syllabus', url: 'https://www.cambridgeinternational.org/Images/664560-2025-2027-syllabus.pdf' },
        { key: 'igcse-biology', title: 'Cambridge IGCSE Biology 0610: 2026–2028 syllabus', url: 'https://www.cambridgeinternational.org/Images/697203-2026-2028-syllabus.pdf' },
        { key: 'igcse-chemistry', title: 'Cambridge IGCSE Chemistry 0620: official syllabus and resources', url: 'https://www.cambridgeinternational.org/programmes-and-qualifications/cambridge-igcse-chemistry-0620/' },
        { key: 'ib-maths', title: 'IB Diploma Programme mathematics: official subject briefs', url: 'https://www.ibo.org/programmes/diploma-programme/curriculum/mathematics/' },
    ],
});

// Existing cloud IDs are references, never replacement rows. The import must verify their relationships first.
export const COURSE_CONTINUATION_PARENTS = Object.freeze({
    subjects: [
        { id: 'sub_1772034524775pfum2i', exam_type: 'A-level' },
        { id: 'sub_17720347881728tp5vz', exam_type: 'IGCSE' },
        { id: 'sub_1772034801236wacyec', exam_type: 'IGCSE' },
    ],
    units: [
        { id: 'unit_1772083178851osdqvm', subject_id: 'sub_1772034524775pfum2i' },
        { id: 'unit_17720831848475vysxy', subject_id: 'sub_1772034524775pfum2i' },
        { id: 'unit_1772083187738pudle8', subject_id: 'sub_1772034524775pfum2i' },
        { id: 'unit_1773397714604d2gbbb', subject_id: 'sub_17720347881728tp5vz' },
        { id: 'unit_17723792049129g401n', subject_id: 'sub_1772034801236wacyec' },
    ],
});

export const COURSE_CONTINUATION_SUBJECTS = [
    { key: 'ib-maths-aa-sl-foundations', examType: 'IB', name: 'Mathematics AA SL · Foundation lessons (3 topics)' },
];

export const COURSE_CONTINUATION_COURSES = [
    { key: 'as-biology-foundations', name: 'AS Biology 9700 · Foundations (topics 1–3 of 11)', examType: 'A-level', typeSlug: 'a-level', subjectId: 'sub_1772034524775pfum2i', source: 'as-biology', description: 'Three original AS foundation lessons covering CIE 9700 topics 1–3: cell structure, biological molecules and enzymes. AS topics 4–11, A Level topics 12–19, and practical assessment preparation are not included. This selected-topic supplement is not a complete Biology course.' },
    { key: 'igcse-biology-transport', name: 'IGCSE Biology 0610 · Cell transport supplement', examType: 'IGCSE', typeSlug: 'igcse', subjectId: 'sub_17720347881728tp5vz', source: 'igcse-biology', description: 'An original cell-transport lesson with an osmosis investigation and answered practice. A selected-topic supplement, not a complete IGCSE Biology course or replacement textbook.' },
    { key: 'igcse-chemistry-foundations', name: 'IGCSE Chemistry 0620 · Atoms and equations supplement', examType: 'IGCSE', typeSlug: 'igcse', subjectId: 'sub_1772034801236wacyec', source: 'igcse-chemistry', description: 'An original foundation lesson on atomic structure, ions, bonding and balanced equations, with worked examples and answered practice. A selected-topic supplement, not a complete IGCSE Chemistry course.' },
    { key: 'ib-maths-aa-sl-foundations', name: 'IB Mathematics AA SL · Foundation lessons (3 topics)', examType: 'IB', typeSlug: 'ib', subject: 'ib-maths-aa-sl-foundations', source: 'ib-maths', description: 'Three original foundation lessons on sequences, functions and polynomial differentiation. These selected topics introduce Mathematics: analysis and approaches SL; they are not a complete IB course, an official examination paper or a full assessment preparation programme.' },
];

const q = (question, answer) => [question, answer];
const c = (front, back) => [front, back];
export const COURSE_CONTINUATION_LESSONS = [
    {
        key: 'as-biology-cell-structure', title: 'Cell structure: microscopy, organelles and evidence',
        unitId: 'unit_1772083178851osdqvm', subjectId: 'sub_1772034524775pfum2i', source: 'as-biology',
        topics: '9700 AS topic 1: cell structure; microscopy and magnification; eukaryotes and prokaryotes.',
        body: `## Cells are systems, not lists of labels
A typical eukaryotic cell contains a nucleus and membrane-bound organelles. Its cell-surface membrane controls exchange with the surroundings. The nucleus contains DNA, and the nucleolus participates in producing ribosomal subunits. Ribosomes assemble polypeptides. Rough endoplasmic reticulum has attached ribosomes and helps process proteins that enter its membrane system; transport vesicles carry these products to the Golgi apparatus for modification and sorting. Smooth endoplasmic reticulum is associated with lipid synthesis. A cell that exports large amounts of protein may therefore have extensive rough ER and a prominent Golgi apparatus. Explain the link between a structure and a task instead of assuming that all cells contain equal numbers of every organelle.

Mitochondria support aerobic respiration and ATP production. They have an outer membrane and an inner membrane folded into cristae, surrounding a matrix. Chloroplasts contain thylakoid membranes and a stroma, and are the sites of photosynthesis in photosynthetic plant cells. Both organelles contain small circular DNA and 70S ribosomes. Most cytoplasmic ribosomes in eukaryotes are 80S. Plant cells also have cellulose cell walls, and many have a large permanent vacuole bounded by a tonoplast. A root hair cell is a plant cell but normally has no chloroplasts: avoid using one specialised cell as a universal model of all plants.

## What a microscope can establish
Magnification is image size divided by actual size, with both lengths expressed in the same units. Resolution is the ability to distinguish two nearby points as separate. Enlarging a blurred image increases magnification without creating new detail. A light microscope can show the general arrangement of cells and some larger structures; electron microscopy resolves much finer structures because its effective wavelength is much shorter. A transmission electron micrograph shows internal detail in a thin section. A scanning electron micrograph principally shows surface form. Interpret the image together with its method and scale, rather than guessing an organelle from colour added to a diagram.

## Worked example 1: units and a scale bar
An image of a cell measures 48 mm, and the actual cell length is 24 micrometres (µm). Convert the image measurement: 48 mm = 48,000 µm. Magnification = 48,000/24 = 2,000, written ×2000 with no length unit. Now suppose a printed scale bar measures 20 mm and represents 10 µm. A structure 7 mm long in that same image has actual length (7/20) × 10 = 3.5 µm. The ratio method still works when an image has been resized, provided the scale bar is resized with it.

## Worked example 2: identifying a cell from evidence
A micrograph shows a cell wall, a large vacuole and membrane-bound organelles. These observations are consistent with a plant eukaryotic cell, but could also fit a fungal cell; evidence of a cellulose wall or chloroplasts would support the plant identification. The absence of visible chloroplasts alone does not establish that it is an animal cell. A typical bacterium has a cell-surface membrane, cytoplasm, a peptidoglycan wall, 70S ribosomes and circular DNA not enclosed in a nucleus; some contain plasmids. It lacks the membrane-bound organelles seen in eukaryotes. A wall by itself therefore cannot distinguish a plant cell from a bacterium. Use several observations and state the evidence supporting each inference.

## Avoid these errors
Do not confuse a membrane with a wall, or a ribosome with a membrane-bound organelle. Viruses are acellular structures with a nucleic acid genome inside a protein capsid; some have an envelope. They are not tiny prokaryotic cells. In a drawing from a micrograph, show observed boundaries with clear lines and correct proportions; do not add structures simply because a textbook diagram contained them.`,
        questions: [
            q('A structure is 18 mm long on an image at ×3000. What is its actual length in µm?', '18 mm = 18,000 µm; 18,000/3000 = 6 µm. Divide image length by magnification.'),
            q('Why can an image enlarged on a screen still fail to show two nearby membranes separately?', 'Enlargement increases magnification, but detail below the original resolution limit remains unresolved.'),
            q('An actively protein-secreting cell has extensive rough ER. Explain this observation.', 'Ribosomes on rough ER synthesise proteins entering the secretion pathway; the ER processes/transports them towards the Golgi apparatus and secretory vesicles.'),
            q('Give two observations that distinguish a typical bacterium from a plant eukaryotic cell.', 'Bacterial DNA is not enclosed in a nucleus, and bacteria lack membrane-bound organelles such as mitochondria. A cell wall alone is insufficient evidence because both may have walls.'),
        ],
        cards: [c('Magnification equation', 'Magnification = image size / actual size, after converting to the same length unit.'), c('Resolution versus magnification', 'Resolution distinguishes close points; magnification enlarges an image. Enlargement cannot recover missing detail.'), c('Evidence of a prokaryotic cell', 'DNA not enclosed in a nucleus and no membrane-bound organelles; typical bacterial ribosomes are 70S.')],
    },
    {
        key: 'as-biology-biological-molecules', title: 'Biological molecules: structure, bonds and food-test reasoning',
        unitId: 'unit_17720831848475vysxy', subjectId: 'sub_1772034524775pfum2i', source: 'as-biology',
        topics: '9700 AS topic 2: carbohydrates, lipids, proteins and interpretation of biochemical tests.',
        body: `## Build explanations from bonds and subunits
Small molecules can join in condensation reactions, forming a bond and releasing water. Hydrolysis uses water to break a bond. Two monosaccharides can form a disaccharide through a glycosidic bond; many glucose subunits form polysaccharides. Starch and glycogen are storage molecules made from alpha-glucose. Glycogen is highly branched, giving many ends from which glucose can be released. Cellulose is made from beta-glucose with alternating orientations in a straight chain. Hydrogen bonds between parallel chains help form strong microfibrils. Link this arrangement to tensile strength in cell walls; saying simply that cellulose is 'strong' misses the molecular explanation.

A triglyceride forms from glycerol and three fatty acids, with three ester bonds. Lipids are not polymers of repeating identical monomers in the same sense as starch. Unsaturated fatty acids have one or more carbon–carbon double bonds. A phospholipid has two fatty acid tails and a phosphate-containing head. Its hydrophilic head and hydrophobic tails explain why phospholipids form bilayers in water. Structure predicts behaviour: it is not enough to memorise that a phospholipid 'makes membranes'.

Proteins contain amino acids joined by peptide bonds. Primary structure is the amino acid sequence. Secondary structures, including alpha-helices and beta-pleated sheets, involve hydrogen bonding in the polypeptide backbone. Tertiary structure is the overall three-dimensional fold of one polypeptide, stabilised by interactions among side chains, including disulfide bonds in some proteins. Quaternary structure concerns the association of more than one polypeptide subunit. A change in sequence can affect folding and function, but not every substitution has the same effect. Fibrous collagen and globular haemoglobin illustrate how different shapes support different tasks.

## Tests provide conditional evidence
For a reducing sugar test, add Benedict's reagent and heat in a suitable hot-water bath. A positive result may progress from green through yellow/orange to a brick-red precipitate as reducing sugar concentration increases under comparable conditions. Iodine changes from orange-brown to blue-black with starch. In the Biuret test, a purple/lilac result indicates peptide bonds in proteins or sufficiently long peptides. For an emulsion test, dissolve the sample in ethanol and then add water: a cloudy white emulsion supports the presence of lipid. Follow supervised laboratory procedures; ethanol is flammable and must be kept away from flames.

## Worked example 1: interpreting before and after hydrolysis
A sample is negative with Benedict's reagent before acid hydrolysis but positive after hydrolysis and neutralisation. The result supports the presence of a non-reducing carbohydrate that produced reducing sugars during hydrolysis. If a non-reducing disaccharide is being investigated, sucrose is a possible identity, but the colour change alone does not uniquely identify sucrose. Neutralise after acid treatment before the Benedict's stage, because the reagent requires alkaline conditions. Use separate aliquots when different tests would otherwise alter the same sample.

## Worked example 2: using controls and a quantitative limit
Samples A and B both turn iodine blue-black. This supports starch in both; it does not establish equal starch concentrations. Colour depends on concentration, volumes, mixing and observation conditions. A water blank should remain orange-brown, while a known starch solution supplies a positive comparison. To estimate concentration, prepare standards and use a controlled colorimetric method within its calibration range. Do not infer an exact concentration from an uncalibrated visual judgement.

## Check the level of your claim
A negative test means the target was not detected under those conditions. Very dilute samples, unsuitable preparation or faulty reagents can cause false negatives. Explain observations through chemical structure and describe controls before concluding that a molecule is absent.`,
        questions: [
            q('What bond joins two monosaccharides, and which process breaks it using water?', 'A glycosidic bond; hydrolysis breaks it using water.'),
            q('Why is cellulose suited to supporting a plant cell wall?', 'Straight beta-glucose chains align; many hydrogen bonds between chains form strong microfibrils that resist tension.'),
            q('A sample produces a purple Biuret result. What does this show, and what does it not identify?', 'It supports the presence of peptide bonds in proteins or sufficiently long peptides; it does not identify a specific protein or its concentration without calibration.'),
            q('A non-reducing sugar test becomes positive only after hydrolysis. Why neutralise before adding Benedict’s reagent?', 'Benedict’s reagent needs alkaline conditions. Residual hydrolysis acid can invalidate the test, so neutralise before the heated Benedict’s stage.'),
        ],
        cards: [c('Condensation versus hydrolysis', 'Condensation joins subunits with release of water; hydrolysis uses water to break the bond.'), c('Triglyceride structure', 'One glycerol and three fatty acids joined through three ester bonds.'), c('Primary versus tertiary protein structure', 'Primary is amino acid sequence; tertiary is the overall three-dimensional folding of one polypeptide.')],
    },
    {
        key: 'as-biology-enzymes', title: 'Enzymes: mechanism, rate data and a fair investigation',
        unitId: 'unit_1772083187738pudle8', subjectId: 'sub_1772034524775pfum2i', source: 'as-biology',
        topics: '9700 AS topic 3: enzyme action, factors affecting rate and experimental interpretation.',
        body: `## Explain a catalytic effect
Enzymes are biological catalysts. Most are proteins, and they increase reaction rate by lowering activation energy. They are not used up by the reaction and do not change the equilibrium position. A substrate binds at an active site with complementary chemical and spatial properties. In an induced-fit description, binding causes a change in conformation that supports catalysis. Products are released and the enzyme can act again. Avoid describing an enzyme as supplying the reaction with energy or as turning into a product.

Increasing substrate concentration initially raises rate because collisions with active sites become more frequent. At a fixed enzyme concentration, the rate eventually approaches a maximum because active sites are occupied for much of the time. Extra substrate then makes little difference. More enzyme can raise that maximum if sufficient substrate is available. In Michaelis–Menten behaviour, the Michaelis constant Km is the substrate concentration at half the maximum rate. A lower Km is commonly associated with higher apparent substrate affinity under comparable conditions; it is not a universal statement about every enzyme mechanism.

## Temperature, pH and inhibition
At low temperatures, slower molecular motion reduces successful collisions; the enzyme has not necessarily denatured. As temperature rises, rate often increases to an optimum under specified assay conditions. At higher temperatures, interactions maintaining the protein's fold are disrupted, changing the active site and decreasing activity. An apparent optimum depends on assay duration and conditions. Changes in pH alter charges and can disrupt binding or structure. Both excessive heat and unsuitable pH can therefore affect the active site, but describe the molecular reason rather than saying the enzyme has 'died'.

A competitive inhibitor competes for the active site. In a simple reversible model, increasing substrate concentration can overcome its effect: apparent Km increases while the same maximum rate can be approached. A pure non-competitive inhibitor reduces effective catalytic activity, decreasing the maximum rate without changing Km in that simplified model. Do not assume that every inhibitor binding away from the active site follows the pure non-competitive pattern.

## Worked example 1: rate from a curve
An oxygen-producing reaction gives 0, 14, 25 and 33 cm³ of gas at 0, 20, 40 and 60 seconds. The average rate over the first 20 seconds is 14/20 = 0.70 cm³ s⁻¹. The next interval gives (25−14)/20 = 0.55 cm³ s⁻¹. The rate is slowing, so total gas after 60 seconds divided by 60 is an overall average, not an initial rate. For a smooth graph, estimate initial rate from the gradient of a tangent at the start. Plot volume against time, choose a wide triangle on that tangent and state the gradient units.

## Worked example 2: a fair pH comparison
To investigate the effect of pH on amylase, prepare buffered reaction mixtures with equal starch and enzyme concentrations, equal total volume, and the same temperature. Equilibrate solutions before mixing and start timing consistently. Test small samples for remaining starch with iodine at regular intervals. An endpoint time of 80 s at one pH and 40 s at another gives relative rates 1/80 = 0.0125 s⁻¹ and 1/40 = 0.0250 s⁻¹. The second is twice the first if each endpoint represents the same amount of reaction. These reciprocal times are proxies, not direct mass-per-time rates.

Repeat each condition, identify anomalous results using a stated rule, and report a mean with spread. A no-enzyme or boiled-enzyme control can reveal a non-enzymatic change. Keep sampling intervals short enough for the endpoint precision required, and explain remaining uncertainty instead of reporting unjustified decimal places.`,
        questions: [
            q('An enzyme reaction produces 36 cm³ of gas in 90 s. What is the average rate, and is this necessarily the initial rate?', '36/90 = 0.40 cm³ s⁻¹. It is an average; an initial rate requires the early-time gradient or a suitably short initial interval.'),
            q('Why does more substrate eventually cease to raise rate at a fixed enzyme concentration?', 'The enzyme becomes saturated: active sites are occupied for much of the time, so turnover limits the rate.'),
            q('A common endpoint takes 50 s at pH A and 25 s at pH B. Compare reciprocal-time rates.', '1/50 = 0.020 s⁻¹ and 1/25 = 0.040 s⁻¹; B has twice the proxy rate, assuming both endpoints represent the same amount of reaction.'),
            q('Distinguish the effects of cooling an enzyme and heating it far above its optimum.', 'Cooling usually reduces collision frequency and can be reversible. Excessive heating can disrupt the protein’s fold and active site through denaturation.'),
        ],
        cards: [c('How does an enzyme speed a reaction?', 'It lowers activation energy without being consumed or shifting the equilibrium position.'), c('A fair enzyme investigation', 'Change one independent variable; control enzyme/substrate concentration, temperature, pH and total volume as appropriate; repeat and assess spread.'), c('Km in simple Michaelis–Menten kinetics', 'The substrate concentration at half the maximum rate under the stated assay conditions.')],
    },
    {
        key: 'igcse-biology-transport', title: 'Biology foundation supplement: cells, diffusion and osmosis',
        unitId: 'unit_1773397714604d2gbbb', subjectId: 'sub_17720347881728tp5vz', source: 'igcse-biology',
        topics: '0610 topics 2–3: cell structure, movement into and out of cells, and investigation skills. A supplement in the existing Book unit, not a replacement textbook.',
        body: `## Start with the boundary
Both plant and animal cells have a cell-surface membrane, cytoplasm and ribosomes. A typical eukaryotic cell also has a nucleus and mitochondria. Many plant cells have a cellulose wall and a large vacuole containing cell sap; photosynthetic cells have chloroplasts. The wall provides support, but it is the partially permeable membrane that controls much of the exchange between cell contents and the surroundings. A wall alone does not select which dissolved substances enter the cell.

Diffusion is the net movement of particles from a region of higher concentration to a region of lower concentration as a result of random motion. Particles keep moving at equilibrium; there is simply no net movement in one direction. A steeper concentration gradient, higher temperature, larger exchange surface area and shorter diffusion distance can increase the rate, when other conditions are comparable. In a small organism, a large surface-area-to-volume ratio and short distances make diffusion effective. In a larger organism, exchange and transport systems help overcome long diffusion distances.

Osmosis is the net movement of water molecules from higher water potential to lower water potential through a partially permeable membrane. For simple dilute aqueous solutions, the less concentrated solution has higher water potential when pressure effects are comparable. Use the membrane and the direction of water movement in your explanation. Solute does not 'pull' water by a conscious process, and water molecules continue to move in both directions even while there is net transfer.

## Worked example 1: a potato-cylinder investigation
A cylinder has initial mass 4.80 g and final mass 5.16 g after immersion and gentle blotting. Change = 5.16−4.80 = +0.36 g. Percentage change = (0.36/4.80) × 100 = +7.5%. The gain is consistent with net water entry by osmosis, because the surrounding solution had higher water potential than the cells under these conditions. A second cylinder changing from 5.20 g to 4.94 g has percentage change (−0.26/5.20) × 100 = −5.0%. Comparing percentage changes accounts for different starting masses better than comparing raw gains alone.

## Worked example 2: interpreting zero change
Suppose mean percentage changes are +8%, +3%, −2% and −7% at sucrose concentrations 0.00, 0.10, 0.20 and 0.30 mol dm⁻³. Plot concentration on the horizontal axis and mean percentage change on the vertical axis. The zero crossing lies between 0.10 and 0.20. Linear interpolation over that interval gives 0.10 + (3/5) × 0.10 = 0.16 mol dm⁻³. This is an estimate for the concentration giving no net mass change in the tested tissue; variation and a curved relationship limit its precision. It does not mean that no water molecules crossed the membranes.

## Connect cell behaviour to the mechanism
Water entry into a plant cell expands its contents against the cell wall and makes it turgid. The wall resists further expansion. In a sufficiently concentrated solution, a plant cell may lose water and become plasmolysed, with the cell-surface membrane pulling away from the wall. An animal cell lacks a wall and can burst after excessive water entry. Active transport differs from diffusion: it moves substances against a concentration gradient using energy from respiration and carrier proteins, as in mineral-ion uptake by root hair cells.

For a fair investigation, use similar tissue pieces from the same source, control immersion time, temperature, solution volume and blotting, and repeat each concentration. Include a wider concentration range if no zero crossing is observed. Report anomalous results and uncertainty rather than forcing every point onto a straight line.`,
        questions: [
            q('A potato piece changes from 6.00 g to 5.70 g. Calculate its percentage mass change.', '((5.70−6.00)/6.00) × 100 = −5.0%; the negative sign indicates mass loss.'),
            q('Why can water still cross a membrane when there is no net mass change?', 'Water molecules move randomly in both directions. Equal opposing rates give no net movement.'),
            q('Explain why a plant cell becomes turgid in a suitable dilute solution.', 'Water enters by osmosis from higher to lower water potential; cell contents press against the cellulose wall, which resists expansion.'),
            q('A root cell takes up ions from a lower external concentration. Why is diffusion alone insufficient?', 'The movement is against the concentration gradient. Active transport uses energy from respiration and membrane carrier proteins.'),
        ],
        cards: [c('Diffusion', 'Net particle movement from higher to lower concentration caused by random motion.'), c('Osmosis', 'Net movement of water from higher to lower water potential through a partially permeable membrane.'), c('Percentage mass change', '(Final mass − initial mass) / initial mass × 100; retain the sign.')],
    },
    {
        key: 'igcse-chemistry-atoms-equations', title: 'Chemistry foundation supplement: atoms, ions and balanced equations',
        unitId: 'unit_17723792049129g401n', subjectId: 'sub_1772034801236wacyec', source: 'igcse-chemistry',
        topics: '0620 foundations: atomic structure, isotopes, ions, bonding and chemical formulae. Selected principles only.',
        body: `## Use the two atomic numbers correctly
An atom has a small nucleus containing protons and usually neutrons, with electrons in energy levels around it. The common hydrogen-1 isotope has no neutron. Protons have relative charge +1, neutrons 0 and electrons −1. Proton number identifies an element; nucleon number is the total number of protons and neutrons. A neutral atom has equal numbers of protons and electrons. Isotopes are atoms of the same element with equal proton numbers but different neutron numbers. Ion formation changes electron count, not the identity of the nucleus.

For the first twenty elements, simple electron arrangements explain many familiar ions. Sodium has arrangement 2,8,1 and can lose one electron to form Na⁺, with 2,8. Chlorine has arrangement 2,8,7 and can gain one electron to form Cl⁻, with 2,8,8. Losing a negative electron produces a positive ion; gaining one produces a negative ion. Do not change the proton number while drawing the ion.

## Worked example 1: an isotope and an ion
An ion of the chlorine isotope with proton number 17 and nucleon number 37 has charge −1. Protons = 17; neutrons = 37−17 = 20; electrons = 17+1 = 18. Its neutron count differs from chlorine-35, which has 18 neutrons. Both are chlorine because their proton numbers match. If a hypothetical sample contains 75% chlorine-35 and 25% chlorine-37, its relative atomic mass is 0.75 × 35 + 0.25 × 37 = 35.5. This weighted mean describes that stated mixture; an individual atom does not have 35.5 nucleons.

## From particles to formulae
Ionic bonding is the electrostatic attraction between oppositely charged ions in a giant lattice. Magnesium forms Mg²⁺ and chloride is Cl⁻, so electrical neutrality requires two chloride ions for each magnesium ion: MgCl₂. Aluminium oxide contains Al³⁺ and O²⁻; the smallest neutral ratio is two aluminium ions to three oxide ions, giving Al₂O₃. State the ion charges first, find the least whole-number neutral ratio, and then check the total charge.

Covalent bonding involves shared pairs of electrons between atoms. A simple molecule can have strong covalent bonds within it but weak intermolecular forces between molecules. Melting a simple molecular substance overcomes intermolecular attractions, not all its covalent bonds. A giant covalent structure is different: many strong covalent bonds extend through the structure. Ionic solids do not normally conduct electricity because their ions are fixed in place; molten ionic compounds conduct because ions can move. Do not describe conduction in an ionic melt as the movement of free electrons.

## Worked example 2: balancing without changing a substance
Magnesium reacts with oxygen to form magnesium oxide. Start with Mg + O₂ → MgO. There are two oxygen atoms on the left but one on the right, so write 2MgO. Now there are two magnesium atoms on the right, so write 2Mg on the left: 2Mg + O₂ → 2MgO. Check each element: two Mg and two O on both sides. Coefficients change the amounts of substances; changing MgO to MgO₂ would invent a different formula. For aluminium oxide formation, 4Al + 3O₂ → 2Al₂O₃ has four Al and six O atoms on each side.

## What an equation claims
A balanced equation conserves atoms, and an ionic equation must also conserve total charge. It does not by itself give the reaction speed, yield or conditions. Use state symbols only when the physical states are known: (s), (l), (g) and (aq). Aqueous means dissolved in water, not simply 'liquid'.`,
        questions: [
            q('An Mg²⁺ ion has proton number 12 and nucleon number 24. Give its proton, neutron and electron counts.', '12 protons, 24−12 = 12 neutrons, and 12−2 = 10 electrons.'),
            q('What is the neutral formula formed by Ca²⁺ and N³⁻?', 'Ca₃N₂: three calcium ions contribute +6 and two nitride ions contribute −6.'),
            q('Balance Al + O₂ → Al₂O₃ using the smallest whole-number coefficients.', '4Al + 3O₂ → 2Al₂O₃. Each side has four aluminium atoms and six oxygen atoms.'),
            q('Why can molten sodium chloride conduct electricity while solid sodium chloride normally cannot?', 'The molten material has mobile ions that carry charge. In the solid, ions are fixed in the lattice.'),
        ],
        cards: [c('Isotopes', 'Atoms of the same element with the same proton number and different neutron numbers.'), c('Ion electron count', 'A positive ion has lost electrons; a negative ion has gained electrons. Proton number is unchanged.'), c('Balancing equations', 'Change coefficients to conserve atoms; never alter correct chemical formulae to force balance.')],
    },
    {
        key: 'ib-maths-sequences', title: 'Number and algebra foundation: sequences and sums',
        subject: 'ib-maths-aa-sl-foundations', unitName: '1 · Sequences and sums — foundation', order: 1, source: 'ib-maths',
        topics: 'Mathematics AA SL foundations in arithmetic and geometric sequences, series and modelling. This three-topic starter omits much of the full IB course.',
        body: `## Identify the rule before choosing a formula
A sequence is an ordered list of terms; a series is a sum of terms. An arithmetic sequence has constant difference d between consecutive terms. If its first term is u₁, then uₙ = u₁ + (n−1)d. The n−1 counts the steps from the first term to the nth. Its first n terms sum to Sₙ = n(u₁+uₙ)/2. This follows by writing the sum forwards and backwards: each of the n paired positions totals u₁+uₙ, so twice the sum is n(u₁+uₙ).

A geometric sequence has constant ratio r: uₙ = u₁rⁿ⁻¹. For r ≠ 1, its first n terms sum to Sₙ = u₁(1−rⁿ)/(1−r). When r = 1, all terms equal u₁ and Sₙ = nu₁. The geometric formula follows by subtracting rSₙ from Sₙ; intermediate terms cancel. Choose the formula because the data have a constant difference or ratio, not because one formula looks familiar. Ratios can be negative, giving alternating signs.

## Worked example 1: an arithmetic payment plan
A learner saves 12 currency units in week 1 and increases the weekly amount by 3 each week. Week 10 has u₁₀ = 12 + 9 × 3 = 39. Total saving over ten weeks is S₁₀ = 10(12+39)/2 = 255. This is not 10 × 39, which would incorrectly treat every week as the last week. To find when the weekly amount first exceeds 50, solve 12+3(n−1)>50. This gives n>13.666…, so the first integer week is 14. Check its neighbours: week 13 gives 48 and week 14 gives 51.

## Worked example 2: growth and timing
An account starts at 800 and grows by 4% once per year, with no payments or fees. The balance after t whole years is 800(1.04)ᵗ. After 5 years it is approximately 973.32. If instead u₁ denotes the balance at time zero, then this same value is u₆, because the sequence's first term occurs before any growth step. State the time convention before substituting. To reach at least 1000, solve 800(1.04)ᵗ ≥ 1000, giving t ≥ ln(1.25)/ln(1.04) ≈ 5.69. With annual compounding at whole-year times, the first qualifying year is 6; after 5 years the target has not yet been reached.

## Infinite geometric sums and their limit
If |r|<1, powers rⁿ tend to zero and S∞ = u₁/(1−r). For 6+3+1.5+…, r=1/2 and S∞=12. The first four terms total 11.25, leaving a tail of 0.75. This limit is a finite number even though there are infinitely many terms. If |r|≥1 and u₁ is nonzero, the series does not converge to a finite sum: a sequence of partial sums may grow without bound or oscillate. Do not use the infinite-sum formula merely because a pattern continues indefinitely.

## Evaluate the model
Constant percentage growth is a geometric model; it assumes the same multiplier applies each period. Real interest rates, population growth and prices can change. Keep full calculator precision until the final answer, state units and time origin, and distinguish an exact model result from a rounded practical prediction.`,
        questions: [
            q('An arithmetic sequence starts 7, 11, 15, …. Find u₂₀ and S₂₀.', 'd=4; u₂₀=7+19×4=83. S₂₀=20(7+83)/2=900.'),
            q('A geometric sequence has u₁=5 and r=3. Find u₄ and S₄.', 'u₄=5×3³=135. S₄=5(1−3⁴)/(1−3)=200; direct check 5+15+45+135=200.'),
            q('Find the sum to infinity of 9−3+1−1/3+….', 'r=−1/3 and |r|<1, so S∞=9/(1+1/3)=27/4=6.75.'),
            q('A value starts at 500 at time zero and falls 10% per year. What is it after 3 years?', '500(0.9)³=364.5. Use three multiplications because the given starting value is at time zero.'),
        ],
        cards: [c('Arithmetic nth term', 'uₙ=u₁+(n−1)d; constant difference d.'), c('Geometric finite sum', 'Sₙ=u₁(1−rⁿ)/(1−r) for r≠1; use nu₁ when r=1.'), c('When does a geometric sum to infinity exist?', 'For a nonzero first term, |r|<1; then S∞=u₁/(1−r).')],
    },
    {
        key: 'ib-maths-functions', title: 'Functions foundation: domain, composition and inverse',
        subject: 'ib-maths-aa-sl-foundations', unitName: '2 · Functions and inverse functions — foundation', order: 2, source: 'ib-maths',
        topics: 'Mathematics AA SL foundations in function notation, domain and range, composite and inverse functions, and quadratic representations.',
        body: `## A formula needs an allowed input set
A function assigns exactly one output to each input in its domain. Its range is the set of outputs actually produced. For f(x)=x² on all real x, the range is all y≥0. If the domain is 2≤x≤4 instead, the range is 4≤y≤16. Domain and range are part of the mathematical information, not decorations added after a calculation. A square root requires a non-negative expression under the root when working over the reals, and a denominator cannot equal zero.

For g(x)=√(x−1)/(x−3), the square root requires x≥1 and the denominator excludes x=3. Both restrictions apply. Cancelling factors in a rational formula does not restore an input excluded by the original denominator: (x²−1)/(x−1)=x+1 only for x≠1. That excluded input leaves a hole in the graph of the original function.

## Worked example 1: order and a composite domain
Let f(x)=2x−1 for all real x, and h(x)=√x for x≥0. Then (h∘f)(x)=√(2x−1), defined for x≥1/2. By contrast, (f∘h)(x)=2√x−1, defined for x≥0. At x=2 the outputs are √3 and 2√2−1 respectively, so composition is generally not commutative. In h∘f, apply f first; its output must belong to h's domain. This is a chain of operations, not multiplication of f(x) and h(x).

## Inverses reverse a one-to-one mapping
An inverse function can undo f only when each output of f comes from a unique input in the chosen domain. The function x² on all real numbers fails this condition, because 2 and −2 both map to 4. Restricting its domain to x≥0 gives a one-to-one function with inverse √x. The notation f⁻¹(x) denotes an inverse function, not the reciprocal 1/f(x). Graphs of a function and its inverse reflect in the line y=x, swapping coordinates (a,b) and (b,a).

## Worked example 2: a restriction determines the sign
Take p(x)=(x−2)²+3 with domain x≥2. Its minimum value is 3, so its range is y≥3. To invert, write y=(x−2)²+3, then x−2=√(y−3) because x≥2. Thus p⁻¹(x)=2+√(x−3), with domain x≥3 and range y≥2. Check p⁻¹(p(5))=p⁻¹(12)=5. If the original domain had been x≤2, the inverse would instead use 2−√(x−3). The domain, not a preference for a positive answer, selects the branch.

## Connect algebra and graphs
The completed-square form a(x−h)²+k shows the vertex (h,k); a positive a gives a minimum and a negative a a maximum. For y=f(x)+c the graph moves vertically by c. For y=f(x−c), it moves right by c. Verify a transformation with one known point. If (2,5) lies on y=f(x), then (5,5) lies on y=f(x−3). Graphing technology can suggest a result, but window settings can hide roots, holes and turning points. State the algebraic restriction and use the graph to check its meaning.

When reporting an inverse, include its domain, and verify a permitted input numerically. A correct formula with an invalid domain can still describe a different function.`,
        questions: [
            q('Find the real domain of √(5−x)/(x+1).', 'x≤5 and x≠−1. The numerator’s square root and denominator impose separate restrictions.'),
            q('For f(x)=3x+2 and g(x)=x², find f∘g and g∘f.', '(f∘g)(x)=3x²+2; (g∘f)(x)=(3x+2)². Both have real domain.'),
            q('Find the inverse of f(x)=4x−7 on the real numbers.', 'From y=4x−7, x=(y+7)/4; f⁻¹(x)=(x+7)/4, with real domain and range.'),
            q('Let h(x)=x²+1 with domain x≤0. Give its inverse and the inverse domain.', 'h⁻¹(x)=−√(x−1), with domain x≥1. The negative branch reflects the original non-positive inputs.'),
        ],
        cards: [c('Domain and range', 'Domain: permitted inputs. Range: outputs actually attained from those inputs.'), c('Composite function h∘f', 'Apply f first, then h; f’s output must lie in h’s domain.'), c('Inverse function restrictions', 'The original mapping must be one-to-one on its chosen domain; the inverse domain is the original range.')],
    },
    {
        key: 'ib-maths-calculus', title: 'Calculus foundation: derivative, tangent and optimisation',
        subject: 'ib-maths-aa-sl-foundations', unitName: '3 · Differentiation and optimisation — foundation', order: 3, source: 'ib-maths',
        topics: 'Mathematics AA SL foundations in derivatives of polynomial functions, tangent and normal gradients, stationary points and simple optimisation. Read the functions foundation first.',
        body: `## From an average rate to an instantaneous rate
For y=f(x), the slope between x and x+h is [f(x+h)−f(x)]/h when h≠0. This is an average rate of change over an interval. The derivative f′(x) is the limit of this expression as h approaches zero, where that limit exists. It describes the tangent gradient and instantaneous rate. Derivative units are output units divided by input units: if distance is in metres and time in seconds, its derivative has units m s⁻¹.

For f(x)=x², expand (x+h)²−x²=2xh+h². Dividing by h gives 2x+h; as h tends to zero, this tends to 2x. Thus f′(x)=2x. Do not substitute h=0 before simplifying, which would produce an undefined quotient. For polynomial terms the power rule is d(axⁿ)/dx=anxⁿ⁻¹. Differentiate a sum term by term; a constant contributes zero. The derivative is itself a function that can be evaluated at a chosen input.

## Worked example 1: a tangent and a normal
Let f(x)=x³−3x+2. Its derivative is f′(x)=3x²−3. At x=2, the curve point is (2,4) and the tangent gradient is 9. Therefore the tangent is y−4=9(x−2), or y=9x−14. A normal is perpendicular to the tangent; with tangent gradient 9, its gradient is −1/9. Its equation is y−4=−(x−2)/9. Check that both pass through (2,4) and that the finite gradients multiply to −1. A horizontal tangent has a vertical normal, so the reciprocal-gradient rule needs that special case.

## Stationary does not automatically mean a maximum
A stationary point satisfies f′(x)=0. To classify it, inspect the derivative sign before and after the point: positive to negative gives a local maximum; negative to positive gives a local minimum. No sign change can indicate a stationary point of inflection. The second derivative gives a useful sufficient test: f″(a)>0 implies a local minimum at a stationary point, and f″(a)<0 a local maximum. If f″(a)=0, this test is inconclusive; use another method.

For f(x)=x³−3x+2, stationary inputs solve 3x²−3=0, giving x=−1 and x=1. Since f″(x)=6x, x=−1 is a local maximum with value 4, while x=1 is a local minimum with value 0. They are local conclusions on the full real domain: the cubic has no global maximum or minimum there.

## Worked example 2: optimise within a physical domain
A rectangle has perimeter 40 m. Let one side be x metres; the other is 20−x, with 0<x<20. Its area is A(x)=x(20−x)=20x−x². Differentiate: A′(x)=20−2x, so the stationary input is x=10. Since A″(x)=−2<0, this is a maximum. Both sides are 10 m and maximum area is 100 m². The negative second derivative holds throughout the interval, and area approaches zero at its endpoints, confirming the global maximum in this physical domain.

In a constrained problem, state the variable, units and allowed interval before differentiating. On a closed interval, compare valid stationary points with endpoints when finding a global maximum or minimum. Finish by answering the original question: a side length of 10 m and an area of 100 m² are different quantities.`,
        questions: [
            q('Differentiate f(x)=4x³−5x²+7x−9.', 'f′(x)=12x²−10x+7. The derivative of the constant −9 is zero.'),
            q('Find the tangent to y=x²+1 at x=3.', 'Point (3,10), gradient 2×3=6; y−10=6(x−3), so y=6x−8.'),
            q('Classify the stationary point of f(x)=x²−8x+5.', 'f′=2x−8=0 gives x=4. f″=2>0, so (4,−11) is a minimum.'),
            q('A rectangle has perimeter 24 cm. Find the maximum area and its dimensions.', 'Let A=x(12−x), 0<x<12. A′=12−2x gives x=6; A″=−2<0. Dimensions 6 cm by 6 cm; maximum area 36 cm².'),
        ],
        cards: [c('Power rule', 'd(axⁿ)/dx=anxⁿ⁻¹ for polynomial terms; a constant differentiates to zero.'), c('Stationary-point classification', 'At f′=0, a derivative sign change + to − gives a local maximum; − to + gives a local minimum.'), c('Global optimisation on a closed interval', 'Compare the function at valid stationary points and at both endpoints, respecting the physical domain.')],
    },
];

export function continuationLessonText(lesson) {
    const source = COURSE_CONTINUATION_SCOPE.sources.find(row => row.key === lesson.source);
    return `# ${lesson.title}\n\nOriginal FocusED foundation lesson. ${lesson.topics}\n\n${lesson.body}\n\n## Self-checks with explained answers\n${lesson.questions.map(([question, answer], index) => `${index + 1}. ${question}\nAnswer: ${answer}`).join('\n\n')}\n\n## Next study step\nReconstruct each worked example without looking, explain why each step is valid, then attempt the checks on paper before reading their answers. Revisit one missed question after two days. This lesson covers selected foundations; use your own examination-year specification and official practice to identify further topics.\n\nSyllabus reference: [${source.title}](${source.url}). Scope reference checked ${COURSE_CONTINUATION_SCOPE.checkedOn}; the explanations and questions above are original FocusED material.`;
}
