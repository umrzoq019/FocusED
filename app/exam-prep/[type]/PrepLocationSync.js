'use client';
import { Suspense, useEffect } from 'react';
import { useParams, useSearchParams } from 'next/navigation';

function QueryObserver({ onChange }) {
    const { type } = useParams(), search = useSearchParams().toString();
    useEffect(() => { onChange({ type, search }); }, [type, search, onChange]);
    return null;
}

// Query-dependent rendering suspends only this observer, preserving the public
// preparation heading and catalog shell in generated HTML.
export default function PrepLocationSync({ onChange }) {
    return <Suspense fallback={null}><QueryObserver onChange={onChange} /></Suspense>;
}
