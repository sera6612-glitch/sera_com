import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

test('local materials can be added, edited, replaced, and deleted only by an administrator',async()=>{
 const directory=await mkdtemp(path.join(tmpdir(),'sera-crud-'));
 const previousDirectory=process.env.MATERIALS_DIR;
 const previousPassword=process.env.MATERIALS_ADMIN_PASSWORD;
 process.env.MATERIALS_DIR=directory;process.env.MATERIALS_ADMIN_PASSWORD='test-password';
 const {materials}=await import('../materials-server.mjs?crud-test');
 async function call(method,body='',headers={},route='/api/materials'){
  const payload=typeof body==='string'?body:JSON.stringify(body);
  const req={method,headers,async *[Symbol.asyncIterator](){yield Buffer.from(payload);}};
  const res={writeHead(status,headers){this.status=status;this.headers=headers;},end(data){this.body=data;}};
  await materials(req,res,new URL(route,'http://localhost'));
  if(res.headers['Content-Type'].startsWith('application/json'))res.data=JSON.parse(res.body);
  return res;
 }
 try{
  const auth={authorization:'Bearer test-password'};
  const headers={...auth,'content-type':'application/octet-stream','x-file-name':encodeURIComponent('원본.csv'),'x-material-title':encodeURIComponent('첫 수업'),'x-material-category':encodeURIComponent('파이썬')};
  const added=await call('POST','x,y\n1,2',headers);assert.equal(added.status,201);const id=added.data.id;
  for(const method of ['PATCH','PUT','DELETE'])assert.equal((await call(method,{id})).status,401);
  const updated=await call('PATCH',{id,title:'바꾼 제목',category:'엑셀'},auth);assert.equal(updated.status,200);assert.equal(updated.data.title,'바꾼 제목');assert.equal(updated.data.filename,'원본.csv');
  assert.equal((await call('GET','',{},`/api/materials/${id}/download`)).body.toString(),'x,y\n1,2');
  headers['x-material-id']=id;headers['x-file-name']=encodeURIComponent('교체.csv');
  const replaced=await call('PUT','replacement bytes',headers);assert.equal(replaced.status,200);assert.equal(replaced.data.id,id);assert.equal(replaced.data.filename,'교체.csv');
  assert.equal((await call('GET','',{},`/api/materials/${id}/download`)).body.toString(),'replacement bytes');
  assert.equal((await call('GET')).data.length,1);
  assert.equal((await call('PATCH',{id:'../bad',title:'bad',category:'bad'},auth)).status,400);
  assert.equal((await call('DELETE',{id},auth)).status,200);
  assert.deepEqual((await call('GET')).data,[]);
  assert.equal((await call('GET','',{},`/api/materials/${id}/download`)).status,404);
 }finally{
  if(previousDirectory===undefined)delete process.env.MATERIALS_DIR;else process.env.MATERIALS_DIR=previousDirectory;
  if(previousPassword===undefined)delete process.env.MATERIALS_ADMIN_PASSWORD;else process.env.MATERIALS_ADMIN_PASSWORD=previousPassword;
  await rm(directory,{recursive:true,force:true});
 }
});
