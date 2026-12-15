import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {fileURLToPath} from 'node:url';
import test from 'node:test';
import assert from 'node:assert/strict';

test('loopback preview serves its editor, handles HEAD and reports missing resources',{timeout:7000},async t=>{
 const child=spawn(process.execPath,['--input-type=module','-e',
   "const {server}=await import(process.argv[1]);process.once('message',()=>server.close(()=>process.exit(0)));",new URL('../../../server.mjs',import.meta.url).href,'--','--port','0','--host','127.0.0.1'],
   {cwd:fileURLToPath(new URL('../../../',import.meta.url)),env:{...process.env,PORT:'not-a-port',HOST:'not-a-host'},stdio:['ignore','pipe','pipe','ipc']});
 const done=once(child,'exit');
 t.after(async()=>{if(child.exitCode===null&&child.connected)child.send('stop');await done;});
 const [ready]=await Promise.race([once(child.stdout,'data'),done.then(([code])=>{throw Error('Server exited: '+code+' '+child.stderr.read());})]);
 const m=/http:\/\/127\.0\.0\.1:(\d+)/.exec(String(ready));
 assert.ok(m&&Number(m[1])>0);
 const request=(path,method='GET')=>fetch(m[0]+path,{method,signal:AbortSignal.timeout(1200)});
 const doc=await request('/');
 assert.equal(doc.status,200);
 assert.match(doc.headers.get('content-type'),/text\/html/);
 assert.match(await doc.text(),/Kinframe/);
 const script=await request('/src/model.js','HEAD');
 assert.equal(script.status,200);
 assert.match(script.headers.get('content-type'),/javascript/);
 assert.equal(await script.text(),'');
 const raw=await request('/LICENSE');
 assert.equal(raw.status,200);
 assert.equal(raw.headers.get('content-type'),'application/octet-stream');
 assert.match(await raw.text(),/MIT License/);
 const forbidden=await request('/.gitignore');
 assert.equal(forbidden.status,404);
 assert.equal(await forbidden.text(),'Not found');
 const post=await request('/','POST');
 assert.equal(post.status,405);
 assert.equal(post.headers.get('allow'),'GET, HEAD');
 const missing=await request('/missing');
 assert.equal(missing.status,404);
 assert.equal(await missing.text(),'Not found');
});
