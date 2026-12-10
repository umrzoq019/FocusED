import { PHYSICS_TOPICALS_PATH } from '../../../content/physics-9702-topicals.mjs';
import { publicPageMetadata } from '../../lib/public-site.mjs';
import PhysicsTopicals from './PhysicsTopicals';

export const metadata = publicPageMetadata({
    title: 'Cambridge AS Physics 9702 topical practice',
    description: 'Practise Cambridge AS Physics from kinematics through deformation of solids with original Paper 1 questions, structured Paper 2 practice and printable mark schemes.',
    path: PHYSICS_TOPICALS_PATH,
});

export default function PhysicsTopicalsPage() {
    return <PhysicsTopicals />;
}
