import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import { mockExams, findMockExam } from '../content/mock-exams.mjs';
import { ieltsWritingMocks } from '../content/ielts-writing-mocks.mjs';
import { ieltsSpeakingMocks } from '../content/ielts-speaking-mocks.mjs';
import * as physics from '../content/physics-9702-topicals.mjs';
import { filterPhysicsTopics, physicsTopics, PHYSICS_TOPICALS_PATH, PHYSICS_TOPICAL_COURSE } from '../content/physics-9702-topicals.mjs';
import { csTopics, filterCsTopics, CS_TOPICALS_PATH, CS_TOPICAL_COURSE } from '../content/cs-9618-topicals.mjs';
import * as topicals from '../app/lib/topicals.mjs';
import { practiceStarterHref, practiceStarters } from '../content/practice-starters.mjs';
import { allDrills, drillHref } from '../app/lib/sat-drill.mjs';
import { SAT_MODULE_MANIFEST } from '../content/sat-module-manifest.mjs';
import * as satPracticeTests from '../content/sat-practice-tests.mjs';
import { publicStudyGuides } from '../content/public-study-guides.mjs';
import * as homeCopy from '../app/lib/home-discovery-copy.mjs';
import * as practiceCopy from '../app/lib/practice-entry-copy.mjs';
import * as satLinks from '../app/lib/sat-study-links.mjs';
import { interfaceCopy } from '../app/locales/interface.mjs';
import { COURSE_PREP_LINKS } from '../app/lib/prep-course-links.mjs';
import { mockResults } from '../app/lib/mock-exam.mjs';
import { UZBEKISTAN_PRACTICE } from '../app/lib/uzbekistan-assessments.mjs';
import { yadiMocks } from '../content/yadi-mocks.mjs';
import { alevelMocks } from '../content/alevel-pure-mocks.mjs';

const require = createRequire(import.meta.url);
const swc = require('next/dist/build/swc');
await swc.loadBindings();
const jsx = (type, props) => ({ type, props });
const text = node => node == null || typeof node === 'boolean' ? '' : Array.isArray(node) ? node.map(text).join('') : typeof node === 'object' ? text(node.props?.children) : String(node);
const nodes = node => node == null || typeof node !== 'object' ? [] : Array.isArray(node) ? node.flatMap(nodes) : [node, ...nodes(node.props?.children)];
const compile = async path => (await swc.transform(readFileSync(path, 'utf8'), { filename: path, jsc: { parser: { syntax: 'ecmascript', jsx: true }, transform: { react: { runtime: 'automatic' } } }, module: { type: 'commonjs' } })).code;

function load(code, extra = {}) {
  const module = { exports: {} };
  vm.runInNewContext(code, {
    module, exports: module.exports,
    require: name => {
      if (name in extra) return extra[name];
      if (name === 'react/jsx-runtime') return { jsx, jsxs: jsx };
      if (name === 'next/link') return { __esModule: true, default: 'a' };
      if (name.endsWith('.css')) return { __esModule: true, default: {} };
      if (name.endsWith('content/mock-exams.mjs')) return { mockExams, findMockExam };
      if (name.endsWith('ielts-writing-mocks.mjs')) return { ieltsWritingMocks };
      if (name.endsWith('ielts-speaking-mocks.mjs')) return { ieltsSpeakingMocks };
      if (name.endsWith('sat-module-manifest.mjs')) return { SAT_MODULE_MANIFEST };
      if (name.endsWith('sat-practice-tests.mjs')) return satPracticeTests;
      if (name.endsWith('sat-study-links.mjs')) return satLinks;
      if (name.endsWith('home-discovery-copy.mjs')) return homeCopy;
      if (name.endsWith('practice-entry-copy.mjs')) return practiceCopy;
      if (name.endsWith('PracticeResult')) return { LastResult: 'last-result', ClearResults: 'clear-results' };
      if (name.endsWith('sat-drill.mjs')) return { drillSetCount: () => 2 };
      if (name.endsWith('SkillsMap')) return { __esModule: true, default: 'skills-map' };
      if (name.endsWith('MistakesCard')) return { __esModule: true, default: 'mistakes-card' };
      if (name.endsWith('OfficialPractice')) return { __esModule: true, default: 'official-practice' };
      if (name.endsWith('StudyPlan')) return { __esModule: true, default: 'study-plan' };
      if (name.endsWith('practice-search.mjs')) return { buildPracticeIndex: () => [] };
      if (name.endsWith('PracticeSearch')) return { __esModule: true, default: 'practice-search' };
      if (name.endsWith('public-site.mjs')) return { publicPageMetadata: value => value };
      if (name.endsWith('uzbekistan-assessments.mjs')) return { UZBEKISTAN_PRACTICE };
      if (name.endsWith('yadi-mocks.mjs')) return { yadiMocks };
      if (name.endsWith('alevel-pure-mocks.mjs')) return { alevelMocks };
      if (name.endsWith('GuestOnly')) return { __esModule: true, default: 'guest-only' };
      if (String(name).endsWith('ui-locale.mjs')) return { uiLocale: () => 'en-GB' };
      throw new Error('Unexpected dependency: ' + name);
    },
  });
  return module.exports;
}
const stub = name => ({ __esModule: true, default: name });

