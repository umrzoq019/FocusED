import { PHYSICS_TOPICAL_COURSE, PHYSICS_TOPICALS_PATH } from '../../../content/physics-9702-topicals.mjs';
import { publicPageMetadata } from '../../lib/public-site.mjs';
import TopicalPractice from '../TopicalPractice';

export const metadata = publicPageMetadata({
    title: 'Cambridge AS Physics 9702 topical practice',
    description: 'Practice every Cambridge AS Physics 9702 topic, from units and kinematics to particle physics, with original Paper 1 questions, structured Paper 2 practice and printable mark schemes.',
    path: PHYSICS_TOPICALS_PATH,
});

export default function PhysicsTopicalsPage() {
    return <TopicalPractice course={PHYSICS_TOPICAL_COURSE} />;
}
