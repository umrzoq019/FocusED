// Read-only verification of this repository's public pages; no user browser session.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
const [origin, deployment]=process.argv.slice(2);
assert.ok(['http://127.0.0.1:3000','https://focused-edu.vercel.app'].includes(origin));
if(origin.startsWith('https:'))assert.match(deployment||'',/^dpl_[A-Za-z0-9]+$/);
const require=createRequire('C:/Users/Talaba/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/package.json');
const {chromium}=require('playwright');
const prefix='.codex-temp/free-resources-'+(origin.startsWith('https:')?'production':'local');
const report={origin,deployment:deployment||null,at:new Date().toISOString(),checks:[],screenshots:[],errors:[],blockedWrites:[]};
mkdirSync('.codex-temp',{recursive:true});
const browser=await chromium.launch({channel:'msedge',headless:true});
const check=async(name,fn)=>{await fn();report.checks.push(name);console.log('PASS '+name);};
const paths=['/resources','/resources/ielts-writing-task-2','/resources/a-level-computer-science-binary'];
try{
 const staticContext=await browser.newContext({javaScriptEnabled:false,viewport:{width:1366,height:900}});
 try{const page=await staticContext.newPage();
  for(const path of paths)await check('Guest '+path+' includes usable content without JavaScript',async()=>{
   const response=await page.goto(origin+path,{waitUntil:'domcontentloaded'});assert.equal(response.status(),200);
   const html=await response.text();if(deployment)assert.equal(html.match(/data-dpl-id="([^"]+)"/)?.[1],deployment);
   await page.locator('main h1').waitFor({timeout:20000});
   assert.equal(await page.locator('main').count(),1);assert.equal(await page.locator('main h1').count(),1);
   await page.locator('main h1').waitFor();assert.equal(new URL(page.url()).pathname,path);
   assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'),'https://focused-edu.vercel.app'+path);
   const schemas=await page.locator('script[type="application/ld+json"]').allTextContents();assert.ok(schemas.some(text=>JSON.parse(text).isAccessibleForFree===true));
   if(path.endsWith('binary')){assert.equal(await page.locator('#questions details').count(),12);await page.getByRole('heading',{name:'Eight bits give 256 patterns.',exact:true}).waitFor();}
   if(path.endsWith('task-2'))assert.ok((await page.locator('[data-study-resource]').innerText()).split(/\s+/).length>1200);
  });
 }finally{await staticContext.close();}
 const context=await browser.newContext({viewport:{width:1366,height:900},locale:'en-US',colorScheme:'light'});
 try{
  await context.route('**/*',async route=>{const request=route.request();if(!['GET','HEAD','OPTIONS'].includes(request.method())){report.blockedWrites.push({method:request.method(),host:new URL(request.url()).hostname});await route.abort();}else await route.continue();});
  const page=await context.newPage();page.on('pageerror',error=>report.errors.push(error.message));
  for(const path of paths)await check(path+' remains readable on desktop and 390px screens',async()=>{
   await page.setViewportSize({width:1366,height:900});await page.goto(origin+path,{waitUntil:'networkidle'});await page.locator('main h1').waitFor();
   assert.equal(new URL(page.url()).pathname,path);assert.equal(await page.getByRole('button',{name:'Ask AI',exact:true}).count(),0);
   const slug=path.split('/').pop();await page.screenshot({path:prefix+'-'+slug+'-desktop.png'});report.screenshots.push(prefix+'-'+slug+'-desktop.png');
   for(const width of [1120,390]){await page.setViewportSize({width,height:844});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Page overflows width '+width);}
   await page.screenshot({path:prefix+'-'+slug+'-mobile.png'});report.screenshots.push(prefix+'-'+slug+'-mobile.png');
   if(path.endsWith('binary')){await page.getByText('Check answer and working for question 1',{exact:true}).click();const details=page.locator('#questions details').first();assert.equal(await details.getAttribute('open'),'');assert.ok((await details.innerText()).includes('Original FocusED self-check scheme'));}
  });
  for(const path of paths.slice(1))await check('Print '+path+' hides navigation and preserves teaching/answers',async()=>{
   await page.goto(origin+path,{waitUntil:'networkidle'});await page.emulateMedia({media:'print',colorScheme:'dark'});
   assert.equal(await page.evaluate(()=>getComputedStyle(document.body).backgroundColor),'rgb(255, 255, 255)');
   assert.equal(await page.locator('[data-public-navigation]').isVisible(),false);assert.equal(await page.locator('[data-public-footer]').isVisible(),false);
   assert.equal(await page.locator('[data-resource-print-button]').isVisible(),false);assert.ok(await page.locator('main h1').isVisible());
   if(path.endsWith('binary'))await page.getByRole('heading',{name:'Answer key · Binary and two’s complement',exact:true}).waitFor();
   const file=prefix+'-'+path.split('/').pop()+'-print.png';await page.screenshot({path:file});report.screenshots.push(file);await page.emulateMedia({media:'screen'});
  });
  await check('Resource links, sitemap and social preview resolve',async()=>{
   const sitemap=await (await fetch(origin+'/sitemap.xml')).text();for(const path of paths)assert.ok(sitemap.includes('https://focused-edu.vercel.app'+path));
   const image=await fetch(origin+'/resources/opengraph-image');assert.equal(image.status,200);assert.match(image.headers.get('content-type'),/image\/png/);const bytes=Buffer.from(await image.arrayBuffer());assert.equal(bytes.readUInt32BE(16),1200);assert.equal(bytes.readUInt32BE(20),630);writeFileSync(prefix+'-social.png',bytes);report.screenshots.push(prefix+'-social.png');
   assert.deepEqual(report.errors,[]);assert.deepEqual(report.blockedWrites,[]);
  });
 }finally{await context.close();}
}catch(error){report.failure=error.message;process.exitCode=1;}
finally{await browser.close();writeFileSync(prefix+'-results.json',JSON.stringify(report,null,2));console.log(JSON.stringify({checks:report.checks.length,failure:report.failure||null,errors:report.errors,blockedWrites:report.blockedWrites,report:prefix+'-results.json'}));}
