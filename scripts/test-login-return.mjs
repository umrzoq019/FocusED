import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import * as teacherSchool from '../app/lib/teacher-school.mjs';
import { safeAuthDestination } from '../app/lib/provider-auth.mjs';
import { authCopy, signupEmailNotice } from '../app/locales/auth.mjs';

// Execute the actual login and registration screens with controlled React hooks
// and auth/router boundaries. These checks never create or change a real account.
const require = createRequire(import.meta.url);
const swc = require('next/dist/build/swc');
await swc.loadBindings();
const screens = {};
for (const screen of ['login', 'register']) {
    screens[screen] = (await swc.transform(readFileSync(`app/${screen}/page.js`, 'utf8'), {
        filename: `app/${screen}/page.js`,
        jsc: { parser: { syntax: 'ecmascript', jsx: true }, transform: { react: { runtime: 'automatic' } } },
        module: { type: 'commonjs' },
    })).code;
}
const same = (a, b) => a && b && a.length === b.length && a.every((value, index) => Object.is(value, b[index]));
const flush = async () => { for (let i = 0; i < 6; i++) await new Promise(done => setTimeout(done, 0)); };
const deferred = () => { let resolve; const promise = new Promise(done => { resolve = done; }); return { promise, resolve }; };

function nodes(tree, predicate = () => true, result = []) {
    if (Array.isArray(tree)) { tree.forEach(child => nodes(child, predicate, result)); return result; }
    if (!tree || typeof tree !== 'object') return result;
    if (predicate(tree)) result.push(tree);
    nodes(tree.props?.children, predicate, result);
    return result;
}
function text(tree) {
    if (Array.isArray(tree)) return tree.map(text).join(' ');
    if (tree == null || typeof tree === 'boolean') return '';
    return typeof tree === 'object' ? text(tree.props?.children) : String(tree);
}

