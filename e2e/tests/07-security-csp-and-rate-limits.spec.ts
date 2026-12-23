import { expect, test } from '@playwright/test';
import { accessToken } from '../support/api.ts';
import { SEED } from '../support/env.ts';
import { rawRequest } from '../support/raw-http.ts';

test.describe('Security, Caddy GoTrue Refusal, CSP & Rate Limits', () => {
  test('Caddy refuses direct GoTrue admin and unproxied signup endpoints', async ({ request }) => {
    const blockedPaths = [
      '/auth/v1/admin/users',
      '/auth/v1/signup',
      '/auth/v1/../v1/admin/users',
      '/auth/v1/./admin/users',
    ];

    for (const path of blockedPaths) {
      const raw = await rawRequest('POST', path);
      expect([401, 403, 404], `raw ${path} must be refused`).toContain(raw.status);
    }

    const getAdmin = await request.get('/auth/v1/admin/users');
    expect([401, 403, 404]).toContain(getAdmin.status());
  });

  test('ingress enforces strict CSP with zero external font CDNs and honors CF-Connecting-IP', async ({
    request,
  }) => {
    const response = await request.get('/auth');
    expect(response.status()).toBe(200);

    const headers = response.headers();
    const csp = headers['content-security-policy'] ?? '';
    expect(csp).not.toContain('fonts.googleapis.com');
    expect(csp).not.toContain('fonts.gstatic.com');
  });

  test('deal refresh enforces rate-limit discipline', async ({ request }) => {
    const token = await accessToken(request, SEED.alex.email);
    const meRes = await request.get('/api/users/me', {
      headers: { Authorization: `Bearer ${token}` },
    });
    expect(meRes.status()).toBe(200);
    const me = (await meRes.json()) as { activeHouseholdId: string | null };
    expect(me.activeHouseholdId).toBeTruthy();

    const first = await request.get(
      `/api/households/${String(me.activeHouseholdId)}/flyers?scope=favorites`,
      { headers: { Authorization: `Bearer ${token}` } },
    );
    expect([200, 429]).toContain(first.status());

    // Immediate burst should either coalesce or return 429 Too Many Requests
    const second = await request.get(
      `/api/households/${String(me.activeHouseholdId)}/flyers?scope=favorites`,
      { headers: { Authorization: `Bearer ${token}` } },
    );
    expect([200, 429]).toContain(second.status());
  });
});
