import { PHYSICS_TOPICAL_COURSE, PHYSICS_TOPICALS_PATH } from '../../../content/physics-9702-topicals.mjs';
import { publicPageMetadata } from '../../lib/public-site.mjs';
import TopicalPractice from '../TopicalPractice';

export const metadata = publicPageMetadata({
    title: 'Cambridge AS & A Level Physics 9702 topical practice',
    description: 'Practice all 26 Cambridge Physics 9702 topics, from units and kinematics to astronomy and cosmology, with original multiple-choice questions, structured practice and printable mark schemes.',
    path: PHYSICS_TOPICALS_PATH,
});

export default function PhysicsTopicalsPage() {
    return <TopicalPractice course={PHYSICS_TOPICAL_COURSE} />;
}
