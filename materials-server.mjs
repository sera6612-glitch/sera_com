import fs from 'node:fs/promises';
import path from 'node:path';
import { randomUUID, timingSafeEqual } from 'node:crypto';
const storage = path.resolve(process.env.MATERIALS_DIR || 'data/materials');
const limit = 20 * 1024 * 1024;
const extensions = new Set(['.pdf','.xlsx','.xls','.csv','.tsv','.docx','.doc','.pptx','.ppt','.hwp','.hwpx','.txt','.zip','.py','.ipynb','.json','.png','.jpg','.jpeg']);
function reply(res, status, data) { res.writeHead(status, {'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}); res.end(JSON.stringify(data)); }
async function entries() { await fs.mkdir(storage,{recursive:true}); const names = await fs.readdir(storage); const result = await Promise.all(names.filter(n=>n.endsWith('.meta.json')).map(async n=>JSON.parse(await fs.readFile(path.join(storage,n),'utf8')))); return result.sort((a,b)=>b.created.localeCompare(a.created)); }
function authorized(req) { const expected=process.env.MATERIALS_ADMIN_PASSWORD; const supplied=(req.headers.authorization || '').replace(/^Bearer /,''); if(!expected || !supplied) return false; const a=Buffer.from(expected), b=Buffer.from(supplied); return a.length===b.length && timingSafeEqual(a,b); }
export async function materials(req,res,url) {
 try {
 if(url.pathname==='/api/materials' && req.method==='GET') { reply(res,200,await entries()); return; }
 const match=url.pathname.match(/^\/api\/materials\/([0-9a-f-]{36})\/download$/);
 if(match && req.method==='GET') { const item=JSON.parse(await fs.readFile(path.join(storage,match[1]+'.meta.json'),'utf8')); const bytes=await fs.readFile(path.join(storage,match[1]+'.bin')); res.writeHead(200,{'Content-Type':'application/octet-stream','Content-Disposition':`attachment; filename="download${path.extname(item.filename)}"; filename*=UTF-8''${encodeURIComponent(item.filename)}`,'Content-Length':bytes.length,'X-Content-Type-Options':'nosniff'}); res.end(bytes); return; }
 if(url.pathname==='/api/materials' && req.method==='POST') {
 if(!process.env.MATERIALS_ADMIN_PASSWORD) { reply(res,503,{error:'관리자 비밀번호가 설정되지 않았습니다. 운영자에게 문의해 주세요.'}); return; }
 if(!authorized(req)) { reply(res,401,{error:'관리자 비밀번호를 확인해 주세요.'}); return; }
 if(req.headers['content-type']!=='application/octet-stream') { reply(res,415,{error:'지원하지 않는 요청입니다.'}); return; }
 const filename=decodeURIComponent(req.headers['x-file-name'] || '');
 const title=decodeURIComponent(req.headers['x-material-title'] || '').trim();
 const category=decodeURIComponent(req.headers['x-material-category'] || '').trim();
 if(!title || title.length>120 || !category || category.length>40 || filename.length>180 || /[\x00-\x1f\\/]/.test(filename) || !extensions.has(path.extname(filename).toLowerCase())) { reply(res,400,{error:'제목, 교육과정, 파일 형식을 확인해 주세요.'}); return; }
 const chunks=[]; let size=0;
 for await (const chunk of req) { size+=chunk.length; if(size>limit) { reply(res,413,{error:'파일은 20MB까지 업로드할 수 있습니다.'}); return; } chunks.push(chunk); }
 if(!size) { reply(res,400,{error:'빈 파일은 등록할 수 없습니다.'}); return; }
 await fs.mkdir(storage,{recursive:true});
 const item={id:randomUUID(),title,category,filename,size,created:new Date().toISOString()};
 await fs.writeFile(path.join(storage,item.id+'.bin'),Buffer.concat(chunks),{flag:'wx'});
 await fs.writeFile(path.join(storage,item.id+'.meta.json'),JSON.stringify(item),{flag:'wx'});
 reply(res,201,item); return;
 }
 reply(res,404,{error:'자료를 찾을 수 없습니다.'});
 } catch(error) { reply(res,error.code==='ENOENT'?404:500,{error:error.code==='ENOENT'?'자료를 찾을 수 없습니다.':'처리하지 못했습니다. 잠시 후 다시 시도해 주세요.'}); }
}
