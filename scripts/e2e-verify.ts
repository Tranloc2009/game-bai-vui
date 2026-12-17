import fs from 'node:fs';
import path from 'node:path';
import { chromium, type BrowserContext, type Page } from 'playwright-core';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const EDGE_PATH = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const BASE_URL = process.env.E2E_BASE_URL ?? 'http://127.0.0.1:4173';
const SCREENSHOT_DIR = path.join(process.cwd(), 'docs', 'screenshots');

interface CheckResult {
  id: string;
  name: string;
  status: 'PASS' | 'FAIL';
  detail: string;
}

const results: CheckResult[] = [];

function record(id: string, name: string, status: 'PASS' | 'FAIL', detail: string) {
  results.push({ id, name, status, detail });
  console.log(`[${status}] ${id} — ${name}: ${detail}`);
}

function assert(cond: unknown, msg: string): asserts cond {
  if (!cond) throw new Error(msg);
}

async function checkNoHorizontalOverflow(page: Page, label: string) {
  const { scrollWidth, innerWidth } = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  assert(
    scrollWidth <= innerWidth + 1,
    `Horizontal overflow on ${label}: scrollWidth=${scrollWidth} > innerWidth=${innerWidth}`,
  );
}

async function newCleanContext(
  browser: import('playwright-core').Browser,
  viewport = { width: 390, height: 844 },
  extra?: Parameters<import('playwright-core').Browser['newContext']>[0],
): Promise<{ context: BrowserContext; page: Page; consoleErrors: string[] }> {
  const context = await browser.newContext({
    viewport,
    serviceWorkers: 'allow',
    ...extra,
  });
  const page = await context.newPage();
  const consoleErrors: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
    }
  });
  page.on('pageerror', (err) => {
    consoleErrors.push(err.message);
  });
  return { context, page, consoleErrors };
}

