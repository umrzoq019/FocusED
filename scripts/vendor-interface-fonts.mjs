// Build-time asset preparation only. No third-party font request runs in the app.
import {mkdirSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const cssUrl='https://fonts.googleapis.com/css2?family=Inter:wght@300..800&family=Unbounded:wght@400..800&display=swap';
const response=await fetch(cssUrl,{headers:{'User-Agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'},signal:AbortSignal.timeout(20000)});
if(!response.ok)throw new Error('Official font stylesheet could not be retrieved.');
const source=await response.text(),faces=source.match(/@font-face\s*\{[^}]*\}/g);
if(!faces?.length)throw new Error('Official stylesheet has no font faces.');
const directory='public/fonts',assets=[],urls=new Map();mkdirSync(directory,{recursive:true});
let localCss='/* Inter and Unbounded, unchanged Google Fonts distributions; see public/fonts licenses. */\n';
for(const face of faces){
 const family=face.match(/font-family:\s*'([^']+)'/),src=face.match(/src:\s*url\(([^)]+)\)/);
 if(!family||!['Inter','Unbounded'].includes(family[1])||!src)throw new Error('Unexpected font face.');
 const url=new URL(src[1]);if(url.protocol!=='https:'||url.hostname!=='fonts.gstatic.com')throw new Error('Unexpected font asset source.');
 let file=urls.get(url.href);
 if(!file){const result=await fetch(url,{signal:AbortSignal.timeout(20000)});if(!result.ok)throw new Error('Official font asset download failed.');const bytes=Buffer.from(await result.arrayBuffer());if(bytes.subarray(0,4).toString()!=='wOF2'||bytes.length>500000)throw new Error('Invalid or oversized font asset.');const hash=createHash('sha256').update(bytes).digest('hex');file=`${family[1].toLowerCase()}-${hash.slice(0,16)}.woff2`;writeFileSync(`${directory}/${file}`,bytes);urls.set(url.href,file);assets.push({family:family[1],file,bytes:bytes.length,sha256:hash,source:url.href});}
 localCss+=face.replace(src[1],`/fonts/${file}`)+'\n';
}
for(const family of ['inter','unbounded']){const licenseUrl=`https://raw.githubusercontent.com/google/fonts/main/ofl/${family}/OFL.txt`,license=await fetch(licenseUrl,{signal:AbortSignal.timeout(20000)});if(!license.ok)throw new Error('Font license retrieval failed.');const text=await license.text();if(!text.includes('SIL OPEN FONT LICENSE Version 1.1')||!text.includes('Copyright'))throw new Error('Unexpected font license.');writeFileSync(`${directory}/${family}-OFL.txt`,text);}
writeFileSync('app/interface-fonts.css',localCss);
writeFileSync(`${directory}/manifest.json`,JSON.stringify({preparedOn:'2026-12-14',stylesheetSource:cssUrl,license:'SIL Open Font License 1.1; notices included alongside unchanged font files',assets},null,2));
console.log(JSON.stringify({faces:faces.length,assets:assets.length,totalBytes:assets.reduce((n,asset)=>n+asset.bytes,0)},null,2));
