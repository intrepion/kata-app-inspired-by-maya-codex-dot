import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {preset,rig} from '../../../src/model.js';
const downloads=[];
class Elem{
 handlers={};dataset={};attrs={};checked=false;tagName='BODY';open=false;
 classList={toggle:(k,v)=>this[k]=v};
 setAttribute(k,v){this.attrs[k]=v;}
 addEventListener(k,f){this.handlers[k]=f;}
 click(){if(this.tagName==='A')downloads.push({name:this.download,url:this.href});return this.onclick?.();}
 showModal(){this.open=true;}
 close(){this.open=false;}
 getScreenCTM(){return {inverse(){return {};}};}
 setPointerCapture(id){this.capture=id;}
}
const html=readFileSync('index.html','utf8'), elements=new Map(Array.from(html.matchAll(/<([a-z]+)[^<>]*?\bid="([^"]+)"[^<>]*>/gi),m=>['#'+m[2],Object.assign(new Elem(),{tagName:m[1].toUpperCase()})]));
const get=id=>{assert.ok(elements.has('#'+id),id);return elements.get('#'+id);};
const options=Array.from(html.matchAll(/data-preset="([^"]+)"/g),m=>Object.assign(new Elem(),{dataset:{preset:m[1]}}));
Object.assign(get('onion'),{checked:true});Object.assign(get('controls'),{checked:true});
const doc={activeElement:new Elem(),querySelector:s=>elements.get(s),querySelectorAll:s=>s==='[data-preset]'?options:[],createElement:t=>Object.assign(new Elem(),{tagName:t.toUpperCase()})};
const win=new Elem(), raf=new Map();let now=0, seq=0, approved=false, deny=false, writes=0;
let saved=JSON.stringify({...preset(),name:'Resident motion',view:'left'});
Object.assign(globalThis,{document:doc,window:win,confirm:()=>approved,localStorage:{getItem:()=>saved,setItem:(key,value)=>{assert.equal(key,'kata-kinframe-v1');if(deny)throw Error('quota');saved=value;writes++;}},requestAnimationFrame:fn=>{raf.set(++seq,fn);return seq;},cancelAnimationFrame:id=>raf.delete(id),DOMPoint:class{constructor(x,y){Object.assign(this,{x,y});}matrixTransform(){return this;}}});
Object.defineProperty(globalThis,'performance',{value:{now:()=>now},configurable:true});
const click=id=>get(id).click();
const change=(id,value,event='onchange')=>get(id)[event]({target:{value}});
const shortcut=(key,opts={})=>win.handlers.keydown({key,preventDefault(){},...opts});
const tick=()=>{const [[id,fn]]=raf;raf.delete(id);fn(now+=125);};
test('actual Kinframe editor keys and scrubs a pose, manages undo/redo, imports and exports projects',async()=>{
 await import('../../../src/app.js');
 assert.equal(get('projectName').value,'Resident motion');assert.equal(get('stageView').textContent,'LEFT PROFILE');
 assert.match(get('viewport').innerHTML,/opacity="\.12"/);assert.match(get('viewport').innerHTML,/data-joint/);
 const before=JSON.parse(saved);change('scrubber',5,'oninput');change('joint','armR');get('angle').onpointerdown();change('angle',73,'oninput');get('angle').onchange();
 assert.match(get('poseState').textContent,/Preview/);assert.equal(JSON.parse(saved).name,before.name);
 shortcut('k');assert.match(get('status').textContent,/frame 5/);assert.equal(JSON.parse(saved).keys.find(k=>k.frame===5).pose.armR,73);
 change('easing','hold');assert.equal(JSON.parse(saved).keys.find(k=>k.frame===5).easing,'hold');
 click('deleteKey');assert.ok(!JSON.parse(saved).keys.some(k=>k.frame===5));
 shortcut('z',{ctrlKey:true});assert.equal(JSON.parse(saved).keys.find(k=>k.frame===5).pose.armR,73);
 shortcut('z',{metaKey:true,shiftKey:true});assert.ok(!JSON.parse(saved).keys.some(k=>k.frame===5));
 get('keyTrack').onclick({target:{dataset:{frame:'0'}}});
 assert.equal(get('frameNumber').textContent,'000');shortcut('ArrowRight');assert.equal(get('frameNumber').textContent,'001');shortcut('ArrowLeft');
 shortcut(' ',{code:'Space'});assert.equal(get('play').attrs['aria-label'],'Pause animation');
 tick();assert.notEqual(get('frameNumber').textContent,'000');click('play');assert.equal(raf.size,0);
 click('first');click('last');assert.equal(Number(get('frameNumber').textContent),before.duration);
 click('help');shortcut('ArrowLeft');assert.equal(Number(get('frameNumber').textContent),before.duration);click('closeHelp');
 click('export');assert.match(downloads.at(-1).name,/\.svg$/);const svg=await (await fetch(downloads.at(-1).url)).text();assert.match(svg,/^<svg/);assert.doesNotMatch(svg,/data-joint|opacity="\.12"/);
 const viewport=get('viewport'),anchor=rig(before.keys[0].pose,before.view).shoulderR;
 click('first');viewport.onpointerdown({target:{dataset:{joint:'armR'}},clientX:anchor.x,clientY:anchor.y+50,pointerId:7});
 assert.equal(viewport.capture,7);const original=Number(get('jointNumber').textContent);viewport.onpointermove({clientX:anchor.x+50,clientY:anchor.y});assert.notEqual(Number(get('jointNumber').textContent),original);
 viewport.onpointercancel();const moved=get('jointNumber').textContent;viewport.onpointermove({clientX:anchor.x-50,clientY:anchor.y});assert.equal(get('jointNumber').textContent,moved);
 click('save');assert.equal(downloads.length,1);approved=true;click('save');
 assert.equal(downloads.at(-1).name,'kinframe-project.kinframe');const savedFile=await (await fetch(downloads.at(-1).url)).json();assert.equal(savedFile.keys[0].pose.armR,Number(get('angle').value));
 const file=async(text,size=text.length)=>get('file').onchange({target:{files:[{size,text:async()=>text}]}});
 await file('{');assert.match(get('status').textContent,/Could not open/);await file('{}',1000001);assert.match(get('status').textContent,/1 MB/);
 await file(JSON.stringify({...savedFile,view:'right',name:'Opened copy'}));assert.equal(get('stageView').textContent,'RIGHT PROFILE');assert.equal(get('projectName').value,'Opened copy');
 change('projectName','   ');assert.equal(JSON.parse(saved).name,'Untitled motion');
 change('fps','60');assert.equal(get('stageFps').textContent,'60 FPS');
 deny=true;const count=writes;change('projectName','Unsaved');assert.equal(writes,count);assert.match(get('status').textContent,/storage is full/);
 let warned=false;win.handlers.beforeunload({preventDefault(){warned=true;}});assert.equal(warned,true);
 deny=false;approved=false;options[0].click();assert.equal(get('projectName').value,'Unsaved');
 approved=true;options[0].click();assert.match(get('status').textContent,/Preset loaded/);
 // Slider keyboard events have no pointerdown, but Undo should restore the prior value.
 change('joint','armR');
 const originalAngle=get('angle').value;
 change('angle','62','oninput');get('angle').onchange();
 assert.equal(get('angle').value,'62');
 click('undo');assert.equal(get('angle').value,originalAngle);
 get('onion').checked=false;get('onion').onchange();
 get('controls').checked=false;get('controls').onchange();
 assert.doesNotMatch(viewport.innerHTML,/data-joint|opacity="\.12"/);
 viewport.onpointerdown({target:{dataset:{}},pointerId:99});
 assert.equal(viewport.capture,7,'the stage background does not begin a joint drag');
 // Declining a valid import must preserve the edited project.
 change('projectName','Keep this motion');approved=false;
 await file(JSON.stringify({...savedFile,name:'Discarded copy'}));
 assert.equal(get('projectName').value,'Keep this motion');
 assert.equal(JSON.parse(saved).name,'Keep this motion');
 approved=true;const downloadCount=downloads.length;
 shortcut('s',{ctrlKey:true});assert.equal(downloads.length,downloadCount+1);
 warned=false;win.handlers.beforeunload({preventDefault(){warned=true;}});assert.equal(warned,false);

});
