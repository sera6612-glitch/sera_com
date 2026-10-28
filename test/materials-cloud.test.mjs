import test from 'node:test';
import assert from 'node:assert/strict';
import { getPayloadFromClientToken } from '@vercel/blob/client';
import { maximumSize, validateMetadata, validatePath } from '../lib/materials-cloud.mjs';
import uploadHandler from '../api/materials-upload.mjs';
import materialsHandler from '../api/materials.mjs';

const pathname='materials/files/67ad135c-80ca-4c6b-824e-01bc0b17feef/실습.csv';
const metadata={title:'실습 데이터',category:'파이썬',filename:'실습.csv'};
async function invoke(handler,body,authorization) {
  const req={method:'POST',url:'/api/materials-upload',headers:{host:'sera.example',authorization},body};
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
  assert.match(result.data.error,/Vercel/);
  assert.match(result.data.error,/BLOB_READ_WRITE_TOKEN/);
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
