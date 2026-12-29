import * as aiCosts from '../app/lib/ai-costs.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import * as plans from '../app/lib/monetization.mjs';
import * as validation from '../app/lib/exam-validation.mjs';
import * as grading from '../app/lib/exam-grading.mjs';
import * as objective from '../app/lib/objective-grading.mjs';
import * as blueprint from '../app/lib/exam-blueprint.mjs';
import * as generation from '../app/lib/exam-generation.mjs';
import { CURRICULUM_SUBJECTS } from '../app/lib/exam-curricula.mjs';
import * as focusedAI from '../app/lib/focused-ai.mjs';
import * as adaptiveEngine from '../app/lib/adaptive-engine.mjs';

const require = createRequire(import.meta.url), swc = require('next/dist/build/swc');
const { NextResponse } = require('next/server');
await swc.loadBindings();
const compiled = new Map(), plain = value => JSON.parse(JSON.stringify(value));
const uuid = '11111111-1111-4111-8111-111111111111';
async function load(file, imports = {}, globals = {}) {
    if (!compiled.has(file)) compiled.set(file, (await swc.transform(readFileSync(file, 'utf8'), { filename: file, jsc: { parser: { syntax: 'ecmascript', jsx: true } }, module: { type: 'commonjs' } })).code);
    const module = { exports: {} };
    vm.runInNewContext(compiled.get(file), { module, exports: module.exports, Date, URL, AbortSignal, console: { error() {} }, process: { env: { NEXT_PUBLIC_SUPABASE_URL: 'https://controlled.invalid', NEXT_PUBLIC_SUPABASE_ANON_KEY: 'controlled-anon', SUPABASE_SERVICE_ROLE_KEY: 'controlled-service' } }, require: name => {
        if (Object.hasOwn(imports, name)) return imports[name];
        if (name.endsWith('/ai-costs.mjs')) return aiCosts;
        if (name === 'next/server') return { NextResponse };
        if (name.endsWith('/monetization.mjs')) return plans;
        if (name.endsWith('/focused-ai.mjs')) return focusedAI;
        if (name.endsWith('/adaptive-engine.mjs')) return adaptiveEngine;
        if (String(name).endsWith('ui-locale.mjs')) return { uiLocale: () => 'en-GB' };
        throw new Error('Unexpected test import: ' + name);
    }, ...globals });
    return module.exports;
}
const noNetwork = { createClient() { throw new Error('Unexpected real database access'); } };
const authHelpers = await load('app/lib/serverAuth.js', { '@supabase/supabase-js': noNetwork });
const { AuthError } = authHelpers;
function database(tables = {}, options = {}) {
    tables = structuredClone(tables);
    const calls = [], rpcCalls = [];
    const db = { from(table) {
        const call = { table, operation: 'select', filters: [] };
        const query = {
            select(columns) { call.columns = columns; return this; },
            eq(key, value) { call.filters.push([key, value]); return this; },
            in(key, values) { call.in = [key, values]; return this; },
            order(key, value) { call.order = [key, value]; return this; },
            limit(value) { call.limit = value; return this; },
            update(value) { call.operation = 'update'; call.value = plain(value); return this; },
            insert(value) { call.operation = 'insert'; call.value = plain(value); return this; },
            upsert(value) { call.operation = 'upsert'; call.value = plain(value); return this; },
            delete() { call.operation = 'delete'; return this; },
            single() { call.single = true; return this; }, maybeSingle() { call.single = true; return this; },
            then(resolve, reject) {
                calls.push(call);
                if (options.fail?.(call)) return Promise.resolve({ data: null, error: { message: 'Controlled outage' } }).then(resolve, reject);
                const rows = tables[table] ||= [], matches = row => call.filters.every(([key, value]) => row[key] === value) && (!call.in || call.in[1].includes(row[call.in[0]]));
                let selected = rows.filter(matches);
                if (call.operation === 'update') selected.forEach(row => Object.assign(row, call.value));
                if (call.operation === 'delete') tables[table] = rows.filter(row => !matches(row));
                if (call.operation === 'insert' || call.operation === 'upsert') { const row = { id: uuid, ...call.value }; rows.push(row); selected = [row]; }
                if (call.limit) selected = selected.slice(0, call.limit);
                return Promise.resolve({ data: call.single ? selected[0] || null : selected, error: null }).then(resolve, reject);
            },
        };
        return query;
    }, async rpc(name, args) { rpcCalls.push({ name, args: plain(args) }); return options.rpc?.(name, args) || { data: { success: true }, error: null }; } };
    return { db, calls, rpcCalls, tables };
}
async function route(file, { profile = { id: 'owner', role: 'student', is_premium: false }, db = database().db, authError, membership = { premium: true }, featureError, generate = async () => 'Controlled tutor answer', creditError, quotaError, finishError, isManager = false } = {}) {
    const calls = { auth: [], feature: [], credits: [], preflight: [], membership: 0, generation: 0, reserve: [], finish: [] };
    const auth = { profile, user: { id: 'native-owner' }, admin: db, supabase: db };
    const server = { ...authHelpers, requireAuth: async (_, options = {}) => { calls.auth.push(options); if (authError) throw authError; if (options.permission && !authHelpers.hasAdminPermission(profile, options.permission)) throw new AuthError('Administrator permission required.', 403); return auth; }, requireFeature: async (_, feature) => { calls.feature.push(feature); if (featureError) throw featureError; }, assertAICredits: async (_, cost) => { calls.preflight.push(cost); if (creditError) throw creditError; }, consumeAICredit: async (_, cost) => calls.credits.push(cost), getAdminClient: () => db };
    const monetization = { membershipStatus: async () => { calls.membership++; return membership; }, publicPlan: async () => ({ config: plans.DEFAULT_PLAN, exchange: null }), reserveAssessment: async (_, feature) => { calls.reserve.push(feature); if (quotaError) throw quotaError; return uuid; }, finishAssessment: async (_, receipt, success) => { calls.finish.push([receipt, success]); if (finishError && success) throw finishError; } };
    const module = await load(file, {
        [file.includes('/admin/') ? '../../../lib/serverAuth' : '../../lib/serverAuth']: server,
        '../../lib/serverMonetization': monetization,
        '../../lib/ai-text': { generateTutorText: async args => { calls.generation++; return generate(args); } },
        '../../lib/tutor-stream.mjs': { TUTOR_STREAM_TYPE: 'application/x-ndjson' },
        '../../lib/rate-limit': { chatLimiter: () => ({ ok: true }), examLimiter: () => ({ ok: true }), gradeLimiter: () => ({ ok: true }) },
        '../../lib/exam-ai': { generateExamJSON: async args => { calls.generation++; return { data: await generate(args), model: 'controlled' }; } },
        '../../lib/exam-validation.mjs': validation, '../../lib/exam-grading.mjs': grading,
        '../../lib/objective-grading.mjs': objective, '../../lib/exam-blueprint.mjs': blueprint,
        '../../lib/exam-generation.mjs': generation,
        '../../lib/exam-curricula.mjs': { CURRICULUM_SUBJECTS }, '../../lib/exam-output-schema.mjs': { examOutputSchema: () => ({}) },
        '../../lib/exam-course-scope': { loadExamCourseScope: async () => null }, '../../lib/classroom-access': { managesClassroom: async () => isManager },
    });
    return { calls, maxDuration:module.maxDuration, async post(body) { const response = await module.POST({ json: async () => body }); return { status: response.status, body: await response.json(), headers: response.headers }; }, async get() { const response = await module.GET(); return { status: response.status, body: await response.json(), headers: response.headers }; } };
}

