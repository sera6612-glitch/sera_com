import test from 'node:test';
import assert from 'node:assert/strict';
import { getPayloadFromClientToken } from '@vercel/blob/client';
import { MockAgent, getGlobalDispatcher, setGlobalDispatcher } from 'undici';
import { maximumSize, validateMetadata, validatePath } from '../lib/materials-cloud.mjs';
import uploadHandler from '../api/materials-upload.mjs';
import materialsHandler from '../api/materials.mjs';

const pathname='materials/files/67ad135c-80ca-4c6b-824e-01bc0b17feef/실습.csv';
const metadata={title:'실습 데이터',category:'파이썬',filename:'실습.csv'};
async function invoke(handler,body,authorization,method='POST') {
  const req={method,url:'/api/materials-upload',headers:{host:'sera.example',authorization},body};
  const res={writeHead(status,headers){this.status=status;this.headers=headers;},end(value){this.data=JSON.parse(value);}};
  await handler(req,res);
  return res;
}
test('reject executable filenames and paths outside the material directory',()=>{
  assert.equal(validateMetadata(metadata).filename,'실습.csv');
  for(const filename of ['bad.html','bad.exe','../실습.csv','folder/실습.csv']) assert.throws(()=>validateMetadata({...metadata,filename}));
  assert.throws(()=>validatePath('materials/records/anything',metadata.filename));
  assert.throws(()=>validatePath(pathname,'other.csv'));
});
test('upload tokens require admin authentication and enforce the file and size restrictions',async()=>{
  process.env.BLOB_READ_WRITE_TOKEN='vercel_blob_rw_teststore_testsecret';
  process.env.MATERIALS_ADMIN_PASSWORD='test-password';
  process.env.VERCEL_BLOB_CALLBACK_URL='https://sera.example';
  const body={type:'blob.generate-client-token',payload:{pathname,clientPayload:JSON.stringify(metadata),multipart:false}};
  assert.equal((await invoke(uploadHandler,body)).status,401);
  assert.equal((await invoke(uploadHandler,body,'Bearer wrong')).status,401);
  const valid=await invoke(uploadHandler,body,'Bearer test-password');
  assert.equal(valid.status,200);
  const payload=getPayloadFromClientToken(valid.data.clientToken);
  assert.equal(payload.pathname,pathname);
  assert.equal(payload.maximumSizeInBytes,maximumSize);
  assert.deepEqual(payload.allowedContentTypes,['application/octet-stream']);
  assert.equal(payload.allowOverwrite,false);
  assert.equal(payload.addRandomSuffix,false);
  assert.ok(payload.validUntil<=Date.now()+10*60*1000);
  assert.deepEqual(JSON.parse(payload.onUploadCompleted.tokenPayload),metadata);
  assert.ok(!JSON.stringify(payload).includes('test-password'));
  const invalid={...body,payload:{...body.payload,pathname:'index.html'}};
  assert.equal((await invoke(uploadHandler,invalid,'Bearer test-password')).status,400);
});
test('forged upload callbacks and unauthenticated registration cannot publish files',async()=>{
  const forged={type:'blob.upload-completed',payload:{blob:{pathname},tokenPayload:JSON.stringify(metadata)}};
  assert.equal((await invoke(uploadHandler,forged)).status,500);
  assert.equal((await invoke(materialsHandler,{...metadata,pathname})).status,401);
});
test('missing cloud storage returns a readable setup error',async()=>{
  delete process.env.BLOB_READ_WRITE_TOKEN;
  const result=await invoke(materialsHandler,{});
  assert.equal(result.status,503);
  assert.match(result.data.error,/Blob/);
});
test('upload preflight distinguishes missing storage, missing password, and wrong password',async()=>{
  const body={type:'materials.check-upload',metadata};
  delete process.env.BLOB_READ_WRITE_TOKEN;
  assert.equal((await invoke(uploadHandler,body)).status,503);
  process.env.BLOB_READ_WRITE_TOKEN='vercel_blob_rw_teststore_testsecret';
  delete process.env.MATERIALS_ADMIN_PASSWORD;
  const missingPassword=await invoke(uploadHandler,body);
  assert.equal(missingPassword.status,503);
  assert.match(missingPassword.data.error,/비밀번호/);
  process.env.MATERIALS_ADMIN_PASSWORD='test-password';
  assert.equal((await invoke(uploadHandler,body,'Bearer wrong')).status,401);
  assert.equal((await invoke(uploadHandler,body,'Bearer test-password')).status,200);
  assert.equal((await invoke(uploadHandler,{...body,metadata:{...metadata,filename:'bad.exe'}},'Bearer test-password')).status,400);
});
test('OIDC-only project can list materials and authorize a restricted upload without a read-write token',async()=>{
  const signedPath=pathname.replace(metadata.filename,encodeURIComponent(metadata.filename));
  const dispatcher=getGlobalDispatcher();
  const agent=new MockAgent();
  agent.disableNetConnect();
  setGlobalDispatcher(agent);
  const original={...process.env};
  try {
    delete process.env.BLOB_READ_WRITE_TOKEN;
    process.env.BLOB_STORE_ID='store_teststore';
    process.env.VERCEL_OIDC_TOKEN=`test.${Buffer.from(JSON.stringify({exp:Math.floor(Date.now()/1000)+3600})).toString('base64url')}.test`;
    process.env.BLOB_WEBHOOK_PUBLIC_KEY='test-public-key';
    process.env.MATERIALS_ADMIN_PASSWORD='test-password';
    const control=agent.get('https://vercel.com');
    control.intercept({path:/^\/api\/blob\?/,method:'GET'}).reply(200,{blobs:[],hasMore:false});
    const listing=await invoke(materialsHandler,undefined,undefined,'GET');
    assert.equal(listing.status,200);
    assert.deepEqual(listing.data,[]);
    assert.equal(listing.headers['X-Materials-Version'],'oidc-v2');
    const preflight=await invoke(uploadHandler,{type:'materials.check-upload',metadata},'Bearer test-password');
    assert.equal(preflight.status,200);
    assert.equal(preflight.data.uploadMethod,'presigned');
    const body={type:'blob.generate-presigned-url',payload:{pathname:signedPath,clientPayload:JSON.stringify(metadata),multipart:false}};
    assert.equal((await invoke(uploadHandler,body,'Bearer wrong')).status,401);
    const validUntil=Date.now()+10*60*1000;
    const delegation={pathname:signedPath,operations:['put'],validUntil,maximumSizeInBytes:maximumSize,allowedContentTypes:['application/octet-stream']};
    let requested;
    control.intercept({path:'/api/blob/signed-token',method:'POST'}).reply(options=>{
      requested=JSON.parse(options.body);
      assert.ok(JSON.stringify(options.headers).includes(process.env.VERCEL_OIDC_TOKEN));
      return {statusCode:200,data:{delegationToken:Buffer.from(JSON.stringify({...delegation,validUntil:requested.validUntil})).toString('base64url')+'.test',clientSigningToken:Buffer.alloc(32,1).toString('base64url'),validUntil:requested.validUntil}};
    });
    const result=await invoke(uploadHandler,body,'Bearer test-password');
    assert.equal(result.status,200,JSON.stringify(result.data));
    assert.deepEqual(requested.operations,['put']);
    assert.equal(requested.pathname,signedPath);
    assert.equal(requested.maximumSizeInBytes,maximumSize);
    assert.deepEqual(requested.allowedContentTypes,['application/octet-stream']);
    assert.equal(result.data.type,'blob.generate-presigned-url');
    const signed=result.data.presignedUrlPayload;
    assert.ok(signed.signature);
    assert.ok(!JSON.stringify(signed).includes(process.env.VERCEL_OIDC_TOKEN));
    const forged={type:'blob.upload-completed',payload:{blob:{pathname},tokenPayload:JSON.stringify(metadata)}};
    assert.equal((await invoke(uploadHandler,forged)).status,500);
    agent.assertNoPendingInterceptors();
  } finally {
    for(const name of ['BLOB_READ_WRITE_TOKEN','BLOB_STORE_ID','VERCEL_OIDC_TOKEN','BLOB_WEBHOOK_PUBLIC_KEY','MATERIALS_ADMIN_PASSWORD']) {
      if(original[name]===undefined)delete process.env[name];else process.env[name]=original[name];
    }
    setGlobalDispatcher(dispatcher);
    await agent.close();
  }
});

