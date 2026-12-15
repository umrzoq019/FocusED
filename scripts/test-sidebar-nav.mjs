import test from 'node:test';
import assert from 'node:assert/strict';
import { activeNavHref, navBase, navMatches, practiceNavItems } from '../app/lib/sidebar-nav.mjs';
import { workspaceNavigation } from '../app/locales/workspace-navigation.mjs';
import { readFileSync } from 'node:fs';

const keys = items => items.map(item => item.key);

test('students see the practice hub, the weekly league and the SAT skills map; teachers see the hub, class contests and the report generator', () => {
    assert.deepEqual(keys(practiceNavItems('student', 'all')), ['practice', 'contest', 'skills']);
    assert.deepEqual(keys(practiceNavItems('student', 'sat')), ['practice', 'contest', 'skills']);
    assert.deepEqual(keys(practiceNavItems('teacher', 'all')), ['practice', 'contest', 'reports']);
    assert.deepEqual(keys(practiceNavItems('admin', 'all')), ['practice', 'contest', 'skills', 'reports']);
});

test('the skills map is hidden when the focus is another exam, and nothing shows for parents or university focus', () => {
    assert.deepEqual(keys(practiceNavItems('student', 'ielts')), ['practice', 'contest']);
    assert.deepEqual(keys(practiceNavItems('student', 'a-level')), ['practice', 'contest']);
    assert.deepEqual(practiceNavItems('parent', 'all'), []);
    assert.deepEqual(keys(practiceNavItems('student', 'university')), ['practice', 'contest']);
    assert.deepEqual(keys(practiceNavItems('teacher', 'university')), ['practice', 'contest', 'reports']);
});

test('every entry points at a real page', () => {
    for (const role of ['student', 'teacher', 'admin']) for (const entry of practiceNavItems(role, 'all')) {
        const file = 'app' + entry.href + '/page.js';
        assert.ok(readFileSync(file, 'utf8').length > 0, file);
    }
});

test('only the most specific link is current on nested pages', () => {
    const hrefs = ['/dashboard', '/mock-exams', '/mock-exams/sat', '/mock-exams/report', '/exam-prep', '/help'];
    assert.equal(activeNavHref('/mock-exams', hrefs), '/mock-exams');
    assert.equal(activeNavHref('/mock-exams/sat', hrefs), '/mock-exams/sat');
    assert.equal(activeNavHref('/mock-exams/report', hrefs), '/mock-exams/report');
    assert.equal(activeNavHref('/mock-exams/drill/math/algebra/2', hrefs), '/mock-exams');
    assert.equal(activeNavHref('/mock-exams/sat-modules/x', hrefs), '/mock-exams');
    assert.equal(activeNavHref('/exam-prep/sat/lesson', hrefs), '/exam-prep');
    assert.equal(activeNavHref('/help', hrefs), '/help');
    assert.equal(activeNavHref('/helpful', hrefs), null);
    assert.equal(activeNavHref('/dashboard', hrefs), '/dashboard');
    assert.equal(activeNavHref('/dashboard/anything', hrefs), null);
});

test('a link prefix must end at a path boundary', () => {
    assert.equal(navMatches('/mock-exams-admin', '/mock-exams'), false);
    assert.equal(navMatches('/classroom/1', '/classes'), true);
    assert.equal(navMatches('/classroom-admin/1', '/classes'), false);
    assert.equal(navBase('/exam-creator?view=checker'), '/exam-creator');
});

test('every language has a label for each new entry', () => {
    for (const [language, labels] of Object.entries(workspaceNavigation)) {
        for (const key of ['practice', 'skills', 'reports', 'help']) assert.ok(labels[key] && labels[key].length < 32, language + ' ' + key);
    }
});