test('Plans preserve zero allowances and validate dates, caps, scopes and all discount types', () => {
    assert.equal(plans.planConfig({ free_creator: 0 }).free_creator, 0);
    assert.equal(plans.planConfig({ premium_checker: -1 }).premium_checker, -1, '-1 now means unlimited');
    assert.equal(plans.planConfig({ ai_credits_monthly: -1 }).ai_credits_monthly, -1);
    assert.equal(plans.planConfig({ premium_checker: -2 }).premium_checker, 50, 'other negatives fall back to the default cap');
    for (const key of ['monthly_uzs', 'annual_uzs', 'free_courses']) assert.equal(plans.planConfig({ [key]: -1 })[key], plans.DEFAULT_PLAN[key], key + ' can never be unlimited');
    for (const key of plans.UNLIMITED_KEYS) assert.equal(plans.planConfig({ [key]: null })[key], plans.DEFAULT_PLAN[key], 'a missing value never removes a cap');
    assert.equal(plans.isUnlimited(-1), true); assert.equal(plans.isUnlimited(0), false); assert.equal(plans.allowanceLabel === undefined || plans.allowanceLabel(-1) === 'Unlimited', true);
    const code = plans.normalizePromo({ code: ' welcome ', kind: 'percent', amount: 25, max_uses: 10, starts_at: '2026-01-01', ends_at: '2027-01-01', plan_scope: 'both' });
    assert.equal(code.code, 'WELCOME'); assert.equal(plans.discountedPrice(100000, code), 75000);
    assert.equal(plans.discountedPrice(100000, { kind: 'fixed', amount: 200000 }), 0);
    assert.equal(plans.discountedPrice(100000, { kind: 'free_months', amount: 1 }), 0);
    for (const invalid of [{ amount: 101 }, { max_uses: 0 }, { starts_at: 'bad' }, { ends_at: '2025-01-01' }, { plan_scope: 'weekly' }, { code: 'x' }]) assert.throws(() => plans.normalizePromo({ ...code, ...invalid }));
});
test('Public plan uses the dated stale CBU fallback on cold timeout, then prefers a successful live quotation', async () => {
    let now=Date.parse('2026-10-20T10:00:00Z'),attempt=0;
    class Clock extends Date { static now(){return now;} }
    const memory=database({premium_plan_config:[{id:true,settings:plans.DEFAULT_PLAN}]});
    const helper=await load('app/lib/serverMonetization.js',{'./serverAuth':authHelpers},{Date:Clock,fetch:async()=>{
        attempt++;
        if(attempt===1)throw new Error('Controlled two-second timeout');
        return {ok:true,json:async()=>attempt===2?[{Ccy:'USD',Rate:'13000.00',Nominal:'2',Date:'20.10.2026'}]:{malformed:true}};
    }});
    const fallback=(await helper.publicPlan(memory.db)).exchange;
    assert.deepEqual(plain(fallback),{rate:12044.72,date:'20.10.2026',source:'https://cbu.uz/en/arkhiv-kursov-valyut/print/',stale:true});
    assert.equal(Object.hasOwn(fallback,'fetchedAt'),false,'Fallback must not invent a current fetch timestamp.');
    now+=61000;
    const live=(await helper.publicPlan(memory.db)).exchange;
    assert.equal(live.rate,6500);assert.equal(live.date,'20.10.2026');assert.equal(live.stale,false);assert.equal(live.fetchedAt,now);
    now+=25*3600000;
    const retained=(await helper.publicPlan(memory.db)).exchange;
    assert.equal(retained.rate,6500);assert.equal(retained.date,'20.10.2026');assert.equal(retained.fetchedAt,live.fetchedAt);assert.equal(retained.stale,true);assert.equal(attempt,3);
});
test('Malformed cold official rates never replace the verified dated fallback', async () => {
    const memory=database({premium_plan_config:[{id:true,settings:plans.DEFAULT_PLAN}]});
    const valid={Ccy:'USD',Rate:'12044.72',Nominal:'1',Date:'20.10.2026'};
    for(const rows of [{},[{...valid,Rate:'not-a-rate'}],[{...valid,Nominal:0}],[{...valid,Rate:1e308,Nominal:1e-308}],[{...valid,Rate:1e-308,Nominal:1e308}],[{...valid,Date:'31.02.2026'}],[{...valid,Date:undefined}],[{...valid,Ccy:'EUR'}]]){
        const helper=await load('app/lib/serverMonetization.js',{'./serverAuth':authHelpers},{fetch:async()=>({ok:true,json:async()=>rows})});
        const result=await helper.publicPlan(memory.db);
        assert.equal(result.exchange.rate,12044.72);assert.equal(result.exchange.date,'20.10.2026');assert.equal(result.exchange.stale,true);
    }
});
test('Premium catalog is public; account/order actions require authentication and ignore supplied owner IDs', async () => {
    const denied = await route('app/api/premium/route.js', { authError: new AuthError('Sign in.') });
    assert.equal((await denied.get()).status, 200); assert.equal((await denied.post({ action: 'status' })).status, 401);
    const memory = database({ premium_orders: [{ id: 'own', user_id: 'owner' }, { id: 'secret', user_id: 'other' }] }, { rpc: () => ({ data: { success: true, status: 'pending' } }) });
    const h = await route('app/api/premium/route.js', { db: memory.db });
    const status = await h.post({ action: 'status', user_id: 'other' });
    assert.deepEqual(status.body.orders.map(row => row.id), ['own']); assert.equal(status.headers.get('cache-control'), 'no-store');
    await h.post({ action: 'order', plan: 'annual', code: 'SAVE', note: 'No card details', profile_id: 'other', freeOnly: true });
    assert.deepEqual(memory.rpcCalls[0].args, { profile_id: 'owner', selected_plan: 'annual', promo: 'SAVE', customer_note: 'No card details', free_only: true });
    assert.equal((await h.post({ action: 'order', plan: 'weekly', code: '', note: '' })).status, 400);
});
test('Admin Premium actions fail closed for learners and restricted admins; validated settings reach only the config row', async () => {
    for (const profile of [{ id: 'owner', role: 'student' }, { id: 'owner', role: 'admin', admin_permissions: { can_manage_settings: false } }]) {
        const h = await route('app/api/admin/premium/route.js', { profile });
        assert.equal((await h.post({ action: 'config', config: plans.DEFAULT_PLAN })).status, 403);
    }
    const memory = database({ premium_plan_config: [{ id: true, settings: plans.DEFAULT_PLAN }] });
    const h = await route('app/api/admin/premium/route.js', { db: memory.db, profile: { id: 'owner', role: 'admin', admin_permissions: null } });
    assert.equal((await h.post({ action: 'config', config: { ...plans.DEFAULT_PLAN, monthly_uzs: -1 } })).status, 400); assert.equal(memory.calls.length, 0);
    assert.equal((await h.post({ action: 'config', config: { ...plans.DEFAULT_PLAN, free_creator: 0, unknown: 'ignored' } })).status, 200);
    assert.equal(memory.tables.premium_plan_config[0].settings.free_creator, 0); assert.equal(memory.tables.premium_plan_config[0].settings.unknown, undefined);
    const unlimited = await h.post({ action: 'config', config: { ...plans.DEFAULT_PLAN, free_creator: -1, free_checker: -1, premium_creator: -1, premium_checker: -1, ai_credits_monthly: -1 } });
    assert.equal(unlimited.status, 200); assert.equal(memory.tables.premium_plan_config[0].settings.ai_credits_monthly, -1); assert.equal(memory.tables.premium_plan_config[0].settings.free_creator, -1);
    for (const bad of [{ free_creator: -2 }, { ai_credits_monthly: null }, { ai_credits_monthly: '' }, { free_courses: -1 }, { monthly_uzs: -1 }]) assert.equal((await h.post({ action: 'config', config: { ...plans.DEFAULT_PLAN, ...bad } })).status, 400, JSON.stringify(bad));
    assert.deepEqual(memory.calls[0].filters, [['id', true]]);
});
test('Admin promotion edits cannot lower a cap below reservations and order decisions use authenticated actor', async () => {
    const memory = database({ premium_promo_codes: [{ code: 'USED', used_count: 3 }] });
    const h = await route('app/api/admin/premium/route.js', { db: memory.db, profile: { id: 'owner', role: 'admin' } });
    const promo = { code: 'USED', kind: 'fixed', amount: 1000, max_uses: 2, starts_at: '2026-01-01', ends_at: '2027-01-01', plan_scope: 'monthly' };
    assert.equal((await h.post({ action: 'promo', promo })).status, 400); assert.equal(memory.calls.some(call => call.operation === 'update'), false);
    assert.equal((await h.post({ action: 'decision', id: uuid, approve: true, note: 'Verified externally', actor_id: 'other' })).status, 200);
    assert.deepEqual(memory.rpcCalls[0].args, { actor_id: 'owner', order_id: uuid, approve: true, decision_text: 'Verified externally' });
});
test('Private history isolates list/load/delete by authenticated owner, including deletion after expiry', async () => {
    const memory = database({ tutor_conversations: [{ id: uuid, user_id: 'other', title: 'Other private text', messages: [] }, { id: 'own', user_id: 'owner', title: 'My private text', messages: [] }] });
    const h = await route('app/api/tutor-history/route.js', { db: memory.db });
    assert.deepEqual((await h.post({ action: 'list', user_id: 'other' })).body.conversations.map(row => row.id), ['own']);
    assert.equal((await h.post({ action: 'load', id: uuid })).status, 404);
    const expired = await route('app/api/tutor-history/route.js', { db: memory.db, membership: { premium: false } });
    assert.equal((await expired.post({ action: 'list' })).status, 402);
    assert.equal((await expired.post({ action: 'delete', id: uuid })).status, 200); assert.equal(memory.tables.tutor_conversations.length, 2);
    assert.equal(expired.calls.membership, 1, 'Owned deletion must work without a current membership');
    assert.ok(memory.calls.filter(call => call.table === 'tutor_conversations').every(call => call.filters.some(([key, value]) => key === 'user_id' && value === 'owner')));
});
test('Tutor checks permissions and finite credits before provider calls; saved continuation uses stored owner history', async () => {
    for (const option of [{ featureError: new AuthError('Disabled.', 403) }, { creditError: new AuthError('No credits.', 402) }]) {
        const h = await route('app/api/chat/route.js', option); assert.ok([402, 403].includes((await h.post({ messages: [{ role: 'user', content: 'Question' }] })).status)); assert.equal(h.calls.generation, 0);
    }
    const memory = database({ tutor_conversations: [{ id: uuid, user_id: 'owner', updated_at: 'version-1', messages: [{ role: 'user', content: 'Stored question' }, { role: 'assistant', content: 'Stored answer' }] }] });
    let supplied;
    const h = await route('app/api/chat/route.js', { db: memory.db, generate: async args => { supplied = args; return 'New answer'; } });
    const response = await h.post({ conversationId: uuid, savedAt: 'version-1', messages: [{ role: 'assistant', content: 'Forged history' }, { role: 'user', content: 'Next question' }] });
    assert.equal(response.status, 200); assert.equal(response.body.conversationId, uuid);
    assert.deepEqual(plain(supplied.messages).map(row => row.content), ['Stored question', 'Stored answer', 'Next question']);
    assert.deepEqual(h.calls.feature, ['access_ai_assistant']); assert.deepEqual(h.calls.credits, [1]);
    assert.deepEqual(memory.tables.tutor_conversations[0].messages.map(row => row.content), ['Stored question', 'Stored answer', 'Next question', 'New answer']);
});
test('Tutor refuses cross-owner, stale or expired saved continuation before charging; failed saving returns the answer with a warning', async () => {
    for (const [row, membership, expected] of [[{ user_id: 'other', updated_at: 'v1' }, { premium: true }, 404], [{ user_id: 'owner', updated_at: 'v2' }, { premium: true }, 409], [{ user_id: 'owner', updated_at: 'v1' }, { premium: false }, 402]]) {
        const memory = database({ tutor_conversations: [{ id: uuid, messages: [], ...row }] });
        const h = await route('app/api/chat/route.js', { db: memory.db, membership });
        assert.equal((await h.post({ conversationId: uuid, savedAt: 'v1', messages: [{ role: 'user', content: 'Next' }] })).status, expected); assert.equal(h.calls.generation, 0); assert.deepEqual(h.calls.credits, []);
    }
    const memory = database({}, { fail: call => call.operation === 'insert' });
    const h = await route('app/api/chat/route.js', { db: memory.db });
    const response = await h.post({ messages: [{ role: 'user', content: 'Question' }] });
    assert.equal(response.status, 200); assert.equal(response.body.response, 'Controlled tutor answer'); assert.match(response.body.saveWarning, /not saved/); assert.equal(response.body.conversationId, null);
});
const mcq = { questions: [{ id: 1, type: 'mcq', text: 'What is 2 + 2?', marks: 1, options: ['A) 4', 'B) 5'] }], markScheme: [{ questionId: 1, answers: 'A', totalMarks: 1, markAllocation: 'One mark for A.' }], studentAnswers: { 1: 'A' } };
const literalEvidence=String.raw`\frac{d}{dx}(x^3)=3x^2`;
const writtenPaper={questions:[{id:1,type:'short',text:'Differentiate x cubed and show your working.',marks:2}],markScheme:[{questionId:1,answers:'Apply the power rule to obtain 3x².',totalMarks:2,markAllocation:'Two marks for correct power-rule working.',criteria:[{id:'m1',description:'Apply the power rule to differentiate x cubed.',marks:2,partLabel:''}]}],studentAnswers:{1:`My working: $${literalEvidence}$.`}};
const writtenGrade={results:[{questionId:1,marksAwarded:2,marksAvailable:2,feedback:'Correct working.',criteriaResults:[{criterionId:'m1',marksAwarded:2,marksAvailable:2,evidence:literalEvidence,feedback:'The submitted working applies the power rule.'}]}],overallFeedback:'Check each step with your teacher.'};
const scannedFile = { name: 'original-student-work.png', type: 'image/png', base64: 'dGVzdA==' };
const scannedReadback = status => ({ transcriptions: [{ questionId: '1', partLabel: '', text: literalEvidence, status, sourceFiles: [1], note: status === 'clear' ? '' : 'The exponent is ambiguous.' }] });

