// Original FocusED teaching passages and practice. The named studies are fictional.
// These workshops extend the existing Reading unit; they are not full mocks or band predictions.
const q = (key, skill, question, answer, minutes) => ({ key, skill, question, answer, minutes });

export const IELTS_MASTERY_WORKSHOPS = [
  {
    key: 'trace-claims-and-sources',
    title: 'Trace claims to sources and keep the writer’s view separate',
    subjectKey: 'ielts-academic-reading',
    unitKey: 'reading-evidence',
    order: 1,
    body: `Learning outcomes
Match a statement to the person who actually makes it, distinguish a speaker’s earlier position from a revised one, and recognise when the writer evaluates a reported claim. You will practise matching features and sentence endings, then use the same evidence discipline for Yes, No and Not Given decisions. The studies and people in this workshop are fictional. Their results exist to support close reading, rather than to make claims about real research.

## Read relationships before collecting keywords
A matching task can place the same topic beside several names. A researcher who describes an explanation may reject it in the following sentence. Another may accept the result but disagree about its use. Record a compact relationship: person, position, qualification. For example, “Noor: supports a limited trial; rejects immediate expansion” is more useful than “Noor: expansion”. Keep the smallest evidence span that proves the complete statement, including any correction or contrast.

Task instructions control whether you can reuse a letter. In this workshop, reuse is explicitly allowed where stated. Do not distribute answers evenly or assume that each person must appear once. A claim can also be paraphrased without sharing the passage’s main noun. “Before changing everyday practice” can express the same timing relationship as “prior to routine adoption”. The action and its condition must still agree.

## Original passage: opening a collection after dark
A. Three researchers reviewed a fictional museum’s experiment with evening access to its study collection. The museum opened the collection on six Thursday evenings. Entry required a free reservation. Staff recorded attendance and conducted voluntary exit interviews. The review distinguished reaching new visitors from increasing the total number of visits: an existing visitor returning twice could increase the latter without adding anyone to the former.

B. Mira Chen initially expected the evening sessions mainly to attract people who had never visited. After checking reservation histories, she withdrew that prediction. Most attendees already had museum accounts, although some had previously used only weekend sessions. Chen argued that a later opening time could still improve access for existing visitors. She recommended asking visitors about their available hours before deciding whether to continue the experiment.

C. Leon Hart concentrated on the interview results. Several interviewees praised the quiet rooms, but Hart noted that interviews excluded people who left before the interviewer arrived. He proposed placing a short questionnaire beside the exit from the moment each session began. This would offer earlier leavers a way to respond, although completing it would remain optional. Hart did not claim that this change would remove all response bias.

D. Ada Noor examined the staffing records. Evening staffing used more paid hours per opening than ordinary daytime staffing. She therefore opposed immediate weekly expansion, while supporting two further sessions to test a different rota. The review’s writer endorses Noor’s limited trial but rejects the suggestion, made by an unnamed trustee, that higher staffing costs alone prove the sessions have no public value. Cost and public value, the writer argues, answer different questions.

Worked example 1 — match the whole claim
Match “Changed an expectation after examining records” to Chen, Hart or Noor. Chen is the answer. Paragraph B supplies both the initial prediction and its withdrawal after the reservation check. Hart proposes changing a collection method; he does not change a prediction about who attends. Noor proposes another trial; the passage does not describe a previous expectation of hers. All three researchers recommend something, so the shared idea of change cannot decide the match.

For “Supported further testing before a wider commitment”, choose Noor. Her opposition concerns immediate weekly expansion, not every future evening opening. The two additional sessions are a restricted test of a new rota. A distractor such as “Wanted all evening access to end” would reverse this position. Check the object of a negative word: opposed expansion does not mean opposed the experiment itself.

Worked example 2 — attach the right ending
Complete “Hart’s revised feedback method would…” with one ending: A, guarantee a response from every visitor; B, allow earlier leavers to submit feedback; C, establish the museum’s staffing cost. Choose B. The questionnaire would be available from the start. Optional participation rules out A’s guarantee. Staffing belongs to Noor’s investigation, so C combines a real topic with the wrong researcher and method. Read the completed sentence aloud to confirm grammar, then prove its meaning from the passage.

## Identify whose view is being judged
For a writer’s-view task, trace the reporting language. “An unnamed trustee” introduces someone else’s position. “The writer endorses” and “rejects” establish the author’s own judgement. The statement “The writer thinks cost alone determines public value” receives No: the final sentence explicitly separates those questions. It is not Not Given merely because a trustee first mentions the idea. The writer then supplies a clear rejection.

By contrast, “The writer thinks the new rota will definitely reduce costs” is Not Given. Endorsing a test does not establish confidence in its result. The passage supplies neither a guaranteed saving nor a guaranteed failure. Yes requires support for the stated view, No requires a contrary view, and Not Given applies when that particular judgement is absent. Avoid replacing this comparison with a guess about sensible museum management.

Self-checks with answers
1. In the museum passage, who recommends collecting information about visitors’ available hours, and what evidence identifies the source?
Answer: Chen. Paragraph B explicitly recommends asking about available hours before deciding whether to continue. Hart’s questionnaire concerns feedback from earlier leavers, a different purpose.

2. The statement says, “Hart claims his proposal will eliminate every source of response bias.” Is this supported, contradicted or unstated?
Answer: Contradicted. Paragraph C explicitly says he did not claim the change would remove all response bias. The proposal changes who has an opportunity to respond; participation remains optional.

3. Does the museum passage establish that Noor prefers the new rota to every other possible staffing arrangement?
Answer: No. It establishes her support for testing that rota, without comparing it with every alternative. A matching statement making that universal comparison would lack evidence.

## Review your reasoning
For each mistake, write the source name, the exact relationship you missed and the word that changed the claim. Useful categories include wrong person, earlier view treated as current, optional turned into guaranteed, and reported opinion treated as the writer’s judgement. Then repair the statement using only passage evidence. This makes review a repeatable reading method instead of memorising a letter.`,
    questions: [
      q('seed-archive-source-matching', 'Matching features, revised views and conditional recommendations', `Original fictional passage: protecting a seed archive
Rina Sol studied the movement of containers inside a seed archive. At first she suspected that containers were being misplaced because staff used similar labels. An audit showed that the labels were distinct; the errors occurred when containers were returned to shelves without their locations being logged. Sol withdrew her label explanation and recommended scanning a shelf code whenever a container was returned. She said the change should be tested on one aisle before being introduced throughout the archive.

Omar Vale investigated staff training. He found that new assistants could follow the written storage procedure but often misunderstood the reason for the temperature checks. He proposed a short demonstration connecting the check to the archive’s storage requirements. Vale supported revising the training before purchasing additional monitoring devices. He did not investigate shelf-location errors.

Tessa Lin considered access for visiting researchers. The archive used to require every visitor to attend a full induction, even on a return visit within the same month. Lin recommended keeping the full induction for first visits but giving recent return visitors a shorter reminder. She opposed removing induction completely. Unlike Sol, she recommended implementing her change across the archive immediately.

Match each statement to A, Rina Sol; B, Omar Vale; or C, Tessa Lin. You may use each letter more than once.
1. Rejected an initial explanation after inspecting records.
2. Wanted a change to be tested in a limited area first.
3. Recommended improving understanding before buying more equipment.
4. Proposed different procedures for first-time and recent returning users.
5. Supported retaining a requirement while shortening it for one group.`, `1. A — Sol’s audit located the problem in unlogged returns, so she withdrew her explanation about similar labels.
2. A — she explicitly proposed testing the shelf scan on one aisle before wider introduction. Lin favoured immediate archive-wide implementation.
3. B — Vale wanted the training demonstration before additional monitoring devices. This is an order of actions, not a claim that equipment is useless.
4. C — Lin kept the full induction for first visits and proposed a reminder for recent return visits.
5. C — her shorter reminder preserves induction in modified form; the text says she opposed removing it completely.
The repeated letters are permitted. The correct distribution follows the evidence rather than a one-person-one-answer assumption.`, 14),
      q('urban-map-writer-views', 'Writer attribution and Yes/No/Not Given', `Original fictional passage: maps made by volunteers
Some city officials argue that a map produced by volunteers cannot be useful unless every entry has been checked by a professional surveyor. That requirement is excessive. An unverified map can help a research team identify places to investigate, provided that uncertain entries are clearly marked and the map is not treated as a final record of conditions. Professional verification remains necessary before the map is used to determine the exact boundary of a building project.

A volunteer group in Marlow marked possible public drinking-water points. Its first map contained several entries based on old photographs. The group removed these after a visit showed that the taps were no longer present. This correction illustrates a useful strength: an open record can be revised when better evidence arrives. It does not establish that every remaining entry is accurate.

The group’s coordinator says the map increased visits to public parks. The available record does not justify that conclusion. Park visits were not counted before the map appeared, and the team has supplied no comparison with parks absent from the map. The map may help people plan a journey, but this possible benefit should be investigated rather than announced as an established result. The writer considers careful documentation of uncertainty a condition of responsible use, not a reason to abandon volunteer mapping.

Write YES if the statement agrees with the writer’s view, NO if it contradicts it, or NOT GIVEN if the writer’s view is not stated.
1. A map with unverified entries can have a legitimate preliminary use.
2. Volunteer mapping should be abandoned whenever an incorrect entry is discovered.
3. The evidence presented establishes that the map increased park visits.
4. Professional verification is needed before using a map to determine an exact building-project boundary.
5. Volunteer mapping is less expensive than professional surveying.`, `1. YES — the writer explicitly allows an unverified map to identify places for investigation, with uncertainty marked and no claim that it is a final record.
2. NO — the correction is described as a strength, and the last sentence explicitly rejects abandonment as the implication of uncertainty.
3. NO — the writer says the available record does not justify the coordinator’s conclusion and identifies missing baseline and comparison data.
4. YES — the first paragraph expressly requires professional verification for that precise boundary use.
5. NOT GIVEN — neither cost nor a cost comparison is discussed. The distinction between volunteers and professionals supplies no cost figure or authorial judgement about expense.
Keep the coordinator’s claim separate from the writer’s assessment of it.`, 15),
      q('delivery-study-sentence-endings', 'Matching sentence endings with scope and attribution', `Original fictional passage: a depot’s delivery trial
A parcel depot compared two routes for one month. The routes had the same number of scheduled stops, but the riverside route contained more apartment buildings. Each driver recorded the time spent travelling and the time spent handing over parcels. The depot analyst, Nina Reed, found similar travel times on the two routes. Handover took longer on the riverside route because drivers more often needed to contact residents at shared entrances.

Reed cautioned against concluding that every route with apartment buildings would have the same delay. Entrance arrangements varied, and this trial used only two routes. She proposed recording the type of entrance at each stop in a larger study. The transport manager, Pavel Ames, suggested buying faster vehicles to solve the recorded difference. Reed rejected that proposal as an explanation-based response: the measured difference occurred during handover, not travel.

Driver Lia Dunn reported that advance messages sometimes helped residents meet her at an entrance. She recommended a small test of such messages, with residents free to decline. The report’s writer supported testing Dunn’s suggestion but did not claim it would remove all delays. The writer also agreed with Reed that the next study should distinguish entrance types.

Match beginnings 1–4 to endings A–F. Use each ending once. Two endings are unused.
1. The longer total on the riverside route was linked to
2. Reed’s proposed larger study would record
3. Dunn’s suggested test would involve
4. The writer’s position supports

A. a guarantee that advance messages eliminate every delay.
B. the type of entrance at individual stops.
C. more time spent handing parcels to recipients.
D. optional advance messages to residents.
E. faster vehicles as the demonstrated solution.
F. testing a proposal without promising its success.`, `1. C — travel times were similar, while handover took longer at shared entrances. More scheduled stops cannot explain the difference because stop numbers were equal.
2. B — Reed explicitly wanted entrance type recorded in the larger study. She did not propose assuming that all apartment routes behave alike.
3. D — Dunn proposed advance messages and allowed residents to decline, making participation optional.
4. F — the writer supported a test but made no guarantee about removing all delays.
A is too strong and is explicitly excluded by the writer’s qualification. E is Ames’s suggestion, which Reed rejects because faster travel does not address the measured handover difference.`, 14),
    ],
  },
  {
    key: 'reconstruct-process-evidence',
    title: 'Reconstruct a process and answer within the evidence',
    subjectKey: 'ielts-academic-reading',
    unitKey: 'reading-evidence',
    order: 2,
    body: `Learning outcomes
Locate a specific detail even when several paragraphs discuss the same process, connect conditions to the correct branch, and complete notes using the requested words. You will distinguish a process’s normal route from an exception and check what a reported comparison can establish. The following recycling project is fictional. Treat its described steps as the evidence for the exercises, without importing assumptions about how real recycling facilities operate.

## Build a process map with conditions
First identify the input, the main stages, the decision points and the output. A useful scratch map might read “arrival; inspect; accept or divert; prepare; test; release”. Keep a condition beside the action it controls. “If damp, hold” is different from “hold every batch”. A time expression may also matter: a material can be labelled before washing even though washing appears earlier in the question list. Find the process relationship rather than trusting the order of the questions.

Matching information asks where a particular detail is stated. It does not ask for the paragraph’s main purpose. A paragraph about inspection can contain one sentence explaining a delay. That sentence can make it the answer to a question about the reason for a delay, even when “inspection” would be its best heading. Read the exact instruction about reusing letters. Do not allocate a new paragraph merely because you have already used one.

## Original passage: a workshop for recovered stone
A. A fictional design workshop makes demonstration panels from small stone fragments recovered during building repairs. Each arriving container receives a batch label before it is opened. The label identifies the repair site and the date of collection. This allows staff to trace a panel’s material later. The workshop does not accept fragments collected from unknown sites, even when their appearance resembles material it already uses.

B. Staff spread accepted fragments on a sorting bench. Pieces carrying paint are separated and sent to a specialist processor; they never enter the workshop’s panel mixture. The remaining pieces pass through a screen that removes loose dust. Staff then wash them in a shallow tank. One delivery had to wait for two days because the workshop’s only washing tank was being repaired. Its batch label remained attached throughout the wait.

C. Washed fragments are placed on drying racks. A member of staff weighs a sample twice, four hours apart. If the second mass is lower, the fragments remain on the racks for another cycle. Only when the two measurements are equal does the batch move to mixing. Equal measurements are the workshop’s operating criterion; the passage makes no claim that this establishes a material’s suitability for every other purpose.

D. The dry fragments are combined with a binder and pressed into panels. Each batch produces one test panel before the others are released for display. Panels that fail the workshop’s surface check are broken up for a separate training activity; they are not sold. In the first trial, the team compared the time required to prepare two fragment sizes. It did not measure how long finished panels would last outdoors. The manager therefore requested a weathering study before recommending outdoor installation.

Worked example 1 — match information, not a heading
Where is the reason for a temporary interruption given? Choose B. The only washing tank was under repair, causing a two-day wait. Paragraph C describes a conditional drying cycle, but it does not report a temporary equipment interruption. Where is a rule excluding an input despite its appearance given? Choose A. Unknown origin excludes the fragments even if they look suitable. A paragraph can answer an information question through one precise sentence rather than its broad topic.

For a short process map, preserve both routes in paragraph B. “Painted pieces → specialist processor” and “remaining pieces → screen → washing” are separate branches. A summary saying “All fragments are washed and then sent to a specialist” would merge them and reverse the meaning. Draw an arrow only when the text supplies the relationship. Physical closeness on a page is not evidence that one step causes another.

Worked example 2 — fit evidence to a gap
Complete “Before opening a container, staff attach a ___” using NO MORE THAN TWO WORDS FROM THE PASSAGE. The answer is batch label. It is an exact two-word phrase and fits the printed article a. “A batch label” repeats that article and exceeds the limit. “Identification tag” communicates a plausible meaning but is not copied from the passage. If the question instead asked for the place of washing, shallow tank would fit; sorting bench belongs to the preceding stage.

Now complete “The drying check compares two measurements of ___” using ONE WORD FROM THE PASSAGE. The answer is mass. The second mass is compared with the first; four hours is the interval between measurements, not their quantity. A nearby number is often easy to find but may answer a different question. Identify the grammatical and logical role of a gap before copying a phrase.

## Test the size of the conclusion
“Every batch leaves the drying racks after four hours” is False. Four hours separates measurements; a lower second mass triggers another cycle. “The first trial established outdoor durability” is also False because outdoor lifetime was not measured. “Smaller fragments cost less to transport” is Not Given: neither transport cost nor the direction of a cost comparison appears. An untested property and a reported adverse result are different evidence states. Do not turn absence of testing into proof that the panels fail outdoors.

Self-checks with answers
1. Which paragraph explains both the fate of painted pieces and an equipment-related delay? May the same paragraph support two answers if instructions allow reuse?
Answer: B. It gives the specialist route and the tank repair. Yes; repeated letters are valid when the task permits them. There is no rule that each paragraph must be used once.

2. Complete “Fragments are dried on ___” with NO MORE THAN TWO WORDS FROM THE PASSAGE.
Answer: drying racks. These are the exact two words naming the drying location. The sorting bench and shallow tank serve different stages.

3. Does the outdoor-installation recommendation show that the first trial found poor weather resistance?
Answer: No. Outdoor lifetime was not measured. The manager requests a future weathering study, so the passage supplies uncertainty about that property rather than an observed failure.

## Review your reasoning
After answering, verify one complete chain: question wording, paragraph, evidence phrase and answer. For completion, count the submitted words and read them in the printed sentence. For a claim judgement, underline the condition, quantity or comparison that decides it. Record whether an error came from the wrong stage, a missed branch, an invented result or a broken word limit. A correct word copied from the wrong relationship is still an unsupported answer.`,
    questions: [
      q('acoustic-tiles-process-completion', 'Process branches, sequence and word-limit completion', `Original fictional passage: making acoustic display tiles
A design laboratory uses rejected wool cloth to make experimental display tiles. On arrival, the cloth is spread on an inspection table. Any cloth containing metal fasteners is diverted to a separate recovery service. Only cloth without metal enters the tile process. Staff cut that cloth into strips and wash the strips in a water tank.

After washing, the strips are placed on drying racks. The technician checks the racks each morning. If the strips still feel damp, they remain there; they are not mixed with dry strips from another batch. Once dry, each batch is packed into labelled sacks. The sacks carry a batch number so the material can be traced after production.

For each batch, staff mix the dry strips with a measured quantity of starch paste. The mixture is placed in rectangular moulds and compressed. The moulded tiles then rest for two days in a ventilated cabinet. Before any tile goes to an exhibition, a technician measures its thickness and records the result. Tiles outside the laboratory’s thickness range are retained for staff demonstrations. This trial does not investigate fire resistance or suitability for use in occupied buildings.

Complete the process notes using NO MORE THAN TWO WORDS FROM THE PASSAGE for each gap.
1. Cloth with metal fasteners goes to a separate ___.
2. Eligible strips are washed in a ___.
3. After drying, material is held in ___ carrying a batch number.
4. Dry strips are combined with ___.
5. Before exhibition, staff record a measurement of each tile’s ___.
Then answer: 6. Does a tile’s acceptance for exhibition establish its suitability for an occupied building?`, `1. recovery service — the metal-containing cloth is diverted before the washing route. Exactly two words.
2. water tank — the inspection table is used before cutting and washing. Exactly two words.
3. labelled sacks / sacks — both occur in the passage, identify the containers used after drying and fit the two-word maximum. The longer answer preserves the descriptive phrase.
4. starch paste — the dry strips are mixed with this material before moulding. Exactly two words.
5. thickness — the final check measures this property. One word; neither fire resistance nor a building-use assessment is performed.
6. No. Exhibition release follows the laboratory’s thickness check. The last sentence explicitly excludes investigation of suitability for occupied buildings, so no conclusion about that use follows.
All five completion answers occur verbatim in the passage and fit both the gaps and the stated maximum.`, 15),
      q('street-tree-information-matching', 'Matching specific information across repeated topics', `Original fictional passage: a street-tree watering review
A. A district planted young trees along four streets and recorded each tree’s location on a paper plan. During a review, staff discovered that the plan assigned the same location code to two different trees. They issued a corrected plan before comparing any watering records. The review did not remove either tree from the project.

B. Two streets used timed watering, while two used visits scheduled after staff checked the soil. The district counted total water use for each street. Timed watering used less staff travel time, but the recorded water totals alone could not show which method kept individual trees healthier. Staff had not recorded a separate health measure for each tree.

C. In a short resident survey, people near the trees were asked whether watering visits obstructed the pavement. Only twelve households replied, all on one street. The report included their comments but warned against treating them as the views of the whole district. It did not interpret a lack of replies from other streets as approval of the visits.

D. For the next review, the team will record tree health alongside water use and staff travel. It will also invite residents from every street to take part in interviews at several times of day. The author recommends making this broader evidence available before choosing a single watering method for all future planting. No final district-wide method has yet been selected.

Which paragraph, A–D, contains the following information? You may use each letter more than once.
1. A correction made because two objects shared one identifier.
2. A reason one set of comments cannot represent the wider population.
3. A proposed addition that directly addresses an unmeasured outcome.
4. A comparison showing an advantage in staff travel time.
5. A warning that a missing response does not show agreement.`, `1. A — two trees shared one location code, and staff corrected the plan before comparison. The trees themselves remained in the project.
2. C — only twelve households replied, and all were on one street. The report explicitly limits how widely their comments can represent residents.
3. D — recording tree health adds the outcome missing from the earlier comparison described in B. The question asks where the proposed addition appears, so D is required.
4. B — timed watering used less staff travel time. This is a specific advantage, without establishing that it was best on every measure.
5. C — the report says silence from the other streets was not interpreted as approval.
The repeated C is allowed. Matching a detail does not require choosing a different paragraph for every statement or selecting a heading for the whole paragraph.`, 14),
      q('research-notes-claim-boundaries', 'True/False/Not Given, time frames and denominators', `Original fictional passage: reading notes in a short course
A college offered an optional method for organising research notes during a six-week course. All sixty students attended the course, but only forty chose to use the new method. The other twenty continued using their existing methods. Staff compared the time each group took to locate a previously recorded quotation during a classroom task in the final week. The new-method group found quotations faster on average. The groups had not been assigned randomly, and no comparison of their starting search times was available.

After the task, thirty of the forty users of the new method completed a questionnaire. Twenty-four of those thirty said they intended to continue using it. The other six said they would return to their previous method. The ten users who did not answer were not contacted again. The questionnaire asked about intended use, not whether students actually used the method later.

The report recommended another trial with randomly assigned groups and an initial search task. It explicitly stated that the present comparison did not establish that the note method caused the difference in search time. The college had not decided whether to recommend the method to every student. The report gave no information about the price of the materials used by either group.

Write TRUE, FALSE or NOT GIVEN for each statement.
1. Every student on the course used the new method.
2. The new-method group located quotations faster on average in the final task.
3. More than half of all forty users said they intended to keep using the method.
4. Every questionnaire respondent intended to continue using the method.
5. The study established that the new method caused faster searching.
6. The new method required more expensive materials than the existing methods.
7. The questionnaire measured students’ actual use after the course.`, `1. FALSE — forty of sixty used it; twenty retained their existing methods.
2. TRUE — the passage explicitly reports the faster average in the final-week task.
3. TRUE — twenty-four of all forty users expressed that intention: 24/40 = 60%. The ten nonrespondents need no assumed opinion for twenty-four to exceed half of forty.
4. FALSE — six of the thirty respondents said they would return to the previous method.
5. FALSE — the report explicitly states that the comparison did not establish causation. Faster final performance is reported, but random assignment and starting-time comparisons are absent.
6. NOT GIVEN — the passage supplies no prices or comparative judgement about material cost.
7. FALSE — it asked about intended future use, not observed use after the course.
Keep respondents, users and all course students as three separate groups. Preserve the difference between a stated intention and later behaviour.`, 16),
    ],
  },
];
