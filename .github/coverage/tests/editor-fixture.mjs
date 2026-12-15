import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

export class Elem{
 constructor(downloads=[]){this.downloads=downloads;}
 handlers={};dataset={};attrs={};checked=false;tagName='BODY';open=false;
 classList={toggle:(k,v)=>this[k]=v};
 setAttribute(k,v){this.attrs[k]=v;}
 addEventListener(k,f){this.handlers[k]=f;}
 click(){if(this.tagName==='A')this.downloads.push({name:this.download,url:this.href});return this.onclick?.();}
 showModal(){this.open=true;}
 close(){this.open=false;}
 getScreenCTM(){return {inverse(){return {};}};}
 setPointerCapture(id){this.capture=id;}
}
export function createEditorFixture(downloads){
 const html=readFileSync('index.html','utf8'), elements=new Map(Array.from(html.matchAll(/<([a-z]+)[^<>]*?\bid="([^"]+)"[^<>]*>/gi),m=>['#'+m[2],Object.assign(new Elem(),{tagName:m[1].toUpperCase()})]));
const get=id=>{assert.ok(elements.has('#'+id),id);return elements.get('#'+id);};
const options=Array.from(html.matchAll(/data-preset="([^"]+)"/g),m=>Object.assign(new Elem(),{dataset:{preset:m[1]}}));
Object.assign(get('onion'),{checked:true});Object.assign(get('controls'),{checked:true});
const doc={activeElement:new Elem(),querySelector:s=>elements.get(s),querySelectorAll:s=>s==='[data-preset]'?options:[],createElement:t=>Object.assign(new Elem(downloads),{tagName:t.toUpperCase()})};
return {get,options,doc};
}