test('clear scanned work is read without its key, then grading uses exact readback under one budget', async () => {
    const requests = [];
    const h = await route('app/api/grade-paper/route.js', { generate: async args => { requests.push(args); return requests.length === 1 ? scannedReadback('clear') : structuredClone(writtenGrade); } });
    const response = await h.post({ ...writtenPaper, studentAnswers: {}, paperFiles: [scannedFile] });
    assert.equal(response.status, 200); assert.equal(response.body.totalAwarded, 2); assert.equal(response.body.evidenceSource, 'provisional-transcription');
    assert.equal(response.body.transcriptions[0].text, literalEvidence); assert.equal(requests.length, 2);
    assert.equal(requests[0].prompt.includes('markScheme'), false); assert.equal(requests[0].prompt.includes(writtenPaper.markScheme[0].answers), false);
    assert.deepEqual(requests[0].files, [scannedFile]); assert.deepEqual(requests[1].files, []);
    assert.equal(requests[0].deadline, requests[1].deadline); assert.deepEqual(h.calls.credits, [2]); assert.deepEqual(h.calls.reserve, ['checker']); assert.deepEqual(h.calls.finish, [[uuid, true]]);
});

test('ambiguous scanned answers return editable readback, no score or debit, preserving typed work', async () => {
    const h = await route('app/api/grade-paper/route.js', { generate: async () => scannedReadback('uncertain') });
    const response = await h.post({ ...writtenPaper, paperFiles: [scannedFile] });
    assert.equal(response.status, 200); assert.equal(response.body.requiresTranscriptionReview, true); assert.equal(response.body.totalAwarded, undefined);
    assert.match(response.body.extractedAnswers['1'], /My working/); assert.match(response.body.extractedAnswers['1'], /Transcribed student work/);
    assert.equal(response.body.reviewIssues[0].status, 'uncertain'); assert.equal(h.calls.generation, 1); assert.deepEqual(h.calls.credits, []); assert.deepEqual(h.calls.finish, [[uuid, false]]);
});