test('cloud edit, file replacement and deletion preserve IDs and block delayed registration from restoring old data',async()=>{
 const original={...process.env};const originalFetch=globalThis.fetch;
 const dispatcher=getGlobalDispatcher();const agent=new MockAgent();agent.disableNetConnect();setGlobalDispatcher(agent);
 const records=new Map();const files=new Map();const removed=[];
 const id='67ad135c-80ca-4c6b-824e-01bc0b17feef';
 const replacementId='a23d135c-80ca-4c6b-824e-01bc0b17feef';
 const firstPath=`materials/files/${id}/data.csv`;
 const nextPath=`materials/files/${replacementId}/replacement.csv`;
 const metaPath=`materials/records/${id}.json`;
 function blobInfo(pathname,size=20){return {pathname,size,url:`https://teststore.public.blob.vercel-storage.com/${pathname}`,downloadUrl:`https://teststore.public.blob.vercel-storage.com/${pathname}?download=1`,uploadedAt:'2026-10-28T01:00:00.000Z',contentType:'application/octet-stream'};}
 files.set(firstPath,blobInfo(firstPath));files.set(nextPath,blobInfo(nextPath));
 try{
  process.env.BLOB_READ_WRITE_TOKEN='vercel_blob_rw_teststore_testsecret';delete process.env.BLOB_STORE_ID;delete process.env.VERCEL_OIDC_TOKEN;
  process.env.MATERIALS_ADMIN_PASSWORD='test-password';
  const control=agent.get('https://vercel.com');
  control.intercept({path:/^\/api\/blob\?/,method:'GET'}).reply(options=>{
   const query=new URL('https://vercel.com'+options.path).searchParams;
   if(query.has('url')){
    const location=query.get('url');const info=files.get(location) || (records.has(location)?blobInfo(location):null);
    return info?{statusCode:200,data:info}:{statusCode:404,data:{error:{code:'not_found',message:'not found'}}};
   }
   return {statusCode:200,data:{blobs:[...records.keys()].map(key=>blobInfo(key)),hasMore:false}};
  }).persist();
  control.intercept({path:/^\/api\/blob\/\?pathname=/,method:'PUT'}).reply(options=>{
   const key=new URL('https://vercel.com'+options.path).searchParams.get('pathname');
   const headers=options.headers;
   if(records.has(key) && headers['x-allow-overwrite']!=='1')return {statusCode:400,data:{error:{code:'bad_request',message:'Blob already exists'}}};
   records.set(key,JSON.parse(options.body));return {statusCode:200,data:blobInfo(key)};
  }).persist();
  control.intercept({path:'/api/blob/delete',method:'POST'}).reply(options=>{
   for(const location of JSON.parse(options.body).urls){removed.push(location);files.delete(location);}
   return {statusCode:200,data:{}};
  }).persist();
  globalThis.fetch=async url=>{
   const key=new URL(url).pathname.slice(1);return new Response(JSON.stringify(records.get(key)),{status:records.has(key)?200:404,headers:{'Content-Type':'application/json'}});
  };
  const auth='Bearer test-password';
  const first={pathname:firstPath,title:'수업 1',category:'파이썬',filename:'data.csv'};
  assert.equal((await invoke(materialsHandler,first,auth)).status,201);
  assert.equal((await invoke(materialsHandler,{id,title:'수정한 수업',category:'엑셀'},undefined,'PATCH')).status,401);
  const edit=await invoke(materialsHandler,{id,title:'수정한 수업',category:'엑셀'},auth,'PATCH');assert.equal(edit.status,200,JSON.stringify(edit.data));
  assert.equal(edit.data.filename,'data.csv');assert.equal(edit.data.id,id);
  assert.equal((await invoke(materialsHandler,first,auth)).data.title,'수정한 수업');
  const replace=await invoke(materialsHandler,{id,title:'교체한 수업',category:'엑셀',pathname:nextPath,filename:'replacement.csv'},auth,'PATCH');
  assert.equal(replace.status,200,JSON.stringify(replace.data));assert.equal(replace.data.id,id);assert.equal(replace.data.filename,'replacement.csv');assert.ok(removed.includes(firstPath));
  assert.equal((await invoke(materialsHandler,{id},undefined,'DELETE')).status,401);
  assert.equal((await invoke(materialsHandler,{id},auth,'DELETE')).status,200);assert.ok(removed.includes(nextPath));assert.equal(records.get(metaPath).deleted,true);
  assert.deepEqual((await invoke(materialsHandler,undefined,undefined,'GET')).data,[]);
  // Simulate an old upload finishing after deletion. Its tombstone must win.
  files.set(firstPath,blobInfo(firstPath));
  assert.equal((await invoke(materialsHandler,first,auth)).status,410);assert.equal(records.get(metaPath).deleted,true);
  assert.equal((await invoke(materialsHandler,{id:'../bad'},auth,'DELETE')).status,400);
 }finally{
  globalThis.fetch=originalFetch;setGlobalDispatcher(dispatcher);await agent.close();
  for(const name of ['BLOB_READ_WRITE_TOKEN','BLOB_STORE_ID','VERCEL_OIDC_TOKEN','MATERIALS_ADMIN_PASSWORD'])if(original[name]===undefined)delete process.env[name];else process.env[name]=original[name];
 }
});
