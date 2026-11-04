import PreparationWorkspace from './PreparationWorkspace';
import { PREP_EXAM_TYPES } from '../../lib/prep-navigation.mjs';

// Only the public route shell is generated here. Account state and live native
// course/lesson access continue to resolve in the client under their own rules.
export function generateStaticParams() {
    return Object.keys(PREP_EXAM_TYPES).map(type => ({ type }));
}

export default function ExamTypePage() {
    return <PreparationWorkspace />;
}