test('unstructured scans always require confirmation and retain pasted student text before marking', async () => {
    const h = await route('app/api/grade-paper/route.js', { generate: async () => ({ transcriptions: [{ questionId: 'paper', partLabel: '', text: '1. x = 4', status: 'clear', sourceFiles: [1], note: '' }] }) });
    const response = await h.post({ schemeText: 'One mark for x = 4', paperText: 'My original typed note.', paperFiles: [scannedFile], totalMarks: 1 });
    assert.equal(response.status, 200); assert.equal(response.body.requiresTranscriptionReview, true); assert.match(response.body.extractedPaperText, /My original typed note/); assert.match(response.body.extractedPaperText, /x = 4/);
    assert.equal(response.body.totalAwarded, undefined); assert.equal(h.calls.generation, 1); assert.deepEqual(h.calls.finish, [[uuid, false]]); assert.deepEqual(h.calls.credits, []);
});

test('student cannot override submitted work with a confirmation flag; teacher regrade preserves originals', async () => {
    const stored = { summative_id: 'assessment', class_id: 'class', student_id: 'owner', submitted_at: new Date().toISOString(), answers: { 1: 'Original answer.' }, files: [scannedFile] };
    const tables = { classes: [{ id: 'class', teacher_id: 'teacher' }], class_students: [{ class_id: 'class', user_id: 'owner' }], summatives: [{ id: 'assessment', class_id: 'class', questions: writtenPaper.questions, mark_scheme: writtenPaper.markScheme, total_marks: 2 }], student_papers: [stored] };
    const deniedMemory = database(tables), denied = await route('app/api/grade-paper/route.js', { db: deniedMemory.db });
    assert.equal((await denied.post({ classId: 'class', summativeId: 'assessment', confirmedTranscription: true, studentAnswers: writtenPaper.studentAnswers })).status, 403);
    assert.equal(denied.calls.generation, 0); assert.deepEqual(denied.calls.reserve, []); assert.deepEqual(deniedMemory.tables.student_papers, [stored]);
    const memory = database(tables), requests = [], teacher = await route('app/api/grade-paper/route.js', { profile: { id: 'teacher', role: 'teacher' }, db: memory.db, isManager: true, generate: async args => { requests.push(args); return structuredClone(writtenGrade); } });
    const response = await teacher.post({ classId: 'class', summativeId: 'assessment', studentId: 'owner', confirmedTranscription: true, studentAnswers: [{ questionId: 1, answer: writtenPaper.studentAnswers[1] }] });
    assert.equal(response.status, 200); assert.equal(response.body.evidenceSource, 'teacher-confirmed-transcription'); assert.equal(requests.length, 1); assert.deepEqual(plain(requests[0].files), []);
    assert.equal(response.body.transcriptions[0].text, writtenPaper.studentAnswers[1]);
    const write = memory.calls.find(call => call.operation === 'upsert'); assert.deepEqual(write.value.answers, stored.answers); assert.equal(Object.hasOwn(write.value, 'files'), false); assert.equal(write.value.mark, null); assert.equal(write.value.is_ai_submission, true);
});
test('Objective grading uses one checker slot and zero AI credits; exhausted allowance prevents work', async () => {
    const h = await route('app/api/grade-paper/route.js');
    assert.equal((await h.post(mcq)).status, 200); assert.deepEqual(h.calls.reserve, ['checker']); assert.deepEqual(h.calls.finish, [[uuid, true]]); assert.equal(h.calls.generation, 0); assert.deepEqual(h.calls.credits, []); assert.deepEqual(h.calls.preflight, []);
    const exhausted = await route('app/api/grade-paper/route.js', { quotaError: new AuthError('Five checks used.', 402) });
    assert.equal((await exhausted.post(mcq)).status, 402); assert.equal(exhausted.calls.generation, 0); assert.deepEqual(exhausted.calls.finish, []);
});
test('Failed AI grading releases checker reservation, and invalid input never reserves an allowance', async () => {
    const h = await route('app/api/grade-paper/route.js', { generate: async () => { throw new Error('Provider unavailable'); } });
    assert.equal((await h.post({ schemeText: 'One mark for 4', paperText: '4', totalMarks: 1 })).status, 502);
    assert.deepEqual(h.calls.finish, [[uuid, false]]); assert.deepEqual(h.calls.credits, []);
    const invalid = await route('app/api/grade-paper/route.js');
    assert.equal((await invalid.post({})).status, 400); assert.deepEqual(invalid.calls.reserve, []);
});
test('One correction repairs unsupported literal evidence or missing rubric criteria and charges only once',async()=>{
    for(const defect of ['evidence','criteria']){
        const invalid=structuredClone(writtenGrade);
        if(defect==='evidence')invalid.results[0].criteriaResults[0].evidence='3x²';
        else delete invalid.results[0].criteriaResults;
        const requests=[];
        const h=await route('app/api/grade-paper/route.js',{generate:async args=>{requests.push(args);return structuredClone(requests.length===1?invalid:writtenGrade);}});
        const response=await h.post(writtenPaper);
        assert.equal(h.maxDuration,120);assert.equal(response.status,200);assert.equal(response.body.totalAwarded,2);assert.equal(response.body.results[0].criteriaResults[0].evidence,literalEvidence);
        assert.equal(requests.length,2);assert.deepEqual(h.calls.credits,[2]);assert.deepEqual(h.calls.preflight,[2]);assert.deepEqual(h.calls.reserve,['checker']);assert.deepEqual(h.calls.finish,[[uuid,true]]);
        assert.equal(requests[1].schema,requests[0].schema);assert.equal(requests[1].files,requests[0].files);assert.equal(requests[1].temperature,0);
        const repair=JSON.parse(requests[1].prompt);
        assert.deepEqual(repair.originalTypedAnswers,writtenPaper.studentAnswers);assert.deepEqual(repair.invalidDraft,invalid);assert.equal(repair.originalGradingTask,requests[0].prompt);assert.match(repair.validationError,/student evidence|every marking criterion/);
        assert.match(requests[1].system,/literal excerpt/);assert.match(requests[1].system,/TeX backslashes/);
    }
});
test('A second invalid grading draft is refused without debit or any classroom score write and releases its reservation',async()=>{
    const invalid=structuredClone(writtenGrade);invalid.results[0].criteriaResults[0].evidence='3x²';
    const stored={summative_id:'assessment',class_id:'class',student_id:'owner',submitted_at:new Date().toISOString(),answers:writtenPaper.studentAnswers,files:[]};
    const memory=database({classes:[{id:'class',teacher_id:'teacher'}],class_students:[{class_id:'class',user_id:'owner'}],summatives:[{id:'assessment',class_id:'class',questions:writtenPaper.questions,mark_scheme:writtenPaper.markScheme,total_marks:2}],student_papers:[stored]});
    const h=await route('app/api/grade-paper/route.js',{db:memory.db,generate:async()=>structuredClone(invalid)});
    const response=await h.post({classId:'class',summativeId:'assessment'});
    assert.equal(response.status,502);assert.match(response.body.error,/student evidence/);assert.equal(h.calls.generation,2);
    assert.deepEqual(h.calls.credits,[]);assert.deepEqual(h.calls.finish,[[uuid,false]]);assert.equal(memory.calls.some(call=>call.operation==='upsert'||call.operation==='update'),false);
    assert.deepEqual(memory.tables.student_papers,[stored]);
});
test('Explicit unreadable-evidence responses and provider failures never trigger correction calls or charges',async()=>{
    for(const [generate,status] of [[async()=>({error:'The student attachment is unreadable.'}),422],[async()=>{throw new Error('Provider unavailable');},502]]){
        const h=await route('app/api/grade-paper/route.js',{generate});const response=await h.post(writtenPaper);
        assert.equal(response.status,status);assert.equal(h.calls.generation,1);assert.deepEqual(h.calls.credits,[]);assert.deepEqual(h.calls.finish,[[uuid,false]]);
    }
});
test('A correction that reports missing evidence stops without further retries or credit debit',async()=>{
    let attempt=0;
    const invalid=structuredClone(writtenGrade);invalid.results[0].criteriaResults[0].evidence='Invented answer';
    const h=await route('app/api/grade-paper/route.js',{generate:async()=>++attempt===1?invalid:{error:'No supporting student evidence is readable.'}});
    const response=await h.post(writtenPaper);assert.equal(response.status,422);assert.equal(attempt,2);assert.deepEqual(h.calls.credits,[]);assert.deepEqual(h.calls.finish,[[uuid,false]]);
});
test('Failed exam generation cancels its receipt and credit-exhausted generation never calls provider', async () => {
    const request = { curriculum: 'Other', subject: 'Arithmetic', numQuestions: 1, difficulty: 'easy', questionType: 'mcq' };
    const h = await route('app/api/generate-exam/route.js', { generate: async () => { throw new Error('Provider unavailable'); } });
    assert.equal((await h.post(request)).status, 502); assert.deepEqual(h.calls.finish, [[uuid, false]]); assert.deepEqual(h.calls.credits, []);
    const exhausted = await route('app/api/generate-exam/route.js', { creditError: new AuthError('No credits.', 402) });
    assert.equal((await exhausted.post(request)).status, 402); assert.equal(exhausted.calls.generation, 0); assert.deepEqual(exhausted.calls.reserve, []);
});
test('A successfully reviewed generated paper returns its one-use save receipt and finalizes only one creator slot', async () => {
    const paper = { title: 'Arithmetic practice', ...structuredClone(mcq) };
    delete paper.studentAnswers;
    paper.markScheme[0].criteria = [{ id: 'm1', description: 'Select A, 4.', marks: 1, partLabel: '' }];
    const h = await route('app/api/generate-exam/route.js', { generate: async args => args.system.startsWith('You are a strict educational assessment reviewer') ? { questions: [{ questionId: 1, inScope: true, answerCorrect: true, rubricComplete: true, selfContained: true }] } : paper });
    const response = await h.post({ curriculum: 'Other', subject: 'Arithmetic', numQuestions: 1, difficulty: 'easy', questionType: 'mcq', totalMarks: 1 });
    assert.equal(response.status, 200); assert.equal(response.body.metadata.quotaReceipt, uuid);
    assert.deepEqual(h.calls.reserve, ['creator']); assert.deepEqual(h.calls.finish, [[uuid, true]]); assert.deepEqual(h.calls.credits, [1]); assert.equal(h.calls.generation, 2);
});

