'use client';
import { Suspense, useEffect } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';

function QueryObserver({ onChange }) {
    const pathname = usePathname(), search = useSearchParams();
    const checker = pathname === '/exam-creator' && search.get('view') === 'checker';
    useEffect(() => { onChange(checker); }, [checker, onChange]);
    return null;
}

// The small query observer suspends independently of the workspace and draft.
export default function AssessmentViewSync({ onChange }) {
    return <Suspense fallback={null}><QueryObserver onChange={onChange} /></Suspense>;
}
