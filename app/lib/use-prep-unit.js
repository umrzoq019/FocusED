'use client';
import { useEffect, useState } from 'react';
import { supabase } from './supabase';
import { useAuth } from '../contexts/AuthContext';
import { orderedStudyMaterials } from './study-materials.mjs';

// REST reads have a server row cap. Page within the selected unit so a growing
// question bank or material list is never silently cut off at that limit.
async function readUnitTable(table, unitId, signal) {
    const rows = [];
    for (let offset = 0; ; offset += 500) {
        if (signal.aborted) return { data: [], error: null };
        const result = await supabase.from(table).select('*').eq('unit_id', unitId).order('id').range(offset, offset + 499).abortSignal(signal);
        if (signal.aborted) return { data: [], error: null };
        if (result.error) return result;
        const page = result.data || [];
        rows.push(...page);
        if (page.length < 500) return { data: rows, error: null };
    }
}

// Load original teaching only for the unit being read, with native RLS and
// cancellation when navigation or identity changes.
export function usePrepUnit(unitId, { includeFlashcards = true } = {}) {
    const { user } = useAuth();
    const actor = user?.id || 'guest';
    const [revision, setRevision] = useState(0);
    const [state, setState] = useState({ key: '', materials: [], questions: [], flashcards: [], loading: false, error: '' });
    const loadCards = actor !== 'guest' && includeFlashcards;
    const key = actor + ':' + (unitId || '') + ':' + Number(loadCards);
    useEffect(() => {
        const controller = new AbortController();
        if (!unitId) { setState({ key, materials: [], questions: [], flashcards: [], loading: false, error: '' }); return () => controller.abort(); }
        setState({ key, materials: [], questions: [], flashcards: [], loading: true, error: '' });
        // Materials and questions are public; flashcards require a signed-in
        // account. Do not request a private table while opening a guest unit.
        const tables = ['prep_materials', 'prep_questions'];
        if (loadCards) tables.push('prep_flashcards');
        Promise.all(tables.map(table => readUnitTable(table, unitId, controller.signal))).then(results => {
            if (controller.signal.aborted) return;
            const failure = results.find(result => result.error);
            if (failure) throw new Error('This unit could not be loaded. Retry to retrieve its lessons and practice.');
            const camel = row => Object.fromEntries(Object.entries(row).map(([name,value]) => [name.replace(/_([a-z])/g, (_,letter) => letter.toUpperCase()),value]));
            setState({ key, materials: orderedStudyMaterials(results[0].data.map(camel)), questions: results[1].data.map(camel), flashcards: loadCards ? results[2].data.map(camel) : [], loading: false, error: '' });
        }).catch(error => { if (!controller.signal.aborted) setState({ key, materials: [], questions: [], flashcards: [], loading: false, error: error.message }); });
        return () => controller.abort();
    }, [key, unitId, loadCards, revision]);
    const visible = state.key === key ? state : { materials: [], questions: [], flashcards: [], loading: Boolean(unitId), error: '' };
    return { ...visible, flashcardsRequireSignIn: actor === 'guest', retry: () => setRevision(value => value + 1) };
}
