import { NextResponse } from 'next/server';
import { AuthError, authErrorResponse } from '../../lib/serverAuth';
import { applicantAccess, loadApplicantWorkspace, saveApplicantWorkspace } from '../../lib/applicant-server';
import { ApplicantError, validateApplicantSection } from '../../lib/university-workspace.mjs';
import { ADMISSIONS_TASK_IDS } from '../../../content/admissions-roadmap.mjs';
export const dynamic = 'force-dynamic';
const reply = (body, status = 200) => NextResponse.json(body, { status, headers: { 'Cache-Control': 'private, no-store' } });
const failure = error => error instanceof ApplicantError ? reply({ success: false, error: error.message }, error.status) : error instanceof AuthError ? authErrorResponse(error) : reply({ success: false, error: 'Your private workspace could not be loaded or saved. Please retry.' }, 503);
export async function GET(req) {
    try { const auth = await applicantAccess(req); return reply({ success: true, workspace: await loadApplicantWorkspace(auth) }); }
    catch (error) { return failure(error); }
}
export async function PATCH(req) {
    try {
        const auth = await applicantAccess(req);
        let body;
        try { body = await req.json(); } catch { throw new ApplicantError('Provide valid workspace details.'); }
        if (!body || body.section === 'documents') throw new ApplicantError('Use the private document upload controls.');
        const value = validateApplicantSection(body.section, body.value, auth.profile.id, ADMISSIONS_TASK_IDS);
        const existing = await loadApplicantWorkspace(auth);
        const workspace = await saveApplicantWorkspace(auth, existing, body.version, body.section, value);
        return reply({ success: true, workspace });
    } catch (error) { return failure(error); }
}