test('Creator automatically repairs a missing third answer and charges one slot only after the corrected review', async () => {
    const paper = { title: 'Original arithmetic practice', questions: [1,2,3].map(id => ({ id, type:'short', text:'Calculate 2 + 2.', marks:1, parts:null, options:null })), markScheme: [1,2,3].map(questionId => ({ questionId, answers:'4', markAllocation:'One mark for 4.', totalMarks:1, criteria:[{id:'m1',description:'4',marks:1,partLabel:''}] })) };
    const invalid = structuredClone(paper); invalid.markScheme[2].answers = '';
    let drafts = 0;
    const h = await route('app/api/generate-exam/route.js', { generate: async args => args.system.startsWith('You are a strict educational assessment reviewer') ? { questions:[1,2,3].map(questionId => ({ questionId,inScope:true,answerCorrect:true,rubricComplete:true,selfContained:true })) } : ++drafts === 1 ? invalid : paper });
    const response = await h.post({curriculum:'Other',subject:'Arithmetic',numQuestions:3,difficulty:'easy',questionType:'short',totalMarks:3});
    assert.equal(response.status,200);assert.equal(response.body.metadata.automaticCorrections,1);assert.equal(h.calls.generation,3);
    assert.deepEqual(h.calls.reserve,['creator']);assert.deepEqual(h.calls.finish,[[uuid,true]]);assert.deepEqual(h.calls.credits,[1]);
});

