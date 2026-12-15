import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import * as guides from '../content/public-study-guides.mjs';
import * as publicSite from '../app/lib/public-site.mjs';
import { COURSE_PREP_LINKS } from '../app/lib/prep-course-links.mjs';
import { renderStudyMath } from '../app/lib/study-math.mjs';

const require = createRequire(import.meta.url);
const swc = require('next/dist/build/swc');
await swc.loadBindings();
const jsx = (type, props) => ({ type, props });
const text = node => node == null ? '' : Array.isArray(node) ? node.map(text).join('') : typeof node === 'object' ? text(node.props?.children) : String(node);
const nodes = node => node == null || typeof node !== 'object' ? [] : Array.isArray(node) ? node.flatMap(nodes) : [node, ...nodes(node.props?.children)];
const compile = async path => (await swc.transform(readFileSync(path, 'utf8'), { filename: path, jsc: { parser: { syntax: 'ecmascript', jsx: true }, transform: { react: { runtime: 'automatic' } } }, module: { type: 'commonjs' } })).code;
const practiceCode = await compile('app/learn/PracticeChecks.js');
const lessonCode = await compile('app/learn/[slug]/page.js');

function load(code, react = {}) {
  const module = { exports: {} };
  vm.runInNewContext(code, {
    module, exports: module.exports, requestAnimationFrame: fn => fn(),
    require: name => {
      if (name === 'react') return react;
      if (name === 'react/jsx-runtime') return { jsx, jsxs: jsx };
      if (name === 'next/link') return { __esModule: true, default: 'a' };
      if (name === 'next/navigation') return { notFound() { throw new Error('NOT_FOUND'); } };
      if (name.endsWith('public-study-guides.mjs')) return guides;
      if (name.endsWith('public-site.mjs')) return publicSite;
      if (name.endsWith('.css')) return { __esModule: true, default: {} };
      if (name.endsWith('LessonText') || name.endsWith('PracticeChecks')) return { __esModule: true, default: name };
      if (String(name).endsWith('ui-locale.mjs')) return { uiLocale: () => 'en-GB' };
      throw new Error('Unexpected dependency: ' + name);
    },
  });
  return module.exports;
}

function practice(guide) {
  const hooks = [];
  let at = 0, tree;
  const react = {
    useState(initial) { const key = at++; if (!(key in hooks)) hooks[key] = initial; return [hooks[key], value => { hooks[key] = typeof value === 'function' ? value(hooks[key]) : value; render(); }]; },
    useRef(initial) { const key = at++; return hooks[key] ||= { current: initial }; },
  };
  const component = load(practiceCode, react).default;
  function render() { at = 0; tree = component({ questions: guide.questions, context: guide.practiceContext }); }
  render();
  return {
    get nodes() { return nodes(tree); },
    get text() { return text(tree); },
    get completed() { return nodes(tree).find(node => node.type === 'progress').props.value; },
    click(label) { const control = nodes(tree).find(node => node.type === 'button' && (text(node) === label || node.props['aria-label'] === label)); assert.ok(control, 'Missing button: ' + label); control.props.onClick(); },
    select(choice) { const input = nodes(tree).find(node => node.type === 'input' && node.props.value === choice); assert.ok(input, 'Missing option: ' + choice); input.props.onChange(); },
    submit() { nodes(tree).find(node => node.type === 'form').props.onSubmit({ preventDefault() {} }); },
  };
}

test('Each public guide links to its curriculum and provides complete teaching and answer feedback', () => {
  assert.equal(guides.publicStudyGuides.length, 10);
  assert.equal(new Set(guides.publicStudyGuides.map(guide => guide.slug)).size, 10);
  for (const guide of guides.publicStudyGuides) {
    assert.equal(guides.getPublicStudyGuide(guide.slug), guide);
    assert.equal(guide.sections.length, 3);
    assert.equal(guide.examples.length, 2);
    assert.equal(guide.questions.length, 4);
    assert.equal(new Set(guide.questions.map(question => question.id)).size, guide.questions.length);
    const next = new URL(guide.next.href, 'https://focused.test');
    if (guide.standalone) {
      assert.equal(next.origin, 'https://www.ibo.org');
      assert.ok(guide.figure.alt.includes('(2, −1)'));
    } else {
        const course = Object.values(COURSE_PREP_LINKS).find(row => row.subjectId === next.searchParams.get('subject'));
        assert.ok(course, guide.slug + ': existing course');
        assert.equal(next.pathname, '/exam-prep/' + course.type);
        assert.ok(Object.values(course.units).includes(next.searchParams.get('unit')), guide.slug + ': existing unit');
        assert.equal(next.searchParams.get('view'), 'study');
    }
    for (const question of guide.questions) {
      assert.equal(question.choices.filter(choice => choice.id === question.answer).length, 1);
      assert.equal(new Set(question.choices.map(choice => choice.id)).size, question.choices.length);
      for (const choice of question.choices) assert.ok(choice.feedback.length > 35);
    }
  }
  assert.equal(guides.getPublicStudyGuide('not-a-guide'), null);
});

