'use client';
import { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from './supabase';

export function useCourseLesson(lessonId) {
    const { user } = useAuth();
    const key = (user?.id || 'guest') + ':' + (lessonId || '');
    const [revision, setRevision] = useState(0);
    const [state, setState] = useState({ key: '', content: '', loading: false, error: '' });
    useEffect(() => {
        const controller = new AbortController();
        if (!lessonId) { setState({ key, content: '', loading: false, error: '' }); return () => controller.abort(); }
        setState({ key, content: '', loading: true, error: '' });
        supabase.from('course_lectures').select('id,content').eq('id', lessonId).abortSignal(controller.signal).single().then(({data,error}) => {
            if (controller.signal.aborted) return;
            setState({ key, content: data?.content || '', loading: false, error: error ? 'The lesson could not be loaded. Retry before marking it complete.' : '' });
        }).catch(() => { if (!controller.signal.aborted) setState({ key, content: '', loading: false, error: 'The lesson could not be loaded. Retry before marking it complete.' }); });
        return () => controller.abort();
    }, [key, lessonId, revision]);
    return { ...(state.key === key ? state : { content: '', loading: Boolean(lessonId), error: '' }), retry: () => setRevision(value => value + 1) };
}
