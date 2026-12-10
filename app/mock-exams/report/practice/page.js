import { publicPageMetadata } from '../../../lib/public-site.mjs';
import PracticeReport from './PracticeReport';

export const metadata = publicPageMetadata({
    title: 'Practice report',
    description: 'Review the marks and topics from your latest completed FocusED mock in this tab.',
    path: '/mock-exams/report/practice',
});

export default function Page() { return <PracticeReport />; }
