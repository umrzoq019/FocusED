'use client';
import { useEffect, useState } from 'react';
import { authFetch } from '../lib/api-client';
import { DEFAULT_GOOGLE_MODEL } from '../lib/ai-model-defaults.mjs';
import styles from './admin.module.css';

async function request(method, body, query = '') {
    const response = await authFetch(`/api/admin/ai-settings${query}`, { method, headers: { 'Content-Type': 'application/json' }, ...(body ? { body: JSON.stringify(body) } : {}) });
    const result = await response.json();
    if (!response.ok || result.success === false) throw new Error(result.error || 'AI settings could not be saved.');
    return result;
}

export default function AiSettings() {
    const [configuration, setConfiguration] = useState(null);
    const [model, setModel] = useState(DEFAULT_GOOGLE_MODEL);
    const [models, setModels] = useState([]);
    const [loadingModels, setLoadingModels] = useState(false);
    const [apiKey, setApiKey] = useState('');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [notice, setNotice] = useState('');
    const load = async () => {
        setBusy(true); setError('');
        try {
            const result = await request('GET');
            setConfiguration(result);
            if (result.provider === 'google' && result.model) setModel(result.model);
        } catch (failure) { setError(failure.message || 'AI settings could not be loaded.'); }
        finally { setBusy(false); }
    };
    useEffect(() => { load(); }, []);
    const loadModels = async () => {
        setLoadingModels(true); setError('');
        try {
            const result = await request('GET', undefined, '?models=1');
            setModels(result.models || []);
            setNotice(`${result.models?.length || 0} text models available. Provider access can vary; test your saved choice.`);
        } catch (failure) { setError(failure.message || 'Available models could not be loaded.'); }
        finally { setLoadingModels(false); }
    };
    const testConnection = async () => {
        setBusy(true); setError(''); setNotice('');
        try {
            const result = await request('POST');
            setNotice(`Connection verified: ${result.model} responded in ${(result.elapsedMs / 1000).toFixed(1)} seconds.`);
        } catch (failure) { setError(failure.message || 'The AI connection test failed.'); }
        finally { setBusy(false); }
    };
    const save = async event => {
        event.preventDefault(); setBusy(true); setError(''); setNotice('');
        try {
            const result = await request('PUT', { provider: 'google', model: model.trim(), ...(apiKey.trim() ? { apiKey: apiKey.trim() } : {}) });
            if (result.success === false) throw new Error(result.error || 'AI settings could not be saved.');
            setConfiguration(result); setApiKey(''); setNotice('AI configuration saved securely.');
        } catch (failure) { setError(failure.message || 'AI settings could not be saved.'); }
        finally { setBusy(false); }
    };
    return <section className={styles.panel} aria-labelledby="admin-ai-settings-title"><h3 id="admin-ai-settings-title">Google AI configuration</h3><p>Configure the model used by FocusED. Credentials are stored securely on the server.</p><p><strong>Request limits.</strong> Google applies per-minute and per-day limits to the whole API key, so every user shares them. No Gemini model is unlimited: the allowance depends on the key&rsquo;s tier, a free key allows only a handful of requests a minute, and a Pro model allows fewer than a Flash model. Limits are counted per model, so when the model above is rate limited or out of quota the server tries <code>gemini-flash-lite-latest</code> next, then waits out a short delay once. Change the list with the <code>AI_FALLBACK_MODELS</code> environment variable (comma separated, or <code>none</code>). If people still see &ldquo;quota or rate limit&rdquo; messages, enable billing on the Google project (Tier 1 raises the limits a lot) or choose a different Flash model. A paper draft can use two or three requests.</p>
        {error && <div className={styles.error} role="alert">{error}<button type="button" className={styles.textButton} onClick={load} disabled={busy}>Retry</button></div>}
        {notice && <div className={styles.notice} role="status">{notice}</div>}
        <form onSubmit={save}><div className={styles.formGrid}>
            <div className={styles.field}><label htmlFor="admin-ai-model">Google model</label><input id="admin-ai-model" list="admin-ai-models" value={model} onChange={e => setModel(e.target.value)} required disabled={busy || !configuration} placeholder={DEFAULT_GOOGLE_MODEL} /><datalist id="admin-ai-models">{models.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}</datalist><small>Load models to choose a current text model. Availability is checked when saving.</small></div>
            <div className={styles.field}><label htmlFor="admin-ai-key">Replace API key (optional)</label><input id="admin-ai-key" type="password" value={apiKey} onChange={e => setApiKey(e.target.value)} autoComplete="new-password" disabled={busy || !configuration} placeholder="Leave blank to keep the stored key" /><small>{configuration ? configuration.configured?.google ? 'A Google key is configured. The stored key is never displayed.' : 'Add a Google API key to enable AI features.' : 'Checking saved configuration…'}</small></div>
        </div><div className={styles.inlineActions} style={{ gap: '8px', flexWrap: 'wrap' }}><button type="submit" className={styles.primaryButton} disabled={busy || loadingModels || !configuration}>{busy ? 'Working…' : 'Save AI configuration'}</button><button type="button" className={styles.button} disabled={busy || loadingModels || !configuration?.configured?.google} onClick={loadModels}>{loadingModels ? 'Loading models…' : 'Load available models'}</button><button type="button" className={styles.button} disabled={busy || loadingModels || !configuration?.configured?.google} onClick={testConnection}>{busy ? 'Working…' : 'Test saved configuration'}</button></div><small>The connection test sends a small request to your configured provider. Save changes before testing.</small></form>
    </section>;
}