function harness({ authenticated = false, destination, screen = 'login' } = {}) {
    let isAuthenticated = authenticated, output, index = 0, scheduled = false, dead = false;
    const hooks = [], effects = [], calls = [], replacements = [];
    const window = { location: { search: destination === undefined ? '' : '?next=' + encodeURIComponent(destination) } };
    const router = {
        replace(destination) {
            replacements.push(destination);
            // Navigation consumes the login URL. Re-reading `next` afterwards
            // would lose the original destination, as in the reported race.
            window.location.search = new URL(destination, 'http://controlled.local').search;
        },
    };
    const schedule = () => {
        if (dead || scheduled) return;
        scheduled = true;
        queueMicrotask(() => { scheduled = false; render(); });
    };
    const react = {
        useState(initial) {
            const at = index++;
            hooks[at] ??= { value: typeof initial === 'function' ? initial() : initial };
            return [hooks[at].value, next => {
                const value = typeof next === 'function' ? next(hooks[at].value) : next;
                if (!Object.is(value, hooks[at].value)) { hooks[at].value = value; schedule(); }
            }];
        },
        useRef(initial) { const at = index++; return hooks[at] ??= { current: initial }; },
        useEffect(fn, deps) {
            const at = index++;
            if (!hooks[at] || !same(hooks[at].deps, deps)) {
                const old = hooks[at]; hooks[at] = { deps };
                effects.push(() => { old?.cleanup?.(); hooks[at].cleanup = fn(); });
            }
        },
    };
    const jsx = { jsx: (type, props, key) => ({ type, props, key }), jsxs: (type, props, key) => ({ type, props, key }), Fragment: 'fragment' };
    const resolve = node => {
        if (Array.isArray(node)) return node.map(resolve);
        if (!node || typeof node !== 'object') return node;
        if (typeof node.type === 'function') return resolve(node.type(node.props));
        return { ...node, props: { ...node.props, children: resolve(node.props?.children) } };
    };
    const boundary = name => ({ __esModule: true, default: props => ({ type: name, props }) });
    const module = { exports: {} };
    vm.runInNewContext(screens[screen], {
        module, exports: module.exports, window, URLSearchParams,
        require(name) {
            if (name === 'react') return react;
            if (name === 'react/jsx-runtime') return jsx;
            if (name === 'next/navigation') return { useRouter: () => router };
            if (name === 'next/link') return boundary('a');
            if (name.endsWith('/AuthContext')) return { useAuth: () => ({
                isAuthenticated, authError: '',
                login: (identifier, password) => {
                    const gate = deferred(); calls.push({ identifier, password, ...gate }); return gate.promise;
                },
                register: values => {
                    const gate = deferred(); calls.push({ values, ...gate }); return gate.promise;
                },
            }) };
            if (name.endsWith('/LanguageContext')) return { useLanguage: () => ({ language: 'en', ui: { auth: {
                signIn: 'Sign in', password: 'Password', working: 'Signing in…', forgot: 'Forgot password?', newAccount: 'New here?', signUp: 'Sign up',
                title: 'Create your account', firstName: 'First name', surname: 'Surname', username: 'Username', email: 'Email', haveAccount: 'Already registered?',
            } } }) };
            if (name.endsWith('/teacher-school.mjs')) return teacherSchool;
            if (name.endsWith('/provider-auth.mjs')) return { safeAuthDestination };
            if (name.endsWith('/auth.mjs')) return { authCopy, signupEmailNotice };
            if (name.endsWith('/ProviderSignIn')) return boundary('provider-options');
            if (name.endsWith('/AppearanceControls')) return boundary('appearance-controls');
            if (name.endsWith('/Logo')) return boundary('logo');
            if (name.endsWith('/AuthShell')) return boundary('auth-shell');
            if (name.endsWith('/AppIcons')) return { ProductIcon: 'svg-icon' };
            if (String(name).endsWith('ui-locale.mjs')) return { uiLocale: () => 'en-GB' };
            throw new Error('Unexpected auth screen dependency: ' + name);
        },
    });
    function render() {
        if (dead) return;
        index = 0; output = resolve(module.exports.default());
        for (const effect of effects.splice(0)) effect();
    }
    render();
    return {
        calls, replacements, window,
        get output() { return output; },
        update() { render(); },
        setAuthenticated(value) { isAuthenticated = value; render(); },
        change(id, value) {
            const input = nodes(output, node => node.type === 'input' && node.props.id === id)[0];
            assert.ok(input, 'Missing auth input ' + id); input.props.onChange({ target: { value } });
        },
        clickButton(pattern) {
            const button = nodes(output, node => node.type === 'button' && pattern.test(text(node).trim()))[0];
            assert.ok(button, 'Missing button ' + pattern); button.props.onClick();
        },
        submit() {
            const form = nodes(output, node => node.type === 'form')[0];
            assert.ok(form, 'Missing auth form');
            let prevented = false;
            const result = form.props.onSubmit({ preventDefault() { prevented = true; } });
            assert.equal(prevented, true); return result;
        },
        destroy() { dead = true; for (const hook of hooks) hook?.cleanup?.(); },
    };
}

async function enterCredentials(h) {
    h.change('login-identifier', '  learner@example.test  ');
    h.change('login-password', 'controlled-test-only');
    await flush();
}
const withHarness = async (options, action) => { const h = harness(options); try { await action(h); } finally { h.destroy(); } };
let passed = 0;
async function test(name, action) { await action(); passed++; console.log('PASS ' + name); }

await test('Authentication becoming ready while a login is pending does not navigate early', () => withHarness({ destination: '/courses?course=owned-course&resume=1' }, async h => {
    await enterCredentials(h); const pending = h.submit(); await flush();
    assert.equal(h.calls.length, 1);
    assert.equal(h.calls[0].identifier, 'learner@example.test');
    assert.equal(nodes(h.output, node => node.type === 'button' && node.props.type === 'submit')[0].props.disabled, true);
    h.setAuthenticated(true); await flush();
    assert.equal(h.output, null); assert.deepEqual(h.replacements, []);
    h.calls[0].resolve({ success: true }); await pending; await flush();
    assert.deepEqual(h.replacements, ['/courses?course=owned-course&resume=1']);
}));

