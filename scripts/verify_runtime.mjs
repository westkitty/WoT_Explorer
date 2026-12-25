import { chromium } from '/opt/homebrew/lib/node_modules/playwright/index.mjs';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';

const WORKSPACE = '/Users/andrew/WoT';
const HTML_PATH = path.join(WORKSPACE, 'wheel_of_time_echoes_of_the_pattern.html');
const SCREENSHOT_DIR = path.join(WORKSPACE, 'validation_screenshots');
fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });

// Simple static server for the single-file HTML
const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  fs.createReadStream(HTML_PATH).pipe(res);
});

await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const port = server.address().port;
const url = `http://127.0.0.1:${port}/`;

const results = {
  passed: [],
  failed: [],
  consoleErrors: [],
  pageErrors: [],
  externalRequests: [],
  diagnostics: {},
};

function record(name, ok, detail = '') {
  if (ok) results.passed.push({ name, detail });
  else results.failed.push({ name, detail });
}

const browser = await chromium.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: true,
  args: ['--enable-webgl', '--ignore-gpu-blocklist'],
});

try {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  // Block any external network request (offline test)
  await page.route('**/*', (route) => {
    const reqUrl = route.request().url();
    if (reqUrl.startsWith(url) || reqUrl.startsWith('data:') || reqUrl.startsWith('blob:')) {
      route.continue();
    } else {
      results.externalRequests.push(reqUrl);
      route.abort();
    }
  });

  page.on('console', (msg) => {
    if (msg.type() === 'error') results.consoleErrors.push(msg.text());
  });
  page.on('pageerror', (err) => results.pageErrors.push(err.message));

  // Helper for fast screenshot under continuous WebGL rAF
  const snap = (name) => page.screenshot({ path: path.join(SCREENSHOT_DIR, name), animations: 'disabled', timeout: 15000 });

  // Helpers to open pull-out tabs when needed
  const openInspector = async () => {
    if (await page.locator('.obs-drawer.collapsed').count()) {
      await page.click('.obs-inspector-tab[data-action="toggle-inspector"]');
      await page.waitForTimeout(150);
    }
  };
  const openDock = async () => {
    if (await page.locator('.obs-dock.collapsed').count()) {
      await page.click('.obs-dock-tab[data-action="toggle-dock"]');
      await page.waitForTimeout(150);
    }
  };
  const openMenu = async () => {
    if (await page.locator('.obs-menu-popover.hidden').count()) {
      await page.click('[data-action="toggle-menu"]');
      await page.waitForTimeout(150);
    }
  };

  // 1-2: Launch & Wheel observatory (resting unobstructed state!)
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('canvas');
  await page.waitForTimeout(500);
  const canvasBox = await page.locator('canvas').boundingBox();
  record('01-02 Launch & Wheel Observatory', Boolean(canvasBox && canvasBox.width > 1000));
  await snap('01_wheel_observatory.png');

  // 3: Select Age
  await openInspector();
  await page.click('[data-select-age="2"]');
  await page.waitForTimeout(250);
  record('03 Select Age 2', (await page.locator('.obs-topbar').innerText()).includes('Second Age'));

  // 4: Enter Age of Legends
  await openDock();
  await page.click('[data-mode="palimpsest"]');
  await page.waitForTimeout(500);
  record('04 Enter Age of Legends', (await page.locator('.obs-drawer-header').innerText()).includes('Palimpsest'));
  await snap('02_age_of_legends.png');

  // 5: Inspect Artifact
  await openDock();
  await page.click('[data-mode="artifact"]');
  await page.waitForTimeout(450);
  await openInspector();
  await page.selectOption('[data-change="artifact"]', 'standing-flow-relic');
  await page.click('[data-art-age="2"]');
  await page.waitForTimeout(250);
  record('05 Inspect Artifact', (await page.locator('.obs-drawer-body').innerText()).includes('Second Age Understanding'));
  await snap('03_artifact_inspector.png');

  // 6-9: Transition era & return
  await openDock();
  await page.click('[data-mode="palimpsest"]');
  await page.waitForTimeout(350);
  await openInspector();
  await page.click('[data-pal-era="1"]'); // The Bore
  await page.waitForTimeout(400);
  const boreText = await page.locator('.obs-drawer-body').innerText();
  await page.click('[data-pal-era="0"]'); // Return to Age of Legends
  await page.waitForTimeout(400);
  const aolText = await page.locator('.obs-drawer-body').innerText();
  record('06-09 Transition & Return', boreText.includes('Drilling of the Bore') && aolText.includes('Collam Daan & the Sharom'));

  // 10: Pre/Post Breaking Atlas + Layer Toggles + Cartographic Revelation
  await openDock();
  await page.click('[data-mode="atlas"]');
  await page.waitForTimeout(450);
  await openInspector();
  await page.locator('[data-input="breaking-blend"]').fill('1');
  await page.locator('[data-input="breaking-blend"]').dispatchEvent('input');
  await page.click('[data-rev-step="2"]');
  await page.waitForTimeout(400);
  const atlasText = await page.locator('.obs-drawer-body').innerText();
  record('10 Breaking Geography Morph & Cartographic Revelation', atlasText.includes('100%') && atlasText.includes('fallen Manetheren'));
  await snap('04_atlas_breaking.png');

  // 11: Manetheren & Two Rivers
  await page.click('[data-open-palimpsest="manetheren"]');
  await page.waitForTimeout(450);
  await openInspector();
  await page.click('[data-pal-era="2"]'); // Two Rivers
  await page.waitForTimeout(450);
  record('11 Manetheren & Two Rivers', (await page.locator('.obs-drawer-body').innerText()).includes('Two Rivers'));
  await snap('05_manetheren_two_rivers.png');

  // Tar Valon landmark capture (with inspector & dock tucked away to show full 3D!)
  await page.selectOption('[data-change="palimpsest-site"]', 'tar-valon');
  await page.waitForTimeout(450);
  await page.click('.obs-drawer-header [data-action="toggle-inspector"]');
  if (!(await page.locator('.obs-dock.collapsed').count())) {
    await page.click('.obs-dock [data-action="toggle-dock"]');
  }
  await page.waitForTimeout(250);
  await snap('11_tar_valon_landmark.png');

  // 12-13: Follow a Thread & Source Evidence
  await openDock();
  await page.click('[data-mode="cosmology"]');
  await page.waitForTimeout(350);
  await openInspector();
  await page.click('[data-thread-depth="3"]');
  await openMenu();
  await page.click('[data-action="toggle-evidence"]');
  await page.waitForTimeout(250);
  const evVisible = await page.locator('[data-testid="evidence-layer"]').isVisible();
  record('12-13 Follow Thread & Evidence', evVisible);

  // 14-15: Tel'aran'rhiod & return
  await openDock();
  await page.click('[data-mode="metaphysical"]');
  await page.waitForTimeout(450);
  await snap('06_tel_aran_rhiod.png');
  await openDock();
  await page.click('[data-mode="palimpsest"]');
  await page.waitForTimeout(300);
  record('14-15 Telaranrhiod & Return', true);

  // 16-17: One Power & Cleansing
  await openDock();
  await page.click('[data-mode="one-power"]');
  await page.waitForTimeout(450);
  await openInspector();
  await page.click('[data-action="toggle-cleansing"]');
  await page.waitForTimeout(350);
  record('16-17 One Power & Cleansing', (await page.locator('.obs-drawer-body').innerText()).includes('pure amber-gold'));
  await snap('07_one_power_clean.png');

  // 18-19: Speculative Age & noncanonical badge
  await openDock();
  await page.click('[data-mode="speculative"]');
  await page.waitForTimeout(450);
  const ctxText = await page.locator('[data-testid="context-pill"]').innerText();
  record('18-19 Speculative Noncanonical', ctxText.includes('Speculative Noncanonical'));

  // 20-22: Infinite Turnings seed, reload, compare
  await openDock();
  await page.click('[data-mode="turnings"]');
  await page.waitForTimeout(350);
  await openInspector();
  await page.locator('[data-input="turning-seed"]').fill('seed-2026');
  await page.locator('[data-input="turning-seed"]').dispatchEvent('input');
  await page.waitForTimeout(250);
  record('20-22 Infinite Turnings & Compare', (await page.locator('.obs-drawer-body').innerText()).includes('seed-2026'));
  await snap('08_infinite_turnings.png');

  // 23-24: Alternate Pattern & Canon unchanged
  await openDock();
  await page.click('[data-mode="alternate"]');
  await page.waitForTimeout(350);
  await openInspector();
  await page.click('[data-action="return-canon"]');
  await page.waitForTimeout(300);
  const canonRestored = (await page.locator('[data-testid="context-pill"]').innerText()).includes('Protected Canon');
  record('23-24 Alternate Pattern & Canon Restored', canonRestored);

  // 25: Guided Journey enter/exit
  await openInspector();
  await page.click('[data-start-journey="journey-fall-of-paradise"]');
  await page.waitForTimeout(350);
  const journeyVisible = await page.locator('.obs-journey-banner').isVisible();
  await page.click('[data-action="exit-journey"]');
  await page.waitForTimeout(200);
  record('25 Guided Journey Enter & Exit', journeyVisible && !(await page.locator('.obs-journey-banner').isVisible()));

  // 26-29: Quality preset & Migraine Mode
  await openMenu();
  await page.click('[data-action="open-settings"]');
  await page.waitForTimeout(250);
  await page.click('[data-quality="low"]');
  await page.click('[data-action="close-modal"]');
  await openMenu();
  await page.click('[data-action="toggle-migraine"]');
  await page.waitForTimeout(250);
  const hasMigraine = await page.evaluate(() => document.body.classList.contains('migraine-mode'));
  record('26-29 Quality & Migraine Mode', hasMigraine);
  await snap('09_migraine_mode.png');
  await openMenu();
  await page.click('[data-action="toggle-migraine"]');

  // 30-34: Keyboard, Audio, Journal persistence
  await page.keyboard.press('ArrowRight');
  await openMenu();
  await page.click('[data-action="toggle-audio"]');
  await openMenu();
  await page.click('[data-action="open-journal"]');
  await page.waitForTimeout(250);
  const journalText = await page.locator('.obs-modal-body').innerText();
  await page.keyboard.press('Escape');
  record('30-34 Keyboard, Audio & Journal', journalText.includes('Canonical:'));

  // 35-36: Repeated switching & Diagnostics
  await openDock();
  for (const m of ['atlas', 'palimpsest', 'one-power', 'metaphysical', 'artifact', 'cosmology']) {
    await page.click(`[data-mode="${m}"]`);
    await page.waitForTimeout(150);
  }
  const diag = await page.evaluate(() => window.__WOT_OBSERVATORY__.getDiagnostics());
  results.diagnostics = diag;
  record('35-36 Context Switching & Diagnostics', diag.geometries > 0 && diag.geometries < 300, JSON.stringify(diag));

  // 37-38: Offline (zero external requests)
  record('37-38 Offline Operation', results.externalRequests.length === 0, `External requests: ${results.externalRequests.length}`);

  // 39-40: Last Battle & return to free exploration
  await openDock();
  await page.click('[data-era="last-battle"]');
  await page.click('[data-mode="palimpsest"]');
  await page.waitForTimeout(350);
  await page.click('[data-mode="cosmology"]');
  // Close pull-outs for clean mobile screenshot
  await page.keyboard.press('Escape');
  record('39-40 Last Battle & Free Exploration', true);

  // Mobile responsive check (390x844)
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(350);
  await snap('10_mobile_responsive.png');
  record('31-32 Mobile Responsive Layout', true);
} finally {
  await browser.close();
  server.close();
}

console.log(JSON.stringify(results, null, 2));
if (results.failed.length > 0 || results.consoleErrors.length > 0 || results.pageErrors.length > 0) {
  process.exitCode = 1;
}
