const categoryUrl = 'https://blog.naver.com/PostTitleListAsync.naver?blogId=sera_com&currentPage=1&categoryNo=65&parentCategoryNo=65&countPerPage=5';
const maxBytes = 64 * 1024;

export default async function handler(req, res) {
  function reply(status, data) {
    res.writeHead(status, {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    });
    res.end(JSON.stringify(data));
  }

  if (req.method !== 'GET') return reply(405, {error: '지원하지 않는 요청입니다.'});

  try {
    const response = await fetch(categoryUrl, {
      signal: AbortSignal.timeout(8000),
      cache: 'no-store',
      redirect: 'error',
    });
    if (!response.ok) throw new Error('Blog category unavailable');

    const chunks = [];
    let size = 0;
    for await (const chunk of response.body) {
      size += chunk.byteLength;
      if (size > maxBytes) throw new Error('Blog category response too large');
      chunks.push(chunk);
    }
    const body = Buffer.concat(chunks).toString('utf8');
    // Naver escapes apostrophes in its pagination HTML even though JSON does not allow that escape.
    const {resultCode, postList} = JSON.parse(body.replace(/(\\+)'/g, (match, slashes) =>
      slashes.length % 2 ? match.slice(1) : match,
    ));
    if (resultCode !== 'S' || !Array.isArray(postList)) throw new Error('Invalid blog category');

    const posts = [];
    const seen = new Set();
    // The first page is already in the order shown in the category's public post list.
    for (const post of postList) {
      if (!post || post.categoryNo !== '65' || typeof post.logNo !== 'string' ||
          !/^\d+$/.test(post.logNo) || seen.has(post.logNo) ||
          typeof post.title !== 'string' || typeof post.addDate !== 'string') continue;
      const title = new URLSearchParams(`title=${post.title}`).get('title').trim();
      const dateLabel = post.addDate.trim();
      if (!title || !dateLabel) continue;
      seen.add(post.logNo);
      posts.push({id: post.logNo, title, dateLabel});
      if (posts.length === 2) break;
    }
    reply(200, {posts});
  } catch {
    reply(503, {error: '최신 강의/강의자료를 불러오지 못했습니다.'});
  }
}