await test('Successful login retains the safe destination captured before its asynchronous request', () => withHarness({ destination: '/courses?course=owned-course&lesson=lesson-2#lesson' }, async h => {
    await enterCredentials(h); const pending = h.submit(); await flush();
    h.window.location.search = '?next=' + encodeURIComponent('/university?tab=roadmap');
    h.setAuthenticated(true); await flush();
    h.calls[0].resolve({ success: true }); await pending; await flush();
    assert.deepEqual(h.replacements, ['/courses?course=owned-course&lesson=lesson-2#lesson']);
}));

await test('Late authentication renders cannot replace a successful saved return destination twice', () => withHarness({ destination: '/university?tab=applications' }, async h => {
    await enterCredentials(h); const pending = h.submit(); await flush();
    h.calls[0].resolve({ success: true }); await pending; await flush();
    h.setAuthenticated(true); h.update(); await flush();
    h.setAuthenticated(false); h.setAuthenticated(true); await flush();
    assert.deepEqual(h.replacements, ['/university?tab=applications']);
}));

await test('An already signed-in visit uses its safe return path once without calling login', () => withHarness({ authenticated: true, destination: '/classroom/own-class?work=assignment#paper' }, async h => {
    await flush(); h.update(); await flush();
    assert.equal(h.output, null); assert.deepEqual(h.calls, []);
    assert.deepEqual(h.replacements, ['/classroom/own-class?work=assignment#paper']);
}));

for (const destination of [undefined, 'https://outside.example/path', '//outside.example/path', '/\\outside.example', '/login?next=/courses', '/register', '/auth/callback']) {
    await test('An already signed-in unsafe or absent return path falls back safely: ' + (destination ?? '(absent)'), () => withHarness({ authenticated: true, destination }, async h => {
        await flush(); h.update();
        assert.deepEqual(h.replacements, ['/dashboard']); assert.equal(h.calls.length, 0);
    }));
}

await test('A submitted unsafe return path also falls back to the dashboard', () => withHarness({ destination: '//outside.example/path' }, async h => {
    await enterCredentials(h); const pending = h.submit(); await flush();
    h.calls[0].resolve({ success: true }); await pending; await flush();
    h.setAuthenticated(true); await flush();
    assert.deepEqual(h.replacements, ['/dashboard']);
}));

await test('Failed login exposes its error, permits retry, and navigates only after a successful retry', () => withHarness({ destination: '/courses?course=owned-course&resume=1' }, async h => {
    await enterCredentials(h); const first = h.submit(); await flush();
    h.calls[0].resolve({ success: false, error: 'Controlled credentials rejection' }); await first; await flush();
    assert.deepEqual(h.replacements, []); assert.match(text(h.output), /Controlled credentials rejection/);
    assert.equal(nodes(h.output, node => node.type === 'button' && node.props.type === 'submit')[0].props.disabled, false);
    const second = h.submit(); await flush();
    assert.equal(h.calls.length, 2); assert.doesNotMatch(text(h.output), /Controlled credentials rejection/);
    h.setAuthenticated(true); await flush(); assert.deepEqual(h.replacements, []);
    h.calls[1].resolve({ success: true }); await second; await flush();
    assert.deepEqual(h.replacements, ['/courses?course=owned-course&resume=1']);
}));

async function openRegistration(h) {
    h.clickButton(/^Student /); await flush();
    h.clickButton(/^Continue$/); await flush();
}
async function enterRegistration(h) {
    await openRegistration(h);
    for (const [field, value] of Object.entries({
        'first-name': 'Test', surname: 'Learner', username: 'test_learner',
        email: 'learner@example.test', password: 'ControlledTest42', 'confirm-password': 'ControlledTest42',
    })) { h.change('register-' + field, value); await flush(); }
}

