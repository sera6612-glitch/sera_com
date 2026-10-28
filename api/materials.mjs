import { listMaterials, readBody, registerMaterial, updateMaterial, deleteMaterial, reply, reportError, requireAdmin, requireStorage } from '../lib/materials-cloud.mjs';

export default async function handler(req,res) {
  try {
    requireStorage();
    if (req.method === 'GET') return reply(res,200,await listMaterials());
    if (req.method === 'POST') {
      requireAdmin(req);
      const body = await readBody(req);
      return reply(res,201,await registerMaterial(body.pathname, body));
    }
    if(req.method==='PATCH' || req.method==='DELETE') {
      requireAdmin(req);
      const body=await readBody(req);
      if(req.method==='PATCH')return reply(res,200,await updateMaterial(body));
      await deleteMaterial(body.id);
      return reply(res,200,{deleted:true,id:body.id});
    }
    reply(res,405,{error:'지원하지 않는 요청입니다.'});
  } catch(error) { reportError(res,error); }
}
