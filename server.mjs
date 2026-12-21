import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { materials } from './materials-server.mjs';
import blogNews from './api/blog-news.mjs';
import blogStories from './api/blog-stories.mjs';
const root=process.cwd();
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.txt':'text/plain; charset=utf-8','.xml':'application/xml; charset=utf-8'};
http.createServer(async(req,res)=>{try{
 const url=new URL(req.url,'http://localhost');
 if(url.pathname==='/api/blog-news')return await blogNews(req,res);
 if(url.pathname==='/api/blog-stories')return await blogStories(req,res);
 if(url.pathname.startsWith('/api/materials')) return await materials(req,res,url);
 const pathname=decodeURIComponent(url.pathname);
 if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);return res.end();}
 const allowed=pathname==='/' || ['/index.html','/styles.css','/friendly.css','/smooth-scroll.js','/materials.js','/blog-news.js','/robots.txt','/sitemap.xml','/naver10a30ca28befd8774d1ddaa6988805bd.html','/google643b74a032a8eac1.html'].includes(pathname) || pathname.startsWith('/assets/');
 const file=path.resolve(root,'.'+(pathname==='/'?'/index.html':pathname));
 if(!allowed || !file.startsWith(root+path.sep) || !types[path.extname(file)]){res.writeHead(404);return res.end('Not found');}
 const data=await fs.readFile(file);res.writeHead(200,{'Content-Type':types[path.extname(file)],'X-Content-Type-Options':'nosniff'});res.end(req.method==='HEAD'?undefined:data);
}catch{res.writeHead(404);res.end('Not found');}}).listen(Number(process.env.PORT || 4173),process.env.HOST || '127.0.0.1',()=>console.log('Sera homepage ready'));