async function renderShell(file, language = 'en') {
  const exports = load(await compile(file), {
    react: { useEffect() {}, useLayoutEffect() {}, useRef: () => ({ current: null }), useState: initial => [initial, () => {}] },
    'next/navigation': { usePathname: () => '/' },
    '../contexts/AuthContext': { useAuth: () => ({ user: null, isAuthenticated: false, logout() {} }) },
    '../contexts/LanguageContext': { useLanguage: () => ({ language, ui: interfaceCopy[language] || interfaceCopy.en, t: { logout: 'Log out' } }) },
    './AppearanceControls': stub('appearance'), './Logo': stub('logo'), './TokenBalance': stub('tokens'), './SocialLinks': stub('social'),
    './ai-tokens.module.css': { default: {} },
  });
  return nodes(exports.default({}));
}

const links = tree => tree.filter(node => node.type === 'a').map(node => ({ href: node.props.href, label: text(node).trim(), node }));
const SAT_ROUTES = new Set(['/mock-exams', '/mock-exams/sat', '/mock-exams/ielts', '/mock-exams/sat-modules', '/mock-exams/ielts-listening', '/mock-exams/listening-full', '/mock-exams/writing', '/mock-exams/speaking', '/mock-exams/topic', '/exam-prep', '/learn']);
function routeExists(href) {
  const url = new URL(href, 'https://focused.test');
  const path = url.pathname;
  if (path === '/question-bank') return existsSync('app/question-bank/page.js');
  if (path === '/mock-exams/sat/adaptive') return existsSync('app/mock-exams/sat/adaptive/page.js');
  if (SAT_ROUTES.has(path)) return true;
  if (path === PHYSICS_TOPICALS_PATH) return existsSync('app/mock-exams/physics-9702/page.js');
  if (path === CS_TOPICALS_PATH) return existsSync('app/mock-exams/cs-9618/page.js');
  if (path === UZBEKISTAN_PRACTICE) return existsSync('app/mock-exams/uzbekistan/page.js');
  if (path === '/resources/calculators') return existsSync('app/resources/calculators/page.js');
  if (path === '/exam-creator') return existsSync('app/exam-creator/page.js');
  if (path === '/' && url.hash === '#checker-title') {
    return readFileSync('app/HomePage.js', 'utf8').includes('id="checker-title"');
  }
  let match;
  if ((match = /^\/mock-exams\/writing\/([^/]+)$/.exec(path))) return ieltsWritingMocks.some(item => item.id === match[1]);
  if ((match = /^\/mock-exams\/speaking\/([^/]+)$/.exec(path))) return ieltsSpeakingMocks.some(item => item.id === match[1]);
  if (path === '/mock-exams/contest') return existsSync('app/mock-exams/contest/page.js');
  if (path === '/mock-exams/report') return existsSync('app/mock-exams/report/page.js');
  if ((match = /^\/mock-exams\/([^/]+)$/.exec(path))) return Boolean(findMockExam(match[1]));
  if (Object.keys(practiceStarters).some(track => practiceStarterHref(track) === path)) {
    return existsSync('app/mock-exams/skills-check/[track]/page.js');
  }
  if ((match = /^\/learn\/([^/]+)$/.exec(path))) return publicStudyGuides.some(guide => guide.slug === match[1]);
  if ((match = /^\/exam-prep\/([a-z-]+)$/.exec(path))) return existsSync('app/exam-prep/[type]/page.js');
  return false;
}

