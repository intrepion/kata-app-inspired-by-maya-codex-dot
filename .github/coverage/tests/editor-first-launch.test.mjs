import test from 'node:test';
import assert from 'node:assert/strict';
import {createEditorFixture,Elem} from './editor-fixture.mjs';
import {preset} from '../../../src/model.js';

test('without an autosave, the front-stage starter is ready to edit',async()=>{
 const {get,doc}=createEditorFixture([]);
 Object.assign(globalThis,{document:doc,window:new Elem(),localStorage:{getItem:()=>null}});
 await import('../../../src/app.js');
 assert.equal(get('projectName').value,preset().name);
 assert.equal(get('stageView').textContent,'FRONT STAGE');
 assert.equal(get('undo').disabled,true);
});
