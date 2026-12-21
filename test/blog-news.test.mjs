import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
import handler from '../api/blog-news.mjs';
import storiesHandler from '../api/blog-stories.mjs';

async function call(method='GET',endpoint=handler){
 const res={writeHead(status,headers){this.status=status;this.headers=headers;},end(body){this.data=JSON.parse(body);}};
 await endpoint({method},res);return res;
}
test('lecture category endpoint returns only the two newest distinct lecture posts',async()=>{
 const original=globalThis.fetch;
 const post={categoryNo:'65',logNo:'123',title:'Python+%26+Excel',addDate:'1시간 전'};
 const postList=[{...post,categoryNo:'60',logNo:'111'},post,post,
  {...post,logNo:'122',title:'%ED%8C%8C%EC%9D%B4%EC%8D%AC',addDate:'2026. 12. 14.'},
  {...post,logNo:'121'}];
 const body=JSON.stringify({resultCode:'S',postList,pagingHtml:"<a href='#'>"}).replaceAll("'", "\\'");
 globalThis.fetch=async(url,options)=>{
  assert.equal(new URL(url).searchParams.get('categoryNo'),'65');
  assert.equal(options.cache,'no-store');
  return new Response(body);
 };
 try{
  const result=await call('GET',storiesHandler);
  assert.equal(result.status,200);
  assert.deepEqual(result.data.posts,[
   {id:'123',title:'Python & Excel',dateLabel:'1시간 전'},
   {id:'122',title:'파이썬',dateLabel:'2026. 12. 14.'},
  ]);
  globalThis.fetch=async()=>new Response('<html>unavailable</html>');
  assert.equal((await call('GET',storiesHandler)).status,503);
 }finally{globalThis.fetch=original;}
});
test('RSS endpoint requests the official feed on each visit and disables response caching',async()=>{
 const original=globalThis.fetch;const calls=[];
 globalThis.fetch=async(url,options)=>{calls.push({url,options});return new Response('<?xml version="1.0"?><rss><channel/></rss>');};
 try{
  const first=await call();const second=await call();assert.equal(first.status,200);assert.equal(second.status,200);
  assert.equal(calls.length,2);assert.equal(calls[0].url,'https://rss.blog.naver.com/sera_com.xml');assert.equal(calls[0].options.cache,'no-store');assert.equal(first.headers['Cache-Control'],'no-store');
  assert.equal((await call('POST')).status,405);assert.equal(calls.length,2);
 }finally{globalThis.fetch=original;}
});
test('RSS endpoint handles upstream failures, invalid XML types and oversized responses',async()=>{
 const original=globalThis.fetch;
 try{
  for(const response of [new Response('unavailable',{status:503}),new Response('<html>error</html>'),new Response('<!DOCTYPE rss><rss/>'),new Response('<rss>'+ 'x'.repeat(1024*1024)+'</rss>')]){
   globalThis.fetch=async()=>response;const result=await call();assert.equal(result.status,503);assert.match(result.data.error,/기존 소식/);
  }
  globalThis.fetch=async()=>{throw new Error('timeout');};assert.equal((await call()).status,503);
 }finally{globalThis.fetch=original;}
});
const source=await readFile(new URL('../blog-news.js',import.meta.url),'utf8');
class Element{
 constructor(){this.textContent='';this.children=[];}
 append(...nodes){this.children.push(...nodes);}
 replaceChildren(...nodes){this.children=nodes;}
 setAttribute(name,value){this[name]=value;}
}
async function visit(items,{failure=false,parseError=false}={}){
 const container=new Element();const old=new Element();container.append(old);const note=new Element();
 const feed={querySelector:()=>parseError?{}:null,querySelectorAll:()=>items.map(item=>({querySelector:tag=>item[tag]===undefined?null:{textContent:item[tag]}}))};
 const context=vm.createContext({document:{querySelector:selector=>({'#blog-news-list':container,'#blog-news-status':note})[selector]??null,createElement:()=>new Element()},DOMParser:class{parseFromString(){return feed;}},fetch:async()=>failure?new Response('error',{status:503}):new Response(JSON.stringify({rss:'<rss/>'})),AbortSignal,URL,Intl,Date,Error,Set});
 vm.runInContext(source,context);await new Promise(resolve=>setImmediate(resolve));return {container,old,note};
}
test('latest blog posts are sorted, limited, safely displayed and linked to individual official posts',async()=>{
 const entries=Array.from({length:7},(_,index)=>({title:`수업 ${index}`,link:`https://blog.naver.com/sera_com/${100+index}?fromRss=true`,pubDate:`2026-11-0${index+1}T15:30:00Z`,category:'학원 소식'}));
 entries.push(entries[0],{...entries[0],title:'bad',link:'javascript:alert(1)'},{...entries[0],link:'https://blog.naver.com/another/123'},{...entries[0],link:'https://evil.example/sera_com/123'},{...entries[0],link:'https://blog.naver.com/sera_com/999',pubDate:'invalid'});
 entries[6].title='<img src=x onerror=alert(1)>';
 const {container}=await visit(entries);assert.equal(container.children.length,5);
 const row=container.children[0];assert.equal(row.href,'https://blog.naver.com/sera_com/106');assert.equal(row.children[1].textContent,entries[6].title);assert.equal(row.children[1].children.length,0);
 assert.equal(row.children[2].dateTime,'2026-11-08');assert.equal(row.rel,'noopener');
});
test('existing HTML news remains visible if the request fails, the feed is empty or XML parsing fails',async()=>{
 for(const options of [{failure:true},{parseError:true},{}]){
  const result=await visit([],options);assert.equal(result.container.children[0],result.old);assert.match(result.note.textContent,/기존 소식/);
 }
});
