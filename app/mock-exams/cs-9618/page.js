import { CS_TOPICAL_COURSE, CS_TOPICALS_PATH } from '../../../content/cs-9618-topicals.mjs';
import { publicPageMetadata } from '../../lib/public-site.mjs';
import TopicalPractice from '../TopicalPractice';

export const metadata = publicPageMetadata({
    title: 'Cambridge Computer Science 9618 topical practice',
    description: 'Practice all 20 Cambridge AS & A Level Computer Science 9618 chapters with original theory questions, pseudocode traces, SQL and structured answers with printable mark schemes.',
    path: CS_TOPICALS_PATH,
});

export default function CsTopicalsPage() {
    return <TopicalPractice course={CS_TOPICAL_COURSE} />;
}
