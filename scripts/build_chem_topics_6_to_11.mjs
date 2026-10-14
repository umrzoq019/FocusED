// Topics 6-11 for A-Level Chemistry (CIE 9701 / AQA)
// 60 Flashcards + 120 Exam-Style Questions

export const part2Flashcards = [
  // ==========================================
  // TOPIC 6: EQUILIBRIA (unit_alc_equilibria)
  // ==========================================
  {
    id: "fc_alc_eq_01",
    unitId: "unit_alc_equilibria",
    subjectId: "sub_alevel_chem",
    front: "State Le Chatelier's Principle.",
    back: "If a system at dynamic equilibrium is subjected to a change in conditions (concentration, temperature, pressure), the position of equilibrium moves in such a direction as to counteract and minimise that change."
  },
  {
    id: "fc_alc_eq_02",
    unitId: "unit_alc_equilibria",
    subjectId: "sub_alevel_chem",
    front: "Write the general expression for Kc for: aA + bB <=> cC + dD.",
    back: "Kc = ([C]^c [D]^d) / ([A]^a [B]^b). Units are derived by substituting mol dm-3 into each term."
  },
  {
    id: "fc_alc_eq_03",
    unitId: "unit_alc_equilibria",
    subjectId: "sub_alevel_chem",
    front: "What is the only factor that alters the numerical value of an equilibrium constant (Kc or Kp)?",
    back: "Temperature. Changes in concentration, pressure, and the addition of a catalyst do NOT change the numerical value of Kc or Kp."
  },
  {
    id: "fc_alc_eq_04",
    unitId: "unit_alc_equilibria",
    subjectId: "sub_alevel_chem",
    front: "How does increasing temperature affect Kc for an exothermic reaction versus an endothermic reaction?",
    back: "Exothermic (ΔH < 0): Equilibrium shifts left (endothermic direction) to absorb heat; Kc decreases. Endothermic (ΔH > 0): Equilibrium shifts right; Kc increases."
  },
  {
    id: "fc_alc_eq_05",
    unitId: "unit_alc_equilibria",
    subjectId: "sub_alevel_chem",
    front: "Define partial pressure (pA) in terms of mole fraction (xA).",
    back: "pA = xA x P_total, where mole fraction xA = (moles of A) / (total moles of all gases in mixture)."
  },
  {
    id: "fc_alc_eq_06",
    unitId: "unit_alc_equilibria",
    subjectId: "sub_alevel_chem",
    front: "What effect does adding a catalyst have on the position of equilibrium and the value of Kc?",
    back: "No effect on either. A catalyst increases the rate of both forward and reverse reactions equally by providing an alternative pathway with lower activation energy, reaching equilibrium faster."
  },
  {
    id: "fc_alc_eq_07",
    unitId: "unit_alc_equilibria",
    subjectId: "sub_alevel_chem",
    front: "State the optimal industrial conditions used for the Haber process: N2(g) + 3H2(g) <=> 2NH3(g) (ΔH = -92 kJ mol-1).",
    back: "Pressure: 150-200 atm. Temperature: 400-450 °C (compromise between rate and yield). Catalyst: finely divided iron."
  },
  {
    id: "fc_alc_eq_08",
    unitId: "unit_alc_equilibria",
    subjectId: "sub_alevel_chem",
    front: "Define Bronsted-Lowry acid and base.",
    back: "Acid: A species that donates a proton (H+ donor). Base: A species that accepts a proton (H+ acceptor)."
  },
  {
    id: "fc_alc_eq_09",
    unitId: "unit_alc_equilibria",
    subjectId: "sub_alevel_chem",
    front: "Define pH and write the equation for calculating pH.",
    back: "pH = -log10[H+(aq)], where [H+] is the hydrogen ion concentration in mol dm-3."
  },
  {
    id: "fc_alc_eq_10",
    unitId: "unit_alc_equilibria",
    subjectId: "sub_alevel_chem",
    front: "What is a buffer solution?",
    back: "A solution that resists changes in pH when small amounts of an acid or alkali are added. Made of a weak acid and its conjugate base (e.g. CH3COOH / CH3COONa) or a weak base and its conjugate acid."
  },

  // ==========================================
  // TOPIC 7: REACTION KINETICS (unit_alc_kinetics)
  // ==========================================
  {
    id: "fc_alc_kin_01",
    unitId: "unit_alc_kinetics",
    subjectId: "sub_alevel_chem",
    front: "Define rate of reaction.",
    back: "The change in concentration of a reactant or product per unit time: Rate = -d[reactant]/dt = +d[product]/dt (mol dm-3 s-1)."
  },
  {
    id: "fc_alc_kin_02",
    unitId: "unit_alc_kinetics",
    subjectId: "sub_alevel_chem",
    front: "Define order of reaction with respect to a reactant.",
    back: "The power to which the concentration of that reactant is raised in the experimentally determined rate equation."
  },
  {
    id: "fc_alc_kin_03",
    unitId: "unit_alc_kinetics",
    subjectId: "sub_alevel_chem",
    front: "What is the characteristic feature of half-life (t1/2) for a first-order reaction?",
    back: "The half-life is constant and independent of the initial concentration: t1/2 = ln(2) / k = 0.693 / k."
  },
  {
    id: "fc_alc_kin_04",
    unitId: "unit_alc_kinetics",
    subjectId: "sub_alevel_chem",
    front: "Define activation energy (Ea).",
    back: "The minimum kinetic energy that colliding particles must possess for a collision to result in a chemical reaction."
  },
  {
    id: "fc_alc_kin_05",
    unitId: "unit_alc_kinetics",
    subjectId: "sub_alevel_chem",
    front: "State the Arrhenius equation in logarithmic form.",
    back: "ln(k) = ln(A) - (Ea / RT). A plot of ln(k) vs 1/T yields a straight line with gradient = -Ea / R and y-intercept = ln(A)."
  },
  {
    id: "fc_alc_kin_06",
    unitId: "unit_alc_kinetics",
    subjectId: "sub_alevel_chem",
    front: "How does a catalyst increase reaction rate in terms of the Maxwell-Boltzmann distribution?",
    back: "A catalyst provides an alternative pathway with lower activation energy (Ecat < Ea). A significantly larger fraction of molecules have kinetic energy >= Ecat, resulting in a higher frequency of successful collisions."
  },
  {
    id: "fc_alc_kin_07",
    unitId: "unit_alc_kinetics",
    subjectId: "sub_alevel_chem",
    front: "Define rate-determining step (RDS).",
    back: "The slowest step in a multi-step reaction mechanism, which governs the overall rate of the reaction."
  },
  {
    id: "fc_alc_kin_08",
    unitId: "unit_alc_kinetics",
    subjectId: "sub_alevel_chem",
    front: "Distinguish between homogeneous and heterogeneous catalysts.",
    back: "Homogeneous: Catalyst is in the same physical state/phase as the reactants (e.g. Fe2+(aq) in S2O8 2- + I-). Heterogeneous: Catalyst is in a different phase from the reactants (e.g. solid Fe in gaseous Haber process)."
  },
  {
    id: "fc_alc_kin_09",
    unitId: "unit_alc_kinetics",
    subjectId: "sub_alevel_chem",
    front: "What are the units of the rate constant k for a: (i) 1st order reaction, (ii) 2nd order reaction?",
    back: "(i) 1st order: s-1. (ii) 2nd order: dm3 mol-1 s-1. (General formula: (mol dm-3)^(1-overall order) s-1)."
  },
  {
    id: "fc_alc_kin_10",
    unitId: "unit_alc_kinetics",
    subjectId: "sub_alevel_chem",
    front: "Why does an increase in temperature of just 10 °C approximately double the rate of many reactions?",
    back: "The Maxwell-Boltzmann distribution shifts to the right and flattens; the area under the curve representing molecules with energy >= Ea increases exponentially, vastly increasing the number of successful collisions per second."
  },

  // ==========================================
  // TOPIC 8: PERIODICITY & GROUP CHEMISTRY (unit_alc_periodicity)
  // ==========================================
  {
    id: "fc_alc_per_01",
    unitId: "unit_alc_periodicity",
    subjectId: "sub_alevel_chem",
    front: "Describe the trend in atomic radius across Period 3 (Na to Cl).",
    back: "Atomic radius decreases across Period 3. Nuclear charge increases as protons are added, while electron shielding remains approximately constant (electrons added to same 3rd shell), pulling valence electrons closer to the nucleus."
  },
  {
    id: "fc_alc_per_02",
    unitId: "unit_alc_periodicity",
    subjectId: "sub_alevel_chem",
    front: "Explain the peak in melting point at Silicon in Period 3.",
    back: "Silicon has a giant covalent tetrahedral lattice where every Si atom is bonded to 4 neighbours by strong covalent bonds, requiring vast amounts of energy to break, unlike the simple molecular structures of P4, S8, and Cl2."
  },
  {
    id: "fc_alc_per_03",
    unitId: "unit_alc_periodicity",
    subjectId: "sub_alevel_chem",
    front: "Describe the reactivity trend of Group 2 metals with water down the group.",
    back: "Reactivity increases down Group 2 (Mg reacts slowly with cold water, rapidly with steam; Ba reacts vigorously with cold water). Ionisation energy decreases as atomic radius and shielding increase, so outer electrons are lost more easily."
  },
  {
    id: "fc_alc_per_04",
    unitId: "unit_alc_periodicity",
    subjectId: "sub_alevel_chem",
    front: "State the trends in solubility down Group 2 for: (i) hydroxides, (ii) sulfates.",
    back: "(i) Group 2 hydroxides become MORE soluble down the group (Mg(OH)2 sparingly soluble -> Ba(OH)2 strongly soluble). (ii) Group 2 sulfates become LESS soluble down the group (MgSO4 soluble -> BaSO4 insoluble white precipitate)."
  },
  {
    id: "fc_alc_per_05",
    unitId: "unit_alc_periodicity",
    subjectId: "sub_alevel_chem",
    front: "Explain the trend in oxidising power of the halogens down Group 17 (F2 to I2).",
    back: "Oxidising power decreases down Group 17. Atomic radius and shielding increase, reducing the attraction between the incoming electron and the nucleus, so halogens gain electrons less readily down the group."
  },
  {
    id: "fc_alc_per_06",
    unitId: "unit_alc_periodicity",
    subjectId: "sub_alevel_chem",
    front: "State the colors of silver halide precipitates and their solubility in aqueous ammonia.",
    back: "AgCl: White precipitate, dissolves in dilute NH3(aq). AgBr: Cream precipitate, dissolves only in concentrated NH3(aq). AgI: Yellow precipitate, insoluble in both dilute and concentrated NH3(aq)."
  },
  {
    id: "fc_alc_per_07",
    unitId: "unit_alc_periodicity",
    subjectId: "sub_alevel_chem",
    front: "What is the trend in thermal stability of Group 2 nitrates down the group?",
    back: "Thermal stability increases down the group. Cation radius increases and charge density decreases, so larger cations polarise the nitrate ion less, requiring higher temperatures to decompose."
  },
  {
    id: "fc_alc_per_08",
    unitId: "unit_alc_periodicity",
    subjectId: "sub_alevel_chem",
    front: "Write the equation for the reaction of sodium oxide and sulfur trioxide with water, giving pH of resulting solutions.",
    back: "Na2O(s) + H2O(l) -> 2NaOH(aq) (strongly alkaline, pH ~14). SO3(g) + H2O(l) -> H2SO4(aq) (strongly acidic, pH ~1)."
  },
  {
    id: "fc_alc_per_09",
    unitId: "unit_alc_periodicity",
    subjectId: "sub_alevel_chem",
    front: "Explain why aluminium oxide (Al2O3) is classified as amphoteric.",
    back: "Al2O3 reacts with both acids and bases to form salts: With acid: Al2O3 + 6HCl -> 2AlCl3 + 3H2O. With base: Al2O3 + 2NaOH + 3H2O -> 2Na[Al(OH)4]."
  },
  {
    id: "fc_alc_per_10",
    unitId: "unit_alc_periodicity",
    subjectId: "sub_alevel_chem",
    front: "Describe the reaction of solid sodium halides (NaCl, NaBr, NaI) with concentrated sulfuric acid.",
    back: "NaCl: Acid-base reaction only; produces steamy white fumes of HCl. NaBr: Redox reaction; produces brown Br2 fumes and choking SO2 gas. NaI: Strong redox; produces purple I2 vapors, yellow solid S, and rotten-egg smelling H2S gas."
  },

  // ==========================================
  // TOPIC 9: ORGANIC FUNDAMENTALS (unit_alc_organic)
  // ==========================================
  {
    id: "fc_alc_org_01",
    unitId: "unit_alc_organic",
    subjectId: "sub_alevel_chem",
    front: "Define homologous series.",
    back: "A family of organic compounds with the same functional group and general formula, where each successive member differs by a -CH2- unit, showing a graduation in physical properties and similar chemical properties."
  },
  {
    id: "fc_alc_org_02",
    unitId: "unit_alc_organic",
    subjectId: "sub_alevel_chem",
    front: "Define structural isomerism and name its three types.",
    back: "Compounds with the same molecular formula but different structural formulae. Three types: 1. Chain isomerism (different carbon skeleton). 2. Positional isomerism (functional group at different positions). 3. Functional group isomerism (different functional groups)."
  },
  {
    id: "fc_alc_org_03",
    unitId: "unit_alc_organic",
    subjectId: "sub_alevel_chem",
    front: "What conditions are necessary for a molecule to exhibit geometric (cis-trans or E/Z) isomerism?",
    back: "1. Restricted rotation, typically due to a C=C double bond or ring. 2. Each carbon atom of the double bond must be attached to two different groups."
  },
  {
    id: "fc_alc_org_04",
    unitId: "unit_alc_organic",
    subjectId: "sub_alevel_chem",
    front: "Define a chiral centre (asymmetric carbon atom).",
    back: "A carbon atom bonded to four different atoms or groups of atoms, resulting in non-superimposable mirror image enantiomers."
  },
  {
    id: "fc_alc_org_05",
    unitId: "unit_alc_organic",
    subjectId: "sub_alevel_chem",
    front: "Describe optical isomers (enantiomers) and their physical/chemical properties.",
    back: "Non-superimposable mirror image isomers that rotate the plane of plane-polarised light by equal amounts in opposite directions. They have identical physical and chemical properties except in their optical rotation and reactions with other chiral molecules."
  },
  {
    id: "fc_alc_org_06",
    unitId: "unit_alc_organic",
    subjectId: "sub_alevel_chem",
    front: "State the three steps in the free-radical substitution of alkanes with halogens.",
    back: "1. Initiation: Homolytic fission of halogen by UV light (Cl2 -> 2Cl•). 2. Propagation: Chain reaction where radicals react with stable molecules (CH4 + Cl• -> •CH3 + HCl; •CH3 + Cl2 -> CH3Cl + Cl•). 3. Termination: Two radicals combine (•CH3 + Cl• -> CH3Cl)."
  },
  {
    id: "fc_alc_org_07",
    unitId: "unit_alc_organic",
    subjectId: "sub_alevel_chem",
    front: "Define an electrophile and a nucleophile.",
    back: "Electrophile: An electron-deficient species (positive ion or partial positive molecule) that can accept an electron pair to form a covalent bond. Nucleophile: An electron-rich species (lone pair donor) that donates an electron pair to form a covalent bond."
  },
  {
    id: "fc_alc_org_08",
    unitId: "unit_alc_organic",
    subjectId: "sub_alevel_chem",
    front: "State Markovnikov's rule for electrophilic addition of hydrogen halides to unsymmetrical alkenes.",
    back: "When HX adds to an unsymmetrical alkene, the hydrogen atom adds to the carbon atom of the double bond that already has the greater number of hydrogen atoms, forming the more stable carbocation intermediate (tertiary > secondary > primary)."
  },
  {
    id: "fc_alc_org_09",
    unitId: "unit_alc_organic",
    subjectId: "sub_alevel_chem",
    front: "What is the test for unsaturation (alkene C=C bond) and its positive observation?",
    back: "Shake with bromine water (Br2(aq)) at room temperature. Positive result: Bromine water changes from orange/brown to colourless (decolourises) via electrophilic addition."
  },
  {
    id: "fc_alc_org_10",
    unitId: "unit_alc_organic",
    subjectId: "sub_alevel_chem",
    front: "State the products of hot, concentrated acidified KMnO4 oxidation of alkenes.",
    back: "=CH2 group oxidises to CO2 + H2O; =CHR group oxidises to an aldehyde and then to a carboxylic acid (-COOH); =CR2 group oxidises to a ketone (R-CO-R)."
  },

  // ==========================================
  // TOPIC 10: HALOGEN & HYDROXY COMPOUNDS (unit_alc_halogen_hydroxy)
  // ==========================================
  {
    id: "fc_alc_hal_01",
    unitId: "unit_alc_halogen_hydroxy",
    subjectId: "sub_alevel_chem",
    front: "Compare the SN1 and SN2 mechanisms for halogenoalkanes.",
    back: "SN1: Two steps via carbocation intermediate; favored by tertiary halogenoalkanes (steric hindrance and carbocation stability); first order kinetics. SN2: One concerted step via transition state with backside attack and inversion of configuration; favored by primary halogenoalkanes; second order kinetics."
  },
  {
    id: "fc_alc_hal_02",
    unitId: "unit_alc_halogen_hydroxy",
    subjectId: "sub_alevel_chem",
    front: "What is the trend in rate of hydrolysis of halogenoalkanes (R-Cl, R-Br, R-I) and why?",
    back: "Rate increases from R-Cl < R-Br < R-I. Bond enthalpy decreases down the halogens (C-F > C-Cl > C-Br > C-I), so the weaker C-I bond is broken most easily, overriding bond polarity."
  },
  {
    id: "fc_alc_hal_03",
    unitId: "unit_alc_halogen_hydroxy",
    subjectId: "sub_alevel_chem",
    front: "State the reagents and conditions for converting a bromoalkane into: (i) an alcohol, (ii) an alkene.",
    back: "(i) Hydrolysis/Substitution: Aqueous NaOH (or KOH), heat under reflux. (ii) Elimination: Ethanolic NaOH (or KOH), heat under reflux."
  },
  {
    id: "fc_alc_hal_04",
    unitId: "unit_alc_halogen_hydroxy",
    subjectId: "sub_alevel_chem",
    front: "How do you test for the halogen in a halogenoalkane?",
    back: "Warm the halogenoalkane with aqueous NaOH to hydrolyse it, acidify with dilute HNO3 (to neutralise excess NaOH), then add aqueous AgNO3. Cl- gives white precipitate, Br- cream, I- yellow."
  },
  {
    id: "fc_alc_hal_05",
    unitId: "unit_alc_halogen_hydroxy",
    subjectId: "sub_alevel_chem",
    front: "State the reagents and observations for distinguishing primary, secondary, and tertiary alcohols using acidified potassium dichromate(VI).",
    back: "Reagent: K2Cr2O7 / H2SO4, heat. 1° alcohol oxidises to aldehyde then carboxylic acid (orange to green). 2° alcohol oxidises to ketone (orange to green). 3° alcohol does not oxidise (remains orange)."
  },
  {
    id: "fc_alc_hal_06",
    unitId: "unit_alc_halogen_hydroxy",
    subjectId: "sub_alevel_chem",
    front: "How do you test for an alcohol using sodium metal?",
    back: "Add a small piece of sodium to anhydrous alcohol. Effervescence of hydrogen gas (H2) is observed, and sodium dissolves forming a basic alkoxide: 2ROH + 2Na -> 2RONa + H2(g)."
  },
  {
    id: "fc_alc_hal_07",
    unitId: "unit_alc_halogen_hydroxy",
    subjectId: "sub_alevel_chem",
    front: "Explain why phenol is more acidic than ethanol.",
    back: "In the phenoxide ion (C6H5O-), the negative charge on the oxygen atom is delocalised into the aromatic pi system of the benzene ring, stabilising the phenoxide ion. In ethoxide (C2H5O-), the alkyl group is electron-donating, concentrating negative charge on oxygen."
  },
  {
    id: "fc_alc_hal_08",
    unitId: "unit_alc_halogen_hydroxy",
    subjectId: "sub_alevel_chem",
    front: "State the observation and equation when phenol reacts with aqueous bromine (Br2(aq)).",
    back: "Observation: Bromine water decolourises and a white precipitate of 2,4,6-tribromophenol is formed with steamy fumes of HBr: C6H5OH + 3Br2 -> C6H2Br3OH + 3HBr."
  },
  {
    id: "fc_alc_hal_09",
    unitId: "unit_alc_halogen_hydroxy",
    subjectId: "sub_alevel_chem",
    front: "What is the iodoform (tri-iodomethane) test, and which alcohols give a positive result?",
    back: "Reagents: Iodine in aqueous sodium hydroxide (I2 / NaOH), warmed. Positive result: Pale yellow precipitate of CHI3 with antiseptic smell. Given by methyl secondary alcohols (CH3-CH(OH)-R) and ethanol (CH3CH2OH)."
  },
  {
    id: "fc_alc_hal_10",
    unitId: "unit_alc_halogen_hydroxy",
    subjectId: "sub_alevel_chem",
    front: "State the reagents and conditions for the dehydration of ethanol to ethene.",
    back: "Excess concentrated sulfuric acid (conc. H2SO4) at 170 °C, OR passing ethanol vapor over heated aluminium oxide (Al2O3) catalyst at 350 °C."
  },

  // ==========================================
  // TOPIC 11: CARBONYL, ACIDS & NITROGEN (unit_alc_carbonyl_nitrogen)
  // ==========================================
  {
    id: "fc_alc_cbn_01",
    unitId: "unit_alc_carbonyl_nitrogen",
    subjectId: "sub_alevel_chem",
    front: "How do you distinguish an aldehyde from a ketone using Tollens' reagent?",
    back: "Warm with Tollens' reagent ([Ag(NH3)2]+). Aldehyde is oxidised to carboxylic acid, reducing Ag+ to metallic silver, forming a silver mirror. Ketones cannot be easily oxidised and give no reaction (remains colourless)."
  },
  {
    id: "fc_alc_cbn_02",
    unitId: "unit_alc_carbonyl_nitrogen",
    subjectId: "sub_alevel_chem",
    front: "How do you distinguish an aldehyde from a ketone using Fehling's solution?",
    back: "Warm with Fehling's solution (alkaline Cu2+ complex). Aldehydes reduce Cu2+ to Cu+ forming a red-brown precipitate of copper(I) oxide (Cu2O). Ketones give no reaction (remains blue)."
  },
  {
    id: "fc_alc_cbn_03",
    unitId: "unit_alc_carbonyl_nitrogen",
    subjectId: "sub_alevel_chem",
    front: "What is the reagent used to identify the carbonyl (C=O) functional group in aldehydes and ketones?",
    back: "2,4-dinitrophenylhydrazine (2,4-DNPH, or Brady's reagent). Forms an orange/yellow crystalline precipitate. The melting point of the purified derivative identifies the specific carbonyl compound."
  },
  {
    id: "fc_alc_cbn_04",
    unitId: "unit_alc_carbonyl_nitrogen",
    subjectId: "sub_alevel_chem",
    front: "Describe the mechanism of nucleophilic addition of HCN to an aldehyde.",
    back: "Cyanide ion (:CN-) acts as nucleophile and attacks the δ+ carbon of the polar C=O group. Pi bond electrons move to oxygen, forming a tetrahedral intermediate. The alkoxide oxygen is then protonated by HCN (or H+) to form a hydroxynitrile."
  },
  {
    id: "fc_alc_cbn_05",
    unitId: "unit_alc_carbonyl_nitrogen",
    subjectId: "sub_alevel_chem",
    front: "State the reducing agents used to reduce aldehydes/ketones to alcohols and carboxylic acids to primary alcohols.",
    back: "Aldehydes/Ketones: Sodium tetrahydridoborate (NaBH4) in aqueous ethanol. Carboxylic acids: Lithium aluminium hydride (LiAlH4) in dry ether (NaBH4 is not strong enough to reduce carboxylic acids)."
  },
  {
    id: "fc_alc_cbn_06",
    unitId: "unit_alc_carbonyl_nitrogen",
    subjectId: "sub_alevel_chem",
    front: "Explain the esterification reaction: reagents, conditions, and observation.",
    back: "Reaction of a carboxylic acid with an alcohol in the presence of concentrated sulfuric acid (conc. H2SO4) catalyst, heated under reflux. Produces an ester and water. Observation: Sweet, fruity aroma."
  },
  {
    id: "fc_alc_cbn_07",
    unitId: "unit_alc_carbonyl_nitrogen",
    subjectId: "sub_alevel_chem",
    front: "Why are acyl chlorides much more reactive towards nucleophilic substitution than carboxylic acids?",
    back: "The chlorine atom is strongly electronegative and a very good leaving group (Cl-), making the carbonyl carbon much more electron deficient (δ+) and susceptible to nucleophilic attack."
  },
  {
    id: "fc_alc_cbn_08",
    unitId: "unit_alc_carbonyl_nitrogen",
    subjectId: "sub_alevel_chem",
    front: "Explain the order of basicity: ethylamine > ammonia > phenylamine.",
    back: "Ethylamine: Alkyl group is electron-donating (+I effect), increasing electron density on nitrogen's lone pair. Ammonia: Baseline. Phenylamine: Lone pair on nitrogen is delocalised into the benzene ring, making it much less available to accept a proton."
  },
  {
    id: "fc_alc_cbn_09",
    unitId: "unit_alc_carbonyl_nitrogen",
    subjectId: "sub_alevel_chem",
    front: "What is a zwitterion and how does an amino acid exist in neutral aqueous solution?",
    back: "A dipolar ion carrying both a positive and a negative charge but zero net charge. In amino acids: the basic -NH2 group accepts a proton to become -NH3+, while the acidic -COOH group donates a proton to become -COO- (+H3N-CHR-COO-)."
  },
  {
    id: "fc_alc_cbn_10",
    unitId: "unit_alc_carbonyl_nitrogen",
    subjectId: "sub_alevel_chem",
    front: "Distinguish between addition polymerisation and condensation polymerisation.",
    back: "Addition: Monomers contain C=C double bonds that open up; polymer is the only product. Condensation: Monomers possess two reactive functional groups (e.g. -COOH, -OH, -NH2) that join together with the simultaneous elimination of a small molecule such as H2O or HCl (e.g. nylon, Terylene)."
  }
];

