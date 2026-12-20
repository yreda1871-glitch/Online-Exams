// Real-browser (Playwright Chromium) check of a URL through a list of HTTP proxies,
// each paired with a distinct phone device profile.
//
// Credentials come from environment variables (CI) or a local JSON file (never argv):
//   WEBSHARE_USERNAME, WEBSHARE_PASSWORD, WEBSHARE_PROXIES (JSON array of {ip,port,country,city})
//   or CRED_FILE=/path/to/creds.json with {username,password,proxies:[...]}
//
// Device profiles are EMULATION (user agent + viewport + scale), not real hardware.

import fs from 'node:fs';
import path from 'node:path';
import { chromium, devices } from 'playwright';

const TARGET = process.env.TARGET_URL || 'https://yreda1871-glitch.github.io/Online-Exams/student.html';
const OUT_DIR = process.env.OUT_DIR || 'screenshots';
const KNOWN_SELECTOR = process.env.KNOWN_SELECTOR || '#authView, #homePage, h1';
const KNOWN_TEXT = process.env.KNOWN_TEXT || 'منصة الامتحانات الجامعية';
const NAV_TIMEOUT = Number(process.env.NAV_TIMEOUT_MS || 60000);
const IDLE_TIMEOUT = Number(process.env.IDLE_TIMEOUT_MS || 30000);
const ELEMENT_TIMEOUT = Number(process.env.ELEMENT_TIMEOUT_MS || 15000);
const ONLY = process.env.ONLY ? Number(process.env.ONLY) : null;
// No ad impressions: these hosts are aborted before any request leaves the browser.
const AD_HOSTS = [
  'bauval.org',
  'adsterra.com',
  'doubleclick.net',
  'googlesyndication.com',
  'googleadservices.com',
  'adnxs.com',
  'propellerads.com',
  'onclickalgo.com',
  'profitablecpmgate.com',
  'highperformanceformat.com',
  'effectivegatecpm.com',
  'monetag.com',
  'adcash.com',
];
// The site's anonymous visit counter (Supabase RPC log_visit) writes one row per load.
// Default: block it so the test creates no analytics rows. Set RECORD_VISITS=1 to let it
// through with a recognisable device id (the only field that RPC takes) so rows can be deleted.
const RECORD_VISITS = process.env.RECORD_VISITS === '1';
const VISIT_TAG_PREFIX = process.env.VISIT_TAG_PREFIX || 'proxytest';
const FROM = process.env.FROM ? Number(process.env.FROM) : null;
const TO = process.env.TO ? Number(process.env.TO) : null;

// One profile per proxy. Real Playwright descriptors where they exist; explicit
// user agent + viewport for the models Playwright does not ship.
const PROFILES = [
  { label: 'iPhone 15', kind: 'iPhone 15 (Playwright descriptor)', descriptor: 'iPhone 15' },
  { label: 'iPhone 12', kind: 'iPhone 12 (Playwright descriptor)', descriptor: 'iPhone 12' },
  { label: 'Pixel 7', kind: 'Pixel 7 (Playwright descriptor)', descriptor: 'Pixel 7' },
  {
    label: 'Galaxy S23',
    kind: 'Samsung Galaxy S23 (emulated UA + viewport)',
    ua: 'Mozilla/5.0 (Linux; Android 13; SM-S911B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36',
    viewport: { width: 360, height: 780 },
    deviceScaleFactor: 3,
  },
  {
    label: 'Galaxy A15',
    kind: 'Samsung Galaxy A15 (emulated UA + viewport)',
    ua: 'Mozilla/5.0 (Linux; Android 14; SM-A155F) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Mobile Safari/537.36',
    viewport: { width: 360, height: 800 },
    deviceScaleFactor: 2,
  },
  {
    label: 'Huawei',
    kind: 'Huawei P30 (emulated UA + viewport)',
    ua: 'Mozilla/5.0 (Linux; Android 10; HUAWEI ELE-L29) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Mobile Safari/537.36',
    viewport: { width: 360, height: 780 },
    deviceScaleFactor: 3,
  },
  {
    label: 'Oppo',
    kind: 'Oppo Reno 8 (emulated UA + viewport)',
    ua: 'Mozilla/5.0 (Linux; Android 13; CPH2359) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36',
    viewport: { width: 360, height: 800 },
    deviceScaleFactor: 3,
  },
  {
    label: 'Xiaomi',
    kind: 'Xiaomi 13 (emulated UA + viewport)',
    ua: 'Mozilla/5.0 (Linux; Android 13; 2211133G) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36',
    viewport: { width: 393, height: 873 },
    deviceScaleFactor: 3,
  },
  {
    label: 'Realme',
    kind: 'Realme 10 (emulated UA + viewport)',
    ua: 'Mozilla/5.0 (Linux; Android 12; RMX3630) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Mobile Safari/537.36',
    viewport: { width: 360, height: 800 },
    deviceScaleFactor: 2,
  },
  {
    label: 'Vivo',
    kind: 'Vivo V27 (emulated UA + viewport)',
    ua: 'Mozilla/5.0 (Linux; Android 13; V2231) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36',
    viewport: { width: 393, height: 873 },
    deviceScaleFactor: 3,
  },
];

