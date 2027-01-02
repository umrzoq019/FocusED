import { practiceStarterHref, practiceStarters } from '../content/practice-starters.mjs';
import { mockExams } from '../content/mock-exams.mjs';
import { allDrills, drillHref } from './lib/sat-drill.mjs';
import { publicStudyGuides } from '../content/public-study-guides.mjs';
import { ieltsWritingMocks } from '../content/ielts-writing-mocks.mjs';
import { ieltsSpeakingMocks } from '../content/ielts-speaking-mocks.mjs';
import { SITE_ORIGIN as origin } from './lib/public-site.mjs';
import { assessmentHref, assessmentTracks, UZBEKISTAN_PRACTICE } from './lib/uzbekistan-assessments.mjs';

export default function sitemap() {
    const publicPaths = [
        '/', '/pricing', '/watch', '/exam-prep', '/exam-prep/a-level', '/exam-prep/ielts', '/exam-prep/ap', '/exam-prep/sat',
        '/exam-prep/igcse', '/learn', '/national-library', '/mock-exams', '/question-bank', '/mock-exams/ielts', '/mock-exams/sat', '/mock-exams/report', '/mock-exams/listening-full', '/mock-exams/writing', '/mock-exams/sat-modules', '/mock-exams/ielts-listening', '/exam-prep/ib', '/exam-prep/dtm', '/exam-prep/presidential', '/exam-prep/duolingo', '/contact', '/help', '/install', '/terms', '/privacy', '/responsible-ai', '/telegram', '/resources',
    ];
    return [
        { url: origin + '/mock-exams/physics-9702' },
        { url: origin + '/mock-exams/cs-9618' },
        { url: origin + UZBEKISTAN_PRACTICE },
        ...Object.keys(assessmentTracks).map(grade => ({ url: origin + assessmentHref(grade) })),
        ...publicPaths.map(path => ({ url: origin + path })),
        ...Object.keys(practiceStarters).map(track => ({ url: origin + practiceStarterHref(track) })),
        ...mockExams.map(exam => ({ url: origin + '/mock-exams/' + exam.slug })),
        ...allDrills(mockExams).map(({ kind, unit, set }) => ({ url: origin + drillHref(kind, unit, set) })),
        ...ieltsWritingMocks.map(exam => ({ url: origin + '/mock-exams/writing/' + exam.id })),
        ...ieltsSpeakingMocks.map(test => ({ url: origin + '/mock-exams/speaking/' + test.id })),
        { url: origin + '/mock-exams/speaking' },
        ...publicStudyGuides.map(guide => ({ url: origin + '/learn/' + guide.slug, lastModified: guide.updatedAt })),
        { url: origin + '/updates', lastModified: '2027-01-02' },
        { url: origin + '/updates/focused-learning-workspace', lastModified: '2026-10-15' },
        { url: origin + '/updates/computer-science-and-telegram', lastModified: '2026-10-20' },
        { url: origin + '/resources/calculators', lastModified: '2026-12-15' },
        { url: origin + '/resources/language-tools', lastModified: '2026-12-26' },
        { url: origin + '/offline-packs', lastModified: '2026-12-26' },
        { url: origin + '/exam-prep/past-papers' },
        { url: origin + '/mock-exams/sat/adaptive' },
        { url: origin + '/mock-exams/contest' },
        { url: origin + '/mock-exams/topic' },
        { url: origin + '/resources/ielts-writing-task-2', lastModified: '2026-10-20' },
        { url: origin + '/resources/a-level-computer-science-binary', lastModified: '2026-10-20' },
    ];
}
