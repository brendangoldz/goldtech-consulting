/* Run manually for an approved public landing page; never runs during site builds. */
const fs = require('node:fs/promises');
const path = require('node:path');
const { parseArgs } = require('node:util');

const root = path.resolve(__dirname, '..');
const manifestPath = path.join(root, 'src/config/caseStudyScreenshots.json');

function parsePublicUrl(value) {
  const url = new URL(value);
  if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash) {
    throw new Error('Use a public HTTPS page URL without credentials, query parameters, or a fragment.');
  }
  return url;
}

async function main() {
  const { values } = parseArgs({ options: { id: { type: 'string' }, url: { type: 'string' }, source: { type: 'string' } } });
  const { id } = values;
  if (!id || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id) || id.length > 80 || !values.url) {
    throw new Error('Usage: npm run screenshots:case-study -- --id <case-study-id> --url <public-https-url> [--source <case-study-website-url>]');
  }

  const url = parsePublicUrl(values.url);
  const source = values.source ? parsePublicUrl(values.source) : url;

  const src = `/projects/case-studies/${id}.png`;
  const destination = path.join(root, 'public', src);
  const manifest = JSON.parse(await fs.readFile(manifestPath, 'utf8'));
  if (Object.hasOwn(manifest, id) && manifest[id].websiteUrl !== source.href) {
    throw new Error(`A different source is already registered for ${id}. Review the manifest and image before changing sources.`);
  }
  try {
    await fs.access(destination);
    if (!Object.hasOwn(manifest, id)) {
      throw new Error(`An unregistered image already exists at ${src}. Review it before registering or moving it.`);
    }
    console.log(`Skipped existing screenshot: ${src}`);
    return;
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }

  const { chromium } = require('playwright');
  const proxyUrl = process.env.HTTPS_PROXY || process.env.https_proxy;
  const proxy = proxyUrl ? new URL(proxyUrl) : null;
  const browser = await chromium.launch(proxy ? { proxy: {
    server: proxy.origin,
    username: proxy.username ? decodeURIComponent(proxy.username) : undefined,
    password: proxy.password ? decodeURIComponent(proxy.password) : undefined,
    bypass: process.env.NO_PROXY || process.env.no_proxy
  } } : {});
  try {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    const approvedHost = url.hostname.replace(/^www\./, '');
    await page.route('**/*', (route) => {
      const request = route.request();
      if (request.isNavigationRequest() && request.frame() === page.mainFrame()) {
        const target = new URL(request.url());
        if (target.protocol !== 'https:' || target.hostname.replace(/^www\./, '') !== approvedHost) {
          return route.abort();
        }
      }
      return route.fallback();
    });
    const response = await page.goto(url.href, { waitUntil: 'load', timeout: 30_000 });
    if (!response?.ok()) throw new Error(`The source did not return a successful page (HTTP ${response?.status() ?? 'unknown'}).`);
    const landed = new URL(page.url());
    if (landed.protocol !== 'https:' || landed.hostname.replace(/^www\./, '') !== approvedHost) {
      throw new Error('The source redirected to a different website. Review the destination before capturing it.');
    }
    if (/(?:^|\/)(?:login|log-in|sign-in|signin|auth)(?:\/|$)/i.test(landed.pathname)
      || await page.locator('input[type=password]').count()) {
      throw new Error('The source opens a sign-in page. Use a public demo URL or an approved screenshot instead.');
    }
    const image = await page.screenshot({ type: 'png', animations: 'disabled', timeout: 15_000 });
    await fs.mkdir(path.dirname(destination), { recursive: true });
    await fs.writeFile(destination, image, { flag: 'wx' });
    try {
      Object.defineProperty(manifest, id, {
        value: { src, websiteUrl: source.href }, enumerable: true, configurable: true
      });
      const temporaryManifest = `${manifestPath}.${process.pid}.tmp`;
      await fs.writeFile(temporaryManifest, `${JSON.stringify(manifest, null, 2)}\n`, { flag: 'wx' });
      await fs.rename(temporaryManifest, manifestPath);
    } catch (error) {
      await fs.rm(destination, { force: true });
      throw error;
    }
    console.log(`Saved ${src}. Review the image before committing it with the manifest.`);
  } finally {
    await browser.close();
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