function loadCreds() {
  const fromEnv = process.env.WEBSHARE_USERNAME && process.env.WEBSHARE_PROXIES;
  if (fromEnv) {
    return {
      username: process.env.WEBSHARE_USERNAME,
      password: process.env.WEBSHARE_PASSWORD || '',
      proxies: JSON.parse(process.env.WEBSHARE_PROXIES),
    };
  }
  const file = process.env.CRED_FILE;
  if (file && fs.existsSync(file)) return JSON.parse(fs.readFileSync(file, 'utf8'));
  throw new Error('no proxy credentials: set WEBSHARE_USERNAME/WEBSHARE_PASSWORD/WEBSHARE_PROXIES or CRED_FILE');
}

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

async function runOne(browser, proxy, profile, index) {
  const result = {
    index,
    device: profile.label,
    device_kind: profile.kind,
    proxy: `${proxy.ip}:${proxy.port}`,
    country: proxy.country || '',
    city: proxy.city || '',
    final_url: '',
    http_status: null,
    load_ms: null,
    network_idle: false,
    known_element: false,
    title: '',
    screenshot: '',
    ads_blocked: 0,
    visits_blocked: 0,
    visit_tag: '',
    error: '',
  };
  const shotPath = path.join(OUT_DIR, `${String(index).padStart(2, '0')}-${slug(profile.label)}.png`);
  result.screenshot = shotPath;

  let context;
  try {
    const descriptor = profile.descriptor ? devices[profile.descriptor] : null;
    const options = {
      proxy: {
        server: `http://${proxy.ip}:${proxy.port}`,
        username: loadCredsCache.username,
        password: loadCredsCache.password,
      },
      locale: 'ar-EG',
      timezoneId: 'Africa/Cairo',
      ignoreHTTPSErrors: true,
    };
    if (descriptor) {
      Object.assign(options, descriptor);
      // A distinct locale/timezone stays deterministic even with a device descriptor.
      options.locale = 'ar-EG';
      options.timezoneId = 'Africa/Cairo';
    } else {
      options.userAgent = profile.ua;
      options.viewport = profile.viewport;
      options.deviceScaleFactor = profile.deviceScaleFactor;
      options.isMobile = true;
      options.hasTouch = true;
    }

    context = await browser.newContext(options);

    let adsBlocked = 0;
    let visitsBlocked = 0;
    const isAd = (u) => {
      let host = '';
      try { host = new URL(u).hostname.toLowerCase(); } catch { return false; }
      return AD_HOSTS.some((h) => host === h || host.endsWith(`.${h}`));
    };
    const isVisitRpc = (u) => u.includes('/rest/v1/rpc/log_visit');
    await context.route(
      (url) => isAd(url.toString()) || (!RECORD_VISITS && isVisitRpc(url.toString())),
      (route) => {
        const u = route.request().url();
        if (isAd(u)) adsBlocked += 1;
        else visitsBlocked += 1;
        return route.abort();
      }
    );
    if (RECORD_VISITS) {
      result.visit_tag = `${VISIT_TAG_PREFIX}-${new Date().toISOString().slice(0, 10)}-${slug(profile.label)}`;
      await context.addInitScript((tag) => {
        try { localStorage.setItem('visit_device_id', tag); } catch { /* no storage yet */ }
      }, result.visit_tag);
    }

    const page = await context.newPage();

    const started = Date.now();
    let response;
    try {
      response = await page.goto(TARGET, { waitUntil: 'domcontentloaded', timeout: NAV_TIMEOUT });
    } catch (err) {
      result.error = `navigation failed: ${String(err.message || err).split('\n')[0]}`;
      result.load_ms = Date.now() - started;
      throw err;
    }
    result.http_status = response ? response.status() : null;
    result.final_url = page.url();

    try {
      await page.waitForLoadState('networkidle', { timeout: IDLE_TIMEOUT });
      result.network_idle = true;
    } catch {
      result.network_idle = false;
    }

    try {
      const locator = page.locator(KNOWN_SELECTOR).first();
      await locator.waitFor({ state: 'visible', timeout: ELEMENT_TIMEOUT });
      const text = (await locator.innerText().catch(() => '')) || '';
      result.known_element = text.includes(KNOWN_TEXT) || (await page.locator(KNOWN_SELECTOR).first().isVisible());
    } catch {
      result.known_element = false;
    }

    result.load_ms = Date.now() - started;
    result.title = await page.title().catch(() => '');
    result.final_url = page.url();
    result.ads_blocked = adsBlocked;
    result.visits_blocked = visitsBlocked;

    await page.screenshot({ path: shotPath, fullPage: true });
  } catch (err) {
    result.error = result.error || String(err.message || err).split('\n')[0];
    try {
      if (context) {
        const pages = context.pages();
        if (pages[0]) await pages[0].screenshot({ path: shotPath, fullPage: false });
      }
    } catch {
      /* screenshot of a failed load is best effort */
    }
  } finally {
    if (context) await context.close().catch(() => {});
  }
  return result;
}

