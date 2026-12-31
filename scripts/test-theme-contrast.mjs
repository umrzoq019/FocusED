import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

// Reads the real theme files, so a colour change that breaks readability fails here before it ships.
const css = readFileSync('app/theme-tokens.css', 'utf8');
const globals = readFileSync('app/globals.css', 'utf8');

function block(selector) {
    const start = css.indexOf(selector + ' {');
    assert.ok(start >= 0, selector + ' missing');
    return css.slice(start, css.indexOf('\n}', start));
}
function tokens(selector, inherit = {}) {
    const found = { ...inherit };
    for (const [, name, value] of block(selector).matchAll(/--([\w-]+):\s*([^;]+);/g)) found[name] = value.trim();
    return found;
}
const channel = value => { const c = value / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
function luminance(hex) {
    assert.match(hex, /^#[0-9a-f]{6}$/i, 'expected a six-digit hex colour, got ' + hex);
    const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
    return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}
const ratio = (a, b) => { const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x); return (hi + 0.05) / (lo + 0.05); };

const dark = tokens("html[data-theme='dark'], html[data-theme='dark-blue']");
const themes = {
    light: tokens("html[data-theme='light']"),
    dark,
    'dark-blue': tokens("html[data-theme='dark-blue']", dark),
    purple: tokens("html[data-theme='purple']"),
    ink: tokens("html[data-theme='ink']"),
    // Split palettes mirrored in FocusED (split/src/lib/themes.ts).
    serika: tokens("html[data-theme='serika']"),
    vscode: tokens("html[data-theme='vscode']"),
    carbon: tokens("html[data-theme='carbon']"),
    nord: tokens("html[data-theme='nord']"),
    paper: tokens("html[data-theme='paper']"),
};

for (const [name, t] of Object.entries(themes)) {
    test(`${name}: body text reaches AA on every surface`, () => {
        for (const text of ['text-primary', 'text-secondary', 'text-tertiary'])
            for (const surface of ['bg-primary', 'bg-secondary', 'bg-card', 'bg-tertiary']) {
                const value = ratio(t[text], t[surface]);
                assert.ok(value >= 4.5, `${text} on ${surface} is ${value.toFixed(2)}:1, needs 4.5`);
            }
    });
    test(`${name}: text on a brand button reaches AA, also on hover`, () => {
        for (const bg of ['brand-primary', 'brand-primary-dark']) {
            const value = ratio(t['text-on-brand'], t[bg]);
            assert.ok(value >= 4.5, `text-on-brand on ${bg} is ${value.toFixed(2)}:1, needs 4.5`);
        }
    });
    test(`${name}: error text reaches AA on cards and pages`, () => {
        for (const surface of ['bg-primary', 'bg-card']) assert.ok(ratio(t.error, t[surface]) >= 4.5, `error on ${surface}`);
    });
    test(`${name}: brand colour works as a link on the page (3:1 against the surface, with an underline)`, () => {
        assert.ok(ratio(t['brand-primary'], t['bg-primary']) >= 3);
    });
}

test('buttons use the themed text-on-brand token, not a fixed white', () => {
    const rule = globals.match(/\.btn-primary \{[^}]*\}/)[0];
    assert.match(rule, /color:\s*var\(--text-on-brand\)/);
    assert.match(globals, /p a:not\(\[class\]\)[^{]*\{[^}]*underline/, 'links inside sentences must be underlined');
});
