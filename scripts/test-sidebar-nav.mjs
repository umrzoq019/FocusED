import test from 'node:test';
import assert from 'node:assert/strict';
import { activeNavHref, navBase, navMatches, practiceNavItems, workspaceSections } from '../app/lib/sidebar-nav.mjs';
import { workspaceNavigation } from '../app/locales/workspace-navigation.mjs';
import { readFileSync } from 'node:fs';

const keys = items => items.map(item => item.key);

test('students see the practice hub, the weekly league and, with SAT focus, the skills map; teachers see the hub, class contests and the report generator', () => {
    assert.deepEqual(keys(practiceNavItems('student', 'all')), ['practice', 'contest']);
    assert.deepEqual(keys(practiceNavItems('student', 'sat')), ['practice', 'contest', 'skills']);
    assert.deepEqual(keys(practiceNavItems('teacher', 'all')), ['practice', 'contest', 'reports']);
    assert.deepEqual(keys(practiceNavItems('admin', 'all')), ['practice', 'contest', 'reports']);
    assert.deepEqual(keys(practiceNavItems('admin', 'sat')), ['practice', 'contest', 'skills', 'reports']);
});

test('the skills map is hidden when the focus is another exam, and nothing shows for parents or university focus', () => {
    assert.deepEqual(keys(practiceNavItems('student', 'ielts')), ['practice', 'contest']);
    assert.deepEqual(keys(practiceNavItems('student', 'a-level')), ['practice', 'contest']);
    assert.deepEqual(practiceNavItems('parent', 'all'), []);
    assert.deepEqual(keys(practiceNavItems('student', 'university')), ['practice', 'contest']);
    assert.deepEqual(keys(practiceNavItems('teacher', 'university')), ['practice', 'contest', 'reports']);
});

test('every entry points at a real page', () => {
    for (const role of ['student', 'teacher', 'admin']) for (const entry of practiceNavItems(role, 'sat')) {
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

test('students see a short everyday menu; occasional tools sit behind More', () => {
    const sections = workspaceSections('student', 'all');
    const visible = sections.filter(section => !section.more).flatMap(section => section.items);
    const more = sections.find(section => section.more).items.map(item => item.key);
    assert.ok(visible.length <= 19, 'visible ' + visible.length);
    assert.deepEqual(more, ['metrics', 'notes', 'archive', 'notices', 'help', 'contact']);
    const practiceKeys = sections.find(section => section.key === 'practice').items.map(item => item.key);
    assert.ok(practiceKeys.includes('creator') && practiceKeys.includes('checker'), 'creator and checker stay visible');
    assert.ok(!practiceKeys.includes('skills') && !practiceKeys.includes('speaking'), 'exam-specific tools need that focus');
    assert.ok(workspaceSections('student', 'sat').flatMap(section => section.items).some(item => item.key === 'skills'));
    assert.ok(workspaceSections('student', 'ielts').flatMap(section => section.items).some(item => item.key === 'speaking'));
    assert.ok(!workspaceSections('student', 'sat').flatMap(section => section.items).some(item => item.key === 'speaking'));
    assert.ok(sections.find(section => section.key === 'study').items.some(item => item.key === 'study'), 'study room sits with Study');
    const hrefs = sections.flatMap(section => section.items.map(item => item.href));
    assert.equal(new Set(hrefs).size, hrefs.length, 'no duplicate links');
});

test('teachers get teaching tools first and parents get only their pages', () => {
    const teacher = workspaceSections('teacher', 'all');
    assert.equal(teacher[1].key, 'teaching');
    assert.deepEqual(teacher[1].items.map(item => item.key), ['classes', 'creator', 'checker', 'courses', 'reports']);
    const parent = workspaceSections('parent', 'all').flatMap(section => section.items.map(item => item.key));
    assert.ok(!parent.includes('creator') && parent.includes('parent'));
    for (const role of ['student', 'teacher', 'admin']) {
        const hrefs = workspaceSections(role, 'all').flatMap(section => section.items.map(item => item.href));
        assert.equal(new Set(hrefs).size, hrefs.length, role + ' duplicate');
    }
});