let loadCredsCache;
async function main() {
  loadCredsCache = loadCreds();
  fs.mkdirSync(OUT_DIR, { recursive: true });

  const pairs = loadCredsCache.proxies.map((proxy, i) => ({ proxy, profile: PROFILES[i % PROFILES.length] }));
  let todo = ONLY === null ? pairs : [pairs[ONLY]].filter(Boolean);
  if (FROM !== null || TO !== null) {
    todo = todo.filter((_, i) => (FROM === null || i >= FROM) && (TO === null || i <= TO));
  }

  const browser = await chromium.launch({ args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  const results = [];
  const baseIndex = ONLY !== null ? ONLY : FROM !== null ? FROM : 0;
  for (const [n, pair] of todo.entries()) {
    const index = ONLY !== null ? ONLY : baseIndex + n;
    process.stderr.write(`[${index + 1}/${todo.length}] ${pair.profile.label} via ${pair.proxy.ip}:${pair.proxy.port} (${pair.proxy.country || '?'})\n`);
    results.push(await runOne(browser, pair.proxy, pair.profile, index));
  }
  await browser.close();

  results.sort((a, b) => a.index - b.index);
  const resultsFile = process.env.RESULTS_FILE || path.join(OUT_DIR, 'results.json');
  const partial = { target: TARGET, ran_at: new Date().toISOString(), emulation: true, results };
  if (process.env.MERGE === '1' && fs.existsSync(resultsFile)) {
    const prev = JSON.parse(fs.readFileSync(resultsFile, 'utf8'));
    const byIndex = new Map(prev.results.map((r) => [r.index, r]));
    for (const r of results) byIndex.set(r.index, r);
    partial.results = [...byIndex.values()].sort((a, b) => a.index - b.index);
  }
  fs.writeFileSync(resultsFile, JSON.stringify(partial, null, 2));

  const header = ['#', 'Device', 'Proxy exit', 'Final URL', 'HTTP', 'Load ms', 'Element', 'Ads blocked', 'Note'];
  const rows = results.map((r) => [
    String(r.index + 1),
    r.device,
    `${r.city || '?'}, ${r.country || '?'}`,
    r.final_url || '-',
    r.http_status === null ? '-' : String(r.http_status),
    r.load_ms === null ? '-' : String(r.load_ms),
    r.known_element ? 'yes' : 'no',
    String(r.ads_blocked ?? 0),
    r.error ? r.error.slice(0, 80) : r.network_idle ? '' : 'network did not go idle',
  ]);
  const widths = header.map((h, i) => Math.max(h.length, ...rows.map((row) => row[i].length)));
  const line = (cells) => cells.map((c, i) => c.padEnd(widths[i])).join(' | ').trimEnd();
  console.log(line(header));
  console.log(widths.map((w) => '-'.repeat(w)).join('-+-'));
  for (const row of rows) console.log(line(row));
  const ok = results.filter((r) => !r.error && r.known_element).length;
  console.log(`\n${ok}/${results.length} loads rendered the expected element.`);
  if (results.some((r) => r.error)) process.exitCode = 0;
}

main().catch((err) => {
  console.error('fatal:', err.message);
  process.exit(1);
});
