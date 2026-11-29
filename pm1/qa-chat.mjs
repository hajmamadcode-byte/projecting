export default async function run(page, ui) {
  await page.waitForFunction(() => document.getElementById('connection')?.textContent.includes('متصل'), null, { timeout: 15000 });
  await ui.fill('#username', 'آزمایش‌گر');
  await ui.click('#profileSave');
  await page.waitForTimeout(400);
  await ui.fill('#message', 'سلام! این یک پیام آزمایشی است 🚀');
  await ui.click('#send');
  await page.waitForFunction(() => document.querySelectorAll('.message').length > 0, null, { timeout: 8000 });
  const result = await page.evaluate(() => ({
    connection: document.getElementById('connection').textContent,
    room: document.getElementById('roomTitle').textContent,
    messages: [...document.querySelectorAll('.message .bubble')].map(n => n.textContent),
    users: document.getElementById('count').textContent,
    dir: document.documentElement.dir,
    font: getComputedStyle(document.body).fontFamily,
    overflowX: document.documentElement.scrollWidth > document.documentElement.clientWidth,
    offlineTailwind: typeof window.tailwind !== 'undefined'
  }));
  await page.screenshot({ path: '/tmp/chat-desktop.png', fullPage: true });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(400);
  await page.screenshot({ path: '/tmp/chat-mobile.png', fullPage: true });
  const mobile = await page.evaluate(() => ({ overflowX: document.documentElement.scrollWidth > document.documentElement.clientWidth, height: document.querySelector('.shell').getBoundingClientRect().height, viewport: innerHeight }));
  return { result, mobile };
}
