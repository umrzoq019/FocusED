'use client';
import { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from './supabase';

export function useCourseLesson(lessonId, fromPrep = false) {
    const { user } = useAuth();
    const key = (user?.id || 'guest') + ':' + (fromPrep ? 'prep:' : '') + (lessonId || '');
    const [revision, setRevision] = useState(0);
    const [state, setState] = useState({ key: '', content: '', loading: false, error: '' });
    useEffect(() => {
        const controller = new AbortController();
        if (!lessonId) { setState({ key, content: '', loading: false, error: '' }); return () => controller.abort(); }
        setState({ key, content: '', loading: true, error: '' });
        // Prep-backed courses keep a lesson's text (or its link) in prep_materials.url.
        const query = fromPrep ? supabase.from('prep_materials').select('id,url') : supabase.from('course_lectures').select('id,content');
        query.eq('id', lessonId).abortSignal(controller.signal).single().then(({data,error}) => {
            if (controller.signal.aborted) return;
            setState({ key, content: (fromPrep ? data?.url : data?.content) || '', loading: false, error: error ? 'The lesson could not be loaded. Retry before marking it complete.' : '' });
        }).catch(() => { if (!controller.signal.aborted) setState({ key, content: '', loading: false, error: 'The lesson could not be loaded. Retry before marking it complete.' }); });
        return () => controller.abort();
    }, [key, lessonId, fromPrep, revision]);
    return { ...(state.key === key ? state : { content: '', loading: Boolean(lessonId), error: '' }), retry: () => setRevision(value => value + 1) };
}
