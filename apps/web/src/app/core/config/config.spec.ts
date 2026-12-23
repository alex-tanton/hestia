import { afterEach, describe, expect, it, vi } from 'vitest';
import { config, readClientConfig } from './config';

describe('client config', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it('reads default environment configuration', () => {
    vi.stubEnv('HESTIA_PUBLIC_MAGIC_LINK_ENABLED', 'true');
    vi.stubEnv('HESTIA_PUBLIC_SUPABASE_ANON_KEY', 'test-anon-key');
    vi.stubEnv('HESTIA_PUBLIC_VAPID_KEY', 'test-vapid-key');

    const result = readClientConfig();
    expect(result.magicLinkEnabled).toBe(true);
    expect(result.supabaseAnonKey).toBe('test-anon-key');
    expect(result.vapidPublicKey).toBe('test-vapid-key');

    expect(config.magicLinkEnabled).toBe(true);
    expect(config.supabaseAnonKey).toBe('test-anon-key');
    expect(config.vapidPublicKey).toBe('test-vapid-key');
  });

  it('correctly parses magic link disabled', () => {
    vi.stubEnv('HESTIA_PUBLIC_MAGIC_LINK_ENABLED', 'false');
    vi.stubEnv('HESTIA_PUBLIC_SUPABASE_ANON_KEY', 'anon-key-2');
    vi.stubEnv('HESTIA_PUBLIC_VAPID_KEY', 'vapid-key-2');

    expect(config.magicLinkEnabled).toBe(false);
    expect(config.supabaseAnonKey).toBe('anon-key-2');
    expect(config.vapidPublicKey).toBe('vapid-key-2');
  });

  it('safely handles missing environment objects without throwing', () => {
    vi.stubEnv('HESTIA_PUBLIC_MAGIC_LINK_ENABLED', 'false');
    vi.stubEnv('HESTIA_PUBLIC_SUPABASE_ANON_KEY', 'default-key');
    vi.stubEnv('HESTIA_PUBLIC_VAPID_KEY', 'default-vapid');

    expect(() => readClientConfig()).not.toThrow();
  });

  it('falls back to build-time __HESTIA_PUBLIC_*__ globals when env is absent', () => {
    vi.stubGlobal('__HESTIA_PUBLIC_MAGIC_LINK_ENABLED__', 'true');
    vi.stubGlobal('__HESTIA_PUBLIC_SUPABASE_ANON_KEY__', 'build-anon-key');
    vi.stubGlobal('__HESTIA_PUBLIC_VAPID_KEY__', 'build-vapid-key');

    const prevMagic = process.env['HESTIA_PUBLIC_MAGIC_LINK_ENABLED'];
    const prevAnon = process.env['HESTIA_PUBLIC_SUPABASE_ANON_KEY'];
    const prevVapid = process.env['HESTIA_PUBLIC_VAPID_KEY'];
    delete process.env['HESTIA_PUBLIC_MAGIC_LINK_ENABLED'];
    delete process.env['HESTIA_PUBLIC_SUPABASE_ANON_KEY'];
    delete process.env['HESTIA_PUBLIC_VAPID_KEY'];

    try {
      const result = readClientConfig();
      expect(result.magicLinkEnabled).toBe(true);
      expect(result.supabaseAnonKey).toBe('build-anon-key');
      expect(result.vapidPublicKey).toBe('build-vapid-key');
    } finally {
      if (prevMagic !== undefined) process.env['HESTIA_PUBLIC_MAGIC_LINK_ENABLED'] = prevMagic;
      if (prevAnon !== undefined) process.env['HESTIA_PUBLIC_SUPABASE_ANON_KEY'] = prevAnon;
      if (prevVapid !== undefined) process.env['HESTIA_PUBLIC_VAPID_KEY'] = prevVapid;
    }
  });
});