test('Creator never charges or finalizes a successful slot when automatic correction remains invalid', async () => {
    const h = await route('app/api/generate-exam/route.js', { generate: async () => ({title:'Incomplete',questions:[]}) });
    const response = await h.post({curriculum:'Other',subject:'Arithmetic',numQuestions:3,difficulty:'easy',questionType:'short',totalMarks:75});
    assert.equal(response.status,502);assert.match(response.body.error,/automatic correction/);assert.equal(h.calls.generation,2);
    assert.deepEqual(h.calls.finish,[[uuid,false]]);assert.deepEqual(h.calls.credits,[]);
});
test('Credit preflight uses the existing balance/reset rules and exempts only legacy grants/admins', async () => {
    const previousMonth = new Date(); previousMonth.setUTCMonth(previousMonth.getUTCMonth() - 1);
    const futureMonth = new Date(); futureMonth.setUTCMonth(futureMonth.getUTCMonth() + 1);
    for (const [row, profile, expected] of [[{ credits: 0, last_reset_date: new Date().toISOString() }, { role: 'student' }, 402], [{ credits: 0, last_reset_date: previousMonth.toISOString() }, { role: 'student' }, 200], [null, { role: 'student' }, 200], [{ credits: 0, last_reset_date: futureMonth.toISOString() }, { role: 'student' }, 402], [{ credits: 0, last_reset_date: new Date().toISOString() }, { role: 'student', is_premium: true }, 200], [{ credits: 0 }, { role: 'admin' }, 200]]) {
        const memory = database({ user_credits: row ? [{ user_id: 'owner', ...row }] : [] });
        const auth = { profile: { id: 'owner', ...profile }, admin: memory.db };
        if (expected === 402) await assert.rejects(() => authHelpers.assertAICredits(auth, 1), error => error.status === 402);
        else await authHelpers.assertAICredits(auth, 1);
        assert.equal(memory.calls.some(call => call.operation !== 'select'), false);
    }
});
test('Credit preflight follows the configured monthly AI allowance, including unlimited', async () => {
    const exhausted = { credits: 0, last_reset_date: new Date().toISOString() };
    const run = async (settings, row = exhausted) => {
        const memory = database({ premium_plan_config: settings ? [{ id: true, settings }] : [], user_credits: [{ user_id: 'owner', ...row }] });
        return authHelpers.assertAICredits({ profile: { id: 'owner', role: 'student' }, admin: memory.db }, 2);
    };
    await run({ ai_credits_monthly: -1 });
    await assert.rejects(() => run({ ai_credits_monthly: 30 }), error => error.status === 402);
    await assert.rejects(() => run(null), error => error.status === 402);
    await run({ ai_credits_monthly: 30 }, { credits: 0, last_reset_date: '2020-01-01T00:00:00Z' });
});
test('Server authentication rejects missing/invalid sessions and disabled profiles; settings fetch only AI keys', async () => {
    const memory = database({ users: [{ id: 'owner', auth_user_id: 'native', role: 'student', disabled_at: '2026-01-01' }], system_settings: [{ key: 'ai_provider', value: 'google' }, { key: 'api_google_gemini', value: 'controlled-test-only' }, { key: 'unrelated_private_setting', value: 'never read' }] });
    let invalid = false;
    const client = { ...memory.db, auth: { getUser: async () => invalid ? { data: {}, error: {} } : { data: { user: { id: 'native' } } } } };
    const server = await load('app/lib/serverAuth.js', { '@supabase/supabase-js': { createClient: () => client } });
    await assert.rejects(() => server.requireAuth({ headers: new Headers() }), error => error.status === 401);
    const req = { headers: new Headers({ Authorization: 'Bearer controlled-token' }) };
    invalid = true; await assert.rejects(() => server.requireAuth(req), error => error.status === 401);
    invalid = false; await assert.rejects(() => server.requireAuth(req), error => error.status === 403);
    const settings = await server.getAISettings(); assert.equal(settings.provider, 'google');
    const query = memory.calls.find(call => call.table === 'system_settings');
    assert.deepEqual(plain(query.in), ['key', ['ai_provider', 'ai_model', 'ai_base_url', 'api_openai', 'api_google_gemini']]);
});
