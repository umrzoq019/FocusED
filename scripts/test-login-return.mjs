import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import { safeAuthDestination } from '../app/lib/provider-auth.mjs';
import { authCopy } from '../app/locales/auth.mjs';

// Execute the actual login screen with controlled React hooks and auth/router
// boundaries. These checks never log in to Supabase or change a real account.
const require = createRequire(import.meta.url);
const swc = require('next/dist/build/swc');
await swc.loadBindings();
const { code } = await swc.transform(readFileSync('app/login/page.js', 'utf8'), {
    filename: 'app/login/page.js',
    jsc: { parser: { syntax: 'ecmascript', jsx: true }, transform: { react: { runtime: 'automatic' } } },
    module: { type: 'commonjs' },
});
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

function harness({ authenticated = false, destination } = {}) {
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
    vm.runInNewContext(code, {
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
            }) };
            if (name.endsWith('/LanguageContext')) return { useLanguage: () => ({ language: 'en', ui: { auth: {
                signIn: 'Sign in', password: 'Password', working: 'Signing in…', forgot: 'Forgot password?', newAccount: 'New here?', signUp: 'Sign up',
            } } }) };
            if (name.endsWith('/provider-auth.mjs')) return { safeAuthDestination };
            if (name.endsWith('/auth.mjs')) return { authCopy };
            if (name.endsWith('/ProviderSignIn')) return boundary('provider-options');
            if (name.endsWith('/AppearanceControls')) return boundary('appearance-controls');
            if (name.endsWith('/Logo')) return boundary('logo');
            if (name.endsWith('/AppIcons')) return { ProductIcon: 'svg-icon' };
            throw new Error('Unexpected login dependency: ' + name);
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
            assert.ok(input, 'Missing login input ' + id); input.props.onChange({ target: { value } });
        },
        submit() {
            const form = nodes(output, node => node.type === 'form')[0];
            assert.ok(form, 'Missing login form');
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

console.log(`${passed} controlled login return checks passed. No live accounts changed.`);
