import angular from '@analogjs/vite-plugin-angular';
import { defineConfig } from 'vitest/config';
import pkg from './package.json' with { type: 'json' };

const proxy = {
  '/api': { target: process.env['HESTIA_DEV_API'] ?? 'http://127.0.0.1:3000', changeOrigin: true },
  '/auth/v1': {
    target: process.env['HESTIA_DEV_SUPABASE'] ?? 'http://127.0.0.1:54321',
    changeOrigin: true,
  },
  '/realtime/v1': {
    target: process.env['HESTIA_DEV_SUPABASE'] ?? 'http://127.0.0.1:54321',
    changeOrigin: true,
    ws: true,
  },
};

export default defineConfig({
  oxc: false,
  envPrefix: 'HESTIA_PUBLIC_',
  define: { __APP_VERSION__: JSON.stringify(pkg.version) },
  server: { proxy },
  plugins: [angular({ tsconfig: './tsconfig.spec.json' })],
  test: {
    globals: true,
    environment: 'jsdom',
    include: ['src/**/*.spec.ts'],
    setupFiles: ['src/test-setup.ts', '../../test/clock-setup.mjs'],
    globalSetup: ['../../test/global-tz.mjs'],
    testTimeout: 30_000,
    coverage: {
      provider: 'v8',
      include: ['src/**/*.ts'],
      exclude: ['src/**/*.spec.ts', 'src/main.ts', 'src/test-setup.ts', 'src/app/testing/**'],
      reporter: ['text', 'html', 'json-summary'],
      thresholds: { statements: 85, branches: 80, functions: 80, lines: 85 },
    },
  },
});