for (const destination of ['/exam-prep/ielts?subject=reading&unit=unit-2&tab=flashcards#practice', 'https://outside.example/path', '//outside.example/path', undefined]) {
    await test('Switching between login and registration preserves a sanitized return path: ' + (destination ?? '(absent)'), async () => {
        const suffix = destination ? '?next=' + encodeURIComponent(safeAuthDestination(destination)) : '';
        await withHarness({ destination }, async h => {
            await flush();
            const signup = nodes(h.output, node => node.type === 'a' && text(node) === 'Sign up')[0];
            assert.equal(signup.props.href, '/register' + suffix);
        });
        await withHarness({ screen: 'register', destination }, async h => {
            await openRegistration(h);
            const login = nodes(h.output, node => node.type === 'a' && text(node) === 'Sign in')[0];
            assert.equal(login.props.href, '/login' + suffix);
        });
    });
}

await test('Registration waits for its pending request and preserves the selected topic despite an auth-ready render', () => withHarness({ screen: 'register', destination: '/exam-prep/ielts?subject=reading&unit=unit-2&tab=flashcards#practice' }, async h => {
    await enterRegistration(h); const pending = h.submit(); await flush();
    assert.equal(h.calls.length, 1); assert.equal(h.calls[0].values.role, 'student');
    h.setAuthenticated(true); await flush();
    assert.equal(h.output, null); assert.deepEqual(h.replacements, []);
    h.window.location.search = '?next=' + encodeURIComponent('/university?tab=roadmap');
    h.calls[0].resolve({ success: true }); await pending; await flush();
    h.update(); h.setAuthenticated(false); h.setAuthenticated(true); await flush();
    assert.deepEqual(h.replacements, ['/exam-prep/ielts?subject=reading&unit=unit-2&tab=flashcards#practice']);
}));

for (const [destination, expected] of [[undefined, '/courses'], ['//outside.example/path', '/dashboard'], ['/courses?course=target&lesson=lesson-2', '/courses?course=target&lesson=lesson-2']]) {
    await test('New registration navigates once to its safe destination: ' + (destination ?? '(default courses)'), () => withHarness({ screen: 'register', destination }, async h => {
        await enterRegistration(h); const pending = h.submit(); await flush();
        h.calls[0].resolve({ success: true }); await pending; await flush();
        h.setAuthenticated(true); h.update(); await flush();
        assert.deepEqual(h.replacements, [expected]);
    }));
}

await test('An already authenticated registration visit uses its return destination once', () => withHarness({ screen: 'register', authenticated: true, destination: '/courses?course=target&lesson=lesson-2' }, async h => {
    await flush(); h.update(); await flush();
    assert.equal(h.output, null); assert.deepEqual(h.calls, []);
    assert.deepEqual(h.replacements, ['/courses?course=target&lesson=lesson-2']);
}));

await test('Registration failure retains the form and return path for a successful retry', () => withHarness({ screen: 'register', destination: '/exam-prep/sat?subject=math&unit=algebra' }, async h => {
    await enterRegistration(h); const first = h.submit(); await flush();
    h.calls[0].resolve({ success: false, error: 'Controlled registration rejection' }); await first; await flush();
    assert.deepEqual(h.replacements, []); assert.match(text(h.output), /Controlled registration rejection/);
    assert.equal(nodes(h.output, node => node.type === 'button' && node.props.type === 'submit')[0].props.disabled, false);
    const second = h.submit(); await flush();
    h.setAuthenticated(true); await flush(); assert.deepEqual(h.replacements, []);
    h.calls[1].resolve({ success: true }); await second; await flush();
    assert.deepEqual(h.replacements, ['/exam-prep/sat?subject=math&unit=algebra']);
}));

console.log(`${passed} controlled auth return checks passed. No live accounts changed.`);
