'use strict';
const cp=require('node:child_process'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {Readable,Transform}=require('node:stream'),{pipeline}=require('node:stream/promises');
const repo='umrzoq019/codex-FocusED';
async function main(){
 const credential=cp.execFileSync('git',['credential','fill'],{input:'protocol=https\nhost=github.com\npath='+repo+'.git\n\n',encoding:'utf8',stdio:['pipe','pipe','ignore'],timeout:60000,env:{...process.env,GIT_TERMINAL_PROMPT:'0',GCM_INTERACTIVE:'Never'}});
 const fields=Object.fromEntries(credential.trim().split(/\r?\n/).map(line=>{const p=line.indexOf('=');return [line.slice(0,p),line.slice(p+1)];}));
 if(!fields.password)throw Error('GitHub credential unavailable');
 const headers={Authorization:'Bearer '+fields.password,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28','User-Agent':'FocusED-release-verification'};
 const [mode,arg]=process.argv.slice(2);let endpoint;
 if(mode==='runs'&&/^[0-9a-f]{40}$/.test(arg))endpoint='actions/runs?per_page=15&head_sha='+arg;
 else if(mode==='artifacts'&&/^\d+$/.test(arg))endpoint='actions/runs/'+arg+'/artifacts';
 else if(mode==='jobs'&&/^\d+$/.test(arg))endpoint='actions/runs/'+arg+'/jobs';
 else if(mode==='download'&&/^\d+$/.test(arg)){
  const api='https://api.github.com/repos/'+repo+'/actions/artifacts/'+arg;
  const metadataResponse=await fetch(api,{headers});if(!metadataResponse.ok)throw Error('Artifact metadata status '+metadataResponse.status);
  const metadata=await metadataResponse.json();
  if(metadata.expired||!/^focused-(windows-x64|macos-arm64|macos-x64)-unsigned$/.test(metadata.name))throw Error('Unexpected or expired release artifact');
  const redirect=await fetch(api+'/zip',{headers,redirect:'manual'});if(redirect.status!==302)throw Error('Artifact redirect status '+redirect.status);
  const target=new URL(redirect.headers.get('location'));
  if(target.protocol!=='https:'||!(target.hostname.endsWith('.blob.core.windows.net')||target.hostname.endsWith('.githubusercontent.com')))throw Error('Unexpected artifact download host');
  const response=await fetch(target,{signal:AbortSignal.timeout(300000)});if(!response.ok||!response.body)throw Error('Artifact download status '+response.status);
  const dir=path.resolve(__dirname,'../../desktop/dist/ci-artifacts');fs.mkdirSync(dir,{recursive:true});
  const file=path.join(dir,metadata.name+'-'+arg+'.zip'),partial=file+'.partial';
  const hash=crypto.createHash('sha256');let bytes=0;
  await pipeline(Readable.fromWeb(response.body),new Transform({transform(chunk,encoding,callback){bytes+=chunk.length;hash.update(chunk);callback(null,chunk);}}),fs.createWriteStream(partial));
  const sha256=hash.digest('hex');if(metadata.digest&&metadata.digest!=='sha256:'+sha256)throw Error('GitHub artifact digest mismatch');
  fs.renameSync(partial,file);const output={id:metadata.id,name:metadata.name,bytes,sha256,githubDigest:metadata.digest||null,file,workflowRunId:metadata.workflow_run?.id};
  fs.writeFileSync(file+'.json',JSON.stringify(output,null,2));console.log(JSON.stringify(output));return;
 }
 else throw Error('Expected runs COMMIT, jobs RUN, artifacts RUN or download ARTIFACT');
 const response=await fetch('https://api.github.com/repos/'+repo+'/'+endpoint,{headers,signal:AbortSignal.timeout(60000)});
 if(!response.ok)throw Error('GitHub API status '+response.status);
 const value=await response.json();let output;
 if(mode==='runs')output=value.workflow_runs.map(r=>({id:r.id,name:r.name,event:r.event,status:r.status,conclusion:r.conclusion,head_sha:r.head_sha,url:r.html_url,created_at:r.created_at}));
 if(mode==='jobs')output=value.jobs.map(j=>({id:j.id,name:j.name,status:j.status,conclusion:j.conclusion,url:j.html_url,steps:j.steps?.map(s=>({name:s.name,status:s.status,conclusion:s.conclusion}))}));
 if(mode==='artifacts')output=value.artifacts.map(a=>({id:a.id,name:a.name,size:a.size_in_bytes,expired:a.expired,created_at:a.created_at,workflow_run:a.workflow_run}));
 const reportDir=path.resolve(__dirname,'../../.codex-temp');fs.mkdirSync(reportDir,{recursive:true});
 fs.writeFileSync(path.join(reportDir,'github-'+mode+'-'+arg+'.json'),JSON.stringify(output,null,2));
 console.log(JSON.stringify(output));
}
main().catch(error=>{console.error(error.message);process.exitCode=1;});
