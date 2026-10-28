import { listMaterials, readBody, registerMaterial, reply, reportError, requireAdmin, requireStorage } from '../lib/materials-cloud.mjs';

export default async function handler(req,res) {
  try {
    requireStorage();
    if (req.method === 'GET') return reply(res,200,await listMaterials());
    if (req.method === 'POST') {
      requireAdmin(req);
      const body = await readBody(req);
      return reply(res,201,await registerMaterial(body.pathname, body));
    }
    reply(res,405,{error:'지원하지 않는 요청입니다.'});
  } catch(error) { reportError(res,error); }
}
