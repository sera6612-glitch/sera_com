import {test,expect} from '@playwright/test';

test.beforeEach(async({page})=>{
  await page.route('**/api/materials',route=>route.fulfill({json:[]}));
  await page.route('**/api/blog-news',route=>route.fulfill({status:503,json:{error:'offline preview'}}));
  await page.route('**/api/blog-stories',route=>route.fulfill({status:503,json:{error:'offline preview'}}));
});
test('desktop design, smooth anchors and three contact columns',async({page})=>{
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await page.setViewportSize({width:1440,height:1000});
  await page.goto('/');
  await expect(page.locator('html')).toHaveClass(/lenis/);
  await expect(page.locator('.hero h1')).toBeVisible();
  await expect(page.locator('.hero-photo img')).toBeVisible();
  await expect.poll(()=>page.locator('.hero-photo img').evaluate(node=>node.complete && node.naturalWidth===1611 && node.naturalHeight===976)).toBe(true);
  await expect(page.locator('.hero-photo figcaption')).toHaveText('교육 이미지 · AI');
  const hero=await Promise.all(['.hero-inner>div:first-child','.hero-visual'].map(selector=>page.locator(selector).boundingBox()));
  expect(hero[1].x).toBeGreaterThan(hero[0].x+hero[0].width-1);
  expect(hero[1].width).toBeLessThan(700);
  await expect(page.locator('.hero-shortcuts')).toHaveCount(0);
  expect(await page.locator('.hero-photo img').evaluate(node=>getComputedStyle(node).transform)).toBe('matrix(-1, 0, 0, 1, 0, 0)');
  expect(await page.locator('.hero-photo figcaption').evaluate(node=>getComputedStyle(node).transform)).toBe('none');
  expect(await page.locator('.hero-inner').evaluate(node=>parseFloat(getComputedStyle(node).paddingTop))).toBe(64);
  expect(await page.locator('.hero .button').evaluate(node=>getComputedStyle(node).backgroundColor)).toBe('rgb(118, 185, 0)');
  expect(await page.locator('.hero').evaluate(node=>getComputedStyle(node).backgroundColor)).toBe('rgb(0, 0, 0)');
  expect(await page.locator('body').evaluate(node=>getComputedStyle(node).backgroundColor)).toBe('rgb(255, 255, 255)');
  expect(await findSmallText(page)).toEqual([]);
  await page.screenshot({path:'.playwright-results/final-blackgreen-homepage.png'});
  await page.locator('header nav a[href="#courses"]').click();
  await expect.poll(()=>page.locator('#courses').evaluate(node=>Math.round(node.getBoundingClientRect().top))).toBeGreaterThan(90);
  await expect.poll(()=>page.locator('#courses').evaluate(node=>Math.round(node.getBoundingClientRect().top))).toBeLessThan(140);
  await page.locator('header nav a[href="#visit"]').click();
  await expect(page.locator('.class-hours')).toBeInViewport();
  await page.waitForTimeout(800);
  const boxes=await Promise.all(['.contact-grid>div:first-child','.visit-card','.class-hours'].map(selector=>page.locator(selector).boundingBox()));
  expect(Math.max(...boxes.map(box=>box.y))-Math.min(...boxes.map(box=>box.y))).toBeLessThan(10);
  expect(boxes[2].x).toBeGreaterThan(boxes[1].x+boxes[1].width-1);
  await page.locator('#visit').screenshot({path:'.playwright-results/friendly-contact.png'});
  await page.locator('header nav a[href="#materials"]').click();
  await page.getByRole('button',{name:'추가 +',exact:true}).click();
  await expect(page.locator('#materials-dialog')).toBeVisible();
  await expect(page.locator('html')).toHaveClass(/lenis-stopped/);
  await page.locator('#materials-dialog [data-close]').click();
  await expect(page.locator('html')).not.toHaveClass(/lenis-stopped/);
  expect(errors).toEqual([]);
});
test('section order follows the menu and course cards open their matching blog posts',async({page,context})=>{
  await context.route('https://blog.naver.com/sera_com/**',route=>route.fulfill({body:'Blog post'}));
  await page.goto('/');
  const menu = page.locator('header nav a');
  await expect(menu.nth(1)).toHaveText('시작하기 전, 궁금한 이야기');
  await expect(menu.nth(2)).toHaveText('학원 소식');
  await expect(page.locator('#courses + #faq + section')).toHaveAttribute('id','news');
  await expect(page.locator('#faq details')).toHaveCount(4);

  const posts=['224515866832','224515819744','224525009925','224418033868'];
  const cards=page.locator('#courses .course');
  await expect(cards).toHaveCount(posts.length);
  for(const [index,post] of posts.entries()){
    const card=cards.nth(index);
    await expect(card.locator('.course-phone-link')).toHaveAttribute('href','tel:0632411126');
    const popupPromise=page.waitForEvent('popup');
    await card.locator('h3').click({force:true});
    const popup=await popupPromise;
    await expect(popup).toHaveURL(`https://blog.naver.com/sera_com/${post}`);
    await popup.close();
  }
});

