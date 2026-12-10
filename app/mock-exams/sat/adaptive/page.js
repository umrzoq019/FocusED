import { mockExams } from '../../../../content/mock-exams.mjs';
import { buildAdaptiveSat, adaptiveContentRevision } from '../../../lib/sat-adaptive.mjs';
import { publicPageMetadata } from '../../../lib/public-site.mjs';
import AdaptiveSat from './AdaptiveSat';

export const metadata = publicPageMetadata({
    title: 'Full adaptive SAT practice',
    description: 'Take four timed FocusED SAT modules with adaptive second modules and a practice score estimate.',
    path: '/mock-exams/sat/adaptive',
});

export default function Page() {
    const forms = buildAdaptiveSat(mockExams);
    return <AdaptiveSat forms={forms} revision={adaptiveContentRevision(forms)} />;
}
