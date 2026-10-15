/** Free, local FFmpeg export. Sequential clips keep memory bounded on small PCs. */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const base=path.join(root,'marketing/video');
const dist=path.join(base,'dist');
const scenes=JSON.parse(await fs.readFile(path.join(base,'scenes.json'),'utf8'));
const ffmpeg=process.env.FOCUSED_FFMPEG || 'ffmpeg';
const orientations=process.argv.slice(2).length ? process.argv.slice(2) : ['vertical','landscape'];
// Explicit recovery only. Complete final exports must still pass verify.py.
const reuseOrientations=new Set((process.env.FOCUSED_VIDEO_REUSE_CLIPS||'').split(','));
if(orientations.some(x=>!['vertical','landscape'].includes(x)))throw new Error('Choose vertical or landscape.');
async function run(args){
  return new Promise((resolve,reject)=>{
    const child=spawn(ffmpeg,['-hide_banner','-loglevel','error','-y',...args],{cwd:root,windowsHide:true,stdio:['ignore','ignore','pipe']});
    let errors='';child.stderr.on('data',d=>errors=(errors+d).slice(-5000));
    child.once('error',reject);child.once('close',code=>code===0?resolve():reject(new Error('FFmpeg '+code+': '+errors)));
  });
}
const report={createdAt:new Date().toISOString(),brand:'FocusED',website:'https://focused-edu.vercel.app/',durationSeconds:42,fps:30,audio:'Original synthesized score; no speech or licensed samples',files:[]};
for(const orientation of orientations){
 const [w,h]=orientation==='vertical'?[1080,1920]:[1920,1080];
 const temp=path.join(dist,'clips-'+orientation);await fs.mkdir(temp,{recursive:true});
 const clips=[];
 for(const scene of scenes){
  const output=path.join(temp,scene.id+'.mp4');
  // Decode/scale the unchanged PNG once per second, then create the 30 fps
  // timeline before the animated crop. Re-reading a 2MP PNG 30 times a second
  // wasted CPU without improving the resulting picture.
  if(reuseOrientations.has(orientation)){
    if((await fs.stat(output)).size<5000)throw new Error('Cannot reuse an incomplete clip: '+scene.id);
  }else{
    await run(['-loop','1','-framerate','1','-i',path.join(base,'cards',orientation+'-'+scene.id+'.png'),'-t',String(scene.duration),'-vf',`scale=${Math.ceil(w*1.025/2)*2}:${Math.ceil(h*1.025/2)*2},fps=30,crop=${w}:${h}:x='(in_w-out_w)/2+7*sin(t*0.18)':y='(in_h-out_h)/2-7*cos(t*0.18)',fade=t=in:st=0:d=0.20,fade=t=out:st=${scene.duration-.17}:d=0.17,format=yuv420p`,'-c:v','libx264','-preset','veryfast','-crf','20','-profile:v','high','-level:v','4.1','-threads','2','-an',output]);
  }
  clips.push(output);console.log('Rendered '+orientation+'/'+scene.id);
 }
 const list=path.join(temp,'concat.txt');
 await fs.writeFile(list,clips.map(file=>"file '"+file.replaceAll('\\','/').replaceAll("'","'\\''")+"'").join('\n'));
 const silent=path.join(temp,'complete.mp4');
 await run(['-f','concat','-safe','0','-i',list,'-c','copy',silent]);
 const output=path.join(dist,'FocusED-launch-'+orientation+'-42s.mp4');
 await run(['-i',silent,'-i',path.join(dist,'focused-original-score.wav'),'-map','0:v:0','-map','1:a:0','-c:v','copy','-c:a','aac','-b:a','192k','-ar','48000','-af','loudnorm=I=-19:TP=-1.5:LRA=7','-t','42','-movflags','+faststart','-metadata','title=FocusED — Your ambition. A clearer path.','-metadata','comment=Real product screens. Original synthesized music. https://focused-edu.vercel.app/',output]);
 const data=await fs.readFile(output);
 report.files.push({file:path.basename(output),width:w,height:h,bytes:data.length,sha256:createHash('sha256').update(data).digest('hex')});
 console.log('Exported '+output);
}
await fs.writeFile(path.join(dist,'render-report.json'),JSON.stringify(report,null,2)+'\n');