test('Real lesson routes produce unique canonical metadata, static slugs, matching anchors and 404s', async () => {
  const page = load(lessonCode);
  assert.deepEqual(Array.from(page.generateStaticParams(), item => item.slug), guides.publicStudyGuides.map(guide => guide.slug));
  for (const guide of guides.publicStudyGuides) {
    const params = Promise.resolve({ slug: guide.slug });
    const meta = await page.generateMetadata({ params });
    assert.equal(meta.alternates.canonical, publicSite.SITE_ORIGIN + '/learn/' + guide.slug);
    assert.equal(meta.openGraph.url, meta.alternates.canonical);
    assert.equal(meta.openGraph.type, 'article');
    assert.equal(meta.twitter.card, 'summary_large_image');
    assert.ok(!meta.title.includes('| FocusED'), 'Root title template supplies the brand once');
    const rendered = nodes(await page.default({ params }));
    assert.equal(rendered.filter(node => node.type === 'h1').length, 1);
    assert.equal(rendered.filter(node => node.type === 'main' || node.props?.id === 'main-content').length, 0, 'The shell owns the main landmark');
    const ids = rendered.map(node => node.props?.id).filter(Boolean);
    assert.equal(new Set(ids).size, ids.length);
    for (const anchor of rendered.filter(node => node.props?.href?.startsWith('#'))) assert.ok(ids.includes(anchor.props.href.slice(1)));
  }
  await assert.rejects(page.default({ params: Promise.resolve({ slug: 'unknown' }) }), /NOT_FOUND/);
  await assert.rejects(page.generateMetadata({ params: Promise.resolve({ slug: 'unknown' }) }), /NOT_FOUND/);
});

test('A blank submission gives accessible guidance and never records a completed answer', () => {
  const h = practice(guides.publicStudyGuides[0]);
  h.submit();
  assert.equal(h.completed, 0);
  assert.match(text(h.nodes.find(node => node.props?.role === 'alert')), /Choose an answer first/);
  assert.equal(h.nodes.filter(node => node.type === 'input' && node.props.type === 'radio').length, 3);
  assert.ok(h.nodes.some(node => node.type === 'legend'));
  assert.ok(h.nodes.some(node => node.type === 'summary' && text(node) === 'Need a hint?'));
  assert.match(h.text, /not saved to your account/);
});

test('Wrong-answer feedback explains the misconception; revision clears the stale result until rechecked', () => {
  const h = practice(guides.publicStudyGuides[0]);
  h.select('a'); h.submit();
  assert.equal(h.completed, 1);
  assert.match(h.text, /Let’s work through it/);
  assert.match(h.text, /one-time charge/);
  assert.match(h.text, /Answer: 12 \+ 5h = 42/);
  h.select('c');
  assert.equal(h.completed, 0);
  assert.doesNotMatch(h.text, /Let’s work through it/);
  h.submit();
  assert.equal(h.completed, 1);
  assert.match(h.text, /That’s right/);
  assert.match(h.text, /h = 6 hours/);
  h.click('Next question →'); h.click('Previous');
  assert.equal(h.nodes.find(node => node.type === 'input' && node.props.checked).props.value, 'c');
  assert.match(h.text, /That’s right/);
});

test('Skipping questions preserves drafts and returns to the first unchecked question', () => {
  const h = practice(guides.publicStudyGuides[0]);
  h.select('c');
  h.click('Next question →'); h.click('Next question →'); h.click('Next question →');
  assert.equal(h.completed, 0);
  h.click('Go to an unchecked question');
  assert.match(h.text, /Question 1 of 4/);
  assert.equal(h.nodes.find(node => node.type === 'input' && node.props.checked).props.value, 'c');
  h.submit();
  h.click('Question 4, not checked'); h.click('Go to an unchecked question');
  assert.match(h.text, /Question 2 of 4/);
});

test('All nine question sequences can be completed, reviewed and reset with accurate latest-check counts', () => {
  for (const guide of guides.publicStudyGuides) {
    const h = practice(guide);
    guide.questions.forEach((question, index) => {
      h.select(question.answer); h.submit();
      assert.equal(h.completed, index + 1);
      assert.match(h.text, /That’s right/);
      if (index < guide.questions.length - 1) h.click('Next question →');
    });
    h.click('See your review');
    assert.match(h.text, /4 of 4 answers are correct on your latest checks/);
    h.click('Review answers');
    const first = guide.questions[0];
    h.select(first.choices.find(choice => choice.id !== first.answer).id); h.submit();
    h.click('Question 4, checked'); h.click('See your review');
    assert.match(h.text, /3 of 4 answers are correct on your latest checks/);
    h.click('Start again');
    assert.equal(h.completed, 0);
    assert.equal(h.nodes.filter(node => node.type === 'input' && node.props.checked).length, 0);
    assert.match(h.text, /Question 1 of 4/);
    if (guide.practiceContext) assert.ok(h.text.includes(guide.practiceContext));
  }
});

