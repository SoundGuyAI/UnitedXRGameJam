import { expect, test, type Page } from '@playwright/test';

const QUEST_UA =
  'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) OculusBrowser/35.0 Chrome/126.0 Safari/537.36 Quest 3';
const IPHONE_UA =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';

async function load(page: Page): Promise<string[]> {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/');
  await page.waitForFunction(() => window.__UJAM__?.ready === true);
  return errors;
}

test('loads the scene and shows the main menu without errors', async ({ page }) => {
  const errors = await load(page);
  await expect(page.locator('canvas')).toHaveCount(1);
  const state = await page.evaluate(() => window.__UJAM__);
  expect(state?.screen).toBe('main');
  expect(state?.levelCount).toBe(6);
  expect(errors).toEqual([]);
});

test('Start Game opens level select, a level opens, and Return goes back to the main menu', async ({ page }) => {
  await load(page);
  const screen = () => page.evaluate(() => window.__UJAM__?.screen);
  const level = () => page.evaluate(() => window.__UJAM__?.level);

  await page.evaluate(() => window.__UJAM__?.actions.start());
  expect(await screen()).toBe('levels');

  for (let n = 1; n <= 6; n++) {
    await page.evaluate((i) => window.__UJAM__?.actions.openLevel(i), n);
    expect(await screen()).toBe('level');
    expect(await level()).toBe(n);
    await page.evaluate(() => window.__UJAM__?.actions.backToMenu());
    expect(await screen()).toBe('main');
    expect(await level()).toBeNull();
    await page.evaluate(() => window.__UJAM__?.actions.start());
  }
});

test.describe('phone', () => {
  test.use({ userAgent: IPHONE_UA, viewport: { width: 390, height: 780 } });
  test('Enter XR is hidden on phones and Start keeps its plain label', async ({ page }) => {
    await load(page);
    const s = await page.evaluate(() => window.__UJAM__);
    expect(s?.xrButtonVisible).toBe(false);
    expect(s?.startLabel).toBe('Start Game');
  });
});

test.describe('Quest browser', () => {
  test.use({ userAgent: QUEST_UA });
  test('Start reads "(Flat)" before entering VR', async ({ page }) => {
    await load(page);
    const s = await page.evaluate(() => window.__UJAM__);
    expect(s?.startLabel).toBe('Start Game (Flat)');
  });
});

test('intro level shows subtitles line by line and Return goes back', async ({ page }) => {
  await load(page);
  const api = () => page.evaluate(() => window.__UJAM__);
  await page.evaluate(() => window.__UJAM__?.actions.start());
  await page.evaluate(() => window.__UJAM__?.actions.openIntro());
  let s = await api();
  expect(s?.screen).toBe('intro');
  expect(s?.introLine).toBe(0);
  expect(s?.introSubtitle).toContain('Welcome to the UnitedXR Unofficial Game Jam');
  await page.evaluate(() => window.__UJAM__?.actions.nextIntro());
  s = await api();
  expect(s?.introLine).toBe(1);
  await page.evaluate(() => window.__UJAM__?.actions.backToMenu());
  s = await api();
  expect(s?.screen).toBe('main');
  expect(s?.introPlaying).toBe(false);
});

test('all 8 intro voice clips and the background art are served', async ({ page, request, baseURL }) => {
  await load(page);
  for (let i = 1; i <= 8; i++) {
    const res = await request.get(`${baseURL}/audio/intro-0${i}.mp3`);
    expect(res.ok(), `intro-0${i}.mp3`).toBeTruthy();
  }
  const art = await request.get(`${baseURL}/art/jam-background.jpg`);
  expect(art.ok()).toBeTruthy();
});

test('flat screen shows the game jam background, background is on in 2D', async ({ page }) => {
  await load(page);
  const s = await page.evaluate(() => window.__UJAM__);
  expect(s?.backdropVisible).toBe(true);
});
