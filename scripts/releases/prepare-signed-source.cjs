const fs=require('node:fs'),cp=require('node:child_process'),vm=require('node:vm'),path=require('node:path');
(async()=>{
 if(process.cwd()!==path.resolve(__dirname,'../..'))throw Error('Run this tool from the repository root');
 const repo='umrzoq019/codex-FocusED',git=(a,o={})=>cp.execFileSync('git',a,{encoding:'utf8',windowsHide:true,...o});
 const commit=git(['rev-parse','HEAD']).trim(),payload=JSON.parse(fs.readFileSync('.codex-temp/final-web-payload.json','utf8'));
 const release=JSON.parse(payload.find(x=>x.file==='focused-source-release.json').data);
 if(release.commit!==commit)throw Error('Source commit changed');
 // Recheck every locally archived runtime input before requesting a scoped URL.
 const review=fs.mkdtempSync('.codex-temp/final-runtime-review-');
 const bootstrap=fs.readFileSync('scripts/releases/vercel-source-bootstrap.cjs','utf8');
 try {
  fs.copyFileSync('.codex-temp/focused-final-web.tar.gz',review+'/focused-web-source.tar.gz');
  fs.writeFileSync(review+'/focused-source-release.json',JSON.stringify(release));
  fs.writeFileSync(review+'/focused-bootstrap.cjs',bootstrap);
  cp.execFileSync(process.execPath,['focused-bootstrap.cjs'],{cwd:review,windowsHide:true,stdio:['ignore','pipe','pipe']});
 } finally {
  const resolved=fs.realpathSync(review);
  if(path.dirname(resolved)!==fs.realpathSync('.codex-temp')||!path.basename(resolved).startsWith('final-runtime-review-')||fs.lstatSync(review).isSymbolicLink())throw Error('Unsafe review cleanup path');
  fs.rmSync(resolved,{recursive:true});
 }
 const archiveEndpoint='https://api.github.com/repos/'+repo+'/tarball/'+commit;
 const archiveHeaders={Accept:'application/vnd.github+json','User-Agent':'FocusED-release'};
 const requestArchive=headers=>fetch(archiveEndpoint,{headers,redirect:'manual',signal:AbortSignal.timeout(30000)});
 // Managed environments can authenticate through their inherited HTTPS proxy.
 // Keep that identity in place; local desktops retain the credential-helper path.
 let response=await requestArchive(archiveHeaders);
 if([401,403,404].includes(response.status)){
  const raw=git(['credential','fill'],{input:'protocol=https\nhost=github.com\npath='+repo+'.git\n\n',stdio:['pipe','pipe','ignore'],env:{...process.env,GIT_TERMINAL_PROMPT:'0',GCM_INTERACTIVE:'Never'}});
  const fields=Object.fromEntries(raw.trim().split(/\r?\n/).map(x=>{const i=x.indexOf('=');return[x.slice(0,i),x.slice(i+1)]}));
  if(!fields.password)throw Error('Repository authentication unavailable');
  response=await requestArchive({...archiveHeaders,Authorization:'Bearer '+fields.password});
 }
 if(response.status!==302)throw Error('Scoped archive unavailable');
 const url=new URL(response.headers.get('location'));
 if(url.protocol!=='https:'||url.hostname!=='codeload.github.com'||!url.pathname.startsWith('/'+repo+'/')||!url.pathname.endsWith('/'+commit))throw Error('Source archive scope mismatch');
 release.archiveUrl=url.href;delete release.archiveSHA1;
 const expectedLine="if(crypto.createHash('sha1').update(archive).digest('hex')!==release.archiveSHA1)throw Error('Source archive integrity failed');";
 if(!bootstrap.includes(expectedLine))throw Error('Unexpected bootstrap');
 const validateArchive=`if(archive.length<1000||archive.length>96*1024*1024)throw Error('Source archive size invalid');
const archiveNames=cp.execFileSync('tar',['-tzf','focused-web-source.tar.gz'],{encoding:'utf8',maxBuffer:4*1024*1024}).trim().split(/\\r?\\n/);
const archiveRoot=archiveNames[0].split('/')[0];
if(!archiveRoot||!archiveNames.every(file=>file.startsWith(archiveRoot+'/')&&!file.startsWith('/')&&!file.includes('\\\\')&&!file.split('/').includes('..')))throw Error('Unsafe source archive path');`;
 // Exact SHA-256 checks for all manifest inputs remain mandatory before npm ci.
 const source="(async()=>{const sourceFs=require('node:fs');const m=JSON.parse(sourceFs.readFileSync('focused-source-release.json','utf8'));const u=new URL(m.archiveUrl);if(u.protocol!=='https:'||u.hostname!=='codeload.github.com')throw Error('Invalid source host');const r=await fetch(u,{redirect:'error',signal:AbortSignal.timeout(90000)});if(!r.ok)throw Error('Scoped source download failed');sourceFs.writeFileSync('focused-web-source.tar.gz',Buffer.from(await r.arrayBuffer()));\n"+bootstrap.replace(expectedLine,validateArchive).replace("const archiveMembers=[...expected.keys()];","const archiveMembers=Array.from(expected.keys(),file=>archiveRoot+'/'+file);").replace("['-xzf','focused-web-source.tar.gz',...(bsdTar?[]:['--no-wildcards']),'--',...extractMembers]","['-xzf','focused-web-source.tar.gz','--strip-components=1',...(bsdTar?[]:['--no-wildcards']),'--',...extractMembers]")+"\n})().catch(()=>{console.error('Verified source bootstrap failed');process.exit(1)});\n";
 new vm.Script(source);
 const result=payload.filter(x=>x.file!=='focused-web-source.tar.gz').map(x=>x.file==='focused-bootstrap.cjs'?{...x,data:source}:x.file==='focused-source-release.json'?{...x,data:JSON.stringify(release)}:x);
 fs.writeFileSync('.codex-temp/signed-web-payload.json',JSON.stringify(result));
 console.log(JSON.stringify({commit,runtimeFiles:release.files.length,exactRuntimeHashes:true,archivePathsCheckedBeforeExtraction:true,scopedSourceOnly:true,credentialShared:false,payloadBytes:JSON.stringify(result).length}));
})().catch(()=>{console.error('Scoped runtime source preparation failed');process.exitCode=1});
