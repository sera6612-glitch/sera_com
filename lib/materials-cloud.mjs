import { timingSafeEqual } from 'node:crypto';
import { head, list, put, del, BlobNotFoundError } from '@vercel/blob';

export const maximumSize = 20 * 1024 * 1024;
const extensions = new Set(['pdf','xlsx','xls','csv','tsv','docx','doc','pptx','ppt','hwp','hwpx','txt','zip','py','ipynb','json','png','jpg','jpeg']);
export function reply(res, status, data) {
  res.writeHead(status, {'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','X-Materials-Version':'oidc-v2'});
  res.end(JSON.stringify(data));
}
export function requireStorage() {
  const oidc = process.env.BLOB_STORE_ID?.trim() && (process.env.VERCEL_OIDC_TOKEN?.trim() || process.env.VERCEL === '1');
  if (!oidc && !process.env.BLOB_READ_WRITE_TOKEN?.trim()) throw Object.assign(new Error('이 배포에서 Blob 저장소 연결을 찾지 못했습니다. 홈페이지 프로젝트의 Production 저장소 연결을 확인해 주세요.'), {status:503});
}
export function requireAdmin(req) {
  const expected = process.env.MATERIALS_ADMIN_PASSWORD;
  if (!expected) throw Object.assign(new Error('Vercel에 관리자 비밀번호를 설정하고 다시 배포해 주세요.'), {status:503});
  const supplied = (req.headers.authorization || '').replace(/^Bearer /,'');
  const a = Buffer.from(expected), b = Buffer.from(supplied);
  if (!b.length || a.length !== b.length || !timingSafeEqual(a,b)) throw Object.assign(new Error('관리자 비밀번호를 확인해 주세요.'), {status:401});
}
export function validateMetadata(data) {
  const { title, category, filename } = data || {};
  if (typeof title !== 'string' || !title.trim() || title.length > 120 || typeof category !== 'string' || !category.trim() || category.length > 40 || typeof filename !== 'string' || !filename || filename.length > 180 || /[\x00-\x1f\x7f\\/]/.test(filename) || !extensions.has(filename.split('.').pop().toLowerCase())) {
    throw Object.assign(new Error('자료 제목, 교육과정, 파일 형식을 확인해 주세요.'), {status:400});
  }
  return {title:title.trim(), category:category.trim(), filename};
}
export function validatePath(pathname, filename) {
  const match = typeof pathname === 'string' && pathname.match(/^materials\/files\/([0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12})\/([^/]+)$/);
  if (!match || (match[2] !== filename && match[2] !== encodeURIComponent(filename))) throw Object.assign(new Error('업로드 경로가 올바르지 않습니다.'), {status:400});
  return match[1];
}
export function validateId(id) {
  if (typeof id!=='string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(id)) throw Object.assign(new Error('자료 번호가 올바르지 않습니다.'),{status:400});
  return id;
}
export function uploadMetadata(data) {
  const clean=validateMetadata(data);
  return data?.replacementFor ? {...clean,replacementFor:validateId(data.replacementFor)} : clean;
}
async function readRecord(id) {
  validateId(id);
  try {
    const record=await head(`materials/records/${id}.json`);
    const response=await fetch(record.url,{cache:'no-store'});
    if(!response.ok)throw new Error('Record unavailable');
    return await response.json();
  } catch(error) {
    if(error instanceof BlobNotFoundError)throw Object.assign(new Error('자료를 찾을 수 없습니다.'),{status:404});
    throw error;
  }
}
async function saveRecord(item,allowOverwrite=true) {
  await put(`materials/records/${item.id}.json`,JSON.stringify(item),{access:'public',contentType:'application/json',addRandomSuffix:false,allowOverwrite,cacheControlMaxAge:60});
}
function fileLocation(item) {
  if(item.pathname)return item.pathname;
  const url=new URL(item.downloadUrl);
  if(!/^[a-z0-9-]+\.public\.blob\.vercel-storage\.com$/i.test(url.hostname) || !url.pathname.startsWith('/materials/files/'))throw new Error('Invalid file location');
  url.search='';
  return url.href;
}
export async function updateMaterial(data) {
  const current=await readRecord(data.id);
  if(current.deleted)throw Object.assign(new Error('삭제된 자료입니다.'),{status:404});
  const clean=validateMetadata({...data,filename:current.filename});
  let next={...current,title:clean.title,category:clean.category,updated:new Date().toISOString()};
  if(data.pathname) {
    const replacement=validateMetadata(data);
    validatePath(data.pathname,replacement.filename);
    const blob=await head(data.pathname);
    if(!blob.size || blob.size>maximumSize)throw Object.assign(new Error('내용이 있는 20MB 이하 파일만 등록할 수 있습니다.'),{status:400});
    next={...next,filename:replacement.filename,size:blob.size,pathname:blob.pathname,downloadUrl:blob.downloadUrl};
  }
  await saveRecord(next);
  if(data.pathname && fileLocation(current)!==fileLocation(next))await del(fileLocation(current));
  return next;
}
export async function deleteMaterial(id) {
  const current=await readRecord(id);
  // Keep a small tombstone so a delayed upload callback cannot restore a deletion.
  await saveRecord({id:current.id,pathname:current.pathname,downloadUrl:current.downloadUrl,deleted:true,updated:new Date().toISOString()});
  await del(fileLocation(current));
}
export async function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') return JSON.parse(req.body);
  let text = '';
  for await (const chunk of req) {
    text += chunk.toString();
    if (Buffer.byteLength(text) > 16384) throw Object.assign(new Error('요청이 너무 큽니다.'), {status:413});
  }
  return JSON.parse(text);
}
export async function registerMaterial(pathname, metadata) {
  const clean = validateMetadata(metadata);
  const id = validatePath(pathname, clean.filename);
  // Resolve by pathname in our own store; never fetch a client-supplied URL.
  const blob = await head(pathname);
  if (!blob.size || blob.size > maximumSize) throw Object.assign(new Error('내용이 있는 20MB 이하 파일만 등록할 수 있습니다.'), {status:400});
  const item = {id, ...clean, pathname:blob.pathname,size:blob.size, created:new Date(blob.uploadedAt).toISOString(), downloadUrl:blob.downloadUrl};
  // Both the browser and webhook register an upload. Never overwrite later edits.
  try { await saveRecord(item,false); } catch(error) {
    let existing;
    try { existing=await readRecord(id); } catch { throw error; }
    if(existing.deleted)throw Object.assign(new Error('삭제된 자료입니다.'),{status:410});
    return existing;
  }
  return item;
}
export async function listMaterials() {
  const records = [];
  let cursor;
  do {
    const page = await list({prefix:'materials/records/', limit:1000, cursor});
    for (let offset=0; offset<page.blobs.length; offset+=10) {
      const batch = await Promise.all(page.blobs.slice(offset,offset+10).map(async blob => {
        const response = await fetch(blob.url, {cache:'no-store'});
        if (!response.ok) throw new Error('Could not read material record');
        return response.json();
      }));
      records.push(...batch);
    }
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);
  return records.filter(item=>!item.deleted).sort((a,b)=>b.created.localeCompare(a.created));
}
export function reportError(res,error) {
  reply(res, error.status || 500, {error:error.status ? error.message : '자료 저장소에 연결하지 못했습니다. Vercel의 Blob 연결과 Public 설정을 확인해 주세요.'});
}
