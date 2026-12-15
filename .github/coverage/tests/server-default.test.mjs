import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {Server} from 'node:http';

test('preview defaults to loopback and its documented port',async t=>{
 const listen=Server.prototype.listen, observed=[];
 t.mock.method(Server.prototype,'listen',function(port,host,callback){
  observed.push([port,host]);return listen.call(this,0,'127.0.0.1',callback);
 });
 delete process.env.HOST;delete process.env.PORT;
 const {server}=await import('../../../server.mjs');
 try{
  if(!server.listening)await once(server,'listening',{signal:AbortSignal.timeout(3000)});
  assert.equal(server.address().address,'127.0.0.1');
 }finally{await new Promise((resolve,reject)=>server.close(err=>err?reject(err):resolve()));}
 assert.deepEqual(observed,[[4313,'127.0.0.1']]);
});