test('Practice is reachable from the desktop navigation, the mobile menu and the footer in every language', async () => {
  for (const language of Object.keys(practiceCopy.practiceEntryCopy)) {
    const nav = await renderShell('app/components/Navbar.js', language);
    const navs = nav.filter(node => node.type === 'nav');
    assert.equal(navs.length, 2, 'desktop and mobile navigation');
    const desktopLinks = links(nodes(navs[0])), mobileLinks = links(nodes(navs[1]));
    const label = practiceCopy.practiceEntryCopy[language].nav;
    assert.ok(label && label.length <= 12, language + ': short navigation label');
    assert.deepEqual(desktopLinks.filter(link => link.href === '/mock-exams').map(link => link.label), [label]);
    assert.deepEqual(mobileLinks.filter(link => link.href === '/mock-exams').map(link => link.label), [label], language + ': listed exactly once in the mobile menu');
    const order = desktopLinks.map(link => link.href);
    assert.ok(order.indexOf('/exam-prep') + 1 === order.indexOf('/mock-exams'), 'Practice sits next to Exam preparation');
    const footer = await renderShell('app/components/PublicFooter.js', language);
    assert.ok(links(footer).some(link => link.href === '/mock-exams' && link.label === label), language + ': footer link');
  }
});

test('The hub, SAT centre and IELTS centre have one heading, resolvable anchors and only working links', async () => {
  for (const [file, expectedIds] of [['app/mock-exams/page.js', ['sat', 'ielts', 'yadi', 'full-reading', 'ielts-listening', 'ielts-speaking', 'topic-practice', 'centres']], ['app/mock-exams/sat/page.js', ['reading-writing', 'math']], ['app/mock-exams/ielts/page.js', ['reading', 'listening', 'writing', 'speaking']]]) {
    const tree = nodes(load(await compile(file)).default({}));
    assert.equal(tree.filter(node => node.type === 'h1').length, 1, file + ': one h1');
    assert.equal(tree.filter(node => node.type === 'main').length, 0, file + ': the shell owns main');
    const ids = tree.map(node => node.props?.id).filter(Boolean);
    assert.equal(new Set(ids).size, ids.length, file + ': unique ids');
    for (const id of expectedIds) assert.ok(ids.includes(id), file + ': #' + id);
    for (const { href } of links(tree)) {
      if (/^https:/.test(href)) continue;
      if (href.startsWith('#')) { assert.ok(ids.includes(href.slice(1)), file + ': in-page anchor ' + href); continue; }
      assert.ok(routeExists(href), file + ': dead link ' + href);
    }
  }
  // Anchors that other pages link to must exist on the page they point at.
  const hubIds = nodes(load(await compile('app/mock-exams/page.js')).default({})).map(node => node.props?.id);
  assert.ok(hubIds.includes('sat') && hubIds.includes('ielts-listening'));
  const targets = { '/mock-exams/sat': nodes(load(await compile('app/mock-exams/sat/page.js')).default({})).map(node => node.props?.id), '/mock-exams/ielts': nodes(load(await compile('app/mock-exams/ielts/page.js')).default({})).map(node => node.props?.id) };
  const hub = links(nodes(load(await compile('app/mock-exams/page.js')).default({})));
  for (const { href } of hub.filter(link => link.href.includes('#') && link.href.startsWith('/mock-exams/'))) {
    const [path, hash] = href.split('#');
    assert.ok(targets[path].includes(hash), 'hub link ' + href + ' points at a real section');
  }
});

