import { handleUpload, handleUploadPresigned } from '@vercel/blob/client';
import { issueSignedToken } from '@vercel/blob';
import { maximumSize, readBody, registerMaterial, reply, reportError, requireAdmin, requireStorage, uploadMetadata, validatePath } from '../lib/materials-cloud.mjs';

export default async function handler(req,res) {
  if (req.method !== 'POST') return reply(res,405,{error:'지원하지 않는 요청입니다.'});
  try {
    requireStorage();
    const body = await readBody(req);
    if (body.type === 'materials.check-upload') {
      requireAdmin(req);
      uploadMetadata(body.metadata);
      if (!process.env.BLOB_WEBHOOK_PUBLIC_KEY && !process.env.BLOB_READ_WRITE_TOKEN) {
        throw Object.assign(new Error('저장소의 BLOB_WEBHOOK_PUBLIC_KEY 연결 설정이 누락됐습니다.'),{status:503});
      }
      return reply(res,200,{ready:true,uploadMethod:process.env.BLOB_WEBHOOK_PUBLIC_KEY?'presigned':'legacy'});
    }
    if (body.type === 'blob.generate-presigned-url' || (body.type === 'blob.upload-completed' && process.env.BLOB_WEBHOOK_PUBLIC_KEY)) {
      const result = await handleUploadPresigned({
        request:req, body,
        getSignedToken:async (pathname,clientPayload) => {
          requireAdmin(req);
          const metadata=uploadMetadata(JSON.parse(clientPayload || '{}'));
          validatePath(pathname,metadata.filename);
          const restrictions={
            allowedContentTypes:['application/octet-stream'], maximumSizeInBytes:maximumSize,
            validUntil:Date.now()+10*60*1000,
          };
          const token=await issueSignedToken({pathname,operations:['put'],...restrictions});
          return {token,urlOptions:{...restrictions,addRandomSuffix:false,allowOverwrite:false,tokenPayload:JSON.stringify(metadata)}};
        },
        onUploadCompleted:async ({blob,tokenPayload}) => {
          const metadata=uploadMetadata(JSON.parse(tokenPayload || '{}'));
          if(!metadata.replacementFor)await registerMaterial(blob.pathname,metadata);
        },
      });
      return reply(res,200,result);
    }
    if (!process.env.BLOB_READ_WRITE_TOKEN) {
      throw Object.assign(new Error('새 업로드 기능이 반영되었습니다. 홈페이지를 새로고침한 후 다시 시도해 주세요.'),{status:409});
    }
    const result = await handleUpload({
      request:req, body,
      onBeforeGenerateToken:async (pathname,clientPayload) => {
        requireAdmin(req);
        const metadata = uploadMetadata(JSON.parse(clientPayload || '{}'));
        validatePath(pathname,metadata.filename);
        return {
          allowedContentTypes:['application/octet-stream'], maximumSizeInBytes:maximumSize,
          addRandomSuffix:false, allowOverwrite:false, validUntil:Date.now()+10*60*1000,
          tokenPayload:JSON.stringify(metadata),
        };
      },
      // The SDK verifies the callback signature; it does not use an admin password.
      onUploadCompleted:async ({blob,tokenPayload}) => {
        const metadata=uploadMetadata(JSON.parse(tokenPayload || '{}'));
        if(!metadata.replacementFor)await registerMaterial(blob.pathname,metadata);
      },
    });
    reply(res,200,result);
  } catch(error) { reportError(res,error); }
}
