import test from 'node:test';
import assert from 'node:assert/strict';
import {createEditorFixture,Elem} from './editor-fixture.mjs';
import {preset} from '../../../src/model.js';

test('a malformed autosave warns without preventing the starter from loading',async()=>{
 const {get,doc}=createEditorFixture([]);
 Object.assign(globalThis,{document:doc,window:new Elem(),localStorage:{getItem:()=>'{invalid'}});
 await import('../../../src/app.js');
 assert.equal(get('projectName').value,preset().name);
 assert.match(get('status').textContent,/Could not restore browser autosave/);
 assert.match(get('viewport').innerHTML,/data-joint/);
});
