(() => {
  const container=document.querySelector('#blog-news-list');
  const note=document.querySelector('#blog-news-status');
  if(!container || !note)return;

  function selectPosts(document){
    if(document.querySelector('parsererror'))throw new Error('Invalid RSS');
    const seen=new Set();const posts=[];
    for(const item of document.querySelectorAll('channel > item')){
      const value=tag=>item.querySelector(tag)?.textContent?.trim() || '';
      const title=value('title');
      const date=new Date(value('pubDate'));
      let link;
      try{
        const url=new URL(value('link'));
        const match=url.pathname.match(/^\/sera_com\/(\d+)\/?$/);
        if(!['https:','http:'].includes(url.protocol) || !['blog.naver.com','m.blog.naver.com'].includes(url.hostname) || url.username || url.password || url.port || !match)continue;
        link=`https://blog.naver.com/sera_com/${match[1]}`;
      }catch{continue;}
      if(!title || !Number.isFinite(date.getTime()) || seen.has(link))continue;
      seen.add(link);posts.push({title,link,date,category:value('category') || '학원 소식'});
    }
    return posts.sort((a,b)=>b.date-a.date).slice(0,5);
  }

  async function refresh(){
    try{
      const response=await fetch('/api/blog-news',{cache:'no-store',signal:AbortSignal.timeout(10000)});
      if(!response.ok)throw new Error('Blog unavailable');
      const {rss}=await response.json();
      if(typeof rss!=='string')throw new Error('Invalid RSS');
      const posts=selectPosts(new DOMParser().parseFromString(rss,'text/xml'));
      if(!posts.length)throw new Error('No posts');
      const rows=posts.map(post=>{
        const row=document.createElement('a');row.className='news-row';row.href=post.link;row.target='_blank';row.rel='noopener';
        const tag=document.createElement('span');tag.className='tag';tag.textContent=post.category;
        const title=document.createElement('h3');title.textContent=post.title;
        const time=document.createElement('time');
        const date=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit'}).format(post.date);
        time.dateTime=date;time.textContent=date.replaceAll('-','.');
        const arrow=document.createElement('span');arrow.textContent='↗';arrow.setAttribute('aria-hidden','true');
        row.append(tag,title,time,arrow);return row;
      });
      container.replaceChildren(...rows);
      note.textContent='블로그 최신 글 5개까지 자동으로 표시합니다. 선택하면 해당 글로 이동합니다.';
    }catch{
      // Leave the original accessible, search-readable HTML intact on failure.
      note.textContent='최신 블로그 소식을 불러오지 못해 기존 소식을 표시합니다. 블로그 전체 보기에서 최신 글을 확인해 주세요.';
    }
  }
  refresh();
})();

(async () => {
  const grid = document.querySelector('#blog-stories-list');
  const status = document.querySelector('#blog-stories-status');
  const review = grid?.querySelector('.review-invite');
  if (!status || !review) return;

  try {
    const response = await fetch('/api/blog-stories', {cache: 'no-store', signal: AbortSignal.timeout(10000)});
    if (!response.ok) throw new Error('Blog category unavailable');
    const {posts} = await response.json();
    if (!Array.isArray(posts) || !posts.length) throw new Error('No lecture posts');

    const cards = posts.map(post => {
      if (!/^\d+$/.test(post.id) || typeof post.title !== 'string' || typeof post.dateLabel !== 'string') {
        throw new Error('Invalid lecture post');
      }
      const card = document.createElement('article');
      card.setAttribute('data-story-post', '');
      const date = document.createElement('span');
      date.textContent = `강의/강의자료 · ${post.dateLabel}`;
      const title = document.createElement('h3');
      title.textContent = post.title;
      const link = document.createElement('a');
      link.href = `https://blog.naver.com/sera_com/${post.id}`;
      link.target = '_blank';
      link.rel = 'noopener';
      link.textContent = '블로그 글 보기 ↗';
      card.append(date, title, link);
      return card;
    });

    for (const previous of grid.querySelectorAll('[data-story-post]')) previous.remove();
    review.before(...cards);
  } catch {
    status.hidden = false;
    status.textContent = '최신 글을 불러오지 못했습니다. 제목을 누르면 블로그 글 목록을 볼 수 있습니다.';
  }
})();
