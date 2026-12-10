import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import { TELEGRAM_APP_DESTINATIONS, telegramDestination, wantsTelegramBridge } from '../app/lib/telegram-mini-app.mjs';
import { dispatchStudyUpdate, FOCUSED_ORIGIN } from '../app/lib/focused-study-bot.mjs';

test('Mini App destinations resolve to actual routes and arbitrary launch strings cannot redirect',()=>{
    for (const item of TELEGRAM_APP_DESTINATIONS) {
        assert.ok(existsSync('app'+item.href.split('?')[0]+'/page.js'),item.href);
        assert.equal(telegramDestination(item.key),item.href);
    }
    for(const bad of ['https://evil.invalid','//evil.invalid','javascript:alert(1)','../admin','constructor']) assert.equal(telegramDestination(bad),'/telegram');
    assert.equal(wantsTelegramBridge('/dashboard','',null),false);
    assert.equal(wantsTelegramBridge('/telegram','',null),true);
    assert.equal(wantsTelegramBridge('/courses','#tgWebAppPlatform=android',null),true);
    assert.equal(wantsTelegramBridge('/courses','', '1'),true);
});
test('Bot opens full authenticated tools inside Telegram and localizes the Uzbek launch menu',()=>{
    const update=(text,language_code='en')=>({message:{chat:{id:123,type:'private'},from:{id:123,language_code},text}});
    for(const [command,href] of [['app','/telegram'],['courses','/courses'],['creator','/exam-creator'],['checker','/exam-creator?view=checker'],['speaking','/mock-exams/speaking'],['university','/university'],['community','/community'],['messages','/messages']]) {
        const action=dispatchStudyUpdate(update('/'+command))[0];
        assert.equal(action.payload.reply_markup.inline_keyboard[0][0].web_app.url,FOCUSED_ORIGIN+href);
        assert.match(action.payload.text, command === 'speaking' ? /optional feedback on a recording/ : /Sign in with your website account/);
    }
    const uz=dispatchStudyUpdate(update('/start','uz'))[0];
    assert.match(uz.payload.text,/xush kelibsiz/);assert.equal(uz.payload.reply_markup.inline_keyboard[0][0].text,'FocusED’ni ochish');
});
test('Actual bridge avoids normal-page SDK loads, keeps native back navigation and removes listeners',async()=>{
    const require=createRequire(import.meta.url),swc=require('next/dist/build/swc');await swc.loadBindings();
    const {code}=await swc.transform(readFileSync('app/components/TelegramExperience.js','utf8'),{filename:'TelegramExperience.js',jsc:{parser:{syntax:'ecmascript',jsx:true},transform:{react:{runtime:'automatic'}}},module:{type:'commonjs'}});
    let pathname='/dashboard',effect,cleanup,index=0; const refs=[],scripts=[],calls=[],pushes=[],storage=new Map();
    const bridge={platform:'android',ready:()=>calls.push('ready'),expand:()=>calls.push('expand'),setHeaderColor:()=>{},setBackgroundColor:()=>{},BackButton:{hide:()=>calls.push('hide'),show:()=>calls.push('show'),onClick:fn=>{bridge.back=fn;},offClick:fn=>{if(bridge.back===fn)bridge.back=null;}}};
    // Poisoned identity fields must never be read by the shell.
    Object.defineProperty(bridge,'initDataUnsafe',{get(){assert.fail('Untrusted Telegram identity was read.');}});
    const window={location:{hash:''}},document={documentElement:{dataset:{}},head:{appendChild:script=>scripts.push(script)},getElementById:()=>scripts[0],createElement:()=>({addEventListener:(event,fn)=>{effect.load=fn;},removeEventListener:()=>{}})};
    const module={exports:{}};
    vm.runInNewContext(code,{module,exports:module.exports,require:name=>name==='react'?{useEffect:fn=>{effect=fn;},useRef:initial=>refs[index++]??={current:initial}}:name==='next/navigation'?{usePathname:()=>pathname,useRouter:()=>({push:target=>pushes.push(target)})}:name.endsWith('telegram-mini-app.mjs')?{TELEGRAM_APP_PATH:'/telegram',wantsTelegramBridge}:require(name),window,document,sessionStorage:{getItem:key=>storage.get(key),setItem:(key,value)=>storage.set(key,value)},MutationObserver:class{observe(){}disconnect(){calls.push('disconnect');}},getComputedStyle:()=>({getPropertyValue:()=>'#101827'})});
    const render=()=>{cleanup?.();index=0;module.exports.default();cleanup=effect();};
    render();assert.equal(scripts.length,0);
    pathname='/telegram';render();assert.equal(scripts.length,1);assert.equal(scripts[0].src,'https://telegram.org/js/telegram-web-app.js?64');
    assert.equal(storage.get('focused:telegram-shell'),undefined,'An ordinary public entry visit is not a Telegram payment context.');
    window.Telegram={WebApp:bridge};effect.load();assert.ok(calls.includes('ready')&&calls.includes('hide'));assert.equal(storage.get('focused:telegram-shell'),'1');
    pathname='/courses';render();assert.ok(calls.includes('show'));bridge.back();assert.deepEqual(pushes,['/telegram']);
    cleanup();assert.equal(bridge.back,null);assert.ok(calls.includes('disconnect'));
});
test('Telegram web framing is narrowly allowed while arbitrary origins remain excluded',async()=>{
    const config=(await import('../next.config.mjs')).default;
    const headers=(await config.headers()).find(rule=>rule.source==='/(.*)').headers;
    const policy=headers.find(row=>row.key==='Content-Security-Policy').value;
    assert.equal(policy.split(';').map(part=>part.trim()).find(part=>part.startsWith('frame-ancestors')),"frame-ancestors 'self' https://web.telegram.org");
    assert.ok(!headers.some(row=>row.key==='X-Frame-Options'));
});
