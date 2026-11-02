import { mkdir, copyFile, cp, readFile, writeFile } from 'node:fs/promises';
import { build } from 'esbuild';

await mkdir('public',{recursive:true});
for (const file of ['index.html','styles.css','friendly.css','smooth-scroll.js','materials.js','blog-news.js','robots.txt','sitemap.xml','naver10a30ca28befd8774d1ddaa6988805bd.html','google643b74a032a8eac1.html']) {
  await copyFile(file,`public/${file}`);
}
await cp('assets','public/assets',{recursive:true});
const html=await readFile('public/index.html','utf8');
await writeFile('public/index.html',html.replace('<script src="materials.js" defer>', '<script src="materials-cloud-client.js" defer></script><script src="materials.js" defer>'));
await build({entryPoints:['materials-cloud-client.js'],bundle:true,minify:true,platform:'browser',format:'iife',outfile:'public/materials-cloud-client.js'});
