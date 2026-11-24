// Original FocusED digital-SAT-style Reading and Writing practice (Module 2 set).
// All passages, questions and explanations are independently authored teaching examples;
// they are not College Board items and are not a calibrated test form.

const WIC = 'Which choice completes the text with the most logical and precise word or phrase?';
const INF = 'Which choice most logically completes the text?';
const STD = 'Which choice completes the text so that it conforms to the conventions of Standard English?';
const TRN = 'Which choice completes the text with the most logical transition?';

// q(id, domain, skill, difficulty, text, prompt, options, answerIndex, explanation)
const q = (id, domain, skill, difficulty, text, prompt, options, answerIndex, explanation) => ({
    id, domain, skill, difficulty, text, prompt, options, answer: options[answerIndex], explanation,
});

const CS = 'Craft and structure';
const II = 'Information and ideas';
const SEC = 'Standard English conventions';
const EOI = 'Expression of ideas';

export const satRwModule2Questions = [
    // ---------------------------------------------------------------- Craft and structure
    q('rw2-01', CS, 'Words in context', 'easy',
        'When the Kellmoor Museum opened its first exhibit, only a handful of visitors came through the doors during the opening week. Even so, the curators remained ______ about the project’s future, believing that word of mouth would gradually build a loyal audience.',
        WIC,
        ['indifferent', 'optimistic', 'defensive', 'puzzled'], 1,
        'The phrase “Even so” signals that the curators were not discouraged by low attendance, and their belief that word of mouth “would gradually build a loyal audience” shows a hopeful outlook, so “optimistic” fits. “Indifferent” is tempting but contradicts the curators’ evident investment in the project’s future. Nothing in the text suggests they were defending themselves or confused.'),

    q('rw2-02', CS, 'Words in context', 'medium',
        'The committee’s final report was notable for its ______ prose. Every claim was stated plainly, hedged exactly as far as the evidence allowed, and never inflated for dramatic effect.',
        WIC,
        ['ornate', 'evasive', 'casual', 'measured'], 3,
        'The second sentence describes writing that is plain, carefully qualified and free of exaggeration, which is what “measured” means in this context. “Evasive” is tempting because the claims are hedged, but the hedging is described as precise (“exactly as far as the evidence allowed”), not as a way to avoid committing. “Ornate” directly contradicts “stated plainly,” and nothing suggests the tone was casual.'),

    q('rw2-03', CS, 'Words in context', 'hard',
        'The economist’s early enthusiasm for the new payroll tax was tempered by the discovery that several small businesses in the pilot region had closed within a year of its introduction. She continued to support the policy in principle but urged that further study precede any national rollout.',
        'As used in the text, what does the word “tempered” most nearly mean?',
        ['moderated', 'hardened', 'withdrawn', 'disguised'], 0,
        'The second sentence says she still supports the policy “in principle” but wants more study, so her enthusiasm was reduced rather than ended; “moderated” captures that. “Withdrawn” is too extreme because she continues to support the policy. “Hardened” reflects the metalworking sense of tempering, which does not fit a discussion of attitude here.'),

    q('rw2-04', CS, 'Text structure and purpose', 'easy',
        'Many people assume that bees are the only insects that pollinate crops. However, hoverflies, which resemble small wasps, also visit flowers in search of nectar and pollen. In some orchards, hoverflies transfer pollen as reliably as honeybees do, which has led growers to plant flowering strips along field edges to attract them.',
        'Which choice best describes the overall structure of the text?',
        ['It presents a widely held view and then offers research that confirms it.',
         'It compares two insects and concludes that one is more valuable to growers.',
         'It states a common assumption, qualifies it with a further example, and describes a resulting practice.',
         'It identifies a problem for growers and evaluates several proposed solutions.'], 2,
        'The text opens with a common assumption (only bees pollinate), corrects it with the example of hoverflies, and ends with a practical consequence (flowering strips). The first choice reverses the relationship, since the text challenges the assumption instead of confirming it. The text never ranks the insects or weighs multiple solutions to a problem.'),

    q('rw2-05', CS, 'Text structure and purpose', 'medium',
        'When the town of Verrin installed solar-powered streetlights in 2019, residents worried that the lamps would be too dim for safety. A survey the following winter, however, found that 82 percent of respondents felt equally or more secure walking at night than they had before the change. The result suggests that fears about the lights’ brightness were largely unfounded.',
        'Which choice best describes the function of the second sentence in the text?',
        ['It presents survey evidence that counters the concern described in the first sentence.',
         'It explains why the town originally decided to install the new lamps.',
         'It introduces a separate concern about the long-term cost of the lamps.',
         'It restates the residents’ worry using figures from the survey.'], 0,
        'The first sentence reports a worry about dimness; the second, signaled by “however,” gives survey data showing most residents felt as safe or safer, which undercuts the worry. The text never discusses the town’s reasons for installing the lamps or their cost. The fourth choice fails because the survey figures show reassurance, not worry.'),

    q('rw2-06', CS, 'Cross-text connections', 'medium',
        'Text 1: Cities should expand public bus networks before building new roads. A single bus lane moves far more people than a lane of cars, so each dollar spent on buses serves more residents than the same dollar spent on highways.\n\nText 2: Bus investment pays off in dense districts, where stops sit close to many homes and workplaces. In low-density suburbs, however, buses would run nearly empty, and spending on roads would match residents’ actual travel patterns far better.',
        'Based on the texts, how would the author of Text 2 most likely respond to the claim in Text 1 about bus networks?',
        ['By agreeing that bus networks should take priority in every kind of district',
         'By arguing that roads cost less per resident than buses in all circumstances',
         'By claiming that most residents prefer to travel by road whatever the density',
         'By accepting the claim for dense districts while disputing it for low-density suburbs'], 3,
        'Text 2 says bus investment “pays off in dense districts,” which grants Text 1’s claim there, but argues that in low-density suburbs roads would serve residents better, which disputes the claim there. The first choice ignores Text 2’s objection, and the second and third overgeneralize (“in all circumstances,” “whatever the density”) beyond what Text 2 says.'),

    q('rw2-07', CS, 'Cross-text connections', 'hard',
        'Text 1: Over the past forty years, the average body mass of a songbird called the ridge finch has fallen by nearly 8 percent. Ecologist Hana Brandt attributes the change to rising temperatures: smaller bodies shed heat more easily and are therefore favored in warmer conditions.\n\nText 2: Ridge finches have indeed become lighter, but temperature cannot be the main cause. The decline is just as steep in high-altitude populations, where average temperatures have barely changed, and everywhere it coincides with a drop in the insect abundance on which nestlings depend.',
        'Which choice best describes the relationship between the two texts?',
        ['Text 2 offers additional evidence for the cause proposed in Text 1.',
         'Text 2 accepts the trend described in Text 1 but proposes a different cause for it.',
         'Text 2 disputes that the trend described in Text 1 has actually occurred.',
         'Text 2 applies the explanation given in Text 1 to a second species of bird.'], 1,
        'Text 2 begins by agreeing that ridge finches “have indeed become lighter,” so it accepts the trend, but it rejects temperature as the main cause and points instead to a decline in insect abundance. The first choice is reversed, since the high-altitude data weaken the temperature explanation. The third fails because Text 2 grants the weight loss, and the fourth fails because only one species is discussed.'),

    // ---------------------------------------------------------------- Information and ideas
    q('rw2-08', II, 'Central ideas and details', 'easy',
        'In many cities, rooftops are covered with dark materials that absorb sunlight and heat the air above them. Some planners now encourage building owners to plant vegetation on their roofs. Plants shade the surface and release water vapor, which cools the surrounding air, and the soil layer also insulates the building below, reducing the energy needed for air conditioning.',
        'Which choice best states the main idea of the text?',
        ['Cities should ban dark roofing materials in all new construction.',
         'Air conditioning is the largest single source of energy use in cities.',
         'Planting vegetation on rooftops can cool urban air and reduce a building’s energy use.',
         'Soil is a more effective insulator than most manufactured building materials.'], 2,
        'The passage describes how rooftop plants cool the air and insulate the building, lowering air-conditioning demand, which is the main idea. The other choices go beyond the text: it never calls for a ban, never ranks air conditioning among energy uses, and never compares soil with other insulators.'),

    q('rw2-09', II, 'Central ideas and details', 'medium',
        'The Harlow Canal, completed in 1824, was expected to turn the town of Brisby into a trading hub. Within twenty years, however, its traffic had fallen sharply. Historian Mara Quill attributes the decline not to competition from railways, which did not reach Brisby until 1851, but to the canal’s shallow channel, which barred the larger barges that came into use in the 1830s.',
        'According to the text, what does Quill identify as the cause of the decline in the canal’s traffic?',
        ['The canal’s channel was too shallow for the larger barges of the 1830s.',
         'Railways drew trade away from Brisby soon after the canal opened.',
         'Merchants relocated to other trading centers during the 1830s.',
         'Construction of the canal was never fully completed.'], 0,
        'Quill attributes the decline to the “shallow channel, which barred the larger barges.” The second choice is tempting but is explicitly rejected: railways did not arrive until 1851, after the decline was already under way. The text mentions neither relocating merchants nor an unfinished canal, which was “completed in 1824.”'),

    q('rw2-10', II, 'Command of evidence', 'medium',
        'Researchers studying a coastal seagrass meadow propose that its dense blades serve as a nursery, protecting juvenile fish from larger predators until the young fish are big enough to survive in open water.',
        'Which finding, if true, would most directly support the researchers’ proposal?',
        ['Adult fish of several species are more numerous in the meadow than in nearby open water.',
         'Seagrass blades grow more quickly in warm, shallow water than in cool, deep water.',
         'Juvenile fish living in the meadow feed mostly on small crustaceans found among the blades.',
         'In an experiment with predators present, juvenile fish survived at higher rates in meadow plots than in bare-sand plots.'], 3,
        'The proposal is specifically that the meadow protects juveniles from predators, so the best support is a comparison of juvenile survival with and without seagrass when predators are present. The choice about juvenile feeding is true-but-irrelevant because it concerns food, not protection. The choices about adult fish and seagrass growth rates do not address juvenile survival at all.'),

    q('rw2-11', II, 'Command of evidence', 'medium',
        'A school tracked the kilograms of food waste collected from its cafeteria each week: Week 1, 84 kg; Week 2, 80 kg; Week 3, 61 kg; Week 4, 58 kg. Smaller default portion sizes were introduced at the start of Week 3. A student claims that the smaller default portions reduced food waste.',
        'Which choice most effectively uses data from the list to support the student’s claim?',
        ['Waste fell from 84 kg in Week 1 to 80 kg in Week 2, a decrease of 4 kg.',
         'Average weekly waste was 82 kg in Weeks 1 and 2, before the change, and 59.5 kg in Weeks 3 and 4, after it.',
         'The cafeteria collected 283 kg of food waste in total across the four weeks.',
         'Waste fell by 4 kg between Weeks 1 and 2 and by 3 kg between Weeks 3 and 4.'], 1,
        'To support the claim, the data must compare waste before and after the change, and the averages of 82 kg (before) and 59.5 kg (after) do exactly that. The first and fourth choices describe small changes within a single period, which do not show an effect of the new portions. The 283 kg total is accurate but says nothing about the change.'),

    q('rw2-12', II, 'Command of evidence', 'hard',
        'In a short story, the narrator Idris, a young cellist, waits to audition for a conservatory place. A student claims that Idris’s calm outward manner conceals considerable anxiety.',
        'Which quotation from the story most effectively illustrates the student’s claim?',
        ['“I arrived early, tuned slowly, and watched the other candidates pace the corridor while my hands stayed perfectly still.”',
         '“My teacher’s last advice was to breathe, and I tried, though the room seemed suddenly short of air.”',
         '“I kept my face smooth as a plate, though under my jacket my heart knocked like a fist at a door.”',
         '“The cello had belonged to my aunt, who always said that patience is a form of courage.”'], 2,
        'The claim has two parts, an outward calm and a hidden anxiety, and only the third quotation shows both: a face “smooth as a plate” alongside a pounding heart. The second quotation is tempting because it shows nervousness, but it does not show Idris hiding it. The first shows only calm, and the fourth shows neither.'),

    q('rw2-13', II, 'Inferences', 'easy',
        'Archaeologists excavating a hillside settlement found fish bones and shell fragments in a household storage pit, even though the nearest coast lies more than 80 kilometers away. Pottery from the same layer is in a style otherwise known only from coastal villages. These findings suggest that the hillside residents ______',
        INF,
        ['had contact or exchanged goods with coastal communities.',
         'relocated to the coast during the warmer months of each year.',
         'ate fish more often than any other kind of food.',
         'established their settlement before any coastal village existed.'], 0,
        'Marine remains and coastal-style pottery far from the sea most logically indicate contact or trade with coastal communities. Seasonal relocation, a fish-based diet and the age of the settlement are all unsupported: the text gives no information about movement, how often fish were eaten, or the relative dates of settlements.'),

    q('rw2-14', II, 'Inferences', 'hard',
        'Two neighboring towns adopted the same four-day school week. In Town X, most families have an adult at home on the fifth day, and student test scores stayed level. In Town Y, most families depend on paid childcare that many cannot afford, and test scores fell. Teacher qualifications and curricula were similar in both towns. The results suggest that the effect of a four-day week on test scores may depend on ______',
        INF,
        ['the number of instructional hours scheduled on each of the four school days.',
         'whether families can supervise and support children on the additional day off.',
         'the qualifications of the teachers who deliver the revised curriculum.',
         'how closely the shortened week resembles the schedules of nearby towns.'], 1,
        'Because the towns share the same schedule, teachers and curricula, the remaining difference described is what families can do on the fifth day, so supervision and support is the logical completion. Teacher qualifications are ruled out as a difference since they were “similar in both towns.” Daily instructional hours and resemblance to other towns’ schedules are never discussed.'),

    // ---------------------------------------------------------------- Standard English conventions
    q('rw2-15', SEC, 'Boundaries', 'easy',
        'The island has no bridge, and the ferry is the only way across. The ferry runs only twice a ______ are advised to check the timetable before leaving.',
        STD,
        ['day, travelers', 'day travelers', 'day, thus travelers', 'day; travelers'], 3,
        'Both “The ferry runs only twice a day” and “travelers are advised to check the timetable before leaving” are independent clauses, which can be joined by a semicolon. A comma alone creates a comma splice, no punctuation creates a run-on, and a comma before “thus” still splices the clauses because “thus” is not a coordinating conjunction.'),

    q('rw2-16', SEC, 'Boundaries', 'medium',
        'Nadira Yusupova has taught literature for twenty years and published three books. Her debut novel ______ translated into twelve languages within five years of its publication.',
        STD,
        ['novel, a coming-of-age story set in a mountain village was',
         'novel a coming-of-age story set in a mountain village, was',
         'novel, a coming-of-age story set in a mountain village, was',
         'novel; a coming-of-age story set in a mountain village, was'], 2,
        'The phrase “a coming-of-age story set in a mountain village” is a nonessential appositive, so it must be set off by a pair of commas, one before and one after. The first choice omits the closing comma, the second omits the opening comma, and the fourth uses a semicolon where no independent clause precedes it.'),

    q('rw2-17', SEC, 'Boundaries', 'hard',
        'The port district has changed greatly since the shipping trade moved elsewhere. The harbor’s oldest warehouse—abandoned for decades and nearly demolished in ______ now houses a community theater, a bakery, and a small maritime museum.',
        STD,
        ['1998—', '1998,', '1998;', '1998:'], 0,
        'The interrupting phrase begins with a dash after “warehouse,” so it must end with a matching dash before the verb “houses.” Pairing a dash with a comma, a semicolon or a colon is inconsistent, and a semicolon or colon would also wrongly separate the subject from its verb.'),

    q('rw2-18', SEC, 'Boundaries', 'medium',
        'A research team tested a new temperature sensor in a greenhouse over two days. During the first trial, the sensor produced inconsistent ______ recalibrated it before repeating the experiment.',
        STD,
        ['readings, consequently, the team',
         'readings consequently, the team',
         'readings; consequently, the team',
         'readings, consequently; the team'], 2,
        'A conjunctive adverb such as “consequently” that joins two independent clauses takes a semicolon before it and a comma after it. The first choice is a comma splice, the second fuses the clauses with no stop between them, and the fourth places the semicolon after the adverb, where it breaks the link between “consequently” and its clause.'),

    q('rw2-19', SEC, 'Form, structure and sense', 'easy',
        'Visitors to the city museum can see most of its exhibits free of charge. The collection of rare coins, donated by three local families over the course of a century, ______ displayed in the museum’s east wing.',
        STD,
        ['are', 'is', 'were', 'have been'], 1,
        'The subject of the sentence is the singular noun “collection,” not “families” or “coins,” which sit inside modifying phrases. A singular subject takes the singular verb “is.” The other choices are plural verb forms, and each would agree only with a plural subject.'),

    q('rw2-20', SEC, 'Form, structure and sense', 'medium',
        'A university in a coastal city has redesigned its research-skills course for first-year students. The new training program teaches students to analyze data, to write concise reports, and ______.',
        STD,
        ['presenting their findings to an audience',
         'they present their findings to an audience',
         'the presentation of findings to an audience',
         'to present their findings to an audience'], 3,
        'The items in the series must be parallel: “to analyze,” “to write” and then “to present.” The gerund phrase, the full clause and the noun phrase in the other choices each break the pattern established by the two infinitives.'),

    q('rw2-21', SEC, 'Form, structure and sense', 'hard',
        'A team of researchers surveyed 400 students about a new school start time. Having reviewed the survey responses for three weeks, ______.',
        STD,
        ['the researchers concluded that the new schedule had improved attendance',
         'the researchers’ conclusion was that the new schedule had improved attendance',
         'attendance appeared to the researchers to have been improved by the new schedule',
         'it was concluded that the new schedule had improved attendance'], 0,
        'The opening participial phrase “Having reviewed the survey responses” must modify the person who did the reviewing, so the noun right after the comma has to be “the researchers.” In the other choices the phrase dangles, because it would illogically modify “conclusion,” “attendance” or the empty pronoun “it.”'),

    // ---------------------------------------------------------------- Expression of ideas
    q('rw2-22', EOI, 'Rhetorical synthesis', 'easy',
        '• The axolotl is a salamander native to lakes near Mexico City.\n• Adults reach about 25 centimeters in length.\n• Unlike most amphibians, axolotls keep their feathery external gills throughout their lives.\n• They can regrow lost limbs, parts of the heart, and portions of the brain.\n• Wild populations have declined sharply because of habitat loss.',
        'The student wants to emphasize the axolotl’s remarkable ability to regenerate. Which choice most effectively uses relevant information from the notes to accomplish this goal?',
        ['The axolotl, a salamander native to lakes near Mexico City, grows to about 25 centimeters in length.',
         'Wild axolotl populations have declined sharply because of habitat loss, which threatens this salamander of the Mexico City region.',
         'Unlike most amphibians, axolotls keep their feathery external gills for their whole lives rather than losing them.',
         'Axolotls, salamanders from lakes near Mexico City, can regrow lost limbs and even parts of their hearts and brains.'], 3,
        'Only the last choice draws on the note about regrowing limbs, heart tissue and brain tissue, which is the ability the student wants to emphasize. The other choices use accurate notes about size, population decline and gills, but none concerns regeneration.'),

    q('rw2-23', EOI, 'Rhetorical synthesis', 'medium',
        '• Crop rotation means growing different crops on the same field in successive seasons.\n• Legumes such as beans add nitrogen to the soil.\n• Cereals such as wheat remove large amounts of nitrogen.\n• A common cycle is beans, then wheat, then a resting year.\n• The practice was widespread in medieval Europe.',
        'The student wants to define crop rotation for readers unfamiliar with it and give an example of how it works. Which choice most effectively uses relevant information from the notes to accomplish this goal?',
        ['Crop rotation was widespread in medieval Europe, where farmers grew different crops on the same land.',
         'Crop rotation, the growing of different crops on one field in successive seasons, can follow a cycle such as beans, then wheat, then a resting year.',
         'Legumes such as beans add nitrogen to the soil, while cereals such as wheat remove large amounts of it.',
         'A common cycle is beans, then wheat, then a resting year, a pattern that was widespread in medieval Europe.'], 1,
        'The student needs both a definition and an example, and the second choice supplies the definition (different crops on one field in successive seasons) and the cycle of beans, wheat and a resting year. The third choice gives facts about nitrogen but never defines the practice, and the fourth gives an example without a definition. The first gives a definition-like phrase but offers only historical context, not an example of how it works.'),

    q('rw2-24', EOI, 'Rhetorical synthesis', 'hard',
        '• The Eastgate mural project began in 2021 with funding from a neighborhood association.\n• Forty volunteers, ages 12 to 70, painted a wall 30 meters long.\n• The mural depicts the district’s history as a textile-mill town.\n• Residents reported less graffiti on the street in the year after the mural was completed.\n• The project cost about $8,000, mostly for paint and scaffolding.',
        'The student wants to present a documented effect of the mural project on its surrounding street. Which choice most effectively uses relevant information from the notes to accomplish this goal?',
        ['Forty volunteers, ages 12 to 70, painted a wall 30 meters long as part of the Eastgate project.',
         'Funded by a neighborhood association, the Eastgate project cost about $8,000, mostly for paint and scaffolding.',
         'In the year after the Eastgate mural was completed, residents reported less graffiti on the street.',
         'The Eastgate mural, painted by forty volunteers, depicts the district’s history as a textile-mill town.'], 2,
        'An effect on the street is an outcome that occurred after the project, and only the note about reduced graffiti reports one. The other choices describe the project’s labor, funding and subject matter, which are accurate details about how the mural was made but not about what changed on the street.'),

    q('rw2-25', EOI, 'Transitions', 'easy',
        'The park’s new bike lanes were expected to reduce traffic congestion on the main road. ______ congestion rose by 6 percent during the first year after the lanes opened.',
        TRN,
        ['For example,', 'However,', 'Similarly,', 'As a result,'], 1,
        'The first sentence states an expectation and the second reports the opposite outcome, so a contrast transition such as “However” is needed. “As a result” would wrongly present the rise as caused by the expectation, and “For example” and “Similarly” introduce an illustration or a parallel, neither of which is present.'),

    q('rw2-26', EOI, 'Transitions', 'medium',
        'Honeybees communicate the location of food through movement. ______ a forager returning to the hive performs a dance whose angle and duration indicate the direction and distance of the flowers.',
        TRN,
        ['Specifically,', 'Nevertheless,', 'Otherwise,', 'Likewise,'], 0,
        'The second sentence gives the detailed way in which bees communicate through movement, so “Specifically” is the logical link. “Nevertheless” and “Otherwise” signal contrast or an alternative condition, and “Likewise” signals a parallel case, none of which the passage presents.'),

    q('rw2-27', EOI, 'Transitions', 'hard',
        'Supporters of the four-day workweek often point to higher employee satisfaction. ______ the evidence on productivity is mixed, with some firms reporting gains and others reporting no change at all.',
        TRN,
        ['Consequently,', 'Likewise,', 'In addition,', 'Even so,'], 3,
        'The second sentence concedes the supporters’ point but notes that productivity results are inconclusive, so a concessive transition such as “Even so” fits. “Consequently” would claim that mixed productivity results follow from satisfaction, and “Likewise” and “In addition” would present the mixed evidence as another point in favor of the workweek, which it is not.'),
];
