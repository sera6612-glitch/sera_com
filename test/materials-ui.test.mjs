import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';

class Element {
 constructor(){this.value='';this.textContent='';this.children=[];this.listeners={};this.options=[];this.files=[];this.open=false;}
 addEventListener(name,listener){this.listeners[name]=listener;}
 append(...nodes){this.children.push(...nodes);}
 replaceChildren(...nodes){this.children=nodes;this.options=nodes;}
 add(option){this.options.push(option);}
 setAttribute(name,value){this[name]=value;}
 showModal(){this.open=true;}
 close(){this.open=false;this.listeners.close?.();}
 reset(){for(const field of Object.values(this.elements || {})){field.value='';field.files=[];}}
 querySelector(selector){return selector==='form'?this.form:this.cancel;}
}
test('add opens the upload form, edit preserves an unselected file, and delete requires explicit confirmation',async()=>{
 const ids=['materials-list','materials-status','materials-search','materials-filter','materials-dialog','materials-upload','upload-status','materials-delete-dialog','materials-delete','materials-dialog-title','materials-file-label','materials-current-file','materials-save','materials-delete-title','delete-status','materials-retry','materials-add'];
 const elements=Object.fromEntries(ids.map(id=>[id,new Element()]));
 const form=elements['materials-upload'];form.elements=Object.fromEntries(['password','title','category','file'].map(name=>[name,new Element()]));
 const deletion=elements['materials-delete'];deletion.elements={password:new Element()};
 for(const [dialog,formId] of [['materials-dialog','materials-upload'],['materials-delete-dialog','materials-delete']]){elements[dialog].form=elements[formId];elements[dialog].cancel=new Element();}
 const item={id:'67ad135c-80ca-4c6b-824e-01bc0b17feef',title:'원본 제목',category:'파이썬',filename:'data.csv',size:20,created:'2026-10-28T01:00:00Z'};
 const requests=[];
 const fetch=async(url,options={})=>{
  requests.push({url,...options});const method=options.method || 'GET';
  const data=method==='PATCH'?{...item,...JSON.parse(options.body)}:method==='DELETE'?{deleted:true}:[item];
  return new Response(JSON.stringify(data),{headers:{'Content-Type':'application/json'}});
 };
 const context=vm.createContext({document:{querySelector:selector=>elements[selector.slice(1)],querySelectorAll:()=>[elements['materials-save'],elements['materials-dialog'].cancel,elements['materials-delete-dialog'].cancel],createElement:()=>new Element()},window:{},Option:function(text,value){this.text=text;this.value=value;},fetch,TypeError,Error,Date,JSON,Set});
 vm.runInContext(await readFile(new URL('../materials.js',import.meta.url),'utf8'),context);
 await new Promise(resolve=>setImmediate(resolve));
 assert.equal(elements['materials-dialog'].open,false);assert.equal(requests.length,1);
 elements['materials-add'].listeners.click();assert.equal(elements['materials-dialog'].open,true);assert.equal(form.elements.file.required,true);
 elements['materials-dialog'].cancel.listeners.click();assert.equal(elements['materials-dialog'].open,false);
 const row=elements['materials-list'].children[0];const actions=row.children[1];actions.children[1].listeners.click();
 assert.equal(elements['materials-dialog-title'].textContent,'수업 자료 수정');assert.equal(form.elements.title.value,item.title);assert.equal(form.elements.file.required,false);
 form.elements.title.value='수정 제목';form.elements.password.value='test-password';
 await form.listeners.submit({preventDefault(){}});
 const patch=requests.find(request=>request.method==='PATCH');assert.ok(patch);assert.equal(JSON.parse(patch.body).id,item.id);assert.equal(JSON.parse(patch.body).title,'수정 제목');assert.equal(JSON.parse(patch.body).pathname,undefined);
 assert.equal(elements['materials-dialog'].open,false);assert.equal(form.elements.password.value,'');
 elements['materials-list'].children[0].children[1].children[2].listeners.click();assert.equal(elements['materials-delete-dialog'].open,true);assert.ok(!requests.some(request=>request.method==='DELETE'));
 elements['materials-delete-dialog'].cancel.listeners.click();assert.ok(!requests.some(request=>request.method==='DELETE'));
 elements['materials-list'].children[0].children[1].children[2].listeners.click();deletion.elements.password.value='test-password';
 await deletion.listeners.submit({preventDefault(){}});
 assert.ok(requests.some(request=>request.method==='DELETE'));assert.equal(elements['materials-list'].children.length,0);assert.equal(elements['materials-delete-dialog'].open,false);
});