test('education stories refresh from the lecture category and preserve the review invitation',async({page})=>{
  await page.goto('/');
  const section=page.locator('#stories');
  const cards=section.locator('[data-story-post]');
  await expect(section.locator('#blog-stories-status')).toBeVisible();
  await expect(cards.first()).toContainText('전주페이퍼 AI 안전관리 교육');

  await page.route('**/api/blog-stories',route=>route.fulfill({json:{posts:[
    {id:'321',title:'새 교육 사례',dateLabel:'1시간 전'},
    {id:'320',title:'이전 교육 사례',dateLabel:'2026. 12. 14.'},
  ]}}));
  await page.reload();
  await expect(cards.locator('h3')).toHaveText(['새 교육 사례','이전 교육 사례']);
  await expect(cards.first().locator('a')).toHaveAttribute('href','https://blog.naver.com/sera_com/321');
  await expect(section.locator('.review-invite')).toContainText('여러분의 배움을 들려주세요');
  await expect(section.locator('#blog-stories-status')).toBeHidden();
});

test('mobile layout and reduced-motion preference keep native scrolling usable',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/');
  await expect(page.locator('html')).not.toHaveClass(/lenis/);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await expect(page.locator('.hero-photo img')).toBeVisible();
  await expect.poll(()=>page.locator('.hero-photo img').evaluate(node=>node.complete && node.naturalWidth===1611)).toBe(true);
  const hero=await Promise.all(['.hero-inner>div:first-child','.hero-visual'].map(selector=>page.locator(selector).boundingBox()));
  expect(hero[1].y).toBeGreaterThan(hero[0].y+hero[0].height);
  expect(await findSmallText(page)).toEqual([]);
  await page.screenshot({path:'.playwright-results/final-blackgreen-mobile.png'});
  await page.locator('header nav a').nth(1).click();
  await expect(page).toHaveURL(/#faq$/);
  await expect(page.locator('#faq-title')).toBeInViewport();
  await page.locator('header nav a[href="#visit"]').click();
  const boxes=await Promise.all(['.visit-card','.class-hours'].map(selector=>page.locator(selector).boundingBox()));
  expect(boxes[1].y).toBeGreaterThan(boxes[0].y+boxes[0].height);
  await page.emulateMedia({reducedMotion:'no-preference'});
  await expect(page.locator('html')).toHaveClass(/lenis/);
});

async function findSmallText(page){
  return page.evaluate(()=>[...document.querySelectorAll('body *')].filter(node=>{
    const text=[...node.childNodes].some(child=>child.nodeType===Node.TEXT_NODE && child.textContent.trim());
    return text && node.getClientRects().length && getComputedStyle(node).visibility!=='hidden' && parseFloat(getComputedStyle(node).fontSize)<11;
  }).map(node=>({text:node.textContent.trim().slice(0,50),size:getComputedStyle(node).fontSize})));
}
