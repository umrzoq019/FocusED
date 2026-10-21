'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),cp=require('node:child_process');
const release=JSON.parse(fs.readFileSync('focused-source-release.json','utf8'));
const root=process.cwd(),fixed=new Set(['package.json','package-lock.json','next.config.mjs','jsconfig.json']);
function target(file){
 if(typeof file!=='string'||file.includes('\\')||file.includes('\0')||file.split('/').some(piece=>!piece||piece==='.'||piece==='..')||!(fixed.has(file)||/^(app|content|public)\//.test(file)))throw Error('Unexpected source path');
 const result=path.resolve(root,file);if(!result.startsWith(root+path.sep))throw Error('Source path escaped the release');return result;
}
if(!/^[0-9a-f]{40}$/.test(release.commit)||!Array.isArray(release.files)||!release.files.length)throw Error('Invalid source manifest');
const expected=new Map();
for(const row of release.files){target(row.file);if(!/^[0-9a-f]{64}$/.test(row.sha256)||expected.has(row.file))throw Error('Invalid or duplicate source hash');expected.set(row.file,row.sha256);}
const archive=fs.readFileSync('focused-web-source.tar.gz');
if(crypto.createHash('sha1').update(archive).digest('hex')!==release.archiveSHA1)throw Error('Source archive integrity failed');
const sourceMembers=cp.execFileSync('tar',['-tzf','focused-web-source.tar.gz'],{encoding:'utf8',maxBuffer:4*1024*1024}).trim().split(/\r?\n/);
if(!sourceMembers.length||sourceMembers.length>10000||sourceMembers.some(file=>!file||file.startsWith('/')||file.includes(':')||file.includes('\\')||/[\x00-\x1f\x7f]/.test(file)||file.split('/').includes('..')))throw Error('Unsafe source archive members');
const sourceModes=cp.execFileSync('tar',['-tvzf','focused-web-source.tar.gz'],{encoding:'utf8',maxBuffer:8*1024*1024}).trim().split(/\r?\n/);
if(sourceModes.some(line=>!['-','d'].includes(line[0])))throw Error('Source archive links and special files are refused');
const archiveMembers=[...expected.keys()];
const bsdTar=/bsdtar/i.test(cp.execFileSync('tar',['--version'],{encoding:'utf8'}));
const extractMembers=bsdTar?archiveMembers.map(file=>file.split('').map(char=>'[]*?'.includes(char)?'\\'+char:char).join('')):archiveMembers;
cp.execFileSync('tar',['-xzf','focused-web-source.tar.gz',...(bsdTar?[]:['--no-wildcards']),'--',...extractMembers],{stdio:'inherit'});
for(const file of release.deleted||[]){const p=target(file);if(expected.has(file))throw Error('A retained input cannot be deleted');if(fs.existsSync(p)){if(!fs.lstatSync(p).isFile())throw Error('Refusing a non-file source deletion');fs.unlinkSync(p);}}
for(const row of release.overlays||[]){const p=target(row.file);const bytes=Buffer.from(row.data,'base64');if(crypto.createHash('sha256').update(bytes).digest('hex')!==expected.get(row.file))throw Error('Source overlay integrity failed');fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,bytes);}
for(const [file,sha]of expected){
 const p=target(file);if(!fs.lstatSync(p).isFile())throw Error('Source input is not a regular file: '+file);
 const bytes=fs.readFileSync(p);if(crypto.createHash('sha256').update(bytes).digest('hex')===sha)continue;
 const canonical=Buffer.from(bytes.toString('latin1').replace(/\r\n/g,'\n'),'latin1');
 if(crypto.createHash('sha256').update(canonical).digest('hex')!==sha)throw Error('Source input mismatch: '+file);
 fs.writeFileSync(p,canonical);
}
function inspect(dir){for(const item of fs.readdirSync(path.join(root,dir),{withFileTypes:true})){const file=dir+'/'+item.name;if(item.isDirectory())inspect(file);else if(!item.isFile()||!expected.has(file))throw Error('Unexpected extracted source input: '+file);}}
for(const dir of ['app','content','public'])inspect(dir);
console.log('Verified '+expected.size+' source inputs for FocusED '+release.commit+'.');