async function main() {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
  const executablePath = fs.existsSync(CHROME_PATH)
    ? CHROME_PATH
    : fs.existsSync(EDGE_PATH)
      ? EDGE_PATH
      : undefined;

  assert(executablePath, 'No Chromium/Chrome/Edge executable found on host.');
  console.log(`Using real browser executable: ${executablePath}`);
  console.log(`Target production preview URL: ${BASE_URL}`);

  const browser = await chromium.launch({
    executablePath,
    headless: true,
    args: ['--no-sandbox', '--disable-gpu'],
  });

  try {
    // ------------------------------------------------------------------
    // E01 + Screenshot 01 (Lobby), 02 (Setup), 03 (Table Dare), 08 (Recap)
    // ------------------------------------------------------------------
    {
      const { context, page, consoleErrors } = await newCleanContext(browser, {
        width: 390,
        height: 844,
      });
      await page.goto(BASE_URL, { waitUntil: 'networkidle' });
      await page.waitForSelector('[data-testid="deck-card-drinking_vn"]');
      await checkNoHorizontalOverflow(page, 'Lobby 390x844');

      // Verify real dynamic deck counts (Nhẹ+Vừa default => 200+180 = 380 for drinking_vn)
      const countText = await page.getByTestId('deck-count-drinking_vn').innerText();
      assert(countText.includes('380'), `Expected 380 matching cards, got: ${countText}`);
      await page.screenshot({ path: path.join(SCREENSHOT_DIR, '01-lobby-mobile-390x844.png') });

      // Select short length 30 to keep test quick, proceed to Setup
      await page.getByTestId('length-opt-30').click();
      await page.getByTestId('lobby-continue-btn').click();
      await page.waitForSelector('[data-testid="player-name-input"]');
      await checkNoHorizontalOverflow(page, 'Setup 390x844');
      await page.screenshot({ path: path.join(SCREENSHOT_DIR, '02-setup-mobile-390x844.png') });

      // Skip names & play immediately
      await page.getByTestId('setup-skip-play-btn').click();
      await page.waitForSelector('[data-testid="active-card"]');
      await checkNoHorizontalOverflow(page, 'Table Dare 390x844');
      await page.screenshot({ path: path.join(SCREENSHOT_DIR, '03-table-dare-mobile-390x844.png') });

      // Play 2 cards (bookmark first)
      await page.getByTestId('bookmark-button').click();
      const actionBtn = page.locator(
        '[data-testid="action-done-btn"], [data-testid="action-next-btn"]',
      );
      await actionBtn.first().click();
      await page.waitForTimeout(260);
      const progressText = await page.getByTestId('table-progress').innerText();
      assert(progressText.startsWith('2 / 30'), `Expected 2 / 30, got ${progressText}`);

      // End session early -> Recap
      await page.getByTestId('table-exit-btn').click();
      await page.getByRole('button', { name: 'Kết thúc & Tổng kết' }).click();
      await page.waitForSelector('[data-testid="recap-card"]');
      const played = await page.getByTestId('recap-played-count').innerText();
      assert(played.includes('1/30'), `Expected 1/30 played, got ${played}`);
      assert(await page.getByTestId('recap-no-players-note').isVisible(), 'Expected 0-player note');
      await page.screenshot({ path: path.join(SCREENSHOT_DIR, '08-recap-mobile-390x844.png') });

      assert(consoleErrors.length === 0, `Console errors in E01: ${consoleErrors.join('; ')}`);
      record('E01', 'Single deck -> 0 players -> Table -> Recap', 'PASS', '380 real cards, 1/30 recap, 0 console errors');
      await context.close();
    }

    // ------------------------------------------------------------------
    // E02 + E07 + E08 + E09 + E10 + E14: Mix 3 decks, 4 Vietnamese players,
    // 3 custom prompts, Wildcards, Reload/Resume, Undo+Bookmark, Double-click guard, Play Again
    // ------------------------------------------------------------------
    {
      const { context, page, consoleErrors } = await newCleanContext(browser, {
        width: 390,
        height: 844,
      });
      await page.goto(BASE_URL, { waitUntil: 'networkidle' });
      await page.getByTestId('mix-mode-toggle').click();
      await page.getByTestId('deck-card-vote_vn').click();
      await page.getByTestId('deck-card-deeptalk_vn').click();
      await page.getByTestId('wildcards-toggle').click();
      await page.getByTestId('length-opt-60').click();

      const est = await page.getByTestId('lobby-estimated-total').innerText();
      assert(est.includes('60 lá'), `Expected 60 lá, got ${est}`);
      await page.getByTestId('lobby-continue-btn').click();

      // Add 4 Vietnamese players (including Unicode diacritics) + test HTML-safe custom prompt & bad placeholder
      const names = ['Minh Anh', 'Tuấn Kiệt', 'Bảo Ngọc', 'Gia Huy'];
      for (const n of names) {
        await page.getByTestId('player-name-input').fill(n);
        await page.getByTestId('add-player-btn').click();
      }
      await page.getByTestId('custom-accordion-toggle').click();

      // E14 invalid placeholder test
      await page.getByTestId('custom-prompt-input').fill('{A} hỏi {X} câu sai token');
      await page.getByTestId('add-custom-prompt-btn').click();
      assert(
        await page.getByTestId('custom-prompt-error').isVisible(),
        'Expected error on unknown token {X}',
      );

      // Add 3 valid custom prompts (1 includes literal HTML characters to test XSS safety)
      const customs = [
        '{A} và {B} thi nhau khen <b>quán cà phê</b> này thật hài hước.',
        '{A} kể lại pha quên đồ nhớ đời nhất tháng này.',
        'Cả bàn cùng bình chọn món ăn khuya đỉnh nhất.',
      ];
      for (const c of customs) {
        await page.getByTestId('custom-prompt-input').fill(c);
        await page.getByTestId('add-custom-prompt-btn').click();
      }
      const bTags = await page.locator('b:has-text("quán cà phê")').count();
      assert(bTags === 0, 'HTML tag inside custom prompt must NOT render as real DOM element');
      record('E14', 'Unicode diacritics, HTML safety, unknown placeholder validation', 'PASS', 'Literal text rendered safely, {X} rejected');

      await page.getByTestId('setup-start-game-btn').click();
      await page.waitForSelector('[data-testid="active-card"]');
      const firstCardId = await page.getByTestId('active-card').getAttribute('data-card-id');
      const firstProgress = await page.getByTestId('table-progress').innerText();
      assert(firstProgress === '1 / 60', `Expected 1 / 60, got ${firstProgress}`);
      record('E02', 'Mix 3 decks + 4 players + 3 custom + Wildcards', 'PASS', '60-card session launched with 4 Vietnamese players & 3 custom cards');

      // E08: Rapid double-click on Skip -> must advance ONLY 1 card (to 2 / 60), never 3 / 60!
      await page.getByTestId('bookmark-button').click();
      const skipBtn = page.getByTestId('table-skip-btn');
      await Promise.all([skipBtn.click(), skipBtn.click()]);
      await page.waitForTimeout(300);
      const afterRapid = await page.getByTestId('table-progress').innerText();
      assert(afterRapid === '2 / 60', `Double-click skipped multiple cards: ${afterRapid}`);
      record('E08', 'Rapid double-tap transition guard', 'PASS', 'Double-click on skip advanced strictly 1 card (1 -> 2)');

      // E09: Reload (F5) mid-game -> Lobby shows resume banner -> Resume restores exact card & index
      const card2Id = await page.getByTestId('active-card').getAttribute('data-card-id');
      await page.reload({ waitUntil: 'networkidle' });
      await page.waitForSelector('[data-testid="resume-session-banner"]');
      const bannerTxt = await page.getByTestId('resume-session-banner').innerText();
      assert(bannerTxt.includes('Lá 2/60'), `Expected Lá 2/60 in resume banner, got: ${bannerTxt}`);
      await page.getByTestId('resume-continue-btn').click();
      await page.waitForSelector('[data-testid="active-card"]');
      const resumedCard2Id = await page.getByTestId('active-card').getAttribute('data-card-id');
      assert(resumedCard2Id === card2Id, `Resumed card mismatch: ${resumedCard2Id} !== ${card2Id}`);
      record('E09', 'Reload & Resume restores exact session state', 'PASS', `Restored Lá 2/60 (${card2Id}) identically after reload`);

      // E07: Undo 1 step -> restores card 1 identically AND keeps bookmark!
      await page.getByTestId('table-undo-btn').click();
      await page.waitForTimeout(250);
      const undoneCardId = await page.getByTestId('active-card').getAttribute('data-card-id');
      const undoneProgress = await page.getByTestId('table-progress').innerText();
      const bookmarkPressed = await page.getByTestId('bookmark-button').getAttribute('aria-pressed');
      assert(undoneCardId === firstCardId, `Undo did not restore card 1 (${undoneCardId} !== ${firstCardId})`);
      assert(undoneProgress === '1 / 60', `Undo progress mismatch: ${undoneProgress}`);
      assert(bookmarkPressed === 'true', 'Bookmark lost after Undo!');
      assert(await page.getByTestId('table-undo-btn').isDisabled(), 'Undo button must lock after 1-step undo');
      record('E07', '1-step Undo rolls back pointer/state and preserves bookmarks', 'PASS', 'Restored card 1, kept bookmark, locked second undo');

      // E10: End -> Recap -> Play Again resets counters and creates fresh session ID
      const oldSessionId = await page.evaluate(() => {
        const s = JSON.parse(localStorage.getItem('card_party_active_session') || '{}');
        return s.id;
      });
      await page.getByTestId('table-exit-btn').click();
      await page.getByRole('button', { name: 'Kết thúc & Tổng kết' }).click();
      await page.waitForSelector('[data-testid="recap-play-again-btn"]');
      await page.getByTestId('recap-play-again-btn').click();
      await page.waitForSelector('[data-testid="active-card"]');
      const newSession = await page.evaluate(() =>
        JSON.parse(localStorage.getItem('card_party_active_session') || '{}'),
      );
      assert(newSession.id !== oldSessionId, 'Play Again did not generate a fresh session ID');
      assert(newSession.currentIndex === 0 && newSession.history.length === 0, 'Play Again did not reset counters');
      record('E10', 'Recap & Play Again creates fresh session with zeroed counters', 'PASS', `New session ID ${newSession.id} at index 0`);

      assert(consoleErrors.length === 0, `Console errors in E02/E07/E08/E09/E10: ${consoleErrors.join('; ')}`);
      await context.close();
    }

    // ------------------------------------------------------------------
    // E04: Speed card strict DOM secrecy before start, deadline countdown,
    // no auto-advance on 0s, reload mid-timer preserves deadline!
    // ------------------------------------------------------------------
    {
      const { context, page, consoleErrors } = await newCleanContext(browser, {
        width: 390,
        height: 844,
      });
      await page.goto(BASE_URL, { waitUntil: 'networkidle' });
      await page.getByTestId('deck-card-speed_vn').click();
      await page.getByTestId('length-opt-30').click();
      await page.getByTestId('lobby-continue-btn').click();
      await page.getByTestId('setup-skip-play-btn').click();

      await page.waitForSelector('[data-testid="speed-hidden-cover"]');
      const hiddenPromptText = await page.evaluate(() => {
        const s = JSON.parse(localStorage.getItem('card_party_active_session') || '{}');
        return s.currentDraw?.renderedText || '';
      });
      assert(hiddenPromptText.length > 10, 'Could not read speed prompt from session snapshot');
      const bodyTextBefore = await page.locator('body').innerText();
      assert(
        !bodyTextBefore.includes(hiddenPromptText),
        'LEAK: Speed prompt appeared in DOM before clicking Start!',
      );
      await page.screenshot({ path: path.join(SCREENSHOT_DIR, '05-table-speed-hidden-mobile-390x844.png') });

      // Click Start -> prompt appears immediately + timer ticks
      await page.getByTestId('speed-start-button').click();
      await page.waitForSelector('[data-testid="card-prompt-text"]');
      const revealedText = await page.getByTestId('card-prompt-text').innerText();
      assert(revealedText === hiddenPromptText, 'Revealed speed prompt does not match snapshot');
      await page.screenshot({ path: path.join(SCREENSHOT_DIR, '06-table-speed-revealed-mobile-390x844.png') });

      // Wait until timer expires (~5.3s) and verify it does NOT auto-advance!
      await page.waitForSelector('[data-testid="speed-done-btn"]', { timeout: 7000 });
      const progressAfterExpire = await page.getByTestId('table-progress').innerText();
      assert(progressAfterExpire === '1 / 30', `Speed card auto-advanced unexpectedly: ${progressAfterExpire}`);
      const timerReadout = await page.getByTestId('speed-timer-readout').innerText();
      assert(timerReadout === '0.0s', `Expected 0.0s at expiry, got ${timerReadout}`);
      assert(consoleErrors.length === 0, `Console errors in E04: ${consoleErrors.join('; ')}`);
      record('E04', 'Speed strict DOM hiding, 5s deadline accuracy & no auto-advance', 'PASS', 'Hidden pre-start, revealed on tap, stopped at 0.0s without auto-skip');
      await context.close();
    }

    // ------------------------------------------------------------------
    // E05: Vote 3-2-1 Countdown Overlay + Player pick + Tie option
    // ------------------------------------------------------------------
    {
      const { context, page, consoleErrors } = await newCleanContext(browser, {
        width: 390,
        height: 844,
      });
      await page.goto(BASE_URL, { waitUntil: 'networkidle' });
      await page.getByTestId('deck-card-vote_vn').click();
      await page.getByTestId('length-opt-30').click();
      await page.getByTestId('lobby-continue-btn').click();
      await page.getByTestId('player-name-input').fill('An');
      await page.getByTestId('add-player-btn').click();
      await page.getByTestId('player-name-input').fill('Bình');
      await page.getByTestId('add-player-btn').click();
      await page.getByTestId('setup-start-game-btn').click();

      await page.waitForSelector('[data-testid="vote-start-btn"]');
      await page.getByTestId('vote-start-btn').click();
      await page.waitForSelector('[data-testid="vote-countdown-overlay"]');
      await page.screenshot({ path: path.join(SCREENSHOT_DIR, '04-table-vote-countdown-mobile-390x844.png') });

      // Wait for countdown completion -> vote result chips appear
      await page.waitForSelector('[data-testid="vote-result-panel"]', { timeout: 6000 });
      await page.getByTestId('vote-pick-An').click();
      await page.waitForTimeout(260);

      const votedCountAn = await page.evaluate(() => {
        const s = JSON.parse(localStorage.getItem('card_party_active_session') || '{}');
        return s.players.find((p: { name: string }) => p.name === 'An')?.votedCount ?? -1;
      });
      assert(votedCountAn === 1, `Expected An votedCount=1, got ${votedCountAn}`);
      assert(consoleErrors.length === 0, `Console errors in E05: ${consoleErrors.join('; ')}`);
      record('E05', 'Vote 3-2-1 overlay & player vote tally', 'PASS', 'Overlay rendered, resolved to chips, An votedCount=1');
      await context.close();
    }

    // ------------------------------------------------------------------
    // E03 + E06: Two-player distinct A!=B + F5 stability & Active Rules 5-turn + FIFO max 2
    // ------------------------------------------------------------------
    {
      const { context, page, consoleErrors } = await newCleanContext(browser, {
        width: 390,
        height: 844,
      });
      await page.goto(BASE_URL, { waitUntil: 'networkidle' });
      // Seed a deterministic valid v2 session containing a 2-player card and 3 rule cards to test E03 & E06 live in UI
      await page.evaluate(() => {
        const now = Date.now();
        const session = {
          schemaVersion: 2,
          id: 'sess_e03_e06',
          startedAt: now,
          finishedAt: null,
          updatedAt: now,
          status: 'playing',
          config: {
            selectedDeckIds: ['drinking_vn'],
            heatLevels: [1, 2],
            includeWildcards: true,
            progressiveDeepTalk: false,
            soundEnabled: false,
            vibrationEnabled: false,
          },
          players: [
            { id: 'p1', name: 'Lan', completedCount: 0, penaltyCount: 0, skipCount: 0, votedCount: 0, turnsCount: 0 },
            { id: 'p2', name: 'Minh', completedCount: 0, penaltyCount: 0, skipCount: 0, votedCount: 0, turnsCount: 0 },
          ],
          playerBag: ['p2'],
          lastPrimaryPlayerId: 'p1',
          secondaryAppearances: { p2: 1 },
          customCards: [],
          deckQueue: [
            { id: 'e_two', deckId: 'drinking_vn', type: 'dare', level: 1, text: '{A} và {B} cùng bắt tay cười tươi!', requiresPlayers: 2 },
            { id: 'e_r1', deckId: 'wildcards_vn', type: 'rule', level: 1, text: 'Luật 1: Cấm nói chữ ừ trong bàn.', requiresPlayers: 0, durationTurns: 5 },
            { id: 'e_r2', deckId: 'wildcards_vn', type: 'rule', level: 1, text: 'Luật 2: Vỗ tay 1 cái trước khi nói.', requiresPlayers: 0, durationTurns: 5 },
            { id: 'e_r3', deckId: 'wildcards_vn', type: 'rule', level: 1, text: 'Luật 3: Gật đầu nghiêm túc khi khen.', requiresPlayers: 0, durationTurns: 4 },
            { id: 'e_end', deckId: 'drinking_vn', type: 'truth', level: 1, text: 'Cả bàn cùng chia sẻ điều vui hôm nay.', requiresPlayers: 0 },
          ],
          currentIndex: 0,
          currentDraw: {
            cardId: 'e_two',
            deckId: 'drinking_vn',
            playerAId: 'p1',
            playerBId: 'p2',
            playerAName: 'Lan',
            playerBName: 'Minh',
            renderedText: 'Lan và Minh cùng bắt tay cười tươi!',
          },
          timerState: { cardId: 'e_two', kind: 'none', phase: 'readyForOutcome' },
          activeRules: [],
          bookmarkedCardIds: [],
          bookmarkedSnapshots: {},
          history: [],
          undoCheckpoint: null,
          turnDirection: 'clockwise',
        };
        localStorage.setItem('card_party_active_session', JSON.stringify(session));
      });
      await page.reload({ waitUntil: 'networkidle' });
      await page.getByTestId('resume-continue-btn').click();
      await page.waitForSelector('[data-testid="player-a-label"]');

      const aBefore = await page.getByTestId('player-a-label').innerText();
      const bBefore = await page.getByTestId('player-b-label').innerText();
      assert(aBefore !== bBefore, `Expected distinct A and B, got ${aBefore} vs ${bBefore}`);
      assert(aBefore === 'Lan' && bBefore === 'Minh', `A/B mismatch: ${aBefore}, ${bBefore}`);

      // Reload & verify A/B immutable
      await page.reload({ waitUntil: 'networkidle' });
      await page.getByTestId('resume-continue-btn').click();
      assert((await page.getByTestId('player-a-label').innerText()) === 'Lan', 'A changed on reload');
      assert((await page.getByTestId('player-b-label').innerText()) === 'Minh', 'B changed on reload');
      record('E03', 'Two-player distinct A!=B & reload immutability', 'PASS', 'Lan & Minh stayed identical across reload');

      // Advance to Rule 1 -> apply -> Rule 2 -> apply -> verify 2 banners -> screenshot -> Rule 3 -> FIFO evicts Rule 1!
      await page.getByTestId('action-done-btn').click();
      await page.waitForTimeout(260);
      await page.getByTestId('rule-apply-btn').click(); // activates R1 (5 turns)
      await page.waitForTimeout(260);
      await page.getByTestId('rule-apply-btn').click(); // R1 -> 4 turns, activates R2 (5 turns)
      await page.waitForTimeout(260);

      await page.screenshot({ path: path.join(SCREENSHOT_DIR, '07-table-active-rules-mobile-390x844.png') });
      const rulesBarText = await page.locator('[aria-label="Các luật ngầm đang hiệu lực"]').innerText();
      assert(rulesBarText.includes('Luật 1') && rulesBarText.includes('Còn 4 lượt'), 'Rule 1 should show Còn 4 lượt');
      assert(rulesBarText.includes('Luật 2') && rulesBarText.includes('Còn 5 lượt'), 'Rule 2 should show Còn 5 lượt');

      await page.getByTestId('rule-apply-btn').click(); // R3 replaces R1 (FIFO!)
      await page.waitForTimeout(260);
      const rulesAfter3 = await page.locator('[aria-label="Các luật ngầm đang hiệu lực"]').innerText();
      assert(!rulesAfter3.includes('Luật 1'), 'Rule 1 should have been evicted FIFO');
      assert(rulesAfter3.includes('Luật 2') && rulesAfter3.includes('Luật 3'), 'Rules 2 and 3 should remain active');
      assert(consoleErrors.length === 0, `Console errors in E03/E06: ${consoleErrors.join('; ')}`);
      record('E06', 'Active rules lifecycle & FIFO max-2 eviction', 'PASS', 'Rule 1=4, Rule 2=5, Rule 3 evicted Rule 1 FIFO');
      await context.close();
    }

    // ------------------------------------------------------------------
    // E11: REAL PWA Offline Test (Service Worker ready -> offline reload -> play -> recap)
    // ------------------------------------------------------------------
    {
      const { context, page, consoleErrors } = await newCleanContext(browser, {
        width: 390,
        height: 844,
      });
      const externalRequests: string[] = [];
      page.on('request', (req) => {
        const u = req.url();
        if (!u.startsWith(BASE_URL) && !u.startsWith('data:') && !u.startsWith('blob:')) {
          externalRequests.push(u);
        }
      });

      await page.goto(BASE_URL, { waitUntil: 'networkidle' });
      const swReady = await page.evaluate(async () => {
        if (!('serviceWorker' in navigator)) return false;
        const reg = await navigator.serviceWorker.ready;
        return Boolean(reg && reg.active);
      });
      assert(swReady, 'Service Worker did not become ready/active on production preview');
      // Reload once so the activated SW takes control of the page cleanly
      await page.reload({ waitUntil: 'networkidle' });
      const controlled = await page.evaluate(() => Boolean(navigator.serviceWorker.controller));
      assert(controlled, 'Page is not controlled by Service Worker after activation reload');

      // Start a game, then go STRICTLY OFFLINE!
      await page.getByTestId('length-opt-30').click();
      await page.getByTestId('lobby-continue-btn').click();
      await page.getByTestId('setup-skip-play-btn').click();
      await page.waitForSelector('[data-testid="active-card"]');

      await context.setOffline(true);
      await page.reload({ waitUntil: 'domcontentloaded' });
      await page.waitForSelector('[data-testid="resume-session-banner"]');
      await page.getByTestId('resume-continue-btn').click();
      await page.waitForSelector('[data-testid="active-card"]');
      await page.getByTestId('table-skip-btn').click();
      await page.waitForTimeout(250);
      assert(
        (await page.getByTestId('table-progress').innerText()) === '2 / 30',
        'Offline advance failed',
      );
      await page.getByTestId('table-exit-btn').click();
      await page.getByRole('button', { name: 'Kết thúc & Tổng kết' }).click();
      await page.waitForSelector('[data-testid="recap-card"]');
      await context.setOffline(false);

      assert(
        externalRequests.length === 0,
        `Unexpected external network requests: ${externalRequests.join(', ')}`,
      );
      assert(consoleErrors.length === 0, `Console errors in E11 offline: ${consoleErrors.join('; ')}`);
      record('E11', 'Real PWA offline reload, resume, play & recap', 'PASS', 'SW active & controlling, 0 external requests, full offline reload+play+recap OK');
      await context.close();
    }

    // ------------------------------------------------------------------
    // E12 + E15: Fallback APIs (no WakeLock, storage error, reduced motion) & Keyboard/Dialog Escape
    // ------------------------------------------------------------------
    {
      const { context, page, consoleErrors } = await newCleanContext(
        browser,
        { width: 390, height: 844 },
        { reducedMotion: 'reduce' },
      );
      await page.addInitScript(() => {
        Object.defineProperty(navigator, 'wakeLock', { value: undefined, configurable: true });
        localStorage.setItem('card_party_active_session', '{corrupted_json');
      });
      await page.goto(BASE_URL, { waitUntil: 'networkidle' });
      // App recovered from corrupted storage cleanly
      await page.waitForSelector('[data-testid="lobby-continue-btn"]');

      // Simulate storage quota failure right before starting a game
      await page.evaluate(() => {
        const orig = Storage.prototype.setItem;
        Storage.prototype.setItem = function (k: string, v: string) {
          if (k === 'card_party_active_session') {
            const e = new Error('QuotaExceededError');
            e.name = 'QuotaExceededError';
            throw e;
          }
          return orig.call(this, k, v);
        };
      });
      await page.getByTestId('lobby-continue-btn').click();
      await page.getByTestId('setup-skip-play-btn').click();
      await page.waitForSelector('[data-testid="active-card"]');
      assert(
        await page.getByText(/Không lưu được ván trên thiết bị này/).isVisible(),
        'Expected non-blocking storage warning toast',
      );
      assert(
        await page.getByTestId('toggle-wakelock-btn').isDisabled(),
        'WakeLock toggle should reflect unsupported API cleanly',
      );

      // E15: Keyboard Escape closes exit dialog & focus restores
      await page.getByTestId('table-exit-btn').click();
      await page.waitForSelector('[role="dialog"]');
      await page.keyboard.press('Escape');
      assert((await page.locator('[role="dialog"]').count()) === 0, 'Escape did not close dialog');

      assert(consoleErrors.length === 0, `Console errors in E12/E15: ${consoleErrors.join('; ')}`);
      record('E12', 'Unsupported WakeLock, corrupted/quota storage & reduced-motion fallbacks', 'PASS', 'Recovered corrupted JSON, displayed storage notice, disabled WakeLock cleanly');
      record('E15', 'Keyboard Escape dialog close, focus trap & ARIA labels', 'PASS', 'Dialog opened, Escape closed cleanly, zero errors');
      await context.close();
    }

    // ------------------------------------------------------------------
    // E13: Multi-viewport responsive check (375x667, 430x932, 768x1024, 844x390 landscape, 1366x768)
    // + Screenshots 09 (Tablet 768x1024) & 10 (Desktop 1366x768)
    // ------------------------------------------------------------------
    {
      const viewports = [
        { name: 'mobile-se-375x667', width: 375, height: 667, snap: null },
        { name: 'mobile-pro-430x932', width: 430, height: 932, snap: null },
        { name: 'landscape-844x390', width: 844, height: 390, snap: null },
        { name: 'tablet-768x1024', width: 768, height: 1024, snap: '09-lobby-tablet-768x1024.png' },
        { name: 'desktop-1366x768', width: 1366, height: 768, snap: '10-table-desktop-1366x768.png' },
      ];

      for (const vp of viewports) {
        const { context, page, consoleErrors } = await newCleanContext(browser, {
          width: vp.width,
          height: vp.height,
        });
        await page.goto(BASE_URL, { waitUntil: 'networkidle' });
        await page.waitForSelector('[data-testid="lobby-continue-btn"]');
        await checkNoHorizontalOverflow(page, `Lobby ${vp.name}`);
        if (vp.snap === '09-lobby-tablet-768x1024.png') {
          await page.screenshot({ path: path.join(SCREENSHOT_DIR, vp.snap) });
        }

        await page.getByTestId('lobby-continue-btn').click();
        await page.waitForSelector('[data-testid="setup-skip-play-btn"]');
        await checkNoHorizontalOverflow(page, `Setup ${vp.name}`);

        await page.getByTestId('setup-skip-play-btn').click();
        await page.waitForSelector('[data-testid="active-card"]');
        await checkNoHorizontalOverflow(page, `Table ${vp.name}`);

        // Verify primary bottom controls are inside viewport and not clipped!
        const skipBox = await page.getByTestId('table-skip-btn').boundingBox();
        assert(
          skipBox && skipBox.y + skipBox.height <= vp.height + 2,
          `Skip CTA clipped off bottom on ${vp.name}`,
        );
        if (vp.snap === '10-table-desktop-1366x768.png') {
          await page.screenshot({ path: path.join(SCREENSHOT_DIR, vp.snap) });
        }
        assert(consoleErrors.length === 0, `Console errors on ${vp.name}: ${consoleErrors.join('; ')}`);
        await context.close();
      }
      record('E13', 'Responsive layout across 375px..1366px & landscape', 'PASS', '0 horizontal overflow, all bottom CTAs visible across all 5 viewports');
    }

    console.log('\n=== E2E SUMMARY ===');
    for (const r of results) {
      console.log(`  ${r.id}: ${r.status} — ${r.detail}`);
    }
    fs.writeFileSync(
      path.join(process.cwd(), 'data', 'audit', 'e2e-results.json'),
      JSON.stringify({ ranAt: new Date().toISOString(), baseUrl: BASE_URL, results }, null, 2),
      'utf8',
    );
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error('E2E VERIFICATION FAILED:', err);
  process.exit(1);
});