test('Independent arithmetic verifies the authored equations, rates, estimate and evidence proportions', () => {
  assert.equal(18 + 7 * 7, 67);
  assert.equal(3 * (2 * 12 - 5), 4 * 12 + 9);
  assert.equal(12 + 5 * 6, 42);
  assert.equal(4 * (9 - 2), 2 * 9 + 10);
  for (const x of [-10, -0.5, 0, 2, 19]) {
    assert.notEqual(5 * x + 2, 5 * x - 4);
    assert.equal(2 * (3 * x + 1), 6 * x + 2);
  }
  const position = t => t ** 2 + 2 * t;
  assert.equal((position(3) - position(1)) / (3 - 1), 6);
  for (const h of [-0.01, 0.01, 0.001]) assert.ok(Math.abs((position(1 + h) - position(1)) / h - (4 + h)) < 1e-9);
  assert.equal((5 ** 2 - 2 ** 2) / (5 - 2), 7);
  assert.ok(Math.abs((3.1 ** 2 - (9 + 6 * 0.1)) - 0.01) < 1e-12);
  assert.equal(5 + 3 * 0.1, 5.3);
  assert.equal((900 - 750) / 750, 0.2);
  assert.equal(45 / 60, 3 / 4);
  // Physics 9702 topic 4 and Chemistry 9701 topic 2 guides: every stored number recomputed independently.
  const g = 9.81, close = (a, b, tolerance = 1e-9) => Math.abs(a - b) <= tolerance * Math.max(1, Math.abs(b));
  assert.equal(300 * 1.5, 450 * 1.0);                                  // seesaw moments
  assert.equal(300 + 450 + 200, 950);                                  // pivot force
  const blockVolume = 0.20 * 0.10 * 0.050;
  assert.ok(close(blockVolume, 1.0e-3, 1e-9));
  assert.ok(close(1000 * g * blockVolume, 9.81));                      // upthrust on the block
  assert.ok(close(2.4 * g, 23.544) && Math.abs(2.4 * g - 23.5) < 0.05); // weight
  assert.ok(Math.abs(2.4 * g - 1000 * g * blockVolume - 13.7) < 0.05);  // apparent weight
  assert.ok(2.4 / blockVolume > 1000);                                 // denser than water, so it sinks
  assert.ok(close(1.2 * 0.20 / 0.30, 0.80));                           // rule balanced on the 30 cm mark
  assert.ok(close(1.2 * 0.30 / 0.20, 1.8) && close(1.2 * 0.50 / 0.30, 2.0)); // the two distractors
  assert.ok(close(600 / 0.0030, 2.0e5) && close(600 * 0.0030, 1.8) && close(600 / 0.30, 2.0e3));
  assert.ok(Math.abs(1.03e3 * g * 5.0 - 5.05e4) < 100 && close(1.03e3 * 5.0, 5150));
  assert.ok(Math.abs(1000 * g * 2.0e-4 - 1.96) < 0.005 && close(1000 * 2.0e-4, 0.20));
  assert.ok(Math.abs(2.50 / 100.1 * 24 - 0.599) < 0.0005);             // CO2 from 2.50 g CaCO3
  assert.ok(Math.abs(40.1 + 12.0 + 3 * 16.0 - 100.1) < 1e-9 && Math.abs(40.08 + 12.01 + 48.0 - 100.1) < 0.05);
  assert.ok(close(4.40 / 44.0, 0.100) && close(0.200 * 0.0250, 5.00e-3) && close(0.200 * 25.0, 5.0) && close(25.0 / 0.200, 125));
  assert.ok(close(0.486 / 24.3, 0.0200) && close(0.500 * 0.0500, 0.0250));
  assert.ok(0.0250 / 2 < 0.0200 / 1);                                  // HCl is limiting
  assert.ok(close(0.0250 / 2 * 24, 0.300) && close(270 / 300 * 100, 90));
  assert.ok(close(4.0 / 2.0 * 18.0, 36) && close(6.0 / 8.0 * 100, 75) && close(8.0 / 6.0 * 100, 133.333333333, 1e-6));
  assert.ok(close(1 * 100.1, 100.1) && close(2 * 36.5, 73));          // misconception: 1 mol CaCO3 with 2 mol HCl
  // Biology 9700 topic 4 and Physics 9702 topic 12 guides.
  assert.equal(-700 + 300, -400); assert.ok(-200 > -400);              // plant cell versus solution
  assert.equal(-600 + 250, -350); assert.equal(-600 - 250, -850);
  assert.ok(-250 > -400 && -400 - -250 === -150);
  assert.ok(Math.abs((2.20 - 2.50) / 2.50 * 100 + 12.0) < 1e-9);
  assert.ok(Math.abs(0.10 + 0.20 * (8.0 / 12.0) - 0.2333) < 1e-3 && 8.0 - -4.0 === 12.0);
  const omega = 2 * Math.PI / 0.50, speed = 0.80 * omega;
  assert.ok(Math.abs(omega - 12.566) < 1e-3 && Math.abs(speed - 10.053) < 1e-3);
  assert.ok(Math.abs(0.20 * 0.80 * omega ** 2 - 25.27) < 0.01 && Math.abs(0.20 * speed ** 2 / 0.80 - 0.20 * 0.80 * omega ** 2) < 1e-9);
  assert.equal(1200 * 15 ** 2 / 50, 5400); assert.ok(5400 / 7200 === 0.75);
  assert.ok(Math.abs(Math.sqrt(7200 * 50 / 1200) - 17.32) < 0.01 && 7200 * 50 / 1200 === 300);
  assert.ok(Math.abs(120 / 60 * 2 * Math.PI - 12.566) < 1e-3 && 120 / 60 === 2.0 && Math.abs(120 * 2 * Math.PI - 754) < 0.5);
  assert.ok(Math.abs(0.30 * 8.0 - 2.4) < 1e-9 && Math.abs(8.0 / 0.30 - 26.67) < 0.01 && Math.abs(0.30 / 8.0 - 0.0375) < 1e-9);
  assert.equal((2 * 1) ** 2, 4);
  // Chemistry 9701 equilibria and Biology 9700 enzymes guides.
  assert.ok(close(0.160 ** 2 / (0.020 * 0.020), 64, 1e-9));            // Kc for HI
  assert.ok(close(0.40 - 0.20 / 2, 0.30) && close(0.30 / 2.0, 0.15) && close(0.20 / 2.0, 0.10));
  assert.ok(Math.abs(0.10 ** 2 / 0.15 - 0.0667) < 1e-4);              // Kc for N2O4 / NO2
  assert.ok(Math.abs((0.20 ** 2 / 0.30) - 0.1333) < 1e-3 && 0.10 ** 2 / 0.15 !== 0.20 ** 2 / 0.30); // moles used instead of concentrations
  assert.ok(close((6.0 - 0) / 10, 0.60) && close((12.8 - 12.0) / 10, 0.080) && close(0.60 / 0.080, 7.5));
  assert.ok(close(15 / 40, 0.375) && close(96 / 100, 0.96) && close(24 / 40, 0.60) && close(60 / 100, 0.60));
  const quadratic = x => (x - 2) ** 2 - 1;
  assert.deepEqual([0, 1, 2, 3].map(quadratic), [3, 0, -1, 0]);
  assert.deepEqual([2, 4].map(x => -(x ** 2) + 6 * x - 5), [3, 3]);
  const expected = { 'ib-aa-quadratic-graphs': ['b', 'c', 'a', 'b'], 'linear-equations': ['c', 'b', 'a', 'c'], 'reading-evidence': ['false', 'true', 'not-given', 'not-given'], 'rates-of-change': ['b', 'a', 'c', 'b'], 'forces-density-pressure': ['b', 'c', 'a', 'b'], 'moles-and-equations': ['a', 'c', 'b', 'a'], 'membranes-and-transport': ['b', 'b', 'c', 'a'], 'motion-in-a-circle': ['b', 'a', 'c', 'b'], 'equilibrium-constant-kc': ['b', 'c', 'a', 'b'], 'enzymes-and-reaction-rate': ['c', 'a', 'b', 'a'] };
  for (const guide of guides.publicStudyGuides) assert.deepEqual(guide.questions.map(question => question.answer), expected[guide.slug]);
  const reading = guides.getPublicStudyGuide('reading-evidence');
  assert.match(reading.practiceContext, /weekdays only/);
  assert.match(reading.practiceContext, /other 15 described the seating without commenting on concentration/);
});

test('Authored derivative formulae render as accessible mathematics without errors', () => {
  const formulae = guides.publicStudyGuides.flatMap(guide => guide.sections.map(section => section.formula).filter(Boolean));
  assert.equal(formulae.length, 2);
  for (const formula of formulae) {
    const html = renderStudyMath(formula, true);
    assert.ok(html);
    assert.match(html, /<math /);
    assert.doesNotMatch(html, /katex-error/);
  }
});
