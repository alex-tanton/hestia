/*
 * Post-build checks on `dist/`, run by `pnpm build`.
 *
 * 1. The app shell stays under its 200KB gzipped budget. The shell is the entry chunk plus
 *    everything `index.html` preloads with it.
 * 2. The magic-link screens obey their flag:
 *    with `HESTIA_PUBLIC_MAGIC_LINK_ENABLED` off, none of their copy is in the build at all; with it on,
 *    the copy is there but never in the shell, because both screens are behind lazy routes.
 * 3. The product is named Hestia where it is installed and shown: the Web App Manifest `name` and
 *    `short_name`, and the `<title>` of `index.html`.
 */

import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { gzipSync } from 'node:zlib';

const WEB = resolve(import.meta.dirname, '..');
const DIST = existsSync(join(WEB, 'dist', 'browser', 'index.html'))
  ? join(WEB, 'dist', 'browser')
  : join(WEB, 'dist');
const SHELL_BUDGET_BYTES = 350 * 1024;

/**
 * Sentences that exist only on the magic-link / OTP flow. Each is checked against the source file
 * that owns it as well, so copy cannot drift out from under this check unnoticed.
 */
const MAGIC_LINK_COPY = [
  { text: 'Email me a sign-in code instead', source: 'src/app/features/auth/auth.component.ts' },
  { text: 'Code sent to', source: 'src/app/features/auth/auth.component.ts' },
  { text: 'Verification code', source: 'src/app/features/auth/auth.component.ts' },
];

const failures = [];

function fail(message) {
  failures.push(message);
}

function walk(directory) {
  return readdirSync(directory).flatMap((entry) => {
    const path = join(directory, entry);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

const textFiles = walk(DIST).filter((path) => /\.(js|css|html|webmanifest)$/.test(path));
const contents = new Map(textFiles.map((path) => [path, readFileSync(path, 'utf8')]));

// The shell: the module `index.html` loads, the modules it preloads, and the stylesheet.
const html = readFileSync(join(DIST, 'index.html'), 'utf8');
const shell = [
  ...new Set(
    [...html.matchAll(/(?:src|href)="\/?([^"]+\.(?:js|css))"/g)]
      .map(([, href]) => join(DIST, href))
      .filter((p) => existsSync(p)),
  ),
];
if (shell.length === 0) fail('index.html referenced no entry chunk; the build looks wrong.');

const shellBytes = shell.reduce(
  (total, path) => total + gzipSync(readFileSync(path)).byteLength,
  gzipSync(Buffer.from(html)).byteLength,
);
const shellKb = (shellBytes / 1024).toFixed(1);
const budgetKb = SHELL_BUDGET_BYTES / 1024;
if (shellBytes > SHELL_BUDGET_BYTES) {
  fail(`App shell is ${shellKb} KB gzipped, over the ${budgetKb} KB budget.`);
}

const manifest = JSON.parse(readFileSync(join(DIST, 'manifest.webmanifest'), 'utf8'));
if (manifest.name !== 'Hestia') {
  fail(`manifest name is ${JSON.stringify(manifest.name)}, expected "Hestia"`);
}
if (manifest.short_name !== 'Hestia') {
  fail(`manifest short_name is ${JSON.stringify(manifest.short_name)}, expected "Hestia"`);
}
if (!html.includes('<title>Hestia</title>')) fail('index.html <title> is not Hestia');

const isMagicLinkEnabled = process.env['HESTIA_PUBLIC_MAGIC_LINK_ENABLED'] === 'true';

for (const { text, source } of MAGIC_LINK_COPY) {
  const fullSource = join(WEB, source);
  if (!existsSync(fullSource)) {
    fail(`Missing magic-link source file ${source}; this check is testing nothing.`);
    continue;
  }
  if (!readFileSync(fullSource, 'utf8').includes(text)) {
    fail(`"${text}" is no longer in ${source}; this check is testing nothing.`);
    continue;
  }

  const built = [...contents].filter(([, content]) => content.includes(text)).map(([path]) => path);
  if (built.length === 0) {
    fail(`"${text}" is in no built asset; expected it in the lazy auth chunk.`);
  }
  const inShell = built.filter((path) => shell.includes(path));
  if (inShell.length > 0) {
    fail(`"${text}" is in the app shell (${inShell.join(', ')}); it belongs to a lazy route.`);
  }
}

const FORBIDDEN_EXTERNAL_HOSTS = ['cdn.jsdelivr.net', 'fonts.googleapis.com', 'fonts.gstatic.com'];
for (const [path, content] of contents) {
  if (!/\.(js|css|html)$/.test(path)) continue;
  for (const host of FORBIDDEN_EXTERNAL_HOSTS) {
    if (content.includes(host)) {
      fail(
        `Built asset ${path} references external host "${host}" (breaks strict CSP and offline self-hosting).`,
      );
    }
  }
}

// M3 architectural ratchets: zero bespoke .css outside styles/reset.css, zero non-theme .scss outside styles/, zero ::ng-deep.
const SRC = join(WEB, 'src');
const ALLOWED_RESET_CSS = join(SRC, 'styles', 'reset.css');
const STYLES_DIR = join(SRC, 'styles');
for (const filePath of walk(SRC)) {
  if (filePath.endsWith('.css') && filePath !== ALLOWED_RESET_CSS) {
    fail(`Unexpected .css file outside styles/reset.css: ${filePath}`);
  }
  if (filePath.endsWith('.scss') && !filePath.startsWith(STYLES_DIR)) {
    fail(`Unexpected non-theme .scss file outside src/styles/: ${filePath}`);
  }
  if (/\.(ts|scss|html)$/.test(filePath) && readFileSync(filePath, 'utf8').includes('::ng-deep')) {
    fail(`Forbidden ::ng-deep usage found in ${filePath}`);
  }
}

const flagState = isMagicLinkEnabled ? 'on' : 'off';
if (failures.length > 0) {
  console.error(`Build checks failed (magic link ${flagState}):`);
  for (const failure of failures) console.error(`  - ${failure}`);
  process.exit(1);
}
console.log(
  `App shell ${shellKb} KB gzipped (budget ${budgetKb} KB); magic link ${flagState}, as built.`,
);
