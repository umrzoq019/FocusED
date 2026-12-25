import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { THEME_OPTIONS, THEME_BOOTSTRAP, validTheme } from '../app/lib/appearance.mjs';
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