test('Physics topic search and syllabus filters select matching printable questions', () => {
  assert.deepEqual(filterPhysicsTopics('PROJECTILES', '').map(topic => topic.id), ['kinematics']);
  assert.deepEqual(filterPhysicsTopics('motion acceleration', '').map(topic => topic.id), ['kinematics', 'circular-motion', 'oscillations']);
  assert.deepEqual(filterPhysicsTopics('impulse', 'kinematics'), []);
  assert.deepEqual(filterPhysicsTopics('', 'momentum').map(topic => topic.id), ['momentum']);
  assert.equal(filterPhysicsTopics('', '').length, 26);
  assert.deepEqual(topicals.topicGroups(physicsTopics).map(group => [group.label, group.topics.length]), [['AS Level', 12], ['A Level', 14]]);
  assert.deepEqual(filterPhysicsTopics('Hubble', '').map(topic => topic.id), ['astronomy-cosmology']);
  assert.deepEqual(filterPhysicsTopics('time constant', '').map(topic => topic.id), ['capacitance']);
  assert.deepEqual(filterPhysicsTopics('Kirchhoff', '').map(topic => topic.id), ['dc-circuits']);
  assert.deepEqual(filterPhysicsTopics('quarks', '').map(topic => topic.id), ['particle-physics']);
  assert.deepEqual(filterPhysicsTopics('young modulus', '').map(topic => topic.id), ['deformation-of-solids']);
  assert.deepEqual(filterPhysicsTopics('hydrostatic', '').map(topic => topic.id), ['forces-density-pressure']);
  assert.deepEqual(filterPhysicsTopics('efficiency', '').map(topic => topic.id), ['work-energy-power']);
  assert.equal(new Set(physicsTopics.flatMap(topic => topic.mcq).map(question => question.id)).size, 72);
  const questions = physicsTopics.filter(topic => topic.level === 'AS Level').flatMap(topic => topic.mcq);
  assert.deepEqual(questions.map(question => question.options[question.answer]), [
    'kg m s⁻²', '3.0 ± 0.1 Ω', 'acceleration, momentum, weight',
    '16.7 m s⁻¹', '5.0 m', '500 N', 'The downward contact force that the book exerts on the table', '3.0 N s', '1.5 m s⁻¹',
    '12 N', '29.4 kPa', '100 J', '75%', '0.48 J', '3.0 × 10⁻⁴',
    'It falls to one quarter.', '531 Hz', '0.25 I₀', '2.4 mm', '3', '120 Hz', '30 C', '0.085 Ω', '4.0 Ω',
    '2.0 Ω', '8.0 V', '8.0 V', 'The positive charge and most of the mass of the atom are concentrated in a tiny nucleus.', 'udd', 'd → u + e⁻ + ν̄',
  ]);
  for (const topic of physicsTopics) {
    for (const question of topic.mcq) assert.equal(new Set(question.options).size, 4);
    assert.equal(topic.structured.parts.flatMap(part => part.points).length, 6);
  }
});

const loadTopicals = async () => load(await compile('app/mock-exams/TopicalPractice.js'), {
  '../contexts/AuthContext': {}, '../lib/topicals.mjs': topicals, react: {},
});

