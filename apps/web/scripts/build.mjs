import { execFileSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const WEB = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const ngCli = resolve(WEB, 'node_modules', '@angular', 'cli', 'bin', 'ng.js');

const ENV_DEFINES = [
  ['HESTIA_PUBLIC_MAGIC_LINK_ENABLED', '__HESTIA_PUBLIC_MAGIC_LINK_ENABLED__'],
  ['HESTIA_PUBLIC_SUPABASE_ANON_KEY', '__HESTIA_PUBLIC_SUPABASE_ANON_KEY__'],
  ['HESTIA_PUBLIC_VAPID_KEY', '__HESTIA_PUBLIC_VAPID_KEY__'],
];

const defineArgs = ENV_DEFINES.map(([envKey, defineName]) => {
  const val = process.env[envKey];
  return `--define=${defineName}=${val !== undefined ? JSON.stringify(val) : 'undefined'}`;
});

execFileSync(process.execPath, [ngCli, 'build', ...defineArgs], {
  cwd: WEB,
  stdio: 'inherit',
});
