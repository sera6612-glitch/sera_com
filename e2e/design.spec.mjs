import {test,expect} from '@playwright/test';

test.beforeEach(async({page})=>{
  await page.route('**/api/materials',route=>route.fulfill({json:[]}));
  await page.route('**/api/blog-news',route=>route.fulfill({status:503,json:{error:'offline preview'}}));
});
test('desktop design, smooth anchors and three contact columns',async({page})=>{
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await page.setViewportSize({width:1440,height:1000});
  await page.goto('/');
  await expect(page.locator('html')).toHaveClass(/lenis/);
  await expect(page.locator('.hero h1')).toBeVisible();
  await page.screenshot({path:'.playwright-results/friendly-homepage.png'});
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
test('mobile layout and reduced-motion preference keep native scrolling usable',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/');
  await expect(page.locator('html')).not.toHaveClass(/lenis/);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await page.screenshot({path:'.playwright-results/friendly-mobile.png'});
  await page.locator('header nav a[href="#visit"]').click();
  const boxes=await Promise.all(['.visit-card','.class-hours'].map(selector=>page.locator(selector).boundingBox()));
  expect(boxes[1].y).toBeGreaterThan(boxes[0].y+boxes[0].height);
  await page.emulateMedia({reducedMotion:'no-preference'});
  await expect(page.locator('html')).toHaveClass(/lenis/);
});
