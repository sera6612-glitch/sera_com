import { handleUpload } from '@vercel/blob/client';
import { maximumSize, readBody, registerMaterial, reply, reportError, requireAdmin, requireStorage, validateMetadata, validatePath } from '../lib/materials-cloud.mjs';

export default async function handler(req,res) {
  if (req.method !== 'POST') return reply(res,405,{error:'지원하지 않는 요청입니다.'});
  try {
    requireStorage();
    const body = await readBody(req);
    if (body.type === 'materials.check-upload') {
      requireAdmin(req);
      validateMetadata(body.metadata);
      return reply(res,200,{ready:true});
    }
    const result = await handleUpload({
      request:req, body,
      onBeforeGenerateToken:async (pathname,clientPayload) => {
        requireAdmin(req);
        const metadata = validateMetadata(JSON.parse(clientPayload || '{}'));
        validatePath(pathname,metadata.filename);
        return {
          allowedContentTypes:['application/octet-stream'], maximumSizeInBytes:maximumSize,
          addRandomSuffix:false, allowOverwrite:false, validUntil:Date.now()+10*60*1000,
          tokenPayload:JSON.stringify(metadata),
        };
      },
      // The SDK verifies the callback signature; it does not use an admin password.
      onUploadCompleted:async ({blob,tokenPayload}) => {
        await registerMaterial(blob.pathname,JSON.parse(tokenPayload || '{}'));
      },
    });
    reply(res,200,result);
  } catch(error) { reportError(res,error); }
}
