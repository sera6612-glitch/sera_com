import { upload, uploadPresigned } from '@vercel/blob/client';

window.uploadMaterialToCloud = async function(file,metadata,password,onProgress) {
  // The Blob SDK hides token endpoint error responses. Check our prerequisites
  // first so the teacher sees the actual setup or password error.
  const check = await fetch('/api/materials-upload',{
    method:'POST', headers:{'Content-Type':'application/json',Authorization:`Bearer ${password}`},
    body:JSON.stringify({type:'materials.check-upload',metadata}),
  });
  const configuration=await window.readMaterialsResponse(check);
  const uploadFile=configuration.uploadMethod==='presigned'?uploadPresigned:upload;
  // Keep signed-token scopes ASCII; some SDK versions decode base64 JSON with
  // atob(), which otherwise changes Korean filenames into different characters.
  const pathname = `materials/files/${crypto.randomUUID()}/${encodeURIComponent(file.name)}`;
  let blob;
  try {
    blob = await uploadFile(pathname,file,{
      access:'public', contentType:'application/octet-stream',
      handleUploadUrl:'/api/materials-upload',
      headers:{Authorization:`Bearer ${password}`},
      clientPayload:JSON.stringify(metadata),
      onUploadProgress:event=>onProgress(Math.round(event.percentage)),
    });
  } catch {
    throw Error('업로드하지 못했습니다. 관리자 비밀번호와 Vercel 저장소 연결을 확인해 주세요.');
  }
  // Register immediately as well as in the signed callback, so a slow webhook
  // does not prevent the teacher from seeing the uploaded file.
  const response = await fetch('/api/materials',{
    method:metadata.replacementFor?'PATCH':'POST', headers:{'Content-Type':'application/json',Authorization:`Bearer ${password}`},
    body:JSON.stringify({...metadata,id:metadata.replacementFor,pathname:blob.pathname}),
  });
  return await window.readMaterialsResponse(response);
};
