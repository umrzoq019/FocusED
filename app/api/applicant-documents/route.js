import { NextResponse } from 'next/server';
import { randomUUID } from 'node:crypto';
import { AuthError, authErrorResponse } from '../../lib/serverAuth';
import { applicantAccess, loadApplicantWorkspace, saveApplicantWorkspace } from '../../lib/applicant-server';
import { ApplicantError, APPLICANT_BUCKET, MAX_RECORD_SIZE, RECORD_MIME_TYPES, RECORD_TYPES, applicantId, workspaceVersion, validateApplicantSection } from '../../lib/university-workspace.mjs';
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
const reply = (body, status = 200) => NextResponse.json(body, { status, headers: { 'Cache-Control': 'private, no-store' } });
const failure = error => error instanceof ApplicantError ? reply({ success: false, error: error.message }, error.status) : error instanceof AuthError ? authErrorResponse(error) : reply({ success: false, error: 'The private document operation failed. Please retry.' }, 503);
export async function POST(req) {
    try {
        const auth = await applicantAccess(req);
        if ((req.headers.get('content-type') || '').includes('multipart/form-data')) {
            const contentLength = Number(req.headers.get('content-length') || 0);
            if (contentLength > MAX_RECORD_SIZE + 1024 * 1024) throw new ApplicantError('Choose a file smaller than 10 MB.');
            const form = await req.formData();
            const file = form.get('file'), category = form.get('category');
            const rawVersion = form.get('version');
            if (typeof rawVersion !== 'string' || !/^\d+$/.test(rawVersion)) throw new ApplicantError('Reload your workspace before uploading.');
            const expectedVersion = workspaceVersion(Number(rawVersion));
            if (!file || typeof file.arrayBuffer !== 'function' || file.size < 1 || file.size > MAX_RECORD_SIZE || !RECORD_MIME_TYPES.includes(file.type) || !RECORD_TYPES.includes(category) || file.name.length > 250) throw new ApplicantError('Choose a PDF, DOCX, JPG, PNG or TXT file smaller than 10 MB and a document category.');
            const existing = await loadApplicantWorkspace(auth);
            if (existing.version !== expectedVersion) throw new ApplicantError('Your workspace changed. Reload before uploading.', 409);
            if ((existing.payload?.documents || []).length >= 25) throw new ApplicantError('You can store at most 25 documents. Remove an older document first.');
            const extension = ({ 'application/pdf': 'pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx', 'image/jpeg': 'jpg', 'image/png': 'png', 'text/plain': 'txt' })[file.type];
            const id = randomUUID(), path = `${applicantId(auth.profile.id)}/${id}.${extension}`;
            const record = { id, path, name: file.name, category, type: file.type, size: file.size, uploadedAt: new Date().toISOString() };
            const storage = auth.supabase.storage.from(APPLICANT_BUCKET);
            const { error } = await storage.upload(path, await file.arrayBuffer(), { contentType: file.type, upsert: false });
            if (error) throw new AuthError('The file could not be uploaded to private storage. Please retry.', 503);
            try {
                const documents = validateApplicantSection('documents', [...(existing.payload?.documents || []), record], auth.profile.id);
                const workspace = await saveApplicantWorkspace(auth, existing, expectedVersion, 'documents', documents);
                return reply({ success: true, workspace }, 201);
            } catch (error) {
                // A rejected concurrent save must not leave an unlisted uploaded file.
                const { error: cleanupError } = await storage.remove([path]);
                if (cleanupError) throw new AuthError('The workspace could not be saved and the upload could not be removed. Reload before retrying; contact support if this repeats.', 503);
                throw error;
            }
        }
        let body;
        try { body = await req.json(); } catch { throw new ApplicantError('Choose a private document.'); }
        if (body?.action !== 'download') throw new ApplicantError('Choose a private document operation.');
        const existing = await loadApplicantWorkspace(auth);
        const record = (existing.payload?.documents || []).find(row => row.id === applicantId(body.id));
        if (!record) throw new ApplicantError('This document is unavailable.', 404);
        validateApplicantSection('documents', [record], auth.profile.id);
        const { data, error } = await auth.supabase.storage.from(APPLICANT_BUCKET).createSignedUrl(record.path, 300, { download: record.name });
        if (error || !data?.signedUrl) throw new AuthError('The document is unavailable or you do not have access.', 403);
        return reply({ success: true, url: data.signedUrl, expiresIn: 300 });
    } catch (error) { return failure(error); }
}
export async function DELETE(req) {
    try {
        const auth = await applicantAccess(req);
        let body;
        try { body = await req.json(); } catch { throw new ApplicantError('Choose a private document.'); }
        const existing = await loadApplicantWorkspace(auth);
        const record = (existing.payload?.documents || []).find(row => row.id === applicantId(body?.id));
        if (!record) throw new ApplicantError('This document is unavailable.', 404);
        validateApplicantSection('documents', [record], auth.profile.id);
        const documents = existing.payload.documents.filter(row => row.id !== record.id);
        const workspace = await saveApplicantWorkspace(auth, existing, body.version, 'documents', documents);
        const { error } = await auth.supabase.storage.from(APPLICANT_BUCKET).remove([record.path]);
        return reply({ success: true, workspace, ...(error ? { warning: 'The record was removed, but its stored file could not be deleted. Contact support to complete storage cleanup.' } : {}) });
    } catch (error) { return failure(error); }
}