test('A Level Physics topical answers match recomputed values', () => {
  const q = id => { const item = physicsTopics.flatMap(topic => topic.mcq).find(question => question.id === id); return item.options[item.answer]; };
  const e = 1.6e-19, h = 6.63e-34, c = 3e8;
  assert.equal(q('horizontal-string-tension'), Math.round(0.5 * 0.8 * (4 * Math.PI) ** 2) + ' N');
  assert.equal(q('mixing-water'), (0.2 * 80 + 0.3 * 20) / 0.5 + ' °C');
  assert.equal(q('melting-time'), Math.round(0.05 * 3.34e5 / 100) + ' s');
  assert.equal(q('spring-period'), (2 * Math.PI * Math.sqrt(0.1 / 40)).toFixed(2) + ' s');
  assert.equal(q('discharge-voltage'), (9 * Math.exp(-2)).toFixed(1) + ' V');
  assert.equal(q('threshold-wavelength'), Math.round(h * c / (4.5 * e) * 1e9) + ' nm');
  assert.equal(q('time-to-ten-percent'), (Math.log(10) / Math.log(2) * 5).toFixed(1) + ' h');
  assert.equal(q('muscle-bone-reflection'), ((7.8 - 1.7) ** 2 / (7.8 + 1.7) ** 2).toFixed(2));
  assert.equal(q('wien-hot-star'), Math.round(2.9e-3 / 1e4 * 1e9) + ' nm');
  for (const topic of physicsTopics.filter(item => item.level === 'A Level')) {
    assert.equal(topic.mcq.length, 3);
    for (const question of topic.mcq) assert.equal(new Set(question.options).size, 4);
    assert.equal(topicals.topicMarks(topic), 6);
  }
});

test('Printed Physics student worksheets omit answers and keep the mark scheme separate', async () => {
  const { TopicalWorksheet } = await loadTopicals();
  const topics = filterPhysicsTopics('projectiles', '');
  const printed = paper => text(TopicalWorksheet({ course: PHYSICS_TOPICAL_COURSE, topics, paper, scheme: false }));
  const scheme = paper => text(TopicalWorksheet({ course: PHYSICS_TOPICAL_COURSE, topics, paper, scheme: true }));
  assert.match(printed('1'), /Cambridge AS & A Level Physics 9702 · Paper 1 style/);
  assert.match(printed('1'), /What is its speed just before it lands/);
  assert.doesNotMatch(printed('1'), /The time of flight is/);
  assert.match(scheme('1'), /The time of flight is/);
  assert.match(printed('2'), /Calculate the time from launch to impact/);
  assert.doesNotMatch(printed('2'), /0\.606 s/);
  assert.match(scheme('2'), /0\.606 s/);
  assert.doesNotMatch(printed('2'), /Trolley A/);
});

test('Computer Science 9618 topicals cover every syllabus chapter with checked answers and code', async () => {
  assert.equal(csTopics.length, 20);
  assert.deepEqual(csTopics.map(topic => Number(topic.title.split(' ')[0])), Array.from({ length: 20 }, (_, i) => i + 1));
  assert.deepEqual(topicals.topicGroups(csTopics).map(group => [group.label, group.topics.length]), [['AS Level', 12], ['A Level', 8]]);
  const questions = csTopics.flatMap(topic => topic.mcq);
  assert.equal(new Set(questions.map(question => question.id)).size, 60);
  for (const topic of csTopics) {
    for (const question of topic.mcq) assert.equal(new Set(question.options).size, 4);
    assert.equal(topicals.topicMarks(topic), 6);
  }
  const answer = id => { const q = questions.find(question => question.id === id); return q.options[q.answer]; };
  assert.equal(answer('trace-odd-total'), String([1, 2, 3, 4, 5].filter(n => n % 2).reduce((a, b) => a + b)));
  let x = 1; do x *= 3; while (!(x > 50));
  assert.equal(answer('repeat-until'), String(x));
  const f = n => n <= 1 ? 1 : n + f(n - 2);
  assert.equal(answer('recursion-trace'), String(f(7)));
  assert.equal(answer('mid-function'), '"' + 'Cambridge'.substr(2, 4) + '"');
  assert.equal(answer('twos-complement-value'), '−' + (256 - 0b10110110));
  assert.equal(answer('sjf-waiting'), ((0 + 3 + 8) / 3).toFixed(2) + ' ms');
  assert.equal(answer('page-offset'), `Page ${Math.floor(9000 / 4096)}, offset ${9000 % 4096}`);
  assert.equal(answer('pipeline-cycles'), String(4 + 20 - 1));
  assert.match(csTopics.find(topic => topic.id === 'security-integrity').structured.parts[0].points[1], new RegExp(String((120 + 200 + 75) % 256)));
  assert.deepEqual(filterCsTopics('recursion', '').map(topic => topic.id), ['computational-thinking']);
  assert.deepEqual(filterCsTopics('SQL', '').map(topic => topic.id), ['databases']);
  assert.deepEqual(filterCsTopics('', 'hardware').map(topic => topic.id), ['hardware']);
  const { TopicalWorksheet } = await loadTopicals();
  const topics = filterCsTopics('', 'algorithm-design');
  const sheet = scheme => nodes(TopicalWorksheet({ course: CS_TOPICAL_COURSE, topics, paper: '1', scheme }));
  assert.ok(sheet(false).some(node => typeof node.type === 'function' && /UNTIL X > 50/.test(node.props.children || '')));
  assert.doesNotMatch(text(sheet(false)), /De Morgan/);
  assert.match(text(sheet(true)), /De Morgan/);
});

