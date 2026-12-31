import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { LIGHT_THEMES, THEME_OPTIONS, THEME_BOOTSTRAP, isLightTheme, validTheme } from '../app/lib/appearance.mjs';
import { COMMAND_ITEMS, filterCommandItems } from '../app/lib/command-items.mjs';
import { lookupStemTerm } from '../app/lib/stem-glossary.mjs';
import { convertUzScript, detectUzScript } from '../app/lib/uz-script.mjs';

test('Ink / Manga high-contrast theme is registered and bootstrapped with light color-scheme', () => {
    assert.ok(THEME_OPTIONS.includes('ink'));
    assert.equal(validTheme('ink'), 'ink');
    assert.match(THEME_BOOTSTRAP, /'ink'/);
    assert.match(THEME_BOOTSTRAP, /r==='light'\|\|r==='ink'/);
});

test('All 5 locales define a localized label for the ink theme', () => {
    const src = readFileSync('app/locales/interface.mjs', 'utf8');
    const matches = [...src.matchAll(/ink:\s*'([^']+)'/g)].map(match => match[1].trim()).filter(Boolean);
    assert.equal(matches.length, 5, 'expected ink label in en, uz, ru, ko, and zh');
});

test('Split palettes (Serika Dark, VSCode, Carbon, Nord, Paper) are registered and bootstrapped', () => {
    for (const id of ['serika', 'vscode', 'carbon', 'nord', 'paper']) {
        assert.ok(THEME_OPTIONS.includes(id), id + ' missing from appearance options');
        assert.equal(validTheme(id), id);
        assert.match(THEME_BOOTSTRAP, new RegExp("'" + id + "'"));
    }
    assert.match(THEME_BOOTSTRAP, /r==='light'\|\|r==='ink'\|\|r==='paper'/);
    assert.ok(LIGHT_THEMES.includes('paper'));
    assert.equal(isLightTheme('paper'), true);
    assert.equal(isLightTheme('serika'), false);
});

test('All 5 locales define labels for every Split theme', () => {
    const src = readFileSync('app/locales/interface.mjs', 'utf8');
    // Only the appearance copy lines, so an unrelated 'paper' label elsewhere in the file is not counted.
    const appearanceLines = src.split('\n').filter(line => line.trimStart().startsWith('appearance: {'));
    assert.equal(appearanceLines.length, 5, 'expected appearance copy in en, uz, ru, ko, and zh');
    for (const key of ['serika', 'vscode', 'carbon', 'nord', 'paper']) {
        const found = appearanceLines.filter(line => new RegExp('\\b' + key + ":\\s*'[^']+'").test(line));
        assert.equal(found.length, 5, `expected ${key} theme label in en, uz, ru, ko, and zh`);
    }
});

test('AppearanceControls renders a label for every theme option', () => {
    const src = readFileSync('app/components/AppearanceControls.js', 'utf8');
    for (const id of THEME_OPTIONS.filter(option => option !== 'system')) {
        assert.match(src, new RegExp('(?:^|[,{\\s])(?:' + "'" + id + "'" + '|' + id + '):\\s*copy\\.'));
    }
});

test('Command palette exposes /resources/language-tools via glossary and Uzbek search keywords', () => {
    assert.ok(COMMAND_ITEMS.some(item => item.href === '/resources/language-tools'));
    assert.ok(filterCommandItems(COMMAND_ITEMS, 'glossary').some(item => item.href === '/resources/language-tools'));
    assert.ok(filterCommandItems(COMMAND_ITEMS, 'uzbek 2027').some(item => item.href === '/resources/language-tools'));
});

test('STEM glossary and Uzbek script converter return expected results for the wired UI', () => {
    const uzHit = lookupStemTerm('velocity', 'uz');
    const ruHit = lookupStemTerm('derivative', 'ru');
    assert.equal(uzHit[0]?.translation, 'tezlik (vektor)');
    assert.equal(ruHit[0]?.translation, 'производная');

    const reform = convertUzScript("O‘zbekiston shahri", 'latin-2027');
    assert.equal(detectUzScript(reform), 'latin-2027');
    assert.equal(reform, 'Özbekiston şahri');
    assert.equal(convertUzScript(reform, 'cyrillic'), 'Ўзбекистон шаҳри');
});
