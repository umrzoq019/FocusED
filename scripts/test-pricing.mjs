import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { pricingCopy } from '../app/lib/pricing-copy.mjs';
import { DEFAULT_PLAN, planConfig } from '../app/lib/monetization.mjs';
import { isPublicInformationRoute } from '../app/lib/workspace-routes.mjs';

assert.ok(isPublicInformationRoute('/pricing'), 'visitors can read pricing without signing in');
assert.match(readFileSync('app/sitemap.js', 'utf8'), /'\/pricing'/);
assert.match(readFileSync('app/components/Navbar.js', 'utf8'), /href: '\/pricing'/);
assert.match(readFileSync('app/components/PublicFooter.js', 'utf8'), /href="\/pricing"/);

const en = pricingCopy.en;
for (const language of ['uz', 'ru']) {
    const text = pricingCopy[language];
    assert.equal(text.faq.length, en.faq.length, language + ': same questions');
    assert.equal(text.centre.length, en.centre.length, language + ': same centre features');
    assert.deepEqual(Object.keys(text.plans), Object.keys(en.plans));
    for (const config of [planConfig(DEFAULT_PLAN), planConfig({ ...DEFAULT_PLAN, free_creator: -1, premium_checker: -1 })]) {
        assert.equal(text.free(config).length, en.free(config).length);
        assert.equal(text.pro(config).length, en.pro(config).length);
        assert.ok(text.free(config).every(row => row && !row.includes('{n}')), 'allowance placeholders are filled');
    }
    assert.match(text.save(200000), /200[,.]000 UZS/);
}
const unlimited = en.free(planConfig({ ...DEFAULT_PLAN, free_creator: -1 }));
assert.ok(unlimited.includes('Unlimited exam creations'));
assert.ok(en.free(planConfig(DEFAULT_PLAN)).includes('5 exam creations each month'));
assert.equal(planConfig(DEFAULT_PLAN).monthly_uzs, 100000);
assert.doesNotMatch(JSON.stringify(pricingCopy), /undefined|\{n\}.*\{n\}/);
console.log('Pricing page: public route, links, plan copy and live allowances checked in English, Uzbek and Russian.');