test('Skills checks cover their stated scope and offer real follow-up practice', () => {
  const drills = new Set(allDrills(mockExams).map(({ kind, unit, set }) => drillHref(kind, unit, set)));
  const sat = practiceStarters.sat;
  assert.deepEqual(sat.questions.map(question => question.skill),
    ['math', 'rw'].flatMap(section => satLinks.SAT_DOMAINS[section].map(item => item.domain)));
  assert.deepEqual(sat.questions.map(question => question.choices.find(choice => choice.id === question.answer).text),
    [String((24 - 10) / (5.5 - 3.5)), String(3 - 4 ** 2).replace('-', '−'), String(72 / 240 * 1800), '3/4',
      'Limited in scope', 'Daily-watered seedlings in this study were taller on average after two weeks.', ';', 'However,']);
  assert.equal(3 * (1 / 2) ** 2, 3 / 4);

  const reading = practiceStarters['ielts-reading'];
  assert.deepEqual(reading.passage.paragraphs.map(([label]) => label), ['A', 'B', 'C', 'D']);
  assert.deepEqual(reading.questions.map(question => question.answer), ['0', '1', '2', '2', '1', '3']);

  for (const [track, starter] of Object.entries(practiceStarters)) {
    assert.ok(routeExists(practiceStarterHref(track)));
    assert.ok(routeExists(starter.next.href));
    assert.equal(new Set(starter.questions.map(question => question.id)).size, starter.questions.length);
    for (const question of starter.questions) {
      const step = starter.skills[question.skill];
      assert.ok(step && routeExists(step.href));
      if (step.practiceHref) assert.ok(drills.has(step.practiceHref) || routeExists(step.practiceHref));
      assert.equal(question.choices.filter(choice => choice.id === question.answer).length, 1);
      assert.ok(question.choices.every(choice => choice.feedback.trim().length > 30));
    }
  }
});

test('The SAT centre lists every module with its real size and domain mix', async () => {
  const tree = nodes(load(await compile('app/mock-exams/sat/page.js')).default({}));
  const articles = tree.filter(node => node.type === 'article');
  const staticModules = mockExams.filter(exam => exam.kind === 'rw' || exam.kind === 'math');
  assert.equal(articles.length, staticModules.length + 2, 'static modules plus module 1 of each section');
  const hrefs = links(tree).map(link => link.href);
  for (const exam of staticModules) assert.ok(hrefs.includes('/mock-exams/' + exam.slug), exam.slug);
  assert.ok(hrefs.includes('/mock-exams/sat-modules?section=reading-writing') && hrefs.includes('/mock-exams/sat-modules?section=math'));
  for (const article of articles) {
    const pairs = nodes(article).filter(node => node.type === 'li').map(node => text(node.props.children[1]));
    const total = pairs.reduce((sum, count) => sum + Number(count), 0);
    assert.ok(total === 27 || total === 22, 'domain counts add up to the module size');
    assert.match(text(article), new RegExp(total + ' questions'));
  }
  // Module 1 comes from the published bank: the sizes the centre states must match the manifest.
  assert.equal(SAT_MODULE_MANIFEST.filter(item => item.section === 'reading-writing').length, 27);
  assert.equal(SAT_MODULE_MANIFEST.filter(item => item.section === 'math').length, 22);
  const numbers = articles.map(article => text(article).match(/MODULE (\d+)/)?.[1]);
  assert.equal(new Set(articles.map((article, index) => numbers[index] + (text(article).includes('READING') ? 'rw' : 'm'))).size, articles.length, 'no duplicate module numbers within a section');
});

