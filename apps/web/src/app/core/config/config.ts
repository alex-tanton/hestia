import { parseClientConfig, type ClientConfig } from '@hestia/shared';

export function readClientConfig(): ClientConfig {
  const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
  const proc = (globalThis as unknown as { process?: { env?: Record<string, string | undefined> } })
    .process;
  const getEnv = (key: string): string | undefined => {
    return env?.[key] ?? proc?.env?.[key];
  };

  return parseClientConfig({
    HESTIA_PUBLIC_MAGIC_LINK_ENABLED: getEnv('HESTIA_PUBLIC_MAGIC_LINK_ENABLED'),
    HESTIA_PUBLIC_SUPABASE_ANON_KEY: getEnv('HESTIA_PUBLIC_SUPABASE_ANON_KEY'),
    HESTIA_PUBLIC_VAPID_KEY: getEnv('HESTIA_PUBLIC_VAPID_KEY'),
  });
}

/**
 * Accessor for validated client configuration.
 * Uses dynamic getters so that test overrides (e.g. vi.stubEnv) take effect immediately.
 */
export const config: ClientConfig = {
  get magicLinkEnabled(): boolean {
    return readClientConfig().magicLinkEnabled;
  },
  get supabaseAnonKey(): string {
    return readClientConfig().supabaseAnonKey;
  },
  get vapidPublicKey(): string {
    return readClientConfig().vapidPublicKey;
  },
};
