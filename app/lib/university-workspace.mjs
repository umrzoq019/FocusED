export class ApplicantError extends Error {
    constructor(message, status = 400) { super(message); this.status = status; }
}
export const APPLICANT_BUCKET = 'applicant_records';
export const APPLICANT_COLUMNS = 'user_id,payload,version,updated_at';
export const APPLICATION_STATUSES = ['researching', 'preparing', 'submitted', 'interview', 'offer', 'waitlist', 'declined', 'enrolled'];
export const RECORD_TYPES = ['transcript', 'test report', 'certificate', 'identity', 'recommendation', 'application', 'other'];
export const MAX_RECORD_SIZE = 10 * 1024 * 1024;
export const RECORD_MIME_TYPES = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'image/jpeg', 'image/png', 'text/plain'];
const sections = ['profile', 'preferences', 'shortlist', 'essays', 'checklist', 'documents'];
const object = value => value && typeof value === 'object' && !Array.isArray(value);
const string = (value, name, max = 500, required = false) => {
    if (value == null) value = '';
    if (typeof value !== 'string' || value.length > max || required && !value.trim()) throw new ApplicantError(`${name} is invalid${max ? ` (maximum ${max} characters)` : ''}.`);
    return value.trim();
};
const array = (value, name, limit, convert) => {
    if (!Array.isArray(value) || value.length > limit) throw new ApplicantError(`${name} must contain at most ${limit} entries.`);
    const result = value.map(convert);
    const ids = result.map(row => row.id).filter(Boolean);
    if (new Set(ids).size !== ids.length) throw new ApplicantError(`${name} contains duplicate entries.`);
    return result;
};
export function applicantId(value) {
    if (typeof value !== 'string' || !/^[A-Za-z0-9_-]{1,150}$/.test(value)) throw new ApplicantError('Choose a valid record.');
    return value;
}
export function applicantDate(value) {
    if (!value) return '';
    const parsed = typeof value === 'string' ? new Date(`${value}T00:00:00Z`) : new Date(NaN);
    if (typeof value !== 'string' || !/^20\d{2}-\d{2}-\d{2}$/.test(value) || !Number.isFinite(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== value) throw new ApplicantError('Use a valid date between 2000 and 2099.');
    return value;
}
export function officialLink(value) {
    if (!value) return '';
    try {
        const url = new URL(value);
        if (typeof value !== 'string' || /[\s\\]/.test(value) || url.protocol !== 'https:' || url.username || url.password || url.port && url.port !== '443' || !url.hostname.split('.').every(label => /^(?:[A-Za-z0-9]|[A-Za-z0-9][A-Za-z0-9-]*[A-Za-z0-9])$/.test(label)) || !/\.[A-Za-z]{2,}$/.test(url.hostname) || /(?:^|\.)(?:localhost|local|internal|invalid|test)$/.test(url.hostname) || value.length > 2048) throw new Error();
        return url.href;
    } catch { throw new ApplicantError('Use a public HTTPS source link.'); }
}
export function emptyApplicantWorkspace() {
    return { profile: { legalName: '', citizenship: '', school: '', graduationYear: '', qualification: '', grades: '', testScores: [], activities: [], certificates: [] }, preferences: { countries: '', subject: '', annualBudget: '', currency: 'USD', entryYear: '', fundingNeeded: false }, shortlist: [], essays: [], checklist: {}, documents: [] };
}
export function normalizeApplicantWorkspace(value = {}) {
    const empty = emptyApplicantWorkspace();
    const text = (row,key) => typeof row?.[key] === 'string' ? row[key] : '';
    const list = (rows,keys) => (Array.isArray(rows) ? rows : []).filter(row => object(row) && typeof row.id === 'string').map(row => Object.fromEntries(keys.map(key => [key,text(row,key)])));
    const profile = { ...empty.profile };
    for (const key of ['legalName','citizenship','school','graduationYear','qualification','grades']) profile[key] = text(value.profile,key);
    profile.testScores = list(value.profile?.testScores,['id','test','score','date','notes']);
    profile.activities = list(value.profile?.activities,['id','name','role','evidence']);
    profile.certificates = list(value.profile?.certificates,['id','name','issuer','date','notes']);
    const preferences = { ...empty.preferences };
    for (const key of ['countries','subject','annualBudget','entryYear']) preferences[key] = text(value.preferences,key);
    preferences.currency = typeof value.preferences?.currency === 'string' ? value.preferences.currency : 'USD';
    preferences.fundingNeeded = value.preferences?.fundingNeeded === true;
    return { profile,preferences,shortlist:list(value.shortlist,['id','universityId','name','programme','status','deadline','sourceUrl','notes']),essays:list(value.essays,['id','title','university','prompt','text','updatedAt']),documents:(Array.isArray(value.documents)?value.documents:[]).filter(row=>object(row)&&typeof row.id==='string'&&typeof row.path==='string'&&typeof row.name==='string'),checklist:object(value.checklist)?Object.fromEntries(Object.entries(value.checklist).filter(([,done])=>typeof done==='boolean')):{} };
}
export function workspaceVersion(value) {
    if (!Number.isSafeInteger(value) || value < 0 || value > 2147483646) throw new ApplicantError('Reload your workspace before saving.');
    return value;
}
export function validateApplicantSection(section, value, userId, taskIds = []) {
    if (!sections.includes(section)) throw new ApplicantError('Choose a valid workspace section.');
    if (section === 'profile') {
        if (!object(value)) throw new ApplicantError('Provide applicant information.');
        const result = {};
        for (const key of ['legalName', 'citizenship', 'school', 'graduationYear', 'qualification', 'grades']) result[key] = string(value[key], key, key === 'grades' ? 2000 : 200);
        result.testScores = array(value.testScores || [], 'Test scores', 30, row => ({ id: applicantId(row?.id), test: string(row.test, 'Test name', 80, true), score: string(row.score, 'Score', 160, true), date: applicantDate(row.date), notes: string(row.notes, 'Score notes', 500) }));
        result.activities = array(value.activities || [], 'Activities', 40, row => ({ id: applicantId(row?.id), name: string(row.name, 'Activity', 160, true), role: string(row.role, 'Activity role', 160), evidence: string(row.evidence, 'Activity evidence', 2000) }));
        result.certificates = array(value.certificates || [], 'Certificates', 40, row => ({ id: applicantId(row?.id), name: string(row.name, 'Certificate', 160, true), issuer: string(row.issuer, 'Issuer', 160), date: applicantDate(row.date), notes: string(row.notes, 'Certificate notes', 1000) }));
        return result;
    }
    if (section === 'preferences') {
        if (!object(value)) throw new ApplicantError('Provide university preferences.');
        if (!['USD', 'GBP', 'EUR', 'SGD', 'KRW', 'CNY', 'UZS'].includes(value.currency || 'USD') || typeof value.fundingNeeded !== 'boolean') throw new ApplicantError('Choose a currency and funding preference.');
        const annualBudget = string(value.annualBudget, 'Budget', 20);
        if (annualBudget && (!/^\d+(\.\d{1,2})?$/.test(annualBudget) || Number(annualBudget) > 1000000000)) throw new ApplicantError('Enter a positive annual budget.');
        return { countries: string(value.countries, 'Countries', 500), subject: string(value.subject, 'Subject', 200), entryYear: string(value.entryYear, 'Entry year', 30), annualBudget, currency: value.currency || 'USD', fundingNeeded: value.fundingNeeded };
    }
    if (section === 'shortlist') return array(value, 'Shortlist', 100, row => {
        if (!APPLICATION_STATUSES.includes(row?.status)) throw new ApplicantError('Choose a valid application status.');
        return { id: applicantId(row.id), universityId: row.universityId ? applicantId(row.universityId) : '', name: string(row.name, 'University name', 250, true), programme: string(row.programme, 'Programme', 250), status: row.status, deadline: applicantDate(row.deadline), sourceUrl: officialLink(row.sourceUrl), notes: string(row.notes, 'University notes', 4000) };
    });
    if (section === 'essays') return array(value, 'Essay drafts', 30, row => ({ id: applicantId(row?.id), title: string(row.title, 'Essay title', 200, true), university: string(row.university, 'Essay university', 250), prompt: string(row.prompt, 'Essay prompt', 4000), text: string(row.text, 'Essay draft', 50000), updatedAt: string(row.updatedAt, 'Draft update time', 50) }));
    if (section === 'checklist') {
        if (!object(value) || Object.keys(value).length > 100) throw new ApplicantError('Provide a valid roadmap checklist.');
        return Object.fromEntries(Object.entries(value).map(([key, done]) => { if (!taskIds.includes(key) || typeof done !== 'boolean') throw new ApplicantError('Choose a roadmap task.'); return [key, done]; }));
    }
    return array(value, 'Documents', 25, row => {
        if (!RECORD_TYPES.includes(row?.category) || !RECORD_MIME_TYPES.includes(row?.type) || !Number.isInteger(row?.size) || row.size < 1 || row.size > MAX_RECORD_SIZE || typeof row.path !== 'string' || !row.path.startsWith(`${applicantId(userId)}/`) || !/^[A-Za-z0-9_-]+\/[A-Za-z0-9_-]+\.(?:pdf|docx|jpg|jpeg|png|txt)$/.test(row.path)) throw new ApplicantError('Choose a valid private document.');
        return { id: applicantId(row.id), name: string(row.name, 'Document name', 250, true), category: row.category, path: row.path, type: row.type, size: row.size, uploadedAt: string(row.uploadedAt, 'Upload time', 50) };
    });
}
const canonicalText = value => String(value || '').normalize('NFKC').toLowerCase().replaceAll('&', 'and').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const countryAliases = new Map([
    ['us','united states'],['usa','united states'],['united states of america','united states'],
    ['uk','united kingdom'],['great britain','united kingdom'],['britain','united kingdom'],['england','united kingdom'],['scotland','united kingdom'],
    ['hong kong sar','hong kong'],['hong kong sar china','hong kong'],['china mainland','china'],['mainland china','china'],
    ['korea','south korea'],['republic of korea','south korea'],['korea republic of','south korea'],
]);
export const universityCountry = value => countryAliases.get(canonicalText(value)) || canonicalText(value);
const subjectAliases = new Map([
    ['cs','computer science'],['computing','computer science'],['computer sciences','computer science'],['computer engineering','computer science'],['software engineering','computer science'],['software development','computer science'],
    ['math','mathematics'],['maths','mathematics'],['mathematical sciences','mathematics'],
    ['bio','biology'],['biological sciences','biology'],['life sciences','biology'],
    ['econ','economics'],['business administration','business'],['management','business'],
    ['politics','political science'],['international relations','political science'],
    ['art','arts'],['fine arts','arts'],['environment','environmental science'],['environmental studies','environmental science'],
]);
export const universitySubject = value => subjectAliases.get(canonicalText(value)) || canonicalText(value);
export function assessUniversityFit(university, preferences = {}, facts = []) {
    const matches = [], questions = [], criteria = [];
    const countries = String(preferences.countries || '').split(/[,;\n]+/).map(universityCountry).filter(Boolean);
    const countryFact = facts.find(row => row.metric === 'country');
    const country = universityCountry(countryFact?.value_text || String(university.location || '').split(',').at(-1));
    if (countries.length) {
        const status = !country ? 'unknown' : countries.includes(country) ? 'match' : 'mismatch';
        const reason = status === 'match' ? 'Matches a preferred location' : status === 'mismatch' ? 'Location differs from your preferred countries' : 'Country has not been recorded';
        (status === 'match' ? matches : questions).push(reason); criteria.push({ key: 'country', status, reason });
    }
    const subjects = String(preferences.subject || '').split(/[,;\n]+|\s+and\s+/i).map(universitySubject).filter(Boolean);
    if (subjects.length) {
        const tags = (Array.isArray(university.tags) ? university.tags : []).map(universitySubject);
        const status = !tags.length ? 'unknown' : subjects.some(subject => tags.includes(subject)) ? 'match' : 'unknown';
        const reason = status === 'match' ? 'Matches a catalog subject topic' : 'Your subject has no matching catalog tag; check the official programme list';
        (status === 'match' ? matches : questions).push(reason); criteria.push({ key: 'subject', status, reason });
        questions.push('Confirm the exact degree, prerequisites and course structure');
    }
    if (preferences.annualBudget) {
        const entryYear = /^20\d{2}$/.test(String(preferences.entryYear || '')) ? String(preferences.entryYear) : '';
        const cost = facts.find(row => row.metric === 'total_cost' && row.numeric_value != null && row.unit === preferences.currency && /(?:academic year|annual|\d{4}.?\d{4})/i.test(row.period || '') && (!entryYear || String(row.period).trim().startsWith(entryYear)));
        const tuition = facts.find(row => row.metric === 'tuition' && row.numeric_value != null && row.unit === preferences.currency);
        const status = cost ? Number(cost.numeric_value) <= Number(preferences.annualBudget) ? 'match' : 'mismatch' : 'unknown';
        const reason = cost ? status === 'match' ? 'Published annual cost fits your budget before aid; verify what is excluded' : 'Published annual cost exceeds your budget before aid' : tuition ? 'Tuition is recorded, but total living costs are not confirmed in your budget currency' : 'Verify tuition and total living costs in your budget currency';
        (status === 'match' ? matches : questions).push(reason); criteria.push({ key: 'budget', status, reason });
    }
    if (preferences.fundingNeeded) {
        const reason = 'Check international aid eligibility and separate scholarship deadlines';
        questions.push(reason); criteria.push({ key: 'funding', status: 'unknown', reason });
    }
    if (preferences.entryYear) {
        const reason = 'Confirm programme availability, the application cycle and deadlines for your entry year';
        questions.push(reason); criteria.push({ key: 'entryYear', status: 'unknown', reason });
    }
    if (!criteria.length) questions.push('Add your preferences to see reasons for a match');
    return { matches, questions, criteria, conflicts: criteria.filter(row => row.status === 'mismatch').length, unknowns: criteria.filter(row => row.status === 'unknown').length, label: !criteria.length ? '' : matches.length ? `${matches.length} preference ${matches.length === 1 ? 'match' : 'matches'}` : criteria.filter(row => row.status === 'mismatch').length ? 'Differs from your preferences' : 'Check details' };
}
export function latestUniversityFacts(rows, universityId) {
    const found = new Map();
    for (const row of rows.filter(item => item.university_id === universityId && item.published !== false).sort((a, b) => String(b.verified_at || '').localeCompare(String(a.verified_at || '')))) {
        if (!found.has(row.metric)) found.set(row.metric, row);
    }
    return [...found.values()];
}