export const part2Questions = [
  // ==========================================
  // TOPIC 6: EQUILIBRIA (20 questions)
  // ==========================================
  {
    id: "q_alc_eq_01",
    unitId: "unit_alc_equilibria",
    subjectId: "sub_alevel_chem",
    question: "For the reaction: 2SO2(g) + O2(g) <=> 2SO3(g) (ΔH = -196 kJ mol-1), state and explain the effect on the equilibrium yield of SO3 of: (i) increasing pressure, (ii) increasing temperature. [4 marks]",
    answer: "(i) Increasing pressure: Yield of SO3 increases [1 mark]. Equilibrium shifts to the right (fewer gaseous moles, 3 moles of reactants vs 2 moles of products) to counteract the increase in pressure [1 mark].\n(ii) Increasing temperature: Yield of SO3 decreases [1 mark]. The forward reaction is exothermic, so increasing temperature shifts equilibrium in the endothermic reverse direction to absorb heat [1 mark]."
  },
  {
    id: "q_alc_eq_02",
    unitId: "unit_alc_equilibria",
    subjectId: "sub_alevel_chem",
    question: "At 500 K, a 1.00 dm^3 vessel contains 0.200 mol of NO2 and 0.800 mol of N2O4 at equilibrium: 2NO2(g) <=> N2O4(g). Calculate Kc including its units. [3 marks]",
    answer: "1. Equilibrium concentrations: [NO2] = 0.200 / 1.00 = 0.200 mol dm^-3; [N2O4] = 0.800 / 1.00 = 0.800 mol dm^-3 [1 mark].\n2. Kc = [N2O4] / [NO2]^2 = 0.800 / (0.200)^2 = 0.800 / 0.0400 = 20.0 [1 mark].\n3. Units: (mol dm^-3) / (mol dm^-3)^2 = dm^3 mol^-1 (Kc = 20.0 dm^3 mol^-1) [1 mark]."
  },
  {
    id: "q_alc_eq_03",
    unitId: "unit_alc_equilibria",
    subjectId: "sub_alevel_chem",
    question: "Calculate the pH of 0.0500 mol dm^-3 aqueous barium hydroxide (Ba(OH)2) at 298 K. (Kw = 1.00 x 10^-14 mol^2 dm^-6). [3 marks]",
    answer: "1. Ba(OH)2 fully dissociates: Ba(OH)2 -> Ba2+ + 2OH-, so [OH-] = 2 x 0.0500 = 0.100 mol dm^-3 [1 mark].\n2. [H+] = Kw / [OH-] = 1.00 x 10^-14 / 0.100 = 1.00 x 10^-13 mol dm^-3 [1 mark].\n3. pH = -log10(1.00 x 10^-13) = 13.0 [1 mark]."
  },
  {
    id: "q_alc_eq_04",
    unitId: "unit_alc_equilibria",
    subjectId: "sub_alevel_chem",
    question: "Ethanoic acid (CH3COOH) has Ka = 1.74 x 10^-5 mol dm^-3 at 298 K. Calculate the pH of a 0.150 mol dm^-3 aqueous solution of ethanoic acid. [3 marks]",
    answer: "1. For a weak acid, [H+] = √(Ka x c) [1 mark].\n2. [H+] = √(1.74 x 10^-5 x 0.150) = √(2.61 x 10^-6) = 1.616 x 10^-3 mol dm^-3 [1 mark].\n3. pH = -log10(1.616 x 10^-3) = 2.79 [1 mark]."
  },
  {
    id: "q_alc_eq_05",
    unitId: "unit_alc_equilibria",
    subjectId: "sub_alevel_chem",
    question: "Explain how a buffer solution containing ethanoic acid (CH3COOH) and sodium ethanoate (CH3COONa) resists changes in pH when small amounts of: (i) acid (H+), (ii) alkali (OH-) are added. [4 marks]",
    answer: "(i) Addition of acid (H+): Extra H+ ions react with large reservoir of ethanoate ions (CH3COO-): CH3COO- + H+ -> CH3COOH [1 mark]. The added H+ is removed, maintaining [H+] and pH almost constant [1 mark].\n(ii) Addition of alkali (OH-): Extra OH- ions react with large reservoir of undissociated ethanoic acid molecules: CH3COOH + OH- -> CH3COO- + H2O [1 mark]. The added OH- is neutralised, keeping pH almost constant [1 mark]."
  },
  {
    id: "q_alc_eq_06",
    unitId: "unit_alc_equilibria",
    subjectId: "sub_alevel_chem",
    question: "Define the term 'solubility product' (Ksp) and write an expression for Ksp of calcium phosphate, Ca3(PO4)2. [3 marks]",
    answer: "1. Definition: The equilibrium constant for the dissolution of a sparingly soluble ionic compound in water at a given temperature [2 marks].\n2. Dissociation: Ca3(PO4)2(s) <=> 3Ca2+(aq) + 2PO4 3-(aq);\nKsp = [Ca2+]^3 [PO4 3-]^2 [1 mark]."
  },
  {
    id: "q_alc_eq_07",
    unitId: "unit_alc_equilibria",
    subjectId: "sub_alevel_chem",
    question: "The Ksp of lead(II) chloride (PbCl2) is 1.70 x 10^-5 mol^3 dm^-9 at 298 K. Calculate the solubility of PbCl2 in pure water in g dm^-3. (Mr(PbCl2) = 278.2). [4 marks]",
    answer: "1. Dissociation: PbCl2 <=> Pb2+ + 2Cl-. Let solubility = s mol dm^-3. [Pb2+] = s, [Cl-] = 2s [1 mark].\n2. Ksp = s x (2s)^2 = 4s^3 = 1.70 x 10^-5 -> s^3 = 4.25 x 10^-6 [1 mark].\n3. s = (4.25 x 10^-6)^(1/3) = 0.0162 mol dm^-3 [1 mark].\n4. Solubility in g dm^-3 = s x Mr = 0.0162 x 278.2 = 4.51 g dm^-3 [1 mark]."
  },
  {
    id: "q_alc_eq_08",
    unitId: "unit_alc_equilibria",
    subjectId: "sub_alevel_chem",
    question: "Explain the common ion effect on the solubility of silver chloride (AgCl) when sodium chloride (NaCl) is added to a saturated AgCl solution. [3 marks]",
    answer: "1. Saturated solution equilibrium: AgCl(s) <=> Ag+(aq) + Cl-(aq) [1 mark].\n2. Adding NaCl introduces a high concentration of Cl- (common ion) [1 mark].\n3. By Le Chatelier's principle, the equilibrium shifts to the left, precipitating more solid AgCl and reducing the solubility of AgCl [1 mark]."
  },
  {
    id: "q_alc_eq_09",
    unitId: "unit_alc_equilibria",
    subjectId: "sub_alevel_chem",
    question: "State the relationship between Kp and Kc for a gaseous reaction. [2 marks]",
    answer: "1. Kp = Kc x (RT)^Δn [1 mark].\n2. Where Δn is the difference in moles of gas: Δn = (moles of gaseous products) - (moles of gaseous reactants) [1 mark]."
  },
  {
    id: "q_alc_eq_10",
    unitId: "unit_alc_equilibria",
    subjectId: "sub_alevel_chem",
    question: "In the Haber process, why is an extremely high pressure (e.g. 1000 atm) not used commercially despite favouring a higher equilibrium yield of NH3? [2 marks]",
    answer: "1. High pressure equipment requires thick-walled reaction vessels and robust pipes that are extremely expensive to build and maintain [1 mark].\n2. High pressures present severe safety risks of catastrophic leaks or explosions, and compression requires large amounts of electrical energy [1 mark]."
  },
  {
    id: "q_alc_eq_11",
    unitId: "unit_alc_equilibria",
    subjectId: "sub_alevel_chem",
    question: "Calculate the pH of a buffer solution containing 0.200 mol dm^-3 CH3COOH and 0.300 mol dm^-3 CH3COONa. (pKa = 4.76). [3 marks]",
    answer: "1. Use Henderson-Hasselbalch equation: pH = pKa + log10([salt] / [acid]) [1 mark].\n2. pH = 4.76 + log10(0.300 / 0.200) = 4.76 + log10(1.50) [1 mark].\n3. pH = 4.76 + 0.176 = 4.94 [1 mark]."
  },
  {
    id: "q_alc_eq_12",
    unitId: "unit_alc_equilibria",
    subjectId: "sub_alevel_chem",
    question: "Identify the conjugate acid-base pairs in the reaction: HSO4-(aq) + NH3(aq) <=> SO4 2-(aq) + NH4+(aq). [2 marks]",
    answer: "1. Pair 1: HSO4- (acid) and SO4 2- (conjugate base) [1 mark].\n2. Pair 2: NH4+ (conjugate acid) and NH3 (base) [1 mark]."
  },
  {
    id: "q_alc_eq_13",
    unitId: "unit_alc_equilibria",
    subjectId: "sub_alevel_chem",
    question: "Explain why pure water has a pH of 7.00 at 298 K, but a pH of 6.63 at 323 K (50 °C). Is water at 50 °C acidic? [3 marks]",
    answer: "1. Self-ionisation of water: H2O <=> H+ + OH- is an endothermic process (ΔH > 0) [1 mark].\n2. Increasing temperature shifts equilibrium to the right, increasing both [H+] and [OH-], so Kw increases and pH decreases [1 mark].\n3. Water at 50 °C is neutral (not acidic) because [H+] still exactly equals [OH-] [1 mark]."
  },
  {
    id: "q_alc_eq_14",
    unitId: "unit_alc_equilibria",
    subjectId: "sub_alevel_chem",
    question: "A mixture of 1.00 mol of ethanoic acid and 1.00 mol of ethanol is allowed to reach equilibrium in a 1 dm^3 vessel. At equilibrium, 0.667 mol of ethyl ethanoate is formed: CH3COOH + C2H5OH <=> CH3COOC2H5 + H2O. Calculate Kc. [3 marks]",
    answer: "1. At equilibrium: n(ester) = 0.667; n(H2O) = 0.667 [1 mark].\n2. n(acid) = 1.00 - 0.667 = 0.333; n(alcohol) = 1.00 - 0.667 = 0.333 [1 mark].\n3. Kc = (0.667 x 0.667) / (0.333 x 0.333) = (0.667 / 0.333)^2 = 2^2 = 4.00 (no units) [1 mark]."
  },
  {
    id: "q_alc_eq_15",
    unitId: "unit_alc_equilibria",
    subjectId: "sub_alevel_chem",
    question: "Explain how to choose a suitable acid-base indicator for a titration between a strong acid and a weak base. [3 marks]",
    answer: "1. The equivalence point for a strong acid / weak base titration occurs at an acidic pH (< 7, typically pH 4-6) due to hydrolysis of the conjugate acid salt [1 mark].\n2. A suitable indicator must have a pH range of color change (pKin ± 1) that falls entirely within the vertical portion of the titration curve [1 mark].\n3. Methyl orange (pH range 3.1 - 4.4) is suitable; phenolphthalein (pH 8.3 - 10.0) is not suitable [1 mark]."
  },
  {
    id: "q_alc_eq_16",
    unitId: "unit_alc_equilibria",
    subjectId: "sub_alevel_chem",
    question: "What is partition coefficient (Kpc) and what are its applications in solvent extraction? [3 marks]",
    answer: "1. Kpc is the ratio of the concentrations of a solute partitioned between two immiscible solvents at dynamic equilibrium: Kpc = [solute in organic solvent] / [solute in aqueous solvent] [2 marks].\n2. Application: Used to extract organic compounds (e.g. pharmaceuticals, caffeine) from aqueous solutions into organic solvents like ether or dichloromethane [1 mark]."
  },
  {
    id: "q_alc_eq_17",
    unitId: "unit_alc_equilibria",
    subjectId: "sub_alevel_chem",
    question: "Will a precipitate of barium sulfate form when 50.0 cm^3 of 2.0 x 10^-4 mol dm^-3 Ba(NO3)2 is mixed with 50.0 cm^3 of 4.0 x 10^-5 mol dm^-3 Na2SO4? (Ksp(BaSO4) = 1.1 x 10^-10 mol^2 dm^-6). [3 marks]",
    answer: "1. After mixing (total volume doubles): [Ba2+] = (2.0 x 10^-4)/2 = 1.0 x 10^-4 mol dm^-3; [SO4 2-] = (4.0 x 10^-5)/2 = 2.0 x 10^-5 mol dm^-3 [1 mark].\n2. Ionic product Q = [Ba2+][SO4 2-] = (1.0 x 10^-4) x (2.0 x 10^-5) = 2.0 x 10^-9 mol^2 dm^-6 [1 mark].\n3. Since Q (2.0 x 10^-9) > Ksp (1.1 x 10^-10), a precipitate of BaSO4 will form [1 mark]."
  },
  {
    id: "q_alc_eq_18",
    unitId: "unit_alc_equilibria",
    subjectId: "sub_alevel_chem",
    question: "Define dynamic equilibrium in terms of microscopic and macroscopic properties. [2 marks]",
    answer: "1. Microscopic: The forward and backward reactions are occurring simultaneously at exactly the same rate [1 mark].\n2. Macroscopic: Macroscopic properties (concentrations, color, density, pressure) remain entirely constant over time [1 mark]."
  },
  {
    id: "q_alc_eq_19",
    unitId: "unit_alc_equilibria",
    subjectId: "sub_alevel_chem",
    question: "Calculate the concentration of H+(aq) in a solution with pH = 3.45. [2 marks]",
    answer: "1. [H+] = 10^-pH [1 mark].\n2. [H+] = 10^-3.45 = 3.55 x 10^-4 mol dm^-3 [1 mark]."
  },
  {
    id: "q_alc_eq_20",
    unitId: "unit_alc_equilibria",
    subjectId: "sub_alevel_chem",
    question: "Explain why adding an inert gas (e.g. Argon) at constant volume has no effect on the position of an equilibrium. [2 marks]",
    answer: "1. Adding an inert gas at constant volume increases the total pressure, but does not alter the partial pressures or concentrations of the reacting gases [1 mark].\n2. Since the individual partial pressures remain unchanged, the value of Q remains equal to Kp and the equilibrium position does not shift [1 mark]."
  },

  // ==========================================
  // TOPIC 7: REACTION KINETICS (20 questions)
  // ==========================================
  {
    id: "q_alc_kin_01",
    unitId: "unit_alc_kinetics",
    subjectId: "sub_alevel_chem",
    question: "The following initial rate data was obtained for the reaction: 2A + B -> C.\nExp 1: [A] = 0.10, [B] = 0.10, Rate = 2.0 x 10^-3\nExp 2: [A] = 0.20, [B] = 0.10, Rate = 8.0 x 10^-3\nExp 3: [A] = 0.10, [B] = 0.20, Rate = 4.0 x 10^-3\nDeduce the rate equation and determine the rate constant k with units. [4 marks]",
    answer: "1. Comparing Exp 1 & 2: When [A] doubles (x2) while [B] is constant, Rate quadruples (x4 = 2^2) -> 2nd order with respect to A [1 mark].\n2. Comparing Exp 1 & 3: When [B] doubles (x2) while [A] is constant, Rate doubles (x2) -> 1st order with respect to B [1 mark].\n3. Rate equation: Rate = k [A]^2 [B] [1 mark].\n4. k = Rate / ([A]^2 [B]) = (2.0 x 10^-3) / ((0.10)^2 x 0.10) = (2.0 x 10^-3) / 1.0 x 10^-3 = 2.0 dm^6 mol^-2 s^-1 [1 mark]."
  },
  {
    id: "q_alc_kin_02",
    unitId: "unit_alc_kinetics",
    subjectId: "sub_alevel_chem",
    question: "A first-order decomposition reaction has a rate constant of 3.45 x 10^-4 s^-1 at 300 K. Calculate the half-life of the reaction in minutes. [2 marks]",
    answer: "1. t1/2 = ln(2) / k = 0.693 / (3.45 x 10^-4) = 2009 seconds [1 mark].\n2. In minutes: 2009 / 60 = 33.5 minutes [1 mark]."
  },
  {
    id: "q_alc_kin_03",
    unitId: "unit_alc_kinetics",
    subjectId: "sub_alevel_chem",
    question: "Explain the effect of temperature on the rate constant k using the Arrhenius equation: k = A e^(-Ea/RT). [3 marks]",
    answer: "1. As temperature T increases, the quantity (Ea / RT) decreases [1 mark].\n2. Therefore, -Ea / RT becomes less negative, so e^(-Ea/RT) increases [1 mark].\n3. Consequently, the rate constant k increases, resulting in a faster rate of reaction [1 mark]."
  },
  {
    id: "q_alc_kin_04",
    unitId: "unit_alc_kinetics",
    subjectId: "sub_alevel_chem",
    question: "The rate constant for a reaction was measured at two temperatures:\nAt 300 K, k1 = 1.50 x 10^-3 s^-1;\nAt 320 K, k2 = 6.00 x 10^-3 s^-1.\nCalculate the activation energy (Ea) in kJ mol^-1. (R = 8.314 J K-1 mol-1). [4 marks]",
    answer: "1. Use Arrhenius relation: ln(k2 / k1) = -(Ea / R) x (1/T2 - 1/T1) = (Ea / R) x [(T2 - T1) / (T1 x T2)] [1 mark].\n2. ln(6.00 x 10^-3 / 1.50 x 10^-3) = ln(4.00) = 1.3863 [1 mark].\n3. 1.3863 = (Ea / 8.314) x [(320 - 300) / (300 x 320)] = (Ea / 8.314) x (20 / 96000) = Ea x 2.506 x 10^-5 [1 mark].\n4. Ea = 1.3863 / (2.506 x 10^-5) = 55,320 J mol^-1 = 55.3 kJ mol^-1 [1 mark]."
  },
  {
    id: "q_alc_kin_05",
    unitId: "unit_alc_kinetics",
    subjectId: "sub_alevel_chem",
    question: "A proposed mechanism for the reaction 2NO + O2 -> 2NO2 is:\nStep 1 (fast equilibrium): NO + NO <=> N2O2\nStep 2 (slow): N2O2 + O2 -> 2NO2\nShow that this mechanism is consistent with the experimental rate equation Rate = k [NO]^2 [O2]. [3 marks]",
    answer: "1. The slow step governs rate: Rate = k2 [N2O2] [O2] [1 mark].\n2. From Step 1 equilibrium: Keq = [N2O2] / [NO]^2 -> [N2O2] = Keq [NO]^2 [1 mark].\n3. Substitute into rate equation: Rate = k2 Keq [NO]^2 [O2] = k [NO]^2 [O2] (where k = k2 Keq), which matches experimental rate law [1 mark]."
  },
  {
    id: "q_alc_kin_06",
    unitId: "unit_alc_kinetics",
    subjectId: "sub_alevel_chem",
    question: "Describe how you could determine the rate of reaction between marble chips (CaCO3) and hydrochloric acid (HCl) by continuous monitoring. [3 marks]",
    answer: "1. Place reaction flask on an electronic balance and measure the decrease in mass as CO2 gas escapes over time, OR collect CO2 gas in a gas syringe and record volume at regular time intervals [2 marks].\n2. Plot a graph of mass lost (or volume of gas) against time; the gradient of the tangent to the curve at any time gives the rate of reaction [1 mark]."
  },
  {
    id: "q_alc_kin_07",
    unitId: "unit_alc_kinetics",
    subjectId: "sub_alevel_chem",
    question: "Explain the role of Fe2+ or Fe3+ ions as a homogeneous catalyst in the reaction between persulfate ions and iodide ions: S2O8 2- + 2I- -> 2SO4 2- + I2. [3 marks]",
    answer: "1. Direct uncatalysed reaction is slow because both S2O8 2- and I- are negatively charged anions and repel each other (high Ea) [1 mark].\n2. Fe2+ catalyses by reducing S2O8 2- via opposite charge attraction: S2O8 2- + 2Fe2+ -> 2SO4 2- + 2Fe3+ [1 mark].\n3. In step 2, Fe3+ oxidises I- back to I2, regenerating Fe2+: 2Fe3+ + 2I- -> 2Fe2+ + I2; both steps involve attraction between oppositely charged ions with much lower Ea [1 mark]."
  },
  {
    id: "q_alc_kin_08",
    unitId: "unit_alc_kinetics",
    subjectId: "sub_alevel_chem",
    question: "State how the order of reaction can be deduced from: (i) a concentration-time graph, (ii) a rate-concentration graph. [4 marks]",
    answer: "(i) Concentration-time graph: Zero order = straight line with constant negative gradient. First order = exponential decay curve with constant half-life (t1/2). Second order = curved line with successively doubling half-lives [2 marks].\n(ii) Rate-concentration graph: Zero order = horizontal line (rate independent of conc). First order = straight line passing through origin (rate ∝ [A]). Second order = upward parabola passing through origin (rate ∝ [A]^2) [2 marks]."
  },
  {
    id: "q_alc_kin_09",
    unitId: "unit_alc_kinetics",
    subjectId: "sub_alevel_chem",
    question: "Describe the steps involved in heterogeneous catalysis, using the hydrogenation of ethene over nickel as an example. [4 marks]",
    answer: "1. Adsorption: Ethene and H2 molecules bind to active sites on the solid nickel surface, weakening the C=C π bond and H-H bond [1 mark].\n2. Reaction: H atoms migrate across the nickel surface and react with adsorbed ethene [1 mark].\n3. Formation of product: Ethane (C2H6) is formed on the catalyst surface [1 mark].\n4. Desorption: Ethane molecules detach from the nickel surface, freeing active sites for further reactants [1 mark]."
  },
  {
    id: "q_alc_kin_10",
    unitId: "unit_alc_kinetics",
    subjectId: "sub_alevel_chem",
    question: "Define the term 'reaction mechanism'. [2 marks]",
    answer: "The step-by-step sequence of elementary molecular reactions and bond-breaking / bond-forming events by which overall chemical change occurs [2 marks]."
  },
  {
    id: "q_alc_kin_11",
    unitId: "unit_alc_kinetics",
    subjectId: "sub_alevel_chem",
    question: "What is autocatalysis? Give a classic inorganic example. [3 marks]",
    answer: "1. A reaction in which one of the products acts as a catalyst for the reaction [1 mark].\n2. Example: Reaction between acidified potassium manganate(VII) and ethanedioic acid: 2MnO4- + 16H+ + 5C2O4 2- -> 2Mn2+ + 8H2O + 10CO2 [1 mark].\n3. The Mn2+ ions produced act as an autocatalyst, so rate starts slow, then speeds up dramatically as Mn2+ accumulates [1 mark]."
  },
  {
    id: "q_alc_kin_12",
    unitId: "unit_alc_kinetics",
    subjectId: "sub_alevel_chem",
    question: "In the hydrolysis of ethyl ethanoate in large excess of water, the reaction is second order overall (1st in ester, 1st in water), yet it experimentally follows pseudo-first-order kinetics. Explain why. [2 marks]",
    answer: "1. Because water is in vast excess, its concentration remains effectively constant throughout the reaction [1 mark].\n2. The rate law simplifies to Rate = k' [ester], where k' = k [H2O], giving apparent first-order kinetics [1 mark]."
  },
  {
    id: "q_alc_kin_13",
    unitId: "unit_alc_kinetics",
    subjectId: "sub_alevel_chem",
    question: "State two reasons why not all collisions between reactant molecules with sufficient kinetic energy result in a reaction. [2 marks]",
    answer: "1. Colliding particles must also collide with the correct spatial orientation (geometry) for reacting bonds to align [1 mark].\n2. Stereochemical hindrance may block access to the reactive bonding site [1 mark]."
  },
  {
    id: "q_alc_kin_14",
    unitId: "unit_alc_kinetics",
    subjectId: "sub_alevel_chem",
    question: "A graph of ln(k) against 1/T for a reaction gives a straight line with a gradient of -9.60 x 10^3 K. Calculate the activation energy of the reaction in kJ mol^-1. (R = 8.314 J K-1 mol-1). [2 marks]",
    answer: "1. Gradient = -Ea / R -> Ea = -gradient x R = -(-9.60 x 10^3) x 8.314 [1 mark].\n2. Ea = 79,814 J mol^-1 = 79.8 kJ mol^-1 [1 mark]."
  },
  {
    id: "q_alc_kin_15",
    unitId: "unit_alc_kinetics",
    subjectId: "sub_alevel_chem",
    question: "What is an intermediate in a reaction mechanism and how does it differ from a transition state? [3 marks]",
    answer: "1. An intermediate is a real chemical species with fully formed bonds that has a finite lifetime and corresponds to an energy minimum in the reaction profile [2 marks].\n2. A transition state is an unstable maximum-energy arrangement of partially formed and partially broken bonds that cannot be isolated [1 mark]."
  },
  {
    id: "q_alc_kin_16",
    unitId: "unit_alc_kinetics",
    subjectId: "sub_alevel_chem",
    question: "For a zero-order reaction A -> B with k = 0.020 mol dm^-3 s^-1, if initial [A] = 0.50 mol dm^-3, calculate the time taken for [A] to fall to 0.10 mol dm^-3. [2 marks]",
    answer: "1. For zero order: [A]t = [A]0 - kt -> kt = [A]0 - [A]t [1 mark].\n2. t = (0.50 - 0.10) / 0.020 = 0.40 / 0.020 = 20 seconds [1 mark]."
  },
  {
    id: "q_alc_kin_17",
    unitId: "unit_alc_kinetics",
    subjectId: "sub_alevel_chem",
    question: "Describe the 'iodine clock' reaction and explain how it is used to measure initial rate. [3 marks]",
    answer: "1. Persulfate oxidises iodide to iodine, which is immediately reduced back to iodide by a small, fixed amount of thiosulfate (S2O3 2-) in the presence of starch indicator [1 mark].\n2. Once all thiosulfate is consumed, free iodine forms an intense blue-black complex with starch [1 mark].\n3. The time (t) taken for the blue-black color to appear is recorded; initial rate is proportional to 1/t [1 mark]."
  },
  {
    id: "q_alc_kin_18",
    unitId: "unit_alc_kinetics",
    subjectId: "sub_alevel_chem",
    question: "Why does the rate equation for SN1 hydrolysis of (CH3)3CBr only depend on the concentration of the halogenoalkane: Rate = k [(CH3)3CBr]? [2 marks]",
    answer: "1. The rate-determining step is the slow heterolytic fission of the C-Br bond to form a carbocation intermediate: (CH3)3CBr -> (CH3)3C+ + Br- [1 mark].\n2. The nucleophile (OH- or H2O) is only involved in the subsequent fast second step, so its concentration does not appear in the rate law [1 mark]."
  },
  {
    id: "q_alc_kin_19",
    unitId: "unit_alc_kinetics",
    subjectId: "sub_alevel_chem",
    question: "Explain why catalysts can sometimes become 'poisoned' in industrial chemical processes. [2 marks]",
    answer: "1. Impurities in the feedstock (e.g. sulfur or lead compounds) bind strongly and irreversibly to active sites on the catalyst surface [1 mark].\n2. This blocks reactant molecules from adsorbing, rendering the catalyst inactive [1 mark]."
  },
  {
    id: "q_alc_kin_20",
    unitId: "unit_alc_kinetics",
    subjectId: "sub_alevel_chem",
    question: "State how the pre-exponential factor A in the Arrhenius equation is related to collision theory. [2 marks]",
    answer: "1. Factor A represents the frequency of collisions between reactant molecules [1 mark].\n2. It also incorporates a steric orientation factor (probability that collisions occur with the correct orientation) [1 mark]."
  },

  // ==========================================
  // TOPIC 8: PERIODICITY & GROUP CHEMISTRY (20 questions)
  // ==========================================
  {
    id: "q_alc_per_01",
    unitId: "unit_alc_periodicity",
    subjectId: "sub_alevel_chem",
    question: "Describe and explain the variation in the first ionisation energies across Period 3 (Na to Ar). [5 marks]",
    answer: "1. General trend: First ionisation energy increases across Period 3 [1 mark].\n2. Explanation: Nuclear charge increases as protons are added, electrons are added to the same 3rd shell with similar shielding, atomic radius decreases, and outer electrons are held more tightly [2 marks].\n3. Anomaly 1 (Mg to Al): Dip at Al because its outer electron is in a higher-energy 3p orbital shielded by 3s2 [1 mark].\n4. Anomaly 2 (P to S): Dip at S due to spin-pair repulsion between two electrons in the same 3p orbital [1 mark]."
  },
  {
    id: "q_alc_per_02",
    unitId: "unit_alc_periodicity",
    subjectId: "sub_alevel_chem",
    question: "State the reactions of magnesium and barium with cold water, writing balanced equations with state symbols and comparing their observations. [4 marks]",
    answer: "1. Magnesium: Very slow reaction with cold water: Mg(s) + 2H2O(l) -> Mg(OH)2(s) + H2(g); very few bubbles of H2 gas formed [2 marks].\n2. Barium: Vigorous effervescence with cold water: Ba(s) + 2H2O(l) -> Ba(OH)2(aq) + H2(g); metal dissolves rapidly forming a clear alkaline solution [2 marks]."
  },
  {
    id: "q_alc_per_03",
    unitId: "unit_alc_periodicity",
    subjectId: "sub_alevel_chem",
    question: "Explain the trend in thermal stability of Group 2 nitrates (Mg(NO3)2 to Ba(NO3)2). Write the equation for the thermal decomposition of calcium nitrate. [4 marks]",
    answer: "1. Thermal stability increases down the group [1 mark].\n2. Cation charge remains +2 while ionic radius increases (Mg2+ < Ca2+ < Sr2+ < Ba2+), so charge density decreases [1 mark].\n3. Smaller cations with higher charge density polarise the nitrate anion more strongly, weakening its N-O bonds and causing decomposition at lower temperatures [1 mark].\n4. Decomposition equation: 2Ca(NO3)2(s) -> 2CaO(s) + 4NO2(g) + O2(g) [1 mark]."
  },
  {
    id: "q_alc_per_04",
    unitId: "unit_alc_periodicity",
    subjectId: "sub_alevel_chem",
    question: "Describe the test to distinguish between aqueous solutions of sodium chloride, sodium bromide, and sodium iodide using silver nitrate and aqueous ammonia. [4 marks]",
    answer: "1. Add dilute nitric acid followed by aqueous silver nitrate (AgNO3(aq)) [1 mark].\n2. NaCl gives a white precipitate (AgCl) which dissolves completely in dilute aqueous ammonia [1 mark].\n3. NaBr gives a cream precipitate (AgBr) which does not dissolve in dilute ammonia, but dissolves in concentrated ammonia [1 mark].\n4. NaI gives a yellow precipitate (AgI) which is insoluble in both dilute and concentrated ammonia [1 mark]."
  },
  {
    id: "q_alc_per_05",
    unitId: "unit_alc_periodicity",
    subjectId: "sub_alevel_chem",
    question: "Explain why chlorine can displace bromine from aqueous potassium bromide, but iodine cannot displace bromine. Write the ionic equation. [3 marks]",
    answer: "1. Chlorine is a stronger oxidising agent than bromine because it has a smaller atomic radius and higher attraction for electrons [1 mark].\n2. Ionic equation: Cl2(aq) + 2Br-(aq) -> 2Cl-(aq) + Br2(aq) [1 mark].\n3. Iodine has a larger radius and is a weaker oxidising agent than bromine, so it cannot oxidise bromide ions to bromine [1 mark]."
  },
  {
    id: "q_alc_per_06",
    unitId: "unit_alc_periodicity",
    subjectId: "sub_alevel_chem",
    question: "Describe the bonding and structure of the oxides of Period 3: Na2O, SiO2, and SO3. [3 marks]",
    answer: "1. Na2O: Giant ionic lattice with strong electrostatic attractions between Na+ and O2- ions [1 mark].\n2. SiO2: Giant covalent macromolecular lattice with strong Si-O covalent bonds throughout [1 mark].\n3. SO3: Simple molecular structure with covalent S=O bonds within molecules and weak London dispersion forces between molecules [1 mark]."
  },
  {
    id: "q_alc_per_07",
    unitId: "unit_alc_periodicity",
    subjectId: "sub_alevel_chem",
    question: "Write balanced equations for the reaction of: (i) phosphorus(V) oxide with water, (ii) silicon tetrachloride with water. State approximate pH values. [4 marks]",
    answer: "(i) P4O10(s) + 6H2O(l) -> 4H3PO4(aq) [1 mark]; strongly acidic solution, pH ~1-2 [1 mark].\n(ii) SiCl4(l) + 2H2O(l) -> SiO2(s) + 4HCl(aq) [1 mark]; steamy fumes of HCl evolved, strongly acidic solution, pH ~1 [1 mark]."
  },
  {
    id: "q_alc_per_08",
    unitId: "unit_alc_periodicity",
    subjectId: "sub_alevel_chem",
    question: "Explain why carbon tetrachloride (CCl4) does not hydrolyse in water, whereas silicon tetrachloride (SiCl4) reacts vigorously with water. [3 marks]",
    answer: "1. Carbon is in Period 2 and has no energetically accessible d orbitals to expand its octet [1 mark].\n2. Silicon is in Period 3 and has vacant, low-lying 3d orbitals available [1 mark].\n3. Water molecules can donate lone pairs into these empty 3d orbitals on silicon to form coordinate intermediate bonds, facilitating hydrolysis [1 mark]."
  },
  {
    id: "q_alc_per_09",
    unitId: "unit_alc_periodicity",
    subjectId: "sub_alevel_chem",
    question: "Describe the reaction between chlorine and cold dilute sodium hydroxide, and contrast it with hot concentrated sodium hydroxide. [4 marks]",
    answer: "1. Cold dilute NaOH: Disproportionation occurs: Cl2(g) + 2NaOH(aq) -> NaCl(aq) + NaClO(aq) + H2O(l) [1 mark]. Oxidation states of Cl: 0 -> -1 and +1 (chlorate(I)) [1 mark].\n2. Hot concentrated NaOH: Further disproportionation: 3Cl2(g) + 6NaOH(aq) -> 5NaCl(aq) + NaClO3(aq) + 3H2O(l) [1 mark]. Oxidation states of Cl: 0 -> -1 and +5 (chlorate(V)) [1 mark]."
  },
  {
    id: "q_alc_per_10",
    unitId: "unit_alc_periodicity",
    subjectId: "sub_alevel_chem",
    question: "Explain why sulfur dioxide (SO2) causes acid rain and write equations showing how it is formed from fossil fuels and converted to sulfuric acid. [3 marks]",
    answer: "1. Fossil fuels contain sulfur impurities; combustion produces sulfur dioxide: S + O2 -> SO2 [1 mark].\n2. In the atmosphere, SO2 is oxidised to SO3 (catalysed by NO2): 2SO2 + O2 -> 2SO3 (or SO2 + NO2 -> SO3 + NO) [1 mark].\n3. SO3 dissolves in rainwater forming acid rain: SO3 + H2O -> H2SO4 (pH < 4), damaging ecosystems, limestone buildings, and aquatic life [1 mark]."
  },
  {
    id: "q_alc_per_11",
    unitId: "unit_alc_periodicity",
    subjectId: "sub_alevel_chem",
    question: "Explain the trend in boiling point of the hydrogen halides: HF (19 °C), HCl (-85 °C), HBr (-67 °C), HI (-35 °C). [4 marks]",
    answer: "1. HF has an anomalously high boiling point because it forms strong intermolecular hydrogen bonds due to the high electronegativity of fluorine [1 mark].\n2. From HCl to HI, molecules cannot form hydrogen bonds and are held by permanent dipole-dipole and London dispersion forces [1 mark].\n3. The number of electrons increases significantly from HCl (18) to HBr (36) to HI (54) [1 mark].\n4. Stronger London dispersion forces from more polarisable electron clouds result in an increasing boiling point from HCl to HI [1 mark]."
  },
  {
    id: "q_alc_per_12",
    unitId: "unit_alc_periodicity",
    subjectId: "sub_alevel_chem",
    question: "Describe the flame test colors for: (i) Calcium, (ii) Strontium, (iii) Barium. [3 marks]",
    answer: "(i) Calcium (Ca2+): Brick-red / orange-red [1 mark].\n(ii) Strontium (Sr2+): Crimson / scarlet-red [1 mark].\n(iii) Barium (Ba2+): Apple-green [1 mark]."
  },
  {
    id: "q_alc_per_13",
    unitId: "unit_alc_periodicity",
    subjectId: "sub_alevel_chem",
    question: "State and explain the trend in atomic radius down Group 17 from fluorine to astatine. [2 marks]",
    answer: "1. Atomic radius increases down Group 17 [1 mark].\n2. Each successive period adds an additional principal quantum electron shell, placing outer electrons further from the nucleus with greater shielding [1 mark]."
  },
  {
    id: "q_alc_per_14",
    unitId: "unit_alc_periodicity",
    subjectId: "sub_alevel_chem",
    question: "Explain why nitrogen gas (N2) is remarkably unreactive at room temperature. [2 marks]",
    answer: "1. The two nitrogen atoms are held together by a very strong triple covalent bond (one σ and two π bonds) [1 mark].\n2. The bond dissociation energy is exceptionally high (945 kJ mol-1), creating a very high activation energy for any reaction [1 mark]."
  },
  {
    id: "q_alc_per_15",
    unitId: "unit_alc_periodicity",
    subjectId: "sub_alevel_chem",
    question: "Explain the environmental role of catalytic converters in cars, writing equations for the removal of CO and NO. [3 marks]",
    answer: "1. Catalytic converter uses a ceramic honeycomb coated with Pt/Pd/Rh to catalyse redox reactions of exhaust pollutants [1 mark].\n2. Removal of CO and NO: 2NO(g) + 2CO(g) -> N2(g) + 2CO2(g) [1 mark].\n3. Oxidation of unburnt hydrocarbons: CxH2x+2 + O2 -> CO2 + H2O [1 mark]."
  },
  {
    id: "q_alc_per_16",
    unitId: "unit_alc_periodicity",
    subjectId: "sub_alevel_chem",
    question: "Describe the reaction between magnesium and steam, including an equation and observations. [3 marks]",
    answer: "1. Reaction: Mg(s) + H2O(g) -> MgO(s) + H2(g) [1 mark].\n2. Observations: Magnesium burns with a brilliant white flame [1 mark].\n3. A white solid ash of magnesium oxide (MgO) is formed, and hydrogen gas burns at the exit tube [1 mark]."
  },
  {
    id: "q_alc_per_17",
    unitId: "unit_alc_periodicity",
    subjectId: "sub_alevel_chem",
    question: "Explain why solid sodium chloride reacts with concentrated H2SO4 to produce only HCl, whereas sodium iodide produces I2, SO2, S, and H2S. [3 marks]",
    answer: "1. Cl- is a weak reducing agent and cannot reduce concentrated sulfuric acid; only acid-base displacement occurs: NaCl + H2SO4 -> NaHSO4 + HCl [1 mark].\n2. I- is a very strong reducing agent because its valence electrons are far from the nucleus and easily lost [1 mark].\n3. I- reduces sulfur from +6 (in H2SO4) down to +4 (SO2), 0 (S), and -2 (H2S), while being oxidised to purple iodine (I2) [1 mark]."
  },
  {
    id: "q_alc_per_18",
    unitId: "unit_alc_periodicity",
    subjectId: "sub_alevel_chem",
    question: "Describe how you would test for sulfate ions (SO4 2-) in aqueous solution. [2 marks]",
    answer: "1. Add dilute hydrochloric acid (to eliminate any carbonate/sulfite ions) followed by aqueous barium chloride (BaCl2(aq)) [1 mark].\n2. Positive result: A dense white precipitate of barium sulfate (BaSO4) forms: Ba2+(aq) + SO4 2-(aq) -> BaSO4(s) [1 mark]."
  },
  {
    id: "q_alc_per_19",
    unitId: "unit_alc_periodicity",
    subjectId: "sub_alevel_chem",
    question: "Why does the electrical conductivity of Period 3 elements increase from Na to Al, and then drop to near-zero at Si and P? [3 marks]",
    answer: "1. Na, Mg, and Al are metals with delocalised electrons; conductivity increases because the number of delocalised electrons per atom increases from 1 to 2 to 3 [1 mark].\n2. Si is a semi-conductor (giant covalent lattice with localised electrons at room temperature) [1 mark].\n3. P, S, Cl, and Ar are simple molecular non-metals with all valence electrons tightly localised in covalent bonds or lone pairs (no mobile charge carriers) [1 mark]."
  },
  {
    id: "q_alc_per_20",
    unitId: "unit_alc_periodicity",
    subjectId: "sub_alevel_chem",
    question: "Explain why calcium oxide is used in flue gas desulfurisation in coal power stations. Write the equation. [2 marks]",
    answer: "1. CaO is a basic metal oxide that reacts with acidic sulfur dioxide gas in flue emissions, neutralising it: CaO(s) + SO2(g) -> CaSO3(s) [1 mark].\n2. The calcium sulfite is further oxidised to calcium sulfate (gypsum, CaSO4), which is used in plasterboard [1 mark]."
  },

  // ==========================================
  // TOPIC 9: ORGANIC FUNDAMENTALS (20 questions)
  // ==========================================
  {
    id: "q_alc_org_01",
    unitId: "unit_alc_organic",
    subjectId: "sub_alevel_chem",
    question: "Draw and name all structural isomers of the alkane with molecular formula C5H12. [3 marks]",
    answer: "1. Pentane: CH3-CH2-CH2-CH2-CH3 (straight chain) [1 mark].\n2. 2-methylbutane: CH3-CH(CH3)-CH2-CH3 (branched chain) [1 mark].\n3. 2,2-dimethylpropane: C(CH3)4 (quaternary carbon center) [1 mark]."
  },
  {
    id: "q_alc_org_02",
    unitId: "unit_alc_organic",
    subjectId: "sub_alevel_chem",
    question: "Describe the mechanism of the free-radical monochlorination of methane, including equations for initiation, two propagation steps, and one termination step. [4 marks]",
    answer: "1. Initiation: Cl2 -> 2Cl• (homolytic fission under UV light) [1 mark].\n2. Propagation step 1: CH4 + Cl• -> •CH3 + HCl [1 mark].\n3. Propagation step 2: •CH3 + Cl2 -> CH3Cl + Cl• [1 mark].\n4. Termination: •CH3 + Cl• -> CH3Cl (or •CH3 + •CH3 -> C2H6) [1 mark]."
  },
  {
    id: "q_alc_org_03",
    unitId: "unit_alc_organic",
    subjectId: "sub_alevel_chem",
    question: "Explain why but-2-ene exhibits geometric isomerism, but but-1-ene does not. Draw the E and Z isomers of but-2-ene. [4 marks]",
    answer: "1. Both molecules have restricted rotation around the planar C=C double bond [1 mark].\n2. In but-2-ene, each double-bonded carbon is attached to two different groups (-H and -CH3), allowing E/Z stereoisomerism [1 mark].\n3. In but-1-ene, carbon-1 is attached to two identical hydrogen atoms (=CH2), so no geometric isomers can exist [1 mark].\n4. Structures: (Z)-but-2-ene (cis) has both -CH3 groups on the same side; (E)-but-2-ene (trans) has -CH3 groups on opposite sides [1 mark]."
  },
  {
    id: "q_alc_org_04",
    unitId: "unit_alc_organic",
    subjectId: "sub_alevel_chem",
    question: "Outline the mechanism of electrophilic addition of HBr to propene to form 2-bromopropane as the major product. Explain why 2-bromopropane is the major product. [5 marks]",
    answer: "1. Electrophilic attack: H-Br is polar (H δ+, Br δ-). The π bond electrons of propene attack the H δ+, breaking the H-Br bond heterolytically to generate Br- [1 mark].\n2. Carbocation formation: Addition of H+ to C1 forms a secondary carbocation (CH3-CH+-CH3) [1 mark].\n3. Nucleophilic attack: The Br- ion donates a lone pair to the carbocation carbon to form 2-bromopropane [1 mark].\n4. Stability explanation: Secondary carbocation has two electron-releasing alkyl (-CH3) groups that exert a positive inductive (+I) effect, dispersing the positive charge [1 mark].\n5. This makes the secondary carbocation much more stable than the alternative primary carbocation (CH3-CH2-CH2+), so it forms faster as the major intermediate [1 mark]."
  },
  {
    id: "q_alc_org_05",
    unitId: "unit_alc_organic",
    subjectId: "sub_alevel_chem",
    question: "State the IUPAC name for: (i) CH3-CH(OH)-CH(CH3)-CH3, (ii) CH3-CH=CH-COOH. [2 marks]",
    answer: "(i) 3-methylbutan-2-ol [1 mark].\n(ii) But-2-enoic acid [1 mark]."
  },
  {
    id: "q_alc_org_06",
    unitId: "unit_alc_organic",
    subjectId: "sub_alevel_chem",
    question: "Define cracking of alkanes and contrast thermal cracking with catalytic cracking. [3 marks]",
    answer: "1. Cracking: The breakdown of long-chain hydrocarbon molecules into shorter-chain alkanes and alkenes by breaking C-C bonds [1 mark].\n2. Thermal cracking: High temperature (700-1000 °C) and high pressure (up to 70 atm); produces a high percentage of alkenes [1 mark].\n3. Catalytic cracking: Moderate temperature (450 °C), slight pressure, zeolite catalyst; produces branched alkanes, cycloalkanes, and aromatic hydrocarbons for motor fuels [1 mark]."
  },
  {
    id: "q_alc_org_07",
    unitId: "unit_alc_organic",
    subjectId: "sub_alevel_chem",
    question: "Explain what is observed when cyclohexene is shaken with: (i) bromine water, (ii) cold dilute acidified potassium manganate(VII). [3 marks]",
    answer: "(i) Bromine water: Changes from orange/brown to colourless (decolourises) as 1,2-dibromocyclohexane is formed [1.5 marks].\n(ii) Cold dilute KMnO4/H+: Changes from purple to colourless (or forms brown MnO2 precipitate if neutral), forming cyclohexane-1,2-diol [1.5 marks]."
  },
  {
    id: "q_alc_org_08",
    unitId: "unit_alc_organic",
    subjectId: "sub_alevel_chem",
    question: "Identify the chiral carbon atom in 2-chlorobutane and explain why the addition of HBr to but-1-ene produces an optically inactive racemic mixture. [4 marks]",
    answer: "1. Chiral center in 2-chlorobutane: Carbon-2 (CH3-C*H(Cl)-CH2CH3), bonded to -H, -Cl, -CH3, and -CH2CH3 [1 mark].\n2. But-1-ene forms a planar secondary carbocation intermediate (CH3-CH2-C+H-CH3) [1 mark].\n3. The bromide ion (Br-) has an equal 50% probability of attacking the planar carbocation from above or below the plane [1 mark].\n4. This produces equimolar amounts of both enantiomers (a racemic mixture), whose optical rotations cancel out completely [1 mark]."
  },
  {
    id: "q_alc_org_09",
    unitId: "unit_alc_organic",
    subjectId: "sub_alevel_chem",
    question: "Write an equation for the complete combustion of octane (C8H18) and explain why incomplete combustion in engines produces harmful pollutants. [3 marks]",
    answer: "1. C8H18 + 12.5 O2 -> 8CO2 + 9H2O (or 2C8H18 + 25O2 -> 16CO2 + 18H2O) [1 mark].\n2. Incomplete combustion occurs when oxygen supply is limited [1 mark].\n3. Produces toxic carbon monoxide (CO), which binds irreversibly to haemoglobin blocking oxygen transport, and unburnt hydrocarbon particulates (soot) causing respiratory problems [1 mark]."
  },
  {
    id: "q_alc_org_10",
    unitId: "unit_alc_organic",
    subjectId: "sub_alevel_chem",
    question: "State the reagents and conditions for the catalytic hydration of ethene to ethanol in industry. [2 marks]",
    answer: "1. Steam (H2O(g)) at 300 °C and 60-70 atm pressure [1 mark].\n2. Concentrated phosphoric(V) acid (H3PO4) adsorbed on a solid silica catalyst [1 mark]."
  },
  {
    id: "q_alc_org_11",
    unitId: "unit_alc_organic",
    subjectId: "sub_alevel_chem",
    question: "Deduce the structural formula of an alkene that, upon oxidative cleavage with hot concentrated acidified KMnO4, yields propanone and ethanoic acid. [2 marks]",
    answer: "1. Propanone comes from a =C(CH3)2 fragment, ethanoic acid comes from a =CH-CH3 fragment [1 mark].\n2. Alkene is 2-methylbut-2-ene: (CH3)2C=CH-CH3 [1 mark]."
  },
  {
    id: "q_alc_org_12",
    unitId: "unit_alc_organic",
    subjectId: "sub_alevel_chem",
    question: "Explain the Cahn-Ingold-Prelog (CIP) priority rules for assigning E/Z nomenclature to alkenes. [3 marks]",
    answer: "1. Look at the two atoms directly bonded to each carbon of the C=C double bond [1 mark].\n2. Assign priority based on atomic number: higher atomic number receives higher priority (if tied, compare atoms along the chain) [1 mark].\n3. If the high-priority groups on both carbons are on the same side, it is the Z isomer (zusammen); if on opposite sides, it is the E isomer (entgegen) [1 mark]."
  },
  {
    id: "q_alc_org_13",
    unitId: "unit_alc_organic",
    subjectId: "sub_alevel_chem",
    question: "Describe homolytic and heterolytic fission with equations involving chloromethane (CH3Cl). [3 marks]",
    answer: "1. Homolytic fission: C-Cl bond breaks with each atom taking one electron from the shared pair, forming radicals: CH3-Cl -> •CH3 + Cl• [1.5 marks].\n2. Heterolytic fission: C-Cl bond breaks with the more electronegative chlorine taking both electrons, forming ions: CH3-Cl -> CH3+ + Cl- [1.5 marks]."
  },
  {
    id: "q_alc_org_14",
    unitId: "unit_alc_organic",
    subjectId: "sub_alevel_chem",
    question: "Explain why alkanes are relatively unreactive compared to alkenes. [2 marks]",
    answer: "1. Alkanes contain only strong, non-polar C-C and C-H σ bonds with high bond energies [1 mark].\n2. Alkenes contain a reactive C=C double bond with exposed electron-rich π electron cloud above and below the plane, susceptible to electrophilic attack [1 mark]."
  },
  {
    id: "q_alc_org_15",
    unitId: "unit_alc_organic",
    subjectId: "sub_alevel_chem",
    question: "Draw the repeating unit of poly(propene) and state whether it is formed by addition or condensation polymerisation. [2 marks]",
    answer: "1. Repeating unit: -[CH2-CH(CH3)]- [1 mark].\n2. Formed by addition polymerisation (monomers join without loss of any small molecules) [1 mark]."
  },
  {
    id: "q_alc_org_16",
    unitId: "unit_alc_organic",
    subjectId: "sub_alevel_chem",
    question: "An organic compound contains 85.7% carbon and 14.3% hydrogen by mass, with Mr = 56. Determine its empirical and molecular formula. [3 marks]",
    answer: "1. Moles: C = 85.7 / 12.0 = 7.14; H = 14.3 / 1.01 = 14.16 [1 mark].\n2. Mole ratio: C:H = 7.14:14.16 ≈ 1:2 -> Empirical formula is CH2 (formula mass = 14) [1 mark].\n3. Molecular formula: 56 / 14 = 4 -> C4H8 [1 mark]."
  },
  {
    id: "q_alc_org_17",
    unitId: "unit_alc_organic",
    subjectId: "sub_alevel_chem",
    question: "Explain what is meant by functional group isomerism with an example containing C3H6O. [2 marks]",
    answer: "1. Compounds with the same molecular formula but different functional groups [1 mark].\n2. Example for C3H6O: propanal (CH3CH2CHO, an aldehyde) and propanone (CH3COCH3, a ketone) [1 mark]."
  },
  {
    id: "q_alc_org_18",
    unitId: "unit_alc_organic",
    subjectId: "sub_alevel_chem",
    question: "State how greenhouse gases like methane (CH4) contribute to global warming. [2 marks]",
    answer: "1. C-H bonds in methane absorb infrared radiation emitted by Earth's surface [1 mark].\n2. The vibrational energy is re-emitted in all directions, trapping heat in the troposphere [1 mark]."
  },
  {
    id: "q_alc_org_19",
    unitId: "unit_alc_organic",
    subjectId: "sub_alevel_chem",
    question: "Define the term 'stereoisomerism'. [2 marks]",
    answer: "Compounds with the same molecular formula and structural formula [1 mark], but with a different spatial arrangement of atoms in three dimensions [1 mark]."
  },
  {
    id: "q_alc_org_20",
    unitId: "unit_alc_organic",
    subjectId: "sub_alevel_chem",
    question: "Predict the product when propene reacts with chlorine in the presence of water (Cl2(aq)). Explain your reasoning. [3 marks]",
    answer: "1. Product: 1-chloropropan-2-ol (CH3-CH(OH)-CH2Cl) [1 mark].\n2. Cl2 attacks to form a cyclic chloronium ion intermediate [1 mark].\n3. Water is present in vast excess and attacks the more substituted secondary carbon atom (carrying partial positive charge), resulting in -OH at C2 and -Cl at C1 [1 mark]."
  },

  // ==========================================
  // TOPIC 10: HALOGEN & HYDROXY COMPOUNDS (20 questions)
  // ==========================================
  {
    id: "q_alc_hal_01",
    unitId: "unit_alc_halogen_hydroxy",
    subjectId: "sub_alevel_chem",
    question: "Describe and draw the SN2 mechanism for the hydrolysis of bromoethane with aqueous sodium hydroxide. [4 marks]",
    answer: "1. Nucleophilic attack: OH- lone pair attacks the δ+ carbon atom from the side opposite to the C-Br bond (backside attack) [1 mark].\n2. Five-coordinate transition state drawn with partial bonds to OH and Br (bracketed with negative charge) [1 mark].\n3. Br- departs as a leaving group simultaneously [1 mark].\n4. Product is ethanol, showing inversion of configuration (Walden inversion) [1 mark]."
  },
  {
    id: "q_alc_hal_02",
    unitId: "unit_alc_halogen_hydroxy",
    subjectId: "sub_alevel_chem",
    question: "Describe and draw the SN1 mechanism for the hydrolysis of 2-bromo-2-methylpropane with aqueous sodium hydroxide. [4 marks]",
    answer: "1. Step 1 (slow / rate-determining): Heterolytic fission of the C-Br bond to form a planar tertiary carbocation ((CH3)3C+) and Br- [2 marks].\n2. Carbocation stability: Three methyl groups stabilise the carbocation via positive inductive (+I) effect [1 mark].\n3. Step 2 (fast): OH- nucleophile rapidly attacks the positive carbon of the carbocation to form 2-methylpropan-2-ol [1 mark]."
  },
  {
    id: "q_alc_hal_03",
    unitId: "unit_alc_halogen_hydroxy",
    subjectId: "sub_alevel_chem",
    question: "Explain why 1-iodobutane hydrolyses much faster than 1-chlorobutane, even though the C-Cl bond is more polar than the C-I bond. [3 marks]",
    answer: "1. Rate of hydrolysis depends primarily on the bond strength (bond enthalpy) of the carbon-halogen bond rather than its polarity [1 mark].\n2. C-I bond enthalpy (240 kJ mol-1) is significantly lower than C-Cl bond enthalpy (340 kJ mol-1) due to the larger radius of iodine and poorer orbital overlap [1 mark].\n3. The C-I bond breaks much more easily, resulting in a much faster rate of reaction [1 mark]."
  },
  {
    id: "q_alc_hal_04",
    unitId: "unit_alc_halogen_hydroxy",
    subjectId: "sub_alevel_chem",
    question: "Explain how CFCs (chlorofluorocarbons) contribute to ozone depletion in the stratosphere, writing propagation equations. [4 marks]",
    answer: "1. CFCs are stable in the troposphere, but in the stratosphere, UV radiation breaks the weak C-Cl bond by homolytic fission: CF2Cl2 -> •CF2Cl + Cl• [1 mark].\n2. Chlorine radicals act as a homogeneous catalyst for ozone destruction [1 mark].\n3. Propagation step 1: Cl• + O3 -> ClO• + O2 [1 mark].\n4. Propagation step 2: ClO• + O -> Cl• + O2; the Cl• radical is regenerated and can destroy thousands of ozone molecules [1 mark]."
  },
  {
    id: "q_alc_hal_05",
    unitId: "unit_alc_halogen_hydroxy",
    subjectId: "sub_alevel_chem",
    question: "State how you would distinguish between propan-1-ol, propan-2-ol, and 2-methylpropan-2-ol using chemical tests. [4 marks]",
    answer: "1. Heat each with acidified potassium dichromate(VI) (K2Cr2O7 / H2SO4) [1 mark].\n2. 2-methylpropan-2-ol (3° alcohol) gives no reaction (orange color remains) [1 mark].\n3. Both propan-1-ol (1°) and propan-2-ol (2°) turn the solution from orange to green [1 mark].\n4. Perform tri-iodomethane (iodoform) test (I2 / NaOH): Propan-2-ol has a CH3-CH(OH)- group and forms a yellow precipitate of CHI3; propan-1-ol gives no precipitate [1 mark]."
  },
  {
    id: "q_alc_hal_06",
    unitId: "unit_alc_halogen_hydroxy",
    subjectId: "sub_alevel_chem",
    question: "Describe the reaction of 2-bromopropane with: (i) aqueous KOH, (ii) ethanolic KOH. Name the reaction mechanism in each case. [4 marks]",
    answer: "(i) Aqueous KOH: Nucleophilic substitution; produces propan-2-ol (CH3-CH(OH)-CH3) [2 marks].\n(ii) Ethanolic KOH: Elimination; produces propene (CH3-CH=CH2) + KBr + H2O [2 marks]."
  },
  {
    id: "q_alc_hal_07",
    unitId: "unit_alc_halogen_hydroxy",
    subjectId: "sub_alevel_chem",
    question: "Explain why phenol reacts much more readily with bromine than benzene does. [3 marks]",
    answer: "1. The lone pair of electrons on the oxygen atom of the -OH group is delocalised into the aromatic π ring system of benzene [1 mark].\n2. This significantly increases electron density across the ring, particularly at the 2, 4, and 6 positions [1 mark].\n3. The ring polarises incoming bromine molecules much more strongly, so electrophilic substitution occurs without requiring a halogen carrier catalyst (FeBr3) [1 mark]."
  },
  {
    id: "q_alc_hal_08",
    unitId: "unit_alc_halogen_hydroxy",
    subjectId: "sub_alevel_chem",
    question: "Write an equation for the reaction of ethanol with phosphorus(V) chloride (PCl5) and state the observation that makes this a test for the -OH group. [3 marks]",
    answer: "1. Equation: C2H5OH(l) + PCl5(s) -> C2H5Cl(l) + POCl3(l) + HCl(g) [2 marks].\n2. Observation: Steamy white acidic fumes of hydrogen chloride (HCl) gas are evolved that turn damp blue litmus paper red [1 mark]."
  },
  {
    id: "q_alc_hal_09",
    unitId: "unit_alc_halogen_hydroxy",
    subjectId: "sub_alevel_chem",
    question: "Describe the industrial synthesis of bromoethane from ethanol using KBr and 50% sulfuric acid. [3 marks]",
    answer: "1. KBr and 50% H2SO4 react in situ to generate hydrogen bromide: KBr + H2SO4 -> KHSO4 + HBr [1 mark].\n2. HBr reacts with ethanol under reflux: C2H5OH + HBr -> C2H5Br + H2O [1 mark].\n3. Concentrated H2SO4 is avoided as it would oxidise HBr to bromine gas (Br2) [1 mark]."
  },
  {
    id: "q_alc_hal_10",
    unitId: "unit_alc_halogen_hydroxy",
    subjectId: "sub_alevel_chem",
    question: "Explain why chlorobenzene is inert to nucleophilic substitution under standard conditions compared to chloroethane. [3 marks]",
    answer: "1. One of the lone pairs on the chlorine atom overlaps with the delocalised π electron ring of the benzene ring [1 mark].\n2. This gives the C-Cl bond partial double bond character, making it shorter and significantly stronger [1 mark].\n3. Nucleophiles are also repelled by the high electron density of the benzene ring, preventing backside attack [1 mark]."
  },
  {
    id: "q_alc_hal_11",
    unitId: "unit_alc_halogen_hydroxy",
    subjectId: "sub_alevel_chem",
    question: "State the reagents and conditions for converting propan-1-ol into: (i) propanal, (ii) propanoic acid. [3 marks]",
    answer: "(i) Propanal: Heat propan-1-ol with acidified potassium dichromate(VI) (K2Cr2O7 / H2SO4) and immediately distill off the aldehyde as it forms [1.5 marks].\n(ii) Propanoic acid: Heat propan-1-ol with excess acidified potassium dichromate(VI) under reflux [1.5 marks]."
  },
  {
    id: "q_alc_hal_12",
    unitId: "unit_alc_halogen_hydroxy",
    subjectId: "sub_alevel_chem",
    question: "What is the product when phenol reacts with dilute nitric acid (HNO3(aq)) at room temperature? [2 marks]",
    answer: "1. A mixture of 2-nitrophenol and 4-nitrophenol (electrophilic substitution at activating ortho and para positions) [1.5 marks].\n2. Concentrated HNO3 produces 2,4,6-trinitrophenol (picric acid) [0.5 mark]."
  },
  {
    id: "q_alc_hal_13",
    unitId: "unit_alc_halogen_hydroxy",
    subjectId: "sub_alevel_chem",
    question: "Explain why tertiary alcohols cannot be oxidised by acidified potassium dichromate(VI). [2 marks]",
    answer: "1. The carbon atom attached to the -OH group has no hydrogen atoms directly bonded to it (it is bonded to 3 other carbon atoms) [1 mark].\n2. Oxidation requires breaking a C-H bond on the carbinol carbon; breaking a C-C bond requires much more energy and does not occur under mild conditions [1 mark]."
  },
  {
    id: "q_alc_hal_14",
    unitId: "unit_alc_halogen_hydroxy",
    subjectId: "sub_alevel_chem",
    question: "Write an equation for the reaction of sodium with phenol and name the products. [2 marks]",
    answer: "1. 2C6H5OH(s) + 2Na(s) -> 2C6H5ONa(aq) + H2(g) [1 mark].\n2. Products: Sodium phenoxide and hydrogen gas [1 mark]."
  },
  {
    id: "q_alc_hal_15",
    unitId: "unit_alc_halogen_hydroxy",
    subjectId: "sub_alevel_chem",
    question: "State the reagents and conditions to convert 1-bromobutane to: (i) pentanenitrile, (ii) butylamine. [3 marks]",
    answer: "(i) Pentanenitrile: KCN in ethanol, heat under reflux [1.5 marks].\n(ii) Butylamine: Excess concentrated ammonia in ethanol, heated under pressure in a sealed tube [1.5 marks]."
  },
  {
    id: "q_alc_hal_16",
    unitId: "unit_alc_halogen_hydroxy",
    subjectId: "sub_alevel_chem",
    question: "Describe how you can test for the presence of a phenol group using neutral iron(III) chloride solution. [2 marks]",
    answer: "1. Add a few drops of neutral aqueous iron(III) chloride (FeCl3(aq)) to the sample [1 mark].\n2. Positive observation: Formation of an intense violet / purple coloration due to an iron-phenolate complex [1 mark]."
  },
  {
    id: "q_alc_hal_17",
    unitId: "unit_alc_halogen_hydroxy",
    subjectId: "sub_alevel_chem",
    question: "Explain why ethanol has a higher boiling point (78 °C) than ethanethiol (CH3CH2SH, 35 °C). [2 marks]",
    answer: "1. Oxygen is smaller and significantly more electronegative than sulfur, enabling ethanol to form strong intermolecular hydrogen bonds [1 mark].\n2. Ethanethiol cannot form hydrogen bonds and is held only by weaker dipole-dipole attractions and London dispersion forces [1 mark]."
  },
  {
    id: "q_alc_hal_18",
    unitId: "unit_alc_halogen_hydroxy",
    subjectId: "sub_alevel_chem",
    question: "Write the equation for the formation of an ester from propan-1-ol and ethanoic acid, including catalyst and conditions. [3 marks]",
    answer: "1. CH3COOH + CH3CH2CH2OH <=> CH3COOCH2CH2CH3 + H2O [1 mark].\n2. Reagents/Conditions: Concentrated sulfuric acid (conc. H2SO4) catalyst, heat under reflux [1 mark].\n3. Product name: Propyl ethanoate (sweet fruity smell) [1 mark]."
  },
  {
    id: "q_alc_hal_19",
    unitId: "unit_alc_halogen_hydroxy",
    subjectId: "sub_alevel_chem",
    question: "Predict the major organic product when butan-2-ol is heated with excess concentrated sulfuric acid at 180 °C. Explain why. [3 marks]",
    answer: "1. Major product: But-2-ene (CH3-CH=CH-CH3) [1 mark].\n2. Elimination of water can produce but-1-ene or but-2-ene [1 mark].\n3. By Zaitsev's rule, the more substituted alkene (but-2-ene with 2 alkyl groups) is thermodynamically more stable and forms in greater yield [1 mark]."
  },
  {
    id: "q_alc_hal_20",
    unitId: "unit_alc_halogen_hydroxy",
    subjectId: "sub_alevel_chem",
    question: "Explain why primary halogenoalkanes predominantly undergo SN2 reactions while tertiary halogenoalkanes undergo SN1 reactions. [3 marks]",
    answer: "1. Primary halogenoalkanes have minimal steric hindrance around the carbon atom, allowing easy backside approach for the nucleophile (SN2) [1 mark].\n2. Primary carbocations are too unstable to form an SN1 pathway [1 mark].\n3. Tertiary halogenoalkanes are sterically hindered preventing backside attack, but form highly stable tertiary carbocations stabilised by three alkyl groups (+I effect), favoring SN1 [1 mark]."
  },

  // ==========================================
  // TOPIC 11: CARBONYL, ACIDS & NITROGEN (20 questions)
  // ==========================================
  {
    id: "q_alc_cbn_01",
    unitId: "unit_alc_carbonyl_nitrogen",
    subjectId: "sub_alevel_chem",
    question: "Describe the nucleophilic addition of HCN to ethanal, including curly arrows and the role of the cyanide catalyst. [5 marks]",
    answer: "1. Ethanal has a polar C=O bond (C δ+, O δ-) [1 mark].\n2. The :CN- ion attacks the C δ+ carbon, pushing π electrons onto oxygen [1 mark].\n3. A tetrahedral alkoxide intermediate is formed: CH3-CH(O-)-CN [1 mark].\n4. The alkoxide oxygen abstracts a proton from HCN, forming 2-hydroxypropanenitrile and regenerating :CN- [1 mark].\n5. HCN alone has few CN- ions (weak acid), so a trace of KCN or base is added to provide CN- catalyst [1 mark]."
  },
  {
    id: "q_alc_cbn_02",
    unitId: "unit_alc_carbonyl_nitrogen",
    subjectId: "sub_alevel_chem",
    question: "Explain why ethanal reacts with 2,4-DNPH to form a crystalline derivative, and state how this derivative can be used to identify ethanal. [3 marks]",
    answer: "1. 2,4-DNPH undergoes a condensation/addition-elimination reaction with the C=O group to form an insoluble yellow/orange 2,4-dinitrophenylhydrazone precipitate [1 mark].\n2. The precipitate is filtered, washed, recrystallised, and dried to obtain pure crystals [1 mark].\n3. Its sharp melting point is measured and compared to reference tables of known derivative melting points to positively identify ethanal [1 mark]."
  },
  {
    id: "q_alc_cbn_03",
    unitId: "unit_alc_carbonyl_nitrogen",
    subjectId: "sub_alevel_chem",
    question: "Compare the reactions of ethanoyl chloride and ethanoic acid with water. [4 marks]",
    answer: "1. Ethanoyl chloride (CH3COCl): Vigorous, highly exothermic reaction at room temperature without catalyst: CH3COCl + H2O -> CH3COOH + HCl(g) [2 marks]; steamy white fumes of HCl are evolved [1 mark].\n2. Ethanoic acid (CH3COOH): Does not react with water chemically (simply dissolves and weakly dissociates) [1 mark]."
  },
  {
    id: "q_alc_cbn_04",
    unitId: "unit_alc_carbonyl_nitrogen",
    subjectId: "sub_alevel_chem",
    question: "Explain the relative acidities of ethanoic acid, chloroethanoic acid, and trichloroethanoic acid. [3 marks]",
    answer: "1. Acidity increases: ethanoic acid < chloroethanoic acid < trichloroethanoic acid [1 mark].\n2. Chlorine is strongly electronegative and exerts an electron-withdrawing negative inductive (-I) effect [1 mark].\n3. Three chlorine atoms in trichloroethanoic acid withdraw electron density along the carbon chain, dispersing the negative charge on the carboxylate anion (CCl3COO-) and strongly stabilising it [1 mark]."
  },
  {
    id: "q_alc_cbn_05",
    unitId: "unit_alc_carbonyl_nitrogen",
    subjectId: "sub_alevel_chem",
    question: "Explain why ethylamine is a stronger base than ammonia, while phenylamine is a much weaker base. [4 marks]",
    answer: "1. Basicity depends on the availability of the lone pair of electrons on nitrogen to accept a proton (H+) [1 mark].\n2. Ethylamine (CH3CH2NH2): The ethyl group is electron-donating (+I effect), increasing electron density on nitrogen and making the lone pair more available than in ammonia [1 mark].\n3. Phenylamine (C6H5NH2): The lone pair on nitrogen is delocalised into the aromatic π ring system of the benzene ring [1 mark].\n4. This substantially reduces electron density on nitrogen, making the lone pair far less available to accept a proton [1 mark]."
  },
  {
    id: "q_alc_cbn_06",
    unitId: "unit_alc_carbonyl_nitrogen",
    subjectId: "sub_alevel_chem",
    question: "Describe the formation of nylon-6,6: monomers, type of polymerisation, link formed, and by-product. [4 marks]",
    answer: "1. Monomers: 1,6-diaminohexane (hexamethylenediamine) and hexanedioic acid (adipic acid) [1 mark].\n2. Type of polymerisation: Condensation polymerisation [1 mark].\n3. Link formed: Amide (peptide) link: -CO-NH- [1 mark].\n4. By-product: Water (H2O) molecules eliminated at each bond formation [1 mark]."
  },
  {
    id: "q_alc_cbn_07",
    unitId: "unit_alc_carbonyl_nitrogen",
    subjectId: "sub_alevel_chem",
    question: "Describe the zwitterion structure of alanine (2-aminopropanoic acid) and write equations showing how it acts as a buffer in: (i) acidic solution, (ii) alkaline solution. [4 marks]",
    answer: "1. Zwitterion formula: +H3N-CH(CH3)-COO- (dipolar ion with net charge 0) [1 mark].\n2. In acidic solution (low pH): The -COO- group accepts H+ to form +H3N-CH(CH3)-COOH (cationic form) [1.5 marks].\n3. In alkaline solution (high pH): The -NH3+ group donates H+ to OH- to form H2N-CH(CH3)-COO- + H2O (anionic form) [1.5 marks]."
  },
  {
    id: "q_alc_cbn_08",
    unitId: "unit_alc_carbonyl_nitrogen",
    subjectId: "sub_alevel_chem",
    question: "State the reagents and observations for the tri-iodomethane (iodoform) test on propanone. [3 marks]",
    answer: "1. Reagents: Iodine (I2) in aqueous sodium hydroxide (NaOH), warmed [1 mark].\n2. Observation: Yellow crystalline precipitate of tri-iodomethane (CHI3) forms [1 mark].\n3. Distinctive antiseptic medicinal smell [1 mark]."
  },
  {
    id: "q_alc_cbn_09",
    unitId: "unit_alc_carbonyl_nitrogen",
    subjectId: "sub_alevel_chem",
    question: "Explain how an ester (e.g. ethyl ethanoate) is hydrolysed under: (i) acidic conditions, (ii) alkaline conditions (saponification). [4 marks]",
    answer: "(i) Acid hydrolysis: Heat with dilute H2SO4 under reflux; reversible equilibrium reaction forming ethanoic acid and ethanol: CH3COOC2H5 + H2O <=> CH3COOH + C2H5OH [2 marks].\n(ii) Alkaline hydrolysis: Heat with aqueous NaOH under reflux; irreversible reaction forming sodium ethanoate and ethanol: CH3COOC2H5 + NaOH -> CH3COONa + C2H5OH (higher yield, acid recovered by subsequent acidification) [2 marks]."
  },
  {
    id: "q_alc_cbn_10",
    unitId: "unit_alc_carbonyl_nitrogen",
    subjectId: "sub_alevel_chem",
    question: "Describe the preparation of phenylamine from nitrobenzene, including reagents and conditions. [3 marks]",
    answer: "1. Step 1: Reduction of nitrobenzene using tin (Sn) and concentrated hydrochloric acid (conc. HCl), heated under reflux [1.5 marks].\n2. Step 2: Add excess aqueous sodium hydroxide (NaOH) to neutralise the phenylammonium salt and liberate free phenylamine: C6H5NH3+Cl- + NaOH -> C6H5NH2 + NaCl + H2O [1.5 marks]."
  },
  {
    id: "q_alc_cbn_11",
    unitId: "unit_alc_carbonyl_nitrogen",
    subjectId: "sub_alevel_chem",
    question: "Explain why aldehydes and ketones have lower boiling points than corresponding alcohols, but higher than corresponding alkanes. [3 marks]",
    answer: "1. Aldehydes and ketones cannot form intermolecular hydrogen bonds with themselves (no H bonded to O) [1 mark].\n2. They possess polar C=O groups and form permanent dipole-dipole attractions in addition to London dispersion forces [1 mark].\n3. Alcohols form strong intermolecular hydrogen bonds (higher boiling points), while non-polar alkanes form only weak London dispersion forces (lower boiling points) [1 mark]."
  },
  {
    id: "q_alc_cbn_12",
    unitId: "unit_alc_carbonyl_nitrogen",
    subjectId: "sub_alevel_chem",
    question: "Write an equation for the reaction between ethanoyl chloride and: (i) ethanol, (ii) ethylamine. [2 marks]",
    answer: "(i) CH3COCl + C2H5OH -> CH3COOC2H5 + HCl (forms ethyl ethanoate and HCl) [1 mark].\n(ii) CH3COCl + C2H5NH2 -> CH3CONH-C2H5 + HCl (forms N-ethylethanamide and HCl) [1 mark]."
  },
  {
    id: "q_alc_cbn_13",
    unitId: "unit_alc_carbonyl_nitrogen",
    subjectId: "sub_alevel_chem",
    question: "State how you would test for a carboxylic acid using sodium hydrogencarbonate (NaHCO3). [2 marks]",
    answer: "1. Add solid or aqueous NaHCO3 to the liquid sample [1 mark].\n2. Positive observation: Effervescence / fizzing of carbon dioxide gas (CO2) which turns limewater cloudy: RCOOH + NaHCO3 -> RCOONa + H2O + CO2 [1 mark]."
  },
  {
    id: "q_alc_cbn_14",
    unitId: "unit_alc_carbonyl_nitrogen",
    subjectId: "sub_alevel_chem",
    question: "Describe the formation of Terylene (PET polyester): monomers, functional groups, and ester link. [3 marks]",
    answer: "1. Monomers: Benzene-1,4-dicarboxylic acid (terephthalic acid) and ethane-1,2-diol (ethylene glycol) [1 mark].\n2. Dicarboxylic acid reacts with diol via condensation polymerisation with elimination of H2O [1 mark].\n3. Repeating unit: -[CO-C6H4-CO-O-CH2-CH2-O]-, joined by ester linkages (-COO-) [1 mark]."
  },
  {
    id: "q_alc_cbn_15",
    unitId: "unit_alc_carbonyl_nitrogen",
    subjectId: "sub_alevel_chem",
    question: "Explain why amino acids have relatively high melting points (e.g. >200 °C) and are soluble in water. [3 marks]",
    answer: "1. In the solid state, amino acids exist as zwitterions (+H3N-CHR-COO-) [1 mark].\n2. High melting point: Strong ionic electrostatic attractions hold the zwitterions together in a crystalline lattice, requiring high thermal energy to overcome [1 mark].\n3. Water solubility: The ionic charges form strong ion-dipole interactions with polar water molecules, facilitating dissolution [1 mark]."
  },
  {
    id: "q_alc_cbn_16",
    unitId: "unit_alc_carbonyl_nitrogen",
    subjectId: "sub_alevel_chem",
    question: "Predict whether the reduction of butan-2-one by NaBH4 produces an optically active product. Explain your reasoning. [3 marks]",
    answer: "1. The product is butan-2-ol (CH3-CH(OH)-CH2CH3), which contains a chiral carbon at C2 [1 mark].\n2. Butan-2-one has a planar carbonyl group (sp2 hybridized C=O) [1 mark].\n3. The hydride ion (H-) attacks equally from above and below the plane, generating an equimolar (racemic) mixture of (R) and (S) enantiomers, resulting in zero net optical activity [1 mark]."
  },
  {
    id: "q_alc_cbn_17",
    unitId: "unit_alc_carbonyl_nitrogen",
    subjectId: "sub_alevel_chem",
    question: "Explain the hydrolysis of nitriles to carboxylic acids, stating reagents and conditions for both acid and alkaline routes. [3 marks]",
    answer: "1. Acid hydrolysis: Heat nitrile with dilute hydrochloric acid (HCl(aq)) under reflux: R-CN + HCl + 2H2O -> R-COOH + NH4Cl [1.5 marks].\n2. Alkaline hydrolysis: Heat with aqueous NaOH under reflux to form carboxylate salt, then acidify: R-CN + NaOH + H2O -> R-COONa + NH3; R-COONa + HCl -> R-COOH + NaCl [1.5 marks]."
  },
  {
    id: "q_alc_cbn_18",
    unitId: "unit_alc_carbonyl_nitrogen",
    subjectId: "sub_alevel_chem",
    question: "Describe peptide bond formation between glycine (2-aminoethanoic acid) and alanine (2-aminopropanoic acid). [2 marks]",
    answer: "1. Condensation reaction between the -COOH group of one amino acid and the -NH2 group of the other with the elimination of a water molecule [1 mark].\n2. Forms a dipeptide joined by a covalent peptide (amide) bond: -CO-NH- [1 mark]."
  },
  {
    id: "q_alc_cbn_19",
    unitId: "unit_alc_carbonyl_nitrogen",
    subjectId: "sub_alevel_chem",
    question: "Explain why acyl chlorides fume in moist air. Write an equation with benzoyl chloride. [2 marks]",
    answer: "1. Acyl chlorides react rapidly with water vapor in the atmosphere, producing hydrogen chloride gas [1 mark].\n2. C6H5COCl + H2O -> C6H5COOH + HCl(g); the HCl gas dissolves in airborne water droplets forming a visible white mist / fumes [1 mark]."
  },
  {
    id: "q_alc_cbn_20",
    unitId: "unit_alc_carbonyl_nitrogen",
    subjectId: "sub_alevel_chem",
    question: "State how thin-layer chromatography (TLC) and ninhydrin spray can be used to separate and identify a mixture of amino acids. [3 marks]",
    answer: "1. Spot sample onto TLC plate coated with silica gel, place in closed tank with organic solvent; amino acids partition between stationary silica phase and mobile solvent [1 mark].\n2. After developing, spray plate with ninhydrin and warm; amino acids react to form purple/blue spots [1 mark].\n3. Calculate Rf values (distance moved by amino acid / distance moved by solvent front) and compare with reference Rf standards [1 mark]."
  }
];
