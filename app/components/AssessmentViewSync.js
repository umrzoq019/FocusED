'use client';
import { Suspense, useEffect } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';

function QueryObserver({ onChange, onStudyChange }) {
    const pathname = usePathname(), search = useSearchParams();
    const checker = pathname === '/exam-creator' && search.get('view') === 'checker';
    const query = search.toString();
    useEffect(() => { onChange(checker); }, [checker, onChange]);
    useEffect(() => { onStudyChange?.(query); }, [query, onStudyChange]);
    return null;
}

// The small query observer suspends independently of the workspace and draft.
export default function AssessmentViewSync({ onChange, onStudyChange }) {
    return <Suspense fallback={null}><QueryObserver onChange={onChange} onStudyChange={onStudyChange} /></Suspense>;
}
