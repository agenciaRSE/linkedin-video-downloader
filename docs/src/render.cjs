// Genera la portada, la demo y la captura de la web. Uso: PLAYWRIGHT=<ruta a playwright-core> node docs/src/render.cjs
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright-core');
const { execFileSync } = require('child_process');
const fs = require('fs'), os = require('os'), path = require('path');
const { pathToFileURL } = require('url');
(async () => {
  const docs = path.resolve(__dirname, '..');
  const url = pathToFileURL(path.join(__dirname, 'mock.html')).href;
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'lvd-'));
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined });
  const shoot = async (hash, width, height, scale, run) => {
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: scale });
    await page.goto(url + hash);
    await run(page);
    await page.close();
  };
  await shoot('', 1400, 560, 1.5, (p) => p.screenshot({ path: path.join(docs, 'banner.png') }));
  await shoot('#shot', 1120, 696, 1, (p) => p.screenshot({ path: path.join(docs, 'screenshot.png') }));
  await shoot('#only', 640, 460, 1, async (p) => {
    for (let i = 0; i < 48; i++) {
      await p.evaluate((n) => frame(n), i);
      await p.screenshot({ path: path.join(tmp, `${String(i).padStart(2, '0')}.png`) });
    }
  });
  await browser.close();
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', '16', '-i', path.join(tmp, '%02d.png'), '-vf',
    'tpad=stop_mode=clone:stop_duration=1.5,split[a][b];[a]palettegen=max_colors=160[p];[b][p]paletteuse=dither=bayer:bayer_scale=4', path.join(docs, 'demo.gif')]);
})();
