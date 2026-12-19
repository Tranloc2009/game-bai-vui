import fs from 'node:fs';
import path from 'node:path';
import { chromium, type Page } from 'playwright-core';

const base = process.env.E2E_BASE_URL ?? 'http://127.0.0.1:4173';
const out = path.join(process.cwd(), 'docs', 'screenshots-v3');
const browserPath = ['C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'].find((p) => fs.existsSync(p));
const assert = (ok: unknown, msg: string) => { if (!ok) throw new Error(msg); };
const session = (page: Page) => page.evaluate(() => JSON.parse(localStorage.getItem('card_party_active_session') ?? 'null'));
async function noOverflow(page: Page) { assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'Horizontal overflow'); }
async function snap(page: Page, name: string) { await noOverflow(page); await page.screenshot({ path: path.join(out, name), fullPage: true, animations: 'disabled' }); }

async function main() {
  if (!browserPath) throw new Error('No real browser executable found');
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch({ executablePath: browserPath, headless: true, args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage'] });
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'allow' });
  const page = await context.newPage();
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  try {
    await page.goto(base, { waitUntil: 'networkidle' });
    await page.getByTestId('lobby-continue-btn').waitFor();
    await snap(page, '01-lobby-mobile.png');
    assert(await page.getByTestId('surprise-toggle').count() === 0, 'V5 must not expose surprise events');
    await page.getByTestId('game-length-30').click();
    await page.getByTestId('lobby-continue-btn').click();
    for (const name of ['Loc', 'An', 'Minh', 'Mai']) {
      await page.getByTestId('player-name-input').fill(name);
      await page.getByTestId('add-player-btn').click();
    }
    await page.getByTestId('pair-mode-opposite').click();
    await page.getByTestId('player-gender-0').selectOption('male');
    await page.getByTestId('player-gender-1').selectOption('female');
    await page.getByTestId('player-consent-0').check();
    await page.getByTestId('player-consent-1').check();
    await snap(page, '02-setup-mobile.png');
    await page.getByTestId('setup-start-game-btn').click();
    await page.getByTestId('truth-dare-choice').waitFor();
    await snap(page, '03-truth-dare-choice-mobile.png');
    const start = await session(page);
    assert(start, 'Missing active session');
    assert(start.config.catalogVersion === 5 && !start.config.includeWildcards && start.deckQueue.every((c:{type:string}) => c.type === 'truth' || c.type === 'dare'), 'V5 queue contains events');
    assert(start.choicePending === true, 'Expected concealed choice phase');
    assert(start.config.pairingMode === 'opposite' && start.players[0].pairingConsent && start.players[1].pairingConsent && !start.players[2].pairingConsent, 'Pairing preferences not persisted');
    assert(await page.getByTestId('card-prompt-text').count() === 0, 'Prompt leaked before choosing');
    await page.getByTestId('turn-spin-btn').click();
    await page.getByTestId('choose-truth-btn').waitFor();
    await page.getByTestId('choose-truth-btn').click();
    await page.getByTestId('card-prompt-text').waitFor();
    await snap(page, '04-truth-card-mobile.png');
    const truth = await session(page);
    assert(truth.deckQueue[truth.currentIndex].type === 'truth', 'Truth choice did not select truth');
    assert(truth.currentIndex === start.currentIndex, 'Choice advanced turn');
    await page.getByTestId('truth-next-btn').click();
    await page.getByTestId('truth-dare-choice').waitFor();
    await page.getByTestId('choose-dare-btn').click();
    await page.getByTestId('card-prompt-text').waitFor();
    await snap(page, '05-dare-card-mobile.png');
    let dare = await session(page);
    assert(dare.deckQueue[dare.currentIndex].type === 'dare', 'Dare choice did not select dare');
    assert(dare.history.length === 1, 'Unexpected history length');
    assert(new Set(dare.deckQueue.map((card: {id:string}) => card.id)).size === dare.deckQueue.length, 'Queue contains duplicate IDs');
    const power = page.getByTestId('redraw-power-btn');
    if (await power.isEnabled()) {
      const discarded = dare.currentDraw.cardId;
      const previousLength = dare.deckQueue.length;
      await power.click();
      dare = await session(page);
      assert(dare.currentDraw.cardId !== discarded, 'Power did not change card');
      assert(dare.deckQueue.length === previousLength - 1 && !dare.deckQueue.some((card: {id:string}) => card.id === discarded), 'Discarded card can reappear');
    }
    await page.reload({ waitUntil: 'networkidle' });
    await page.getByTestId('resume-continue-btn').click();
    await page.getByTestId('card-prompt-text').waitFor();
    const resumed = await session(page);
    assert(resumed.currentDraw.cardId === dare.currentDraw.cardId, 'Resume changed card');
    assert(resumed.currentDraw.playerAId === dare.currentDraw.playerAId, 'Resume changed player');
    await page.evaluate(async () => { await navigator.serviceWorker.ready; });
    await context.setOffline(true);
    await page.reload({ waitUntil: 'load' });
    await page.getByTestId('resume-continue-btn').click();
    await page.getByTestId('card-prompt-text').waitFor();
    await page.getByTestId('action-done-btn').click();
    await page.getByTestId('truth-dare-choice').waitFor();
    assert((await session(page)).history.length === 2, 'Offline advance not committed');
    await context.setOffline(false);
    assert(errors.length === 0, `Browser page errors: ${errors.join('; ')}`);
    console.log('PASS: mobile Lobby, Setup, concealed choice, Truth/Dare, unique queue, resume and actual offline advance.');
    const desktop = await browser.newContext({ viewport: { width: 1366, height: 768 } });
    const desktopPage = await desktop.newPage();
    await desktopPage.goto(base, { waitUntil: 'networkidle' });
    await snap(desktopPage, '06-lobby-desktop.png');
    await desktop.close();
    console.log('PASS: desktop viewport with no horizontal overflow.');
  } finally { await browser.close(); }
}
void main().catch((e: unknown) => { console.error(e); process.exitCode = 1; });
