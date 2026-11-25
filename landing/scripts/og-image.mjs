#!/usr/bin/env node
/**
 * Genera public/og.png (1200×630, la imagen al compartir el enlace) a partir de
 * scripts/og.html, con Edge o Chrome sin interfaz. Sin dependencias.
 *
 * Uso: npm run og   (o BROWSER=ruta/al/navegador npm run og)
 */
import { execFileSync } from 'node:child_process';
import { existsSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, '..', 'public', 'og.png');
const page = pathToFileURL(join(here, 'og.html')).href;

const candidates = [
  process.env.BROWSER,
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].filter(Boolean);
const browser = candidates.find((p) => existsSync(p));
if (!browser) {
  console.error('No encontré Edge ni Chrome. Pasa la ruta con BROWSER=...');
  process.exit(1);
}

execFileSync(browser, [
  '--headless=new',
  '--disable-gpu',
  '--hide-scrollbars',
  '--force-device-scale-factor=1',
  '--allow-file-access-from-files',
  '--window-size=1200,630',
  '--virtual-time-budget=2000',
  `--screenshot=${out}`,
  page,
], { stdio: 'inherit' });

console.log(`Listo: ${out} (${Math.round(statSync(out).size / 1024)} KB)`);
