import { requireAuth, requireFeature, AuthError } from './serverAuth';
import { ApplicantError, APPLICANT_COLUMNS, emptyApplicantWorkspace, normalizeApplicantWorkspace, workspaceVersion } from './university-workspace.mjs';

export async function applicantAccess(req) {
    const auth = await requireAuth(req);
    await requireFeature(auth, 'access_university_hub');
    return auth;
}
export async function loadApplicantWorkspace(auth) {
    const { data, error } = await auth.supabase.from('applicant_workspaces').select(APPLICANT_COLUMNS).eq('user_id', auth.profile.id).maybeSingle();
    if (error) throw new AuthError('Your private application workspace could not be loaded. Please retry.', 503);
    return data || { user_id: auth.profile.id, payload: emptyApplicantWorkspace(), version: 0, updated_at: null };
}
export async function saveApplicantWorkspace(auth, existing, expectedVersion, section, value) {
    workspaceVersion(expectedVersion);
    if (existing.version !== expectedVersion) throw new ApplicantError('Your workspace changed in another tab. Reload before saving; your current draft has been kept.', 409);
    const payload = { ...normalizeApplicantWorkspace(existing.payload), [section]: value };
    if (JSON.stringify(payload).length > 240000) throw new ApplicantError('Your workspace is full. Export and remove older drafts before adding more.');
    const row = { user_id: auth.profile.id, payload, version: expectedVersion + 1, updated_at: new Date().toISOString() };
    const query = expectedVersion === 0 ? auth.supabase.from('applicant_workspaces').insert(row) : auth.supabase.from('applicant_workspaces').update(row).eq('user_id', auth.profile.id).eq('version', expectedVersion);
    const { data, error } = await query.select(APPLICANT_COLUMNS).maybeSingle();
    if (error?.code === '23505' || !error && !data) throw new ApplicantError('Your workspace changed in another tab. Reload before saving; your current draft has been kept.', 409);
    if (error || !data || data.user_id !== auth.profile.id) throw new AuthError('Your private workspace could not be saved. Your draft has been kept.', 503);
    return data;
}
