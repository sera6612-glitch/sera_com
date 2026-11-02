const feedUrl='https://rss.blog.naver.com/sera_com.xml';
const maximumBytes=1024*1024;

export default async function handler(req,res){
  const reply=(status,data)=>{
    res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});
    res.end(JSON.stringify(data));
  };
  if(req.method!=='GET')return reply(405,{error:'지원하지 않는 요청입니다.'});
  try{
    const response=await fetch(feedUrl,{
      signal:AbortSignal.timeout(8000),cache:'no-store',redirect:'error',
      headers:{Accept:'application/rss+xml, application/xml, text/xml'},
    });
    if(!response.ok)throw new Error('Blog feed unavailable');
    const chunks=[];let length=0;
    for await(const chunk of response.body){
      length+=chunk.byteLength;
      if(length>maximumBytes)throw new Error('Blog feed too large');
      chunks.push(chunk);
    }
    const rss=Buffer.concat(chunks).toString('utf8');
    // Only the fixed official RSS endpoint is fetched; visitors cannot choose URLs.
    if(!/<rss[\s>]/i.test(rss) || /<!DOCTYPE|<!ENTITY/i.test(rss))throw new Error('Invalid blog feed');
    reply(200,{rss});
  }catch{
    reply(503,{error:'최신 블로그 소식을 불러오지 못해 기존 소식을 표시합니다.'});
  }
}
