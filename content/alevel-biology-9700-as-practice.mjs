// Cambridge International AS & A Level Biology 9700: units 4 to 11 (the rest of the AS content) were
// empty. Each gets a lesson, worked questions and flashcards. Unit names and order already follow the
// syllabus, so the pack keeps them and pins each unit to its existing position.
const unit = (id, ord, slug, name, lesson, questions, cards) => ({ id, ord, slug, name, lesson, questions, cards });

export const BIOLOGY_9700_AS_PACK = {
    subjectId: 'sub_1772034524775pfum2i',
    idPrefix: 'focused-9700as',
    summary: 'Cambridge 9700 Biology units 4 to 11 were empty. Add a lesson, worked questions and public flashcards to each, keeping the syllabus names and order.',
    units: [
        unit('unit_177208319734958l005', 4, 'membranes', '4. Cell membranes and transport', `# Cell membranes and transport

## The fluid mosaic model
A membrane is a phospholipid bilayer: hydrophilic phosphate heads face the water on each side and hydrophobic fatty acid tails face inwards. Proteins float in it ("mosaic") and the molecules move about ("fluid").
- Cholesterol sits between phospholipids, regulates fluidity and makes the membrane less permeable to ions and polar molecules.
- Glycoproteins and glycolipids act as receptors and in cell recognition.
- Channel and carrier proteins let ions and polar molecules cross.

## Ways across
- Diffusion: net movement down a concentration gradient, through the bilayer (small or non-polar molecules).
- Facilitated diffusion: down a gradient, through channel or carrier proteins. Passive.
- Active transport: against a gradient, by carrier proteins, using ATP.
- Endocytosis and exocytosis: bulk transport in vesicles, using ATP.

## Osmosis and water potential
Water potential (ψ) is the tendency of water to move out of a solution. Pure water has ψ = 0; adding solute makes ψ negative. Water moves by osmosis from higher (less negative) to lower (more negative) ψ through a partially permeable membrane. A plant cell in a solution of lower ψ loses water and can plasmolyse; an animal cell in pure water can burst.

## Surface area to volume
As a cell gets bigger, its surface area to volume ratio falls, so diffusion alone cannot supply its centre fast enough.`, [
            ['A plant cell with ψ = −400 kPa is placed in a solution with ψ = −600 kPa. Describe and explain what happens.', 'Water moves by osmosis from the cell (higher ψ) to the solution (lower ψ). The vacuole and cytoplasm shrink and, if enough water is lost, the membrane pulls away from the wall: the cell plasmolyses.'],
            ['Calculate the surface area to volume ratio of cubes with sides of 2 cm and 4 cm. What does the result show?', '2 cm: SA = 6 × 4 = 24 cm², V = 8 cm³, ratio 3 : 1. 4 cm: SA = 96 cm², V = 64 cm³, ratio 1.5 : 1. Doubling the side halves the ratio, so larger cells have relatively less surface for exchange.'],
            ['Explain the role of cholesterol in a cell membrane.', 'It fits between the phospholipid tails, regulating fluidity (restricting movement when warm, stopping tight packing when cold), and it reduces the permeability of the bilayer to ions and polar molecules.'],
            ['Give two similarities and one difference between facilitated diffusion and active transport.', 'Both use membrane proteins and both are specific to certain molecules. Facilitated diffusion is passive and goes down a concentration gradient; active transport uses ATP and can move substances against the gradient.'],
        ], [
            ['What is water potential?', 'The tendency of water to move out of a solution. Pure water has ψ = 0; solutes make it negative. Water moves from higher to lower ψ.'],
            ['Why is it called the fluid mosaic model?', 'The phospholipids and proteins move about within the layer (fluid) and the proteins are scattered through it like tiles (mosaic).'],
            ['What is endocytosis?', 'Bulk uptake of material: the membrane wraps around it and pinches off as a vesicle. It uses ATP.'],
        ]),
        unit('unit_1772083210094k5o1yb', 5, 'cell-cycle', '5. The mitotic cell cycle', `# The mitotic cell cycle

## Chromosomes
After DNA replication, a chromosome is two identical sister chromatids joined at the centromere. Telomeres are repeated sequences at the ends of chromosomes that stop genes being lost each time DNA is copied.

## The cell cycle
- Interphase: G1 (growth, protein synthesis), S (DNA replication), G2 (more growth, checks for errors).
- Mitosis: nuclear division into two genetically identical nuclei.
- Cytokinesis: the cytoplasm divides.

## Stages of mitosis
- Prophase: chromosomes condense and become visible; the nuclear envelope breaks down; the spindle forms from centrioles in animal cells.
- Metaphase: chromosomes line up on the equator, attached to spindle fibres at their centromeres.
- Anaphase: centromeres divide and the spindle fibres shorten, pulling sister chromatids to opposite poles.
- Telophase: chromatids reach the poles, nuclear envelopes re-form, chromosomes uncoil.

## Why mitosis matters
Growth, repair and replacement of cells, asexual reproduction, and clonal expansion of lymphocytes in an immune response. Stem cells can divide by mitosis and differentiate into specialised cells. Uncontrolled mitosis forms a tumour.

## Mitotic index
Mitotic index = cells in mitosis ÷ total cells counted. A high index shows rapid cell division, as in a root tip.`, [
            ['In a root tip squash, 20 of 400 cells counted are in mitosis. Calculate the mitotic index.', 'Mitotic index = 20 ÷ 400 = 0.05 (5%).'],
            ['Describe what happens during anaphase.', 'The centromeres divide, the spindle fibres shorten, and the sister chromatids are pulled apart to opposite poles of the cell, centromere first.'],
            ['Explain the role of telomeres.', 'DNA polymerase cannot copy the very end of a chromosome, so a little is lost at each replication. Telomeres are non-coding repeats that are lost instead, protecting the genes.'],
            ['A cell in G2 contains twice as much DNA as the same cell in G1. Explain why.', 'DNA is replicated during the S phase, between G1 and G2, so each chromosome now has two sister chromatids.'],
        ], [
            ['Order of the stages of mitosis?', 'Prophase, metaphase, anaphase, telophase, followed by cytokinesis.'],
            ['What is a stem cell?', 'An unspecialised cell that can divide by mitosis and differentiate into specialised cell types.'],
            ['What happens in the S phase?', 'DNA replication, so each chromosome becomes two sister chromatids.'],
        ]),
        unit('unit_1772083222901ttz0ye', 6, 'nucleic-acids', '6. Nucleic acids and protein synthesis', `# Nucleic acids and protein synthesis

## Structure
A nucleotide is a pentose sugar, a phosphate group and a nitrogenous base. DNA is two antiparallel polynucleotide strands in a double helix, held by hydrogen bonds between complementary bases: A–T (two bonds) and C–G (three bonds). Purines (A, G) have two rings; pyrimidines (C, T, U) have one. RNA is single-stranded, uses ribose, and has uracil in place of thymine.

## Semi-conservative replication
Helicase breaks the hydrogen bonds and unwinds the helix. Free nucleotides pair with each exposed strand. DNA polymerase joins them, working 5′ to 3′; on the lagging strand fragments are joined by DNA ligase. Each new molecule has one old and one new strand.

## Protein synthesis
- Transcription: RNA polymerase builds mRNA complementary to the template strand of a gene. In eukaryotes, introns are removed (splicing) and exons joined.
- Translation: at a ribosome, tRNA molecules with complementary anticodons bring specific amino acids to each mRNA codon; peptide bonds join them.
The genetic code is a triplet code, degenerate (several codons per amino acid) and non-overlapping.

## Gene mutations
- Substitution: one base replaced; may change one amino acid or none.
- Insertion or deletion: shifts the reading frame, so every later codon changes.`, [
            ['DNA from an organism contains 30% adenine. Give the percentages of the other three bases.', 'A pairs with T, so T = 30%. That leaves 40% for C and G, which pair equally: C = 20%, G = 20%.'],
            ['The template strand of DNA reads TAC GGA. Give the mRNA and the tRNA anticodons.', 'mRNA: AUG CCU. tRNA anticodons: UAC and GGA.'],
            ['Bacteria grown in ¹⁵N are moved to ¹⁴N for one generation. All the DNA has an intermediate density. Explain what this shows.', 'Each molecule contains one heavy (old) strand and one light (new) strand. This supports semi-conservative replication and rules out conservative replication, which would give separate heavy and light bands.'],
            ['Explain why deleting one base usually has a bigger effect than substituting one.', 'A deletion shifts the reading frame, so every codon after it changes and the protein is very different or truncated. A substitution changes one codon at most, and may code for the same amino acid because the code is degenerate.'],
        ], [
            ['Which bases are purines and which are pyrimidines?', 'Purines (two rings): adenine and guanine. Pyrimidines (one ring): cytosine, thymine and uracil.'],
            ['What is the difference between a codon and an anticodon?', 'A codon is a base triplet on mRNA; an anticodon is the complementary triplet on a tRNA molecule.'],
            ['What are introns?', 'Non-coding sections of a eukaryotic gene, removed from pre-mRNA by splicing before translation.'],
        ]),
        unit('unit_17720832324663vxizp', 7, 'plant-transport', '7. Transport in plants', `# Transport in plants

## Xylem
Xylem vessels are dead, hollow, lignified tubes that carry water and mineral ions up from the roots. Transpiration (loss of water vapour from the leaves, mainly through stomata) pulls water up: water molecules stick together by hydrogen bonds (cohesion) and to the vessel walls (adhesion), so a continuous column is pulled under tension. This is the cohesion–tension theory.

## Pathways through the root
Water crosses the root cortex by the apoplast pathway (through cell walls) and the symplast pathway (through cytoplasm and plasmodesmata). At the endodermis the waxy Casparian strip blocks the apoplast, so water and ions must pass through cell membranes, which control what enters the xylem.

## Phloem
Sieve tube elements, with companion cells beside them, carry assimilates such as sucrose from sources (leaves) to sinks (roots, fruits, growing points). Companion cells pump H⁺ ions out using ATP; H⁺ diffuses back in with sucrose through cotransporter proteins. Sucrose lowers the water potential in the sieve tube, water enters by osmosis, and the high hydrostatic pressure drives mass flow towards the sink.

## Xerophytes
Plants in dry places reduce water loss with thick waxy cuticles, sunken stomata, hairs and rolled leaves. These trap moist air near the stomata and reduce the water potential gradient.`, [
            ['Explain how water moves up the xylem according to the cohesion–tension theory.', 'Water evaporates from leaf cells and diffuses out through stomata. This pulls water up the xylem as a continuous column, because water molecules are held together by hydrogen bonds (cohesion) and to the xylem walls (adhesion). The column is under tension.'],
            ['Explain the function of the Casparian strip.', 'It is a waxy band in endodermal cell walls that blocks the apoplast pathway. Water and ions must cross a cell membrane into the cytoplasm, so the plant controls which ions reach the xylem.'],
            ['Describe how sucrose is loaded into phloem sieve tubes.', 'Companion cells actively pump H⁺ ions out using ATP. H⁺ diffuses back into the companion cell through a cotransporter protein, carrying sucrose with it. Sucrose then passes into the sieve tube through plasmodesmata.'],
            ['Explain how sunken stomata and hairs reduce water loss in xerophytes.', 'They trap a layer of still, humid air outside the stomata. This raises the water potential outside the leaf, reducing the gradient and so the rate of diffusion of water vapour.'],
        ], [
            ['What do xylem and phloem carry?', 'Xylem: water and mineral ions, upwards only. Phloem: assimilates such as sucrose, from source to sink in either direction.'],
            ['What is transpiration?', 'The loss of water vapour from a plant, mainly through the stomata of leaves.'],
            ['Apoplast vs symplast pathway?', 'Apoplast: through cell walls and spaces. Symplast: through the cytoplasm, from cell to cell via plasmodesmata.'],
        ]),
        unit('unit_1772083242293cmizb9', 8, 'mammal-transport', '8. Transport in mammals', `# Transport in mammals

## Tissue fluid
At the arterial end of a capillary, hydrostatic pressure is higher than the oncotic pressure from plasma proteins, so fluid is pushed out to form tissue fluid. At the venous end, hydrostatic pressure has fallen, and water returns by osmosis. Excess fluid drains into lymph vessels.

## Carrying oxygen
Haemoglobin binds up to four oxygen molecules. Its oxygen dissociation curve is S-shaped: once one oxygen binds, the shape changes and the next bind more easily.
Bohr shift: a higher carbon dioxide concentration lowers haemoglobin's affinity for oxygen, moving the curve to the right, so more oxygen is released in respiring tissues.

## Carrying carbon dioxide
In red blood cells, carbonic anhydrase catalyses CO₂ + H₂O → H₂CO₃, which dissociates into H⁺ and HCO₃⁻. H⁺ binds to haemoglobin (helping oxygen release); HCO₃⁻ diffuses into the plasma and Cl⁻ moves in to balance the charge (the chloride shift).

## The heart
The sinoatrial node (SAN) starts each beat; a wave of excitation spreads across the atria, which contract. The atrioventricular node (AVN) delays it, then passes it down the Purkyne tissue in the septum to the base of the ventricles, which contract from the bottom up. Heart rate = 60 ÷ length of one cardiac cycle in seconds.`, [
            ['Explain the Bohr shift and why it helps respiring tissues.', 'A higher CO₂ concentration lowers the pH, which lowers haemoglobin\'s affinity for oxygen. The dissociation curve shifts right, so at the same partial pressure more oxygen is released where tissues are respiring fast.'],
            ['One cardiac cycle takes 0.8 s. Calculate the heart rate.', 'Heart rate = 60 ÷ 0.8 = 75 beats per minute.'],
            ['Explain why there is a short delay at the atrioventricular node.', 'It lets the atria finish contracting and the ventricles fill completely before ventricular systole starts.'],
            ['Explain how tissue fluid forms and returns to the blood.', 'At the arterial end, hydrostatic pressure exceeds oncotic pressure, forcing fluid out through the capillary wall. At the venous end, hydrostatic pressure is lower, so water returns by osmosis down the water potential gradient set up by plasma proteins. The rest drains into lymph.'],
        ], [
            ['What does carbonic anhydrase do?', 'In red blood cells, it catalyses CO₂ + H₂O → H₂CO₃, which dissociates into H⁺ and HCO₃⁻.'],
            ['What is the role of the Purkyne tissue?', 'It carries the wave of excitation down the septum to the base of the ventricles, so they contract from the bottom up.'],
            ['Why does fetal haemoglobin have a higher affinity for oxygen?', 'So it can take oxygen from the mother\'s haemoglobin across the placenta at the same partial pressure.'],
        ]),
        unit('unit_1772083251445tvbfc7', 9, 'gas-exchange', '9. Gas exchange', `# Gas exchange

## The airways
- Trachea and bronchi: C-shaped rings of cartilage keep them open but let the oesophagus expand. Ciliated epithelium and goblet cells line them.
- Bronchioles: no cartilage; smooth muscle in the walls can contract to narrow them.
- Alveoli: walls of squamous epithelium, one cell thick, with elastic fibres.

## Keeping the airways clean
Goblet cells secrete mucus that traps dust and pathogens. Cilia beat to move the mucus up to the throat, where it is swallowed.

## Breathing
Elastic fibres stretch when the alveoli fill on inhalation and recoil on exhalation, helping push air out.

## Why the alveoli work well
The rate of diffusion is greater when the surface area is large, the distance short and the concentration gradient steep.
- Millions of alveoli give a huge surface area.
- Alveolar and capillary walls are each one cell thick.
- Ventilation brings fresh air and blood flow carries oxygen away, keeping the gradient steep.

## Tissue distribution
| Region | Cartilage | Smooth muscle | Cilia and goblet cells |
|---|---|---|---|
| Trachea | Yes | Yes | Yes |
| Bronchi | Yes | Yes | Yes |
| Bronchioles | No | Yes | Larger ones only |
| Alveoli | No | No | No |`, [
            ['Explain why the trachea has rings of cartilage, and why they are C-shaped.', 'The cartilage supports the trachea so it does not collapse when air pressure falls during inhalation. The gap at the back lets the oesophagus expand when food is swallowed.'],
            ['Describe how goblet cells and ciliated cells protect the lungs.', 'Goblet cells secrete mucus, which traps dust and pathogens. Cilia beat in waves to move the mucus up and out of the airways to the throat.'],
            ['Explain the role of elastic fibres in the alveoli.', 'They stretch as the alveoli fill with air and then recoil, helping to force air out during exhalation and stopping the alveoli from bursting.'],
            ['Explain why the bronchioles have smooth muscle but no cartilage.', 'Smooth muscle can contract or relax to change the diameter of the bronchioles and control airflow. They are small enough to stay open without cartilage.'],
        ], [
            ['What does smooth muscle in the airways do?', 'It contracts to narrow the airways and relaxes to widen them, controlling airflow.'],
            ['Why are alveolar walls made of squamous epithelium?', 'The flat, thin cells give a short diffusion distance for oxygen and carbon dioxide.'],
            ['Which part of the airways has no cartilage?', 'The bronchioles (and the alveoli).'],
        ]),
        unit('unit_1772083263687fect3c', 10, 'infectious-diseases', '10. Infectious diseases', `# Infectious diseases

## Pathogens and transmission
| Disease | Pathogen | Transmission |
|---|---|---|
| Cholera | Bacterium, Vibrio cholerae | Water or food contaminated with faeces |
| Malaria | Protoctist, Plasmodium species | Bite of an infected female Anopheles mosquito |
| Tuberculosis (TB) | Bacterium, Mycobacterium tuberculosis (and M. bovis) | Airborne droplets; M. bovis in meat and milk from infected cattle |
| HIV/AIDS | Virus, human immunodeficiency virus | Body fluids: unprotected sex, shared needles, mother to child |
| Measles | Virus, morbillivirus | Airborne droplets |

## Antibiotics
Antibiotics kill bacteria or stop them growing by targeting structures that human cells do not have. Penicillin stops the enzymes that form cross-links in the peptidoglycan cell wall, so a growing bacterium bursts by osmotic lysis. Antibiotics do not work on viruses, which have no cell wall and use the host cell's machinery.

## Resistance
A random mutation can make a bacterium resistant. When the antibiotic is used, susceptible bacteria die and the resistant ones survive and reproduce, so the resistance allele becomes common (natural selection). Bacteria can also pass resistance genes on plasmids.

To slow resistance: prescribe antibiotics only when needed, complete the course, avoid routine use in farming, and use narrow-spectrum drugs where possible.`, [
            ['Name the pathogen and describe how malaria and TB are transmitted.', 'Malaria: Plasmodium, a protoctist, spread by the bite of an infected female Anopheles mosquito. TB: Mycobacterium tuberculosis, a bacterium, spread in airborne droplets when an infected person coughs or sneezes.'],
            ['Explain how penicillin kills bacteria.', 'It inhibits the enzymes that build cross-links in the peptidoglycan cell wall. As the bacterium grows, its wall is weakened, water enters by osmosis and the cell bursts (osmotic lysis).'],
            ['Explain how a population of bacteria becomes resistant to an antibiotic.', 'A random mutation gives one bacterium resistance. The antibiotic kills susceptible bacteria, but the resistant one survives and reproduces, passing on the allele. Over many generations most of the population is resistant.'],
            ['Explain why antibiotics cannot treat HIV infection.', 'HIV is a virus: it has no cell wall or bacterial ribosomes for antibiotics to target, and it replicates inside host cells using the host\'s own enzymes.'],
        ], [
            ['Pathogen and transmission of cholera?', 'Vibrio cholerae, a bacterium, spread in water or food contaminated with faeces.'],
            ['Pathogen and transmission of measles?', 'Morbillivirus, spread in airborne droplets.'],
            ['Give two ways to reduce antibiotic resistance.', 'Use antibiotics only when needed and complete the course; limit routine use in farming.'],
        ]),
        unit('unit_17720832676285m17n3', 11, 'immunity', '11. Immunity', `# Immunity

## Phagocytes
Neutrophils and macrophages engulf pathogens by phagocytosis and digest them with enzymes from lysosomes. Macrophages also present antigens to lymphocytes.

## Lymphocytes
- B lymphocytes: when one meets its matching antigen, it divides by mitosis (clonal expansion) into plasma cells, which secrete antibodies, and memory cells.
- T lymphocytes: T helper cells release cytokines that stimulate B cells and phagocytes; T killer cells destroy infected body cells.

## Antibodies
Each antibody is two heavy and two light polypeptide chains joined by disulfide bonds. The variable regions form two antigen-binding sites with a shape complementary to one antigen. Antibodies neutralise toxins, agglutinate pathogens and mark them for phagocytes.

## Primary and secondary responses
The first time an antigen is met, the response is slow and small. Memory cells remain, so a second exposure produces a faster, larger response, often before symptoms appear.

## Types of immunity
- Active: the body makes its own antibodies and memory cells. Natural (infection) or artificial (vaccination). Long lasting.
- Passive: antibodies are given. Natural (across the placenta, in breast milk) or artificial (injected antibodies). Short lived, with no memory cells.

## Autoimmune disease and monoclonal antibodies
In myasthenia gravis, antibodies block acetylcholine receptors at neuromuscular junctions, causing muscle weakness. Monoclonal antibodies, made by one clone of cells, are used in diagnosis and treatment.`, [
            ['Compare the primary and secondary immune responses.', 'The primary response is slow and produces fewer antibodies because few lymphocytes match the antigen. Memory cells remain afterwards, so the secondary response is faster, larger and lasts longer.'],
            ['Distinguish between active and passive immunity, with one example of each.', 'Active: the body makes its own antibodies and memory cells, as after vaccination. Passive: ready-made antibodies are received, as a baby gets them across the placenta. Passive immunity is immediate but short-lived.'],
            ['Describe the structure of an antibody.', 'Two heavy and two light polypeptide chains held by disulfide bonds in a Y shape. The tips of the arms are variable regions that form two identical antigen-binding sites; the rest is the constant region.'],
            ['Explain the role of T helper cells.', 'They recognise antigens presented by other cells and release cytokines. These stimulate matching B cells to divide into plasma cells and memory cells, and activate T killer cells and macrophages.'],
        ], [
            ['What does a plasma cell do?', 'It secretes large amounts of one specific antibody.'],
            ['Why do memory cells give long-term immunity?', 'They stay in the blood for years and divide quickly on a second exposure, giving a fast, large response.'],
            ['What happens in myasthenia gravis?', 'Antibodies block acetylcholine receptors at neuromuscular junctions, so muscles are weak and tire quickly.'],
        ]),
    ],
};