test('Every SAT domain maps to a real lesson unit and every authored question uses a known domain', () => {
  const prep = Object.values(COURSE_PREP_LINKS).filter(row => row.type === 'sat');
  for (const kind of ['rw', 'math']) {
    for (const { domain } of satLinks.SAT_DOMAINS[kind]) {
      const url = new URL(satLinks.satStudyHref(kind, domain), 'https://focused.test');
      const course = prep.find(row => row.subjectId === url.searchParams.get('subject'));
      assert.ok(course, domain + ': existing SAT subject');
      assert.ok(Object.values(course.units).includes(url.searchParams.get('unit')), domain + ': existing unit');
      assert.equal(url.pathname, '/exam-prep/sat');
      assert.equal(url.searchParams.get('view'), 'study');
    }
  }
  for (const exam of mockExams.filter(row => row.kind === 'rw' || row.kind === 'math')) {
    const known = new Set(satLinks.SAT_DOMAINS[exam.kind].map(row => row.domain));
    for (const question of exam.questions) assert.ok(known.has(question.domain), exam.slug + ' ' + question.id + ': ' + question.domain);
  }
  assert.match(satLinks.satStudyHref('math', 'Not a domain'), /^\/exam-prep\/sat\?subject=focused-international-v1-subject-sat-mathematics&view=study$/);
  assert.equal(satLinks.satStudyHref('nope', 'x'), '/exam-prep/sat');
});

test('The study plan lists the weakest domain first, breaks ties in official order and skips unscored domains', () => {
  const plan = satLinks.satStudyPlan('rw', {
    'Expression of ideas': { total: 6, correct: 3, scored: 6 },
    'Craft and structure': { total: 7, correct: 7, scored: 7 },
    'Information and ideas': { total: 7, correct: 3, scored: 6 },
    'Standard English conventions': { total: 7, correct: 0, scored: 0 },
  });
  assert.deepEqual(plan.map(row => row.domain), ['Information and ideas', 'Expression of ideas', 'Craft and structure']);
  assert.equal(plan[0].accuracy, 0.5);
  assert.ok(plan.every(row => row.href.startsWith('/exam-prep/sat?')));
  assert.deepEqual(satLinks.satStudyPlan('math', {}), []);
});

test('The results panel is built from a real attempt and says when nothing needs work', async () => {
  const { default: StudyNext } = load(await compile('app/mock-exams/StudyNext.js'));
  const exam = findMockExam('sat-rw-module-2');
  const answers = (right) => Object.fromEntries(exam.questions.map((question, index) => [question.id, right(index) ? question.answers[0] : 'definitely not an answer']));
  const attempt = value => ({ answers: value, flags: {}, reviews: {} });
  const mixed = nodes(StudyNext({ exam, results: mockResults(exam, attempt(answers(index => index % 2 === 0))) }));
  const rows = mixed.filter(node => node.type === 'li');
  assert.equal(rows.length, 4);
  assert.match(text(rows[0]), /start here/);
  assert.ok(links(mixed).some(link => link.href === '/mock-exams/sat'));
  const perfect = nodes(StudyNext({ exam, results: mockResults(exam, attempt(answers(() => true))) }));
  assert.match(text(perfect), /fully correct/);
  assert.doesNotMatch(text(perfect), /start here/);
  const reading = nodes(StudyNext({ exam: findMockExam('ielts-academic-reading-full-1'), results: {} }));
  assert.ok(links(reading).some(link => link.href.startsWith('/exam-prep/ielts?subject=focused-international-v1-subject-ielts-academic-reading')));
  assert.ok(links(reading).every(link => routeExists(link.href) || link.href.startsWith('/exam-prep/ielts')));
  assert.equal(StudyNext({ exam: { kind: 'topic' }, results: {} }), null);
});
