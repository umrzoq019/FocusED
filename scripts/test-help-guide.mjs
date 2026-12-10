import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { helpRoles, helpQuestions, helpSections, helpUpdated } from '../content/help-guide.mjs';
import { isPublicInformationRoute } from '../app/lib/workspace-routes.mjs';
import sitemap from '../app/sitemap.js';

const texts = [];
const collect = value => { if (typeof value === 'string') texts.push(value); else if (Array.isArray(value)) value.forEach(collect); else if (value && typeof value === 'object') Object.values(value).forEach(collect); };
collect([helpRoles, helpQuestions, helpSections]);

test('Help sections have unique anchors, titles and content', () => {
    const ids = ['start', 'questions', ...helpSections.map(section => section.id)];
    assert.equal(new Set(ids).size, ids.length, 'anchor ids must be unique');
    for (const section of helpSections) { assert.ok(section.title.trim()); assert.ok(section.blocks.length); }
    assert.deepEqual(helpRoles.map(role => role.id), ['learner', 'teacher', 'parent']);
    for (const role of helpRoles) assert.ok(role.steps.length >= 3);
    assert.ok(helpQuestions.length >= 5);
    assert.match(helpUpdated, /^\d{1,2} [A-Z][a-z]+ 20\d\d$/);
});
test('No definition list repeats a term, and no two entries have the same text', () => {
    for (const section of helpSections) for (const block of section.blocks) {
        if (block.type !== 'dl') continue;
        const terms = block.items.map(item => item[0].trim().toLowerCase());
        assert.equal(new Set(terms).size, terms.length, 'repeated term in "' + section.title + '": ' + terms.filter((term, index) => terms.indexOf(term) !== index).join(', '));
        const bodies = block.items.map(item => item[1].trim());
        assert.equal(new Set(bodies).size, bodies.length, 'repeated text in "' + section.title + '"');
    }
});
test('Tables are rectangular and definition lists are term/text pairs', () => {
    for (const block of helpSections.flatMap(section => section.blocks)) {
        if (block.type === 'table') for (const row of block.rows) assert.equal(row.length, block.head.length);
        if (block.type === 'dl') for (const item of block.items) { assert.equal(item.length, 2); assert.ok(item.every(part => part.trim())); }
        assert.ok(['p', 'ul', 'dl', 'table'].includes(block.type));
    }
});
test('Every link points to a real page or a secure address, and markup is balanced', () => {
    for (const text of texts) {
        assert.equal((text.match(/\*\*/g) || []).length % 2, 0, 'unbalanced bold marker: ' + text);
        for (const [, label, href] of text.matchAll(/\[([^\]]+)\]\(([^)]+)\)/g)) {
            assert.ok(label.trim());
            if (href.startsWith('/')) assert.ok(existsSync('app' + href + '/page.js'), href + ' has no page');
            else assert.match(href, /^https:\/\//);
        }
        assert.doesNotMatch(text.replace(/\[[^\]]+\]\([^)]+\)/g, ''), /[\[\]]/, 'stray bracket: ' + text);
    }
});
test('Help states the platform limits instead of promising more', () => {
    const all = texts.join(' ').toLowerCase();
    assert.match(all, /does not host live video/);
    assert.match(all, /focused practice estimate/);
    assert.match(all, /does not guarantee admission/);
    assert.match(all, /predict an official exam score or band/);
    for (const promise of ['we guarantee', 'will predict', 'we host live']) assert.ok(!all.includes(promise), promise);
});
test('The page is public, in the sitemap and linked from the footer', () => {
    assert.equal(isPublicInformationRoute('/help'), true);
    assert.equal(isPublicInformationRoute('/help-admin'), false);
    assert.ok(sitemap().some(entry => entry.url.endsWith('/help')));
    assert.match(readFileSync('app/components/PublicFooter.js', 'utf8'), /href="\/help"/);
});
