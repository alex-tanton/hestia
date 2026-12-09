import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { z } from 'zod';
import { PROBLEM_CONTENT_TYPE } from '@hestia/shared';
import { ApiClientService, FETCH_IMPL } from './api-client.service';
import { AuthService } from '../auth/auth.service';
import { ApiError } from '../../../lib/api/problem';

const testSchema = z.object({
  id: z.string(),
  name: z.string(),
});

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  });
}

function problemResponse(status: number, detail: string): Response {
  return new Response(
    JSON.stringify({
      type: 'about:blank',
      title: 'Error Title',
      status,
      detail,
    }),
    {
      status,
      headers: { 'content-type': PROBLEM_CONTENT_TYPE },
    },
  );
}

describe('ApiClientService', () => {
  let service: ApiClientService;
  let mockAuth: {
    getAccessToken: ReturnType<typeof vi.fn>;
    refreshAccessToken: ReturnType<typeof vi.fn>;
    onUnauthorized: ReturnType<typeof vi.fn>;
  };
  let mockFetch: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    mockAuth = {
      getAccessToken: vi.fn(() => Promise.resolve('initial-bearer-token')),
      refreshAccessToken: vi.fn(() => Promise.resolve('refreshed-bearer-token')),
      onUnauthorized: vi.fn(() => Promise.resolve()),
    };
    mockFetch = vi.fn();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
    vi.clearAllMocks();
  });

  it('attaches bearer token from AuthService and parses typed responses for GET', async () => {
    mockFetch.mockResolvedValueOnce(jsonResponse({ id: '1', name: 'Item One' }));

    TestBed.configureTestingModule({
      providers: [
        ApiClientService,
        { provide: AuthService, useValue: mockAuth },
        { provide: FETCH_IMPL, useValue: mockFetch },
      ],
    });

    service = TestBed.inject(ApiClientService);

    const result = await service.get('/api/items/1', testSchema);

    expect(result).toEqual({ id: '1', name: 'Item One' });
    expect(mockFetch).toHaveBeenCalledTimes(1);

    const [calledPath, init] = mockFetch.mock.calls[0] as unknown as [string, RequestInit];
    expect(calledPath).toBe('/api/items/1');
    expect(new Headers(init.headers).get('authorization')).toBe('Bearer initial-bearer-token');
  });

  it('handles typed POST requests with request body serialization', async () => {
    mockFetch.mockResolvedValueOnce(jsonResponse({ id: '2', name: 'New Item' }, 201));

    TestBed.configureTestingModule({
      providers: [
        ApiClientService,
        { provide: AuthService, useValue: mockAuth },
        { provide: FETCH_IMPL, useValue: mockFetch },
      ],
    });

    service = TestBed.inject(ApiClientService);

    const created = await service.post('/api/items', { name: 'New Item' }, testSchema);

    expect(created).toEqual({ id: '2', name: 'New Item' });

    const [, init] = mockFetch.mock.calls[0] as unknown as [string, RequestInit];
    expect(init.method).toBe('POST');
    expect(init.body).toBe(JSON.stringify({ name: 'New Item' }));
    expect(new Headers(init.headers).get('content-type')).toBe('application/json');
  });

  it('handles untyped DELETE calls via send', async () => {
    mockFetch.mockResolvedValueOnce(new Response(null, { status: 204 }));

    TestBed.configureTestingModule({
      providers: [
        ApiClientService,
        { provide: AuthService, useValue: mockAuth },
        { provide: FETCH_IMPL, useValue: mockFetch },
      ],
    });

    service = TestBed.inject(ApiClientService);

    await expect(service.delete('/api/items/2')).resolves.toBeUndefined();

    const [, init] = mockFetch.mock.calls[0] as unknown as [string, RequestInit];
    expect(init.method).toBe('DELETE');
  });

  it('retries on 401 with token refresh and transparently recovers', async () => {
    mockFetch
      .mockResolvedValueOnce(problemResponse(401, 'Token expired'))
      .mockResolvedValueOnce(jsonResponse({ id: '1', name: 'Recovered Item' }));

    TestBed.configureTestingModule({
      providers: [
        ApiClientService,
        { provide: AuthService, useValue: mockAuth },
        { provide: FETCH_IMPL, useValue: mockFetch },
      ],
    });

    service = TestBed.inject(ApiClientService);

    const result = await service.get('/api/items/1', testSchema);

    expect(result).toEqual({ id: '1', name: 'Recovered Item' });
    expect(mockAuth.refreshAccessToken).toHaveBeenCalledTimes(1);
    expect(mockAuth.onUnauthorized).not.toHaveBeenCalled();

    const [, retryInit] = mockFetch.mock.calls[1] as unknown as [string, RequestInit];
    expect(new Headers(retryInit.headers).get('authorization')).toBe(
      'Bearer refreshed-bearer-token',
    );
  });

  it('invokes onUnauthorized when 401 persists after token refresh', async () => {
    mockFetch
      .mockResolvedValueOnce(problemResponse(401, 'Token expired'))
      .mockResolvedValueOnce(problemResponse(401, 'Session invalid'));

    TestBed.configureTestingModule({
      providers: [
        ApiClientService,
        { provide: AuthService, useValue: mockAuth },
        { provide: FETCH_IMPL, useValue: mockFetch },
      ],
    });

    service = TestBed.inject(ApiClientService);

    await expect(service.get('/api/items/1', testSchema)).rejects.toThrow(ApiError);
    expect(mockAuth.refreshAccessToken).toHaveBeenCalledTimes(1);
    expect(mockAuth.onUnauthorized).toHaveBeenCalledTimes(1);
  });

  it('parses RFC 7807 problem details and throws ApiError', async () => {
    mockFetch.mockResolvedValueOnce(problemResponse(400, 'Invalid name format'));

    TestBed.configureTestingModule({
      providers: [
        ApiClientService,
        { provide: AuthService, useValue: mockAuth },
        { provide: FETCH_IMPL, useValue: mockFetch },
      ],
    });

    service = TestBed.inject(ApiClientService);

    const error = await service.get('/api/items/1', testSchema).catch((err: unknown) => err);

    expect(error).toBeInstanceOf(ApiError);
    expect((error as ApiError).status).toBe(400);
    expect((error as ApiError).problem?.detail).toBe('Invalid name format');
  });

  it('covers typed and untyped PUT, untyped POST, typed DELETE, and AbortSignal forwarding', async () => {
    const controller = new AbortController();
    mockFetch
      .mockResolvedValueOnce(new Response(null, { status: 204 }))
      .mockResolvedValueOnce(jsonResponse({ id: '3', name: 'Putted' }))
      .mockResolvedValueOnce(new Response(null, { status: 204 }))
      .mockResolvedValueOnce(jsonResponse({ id: '4', name: 'Deleted' }))
      .mockResolvedValueOnce(jsonResponse({ id: '5', name: 'Got' }));

    TestBed.configureTestingModule({
      providers: [
        ApiClientService,
        { provide: AuthService, useValue: mockAuth },
        { provide: FETCH_IMPL, useValue: mockFetch },
      ],
    });
    service = TestBed.inject(ApiClientService);

    await service.post('/api/items', { name: 'Untyped' }, undefined, controller.signal);
    expect(
      await service.put('/api/items/3', { name: 'Putted' }, testSchema, controller.signal),
    ).toEqual({
      id: '3',
      name: 'Putted',
    });
    await service.put('/api/items/3', undefined, undefined, controller.signal);
    expect(await service.delete('/api/items/4', testSchema, controller.signal)).toEqual({
      id: '4',
      name: 'Deleted',
    });
    expect(await service.get('/api/items/5', testSchema, controller.signal)).toEqual({
      id: '5',
      name: 'Got',
    });

    expect(mockFetch).toHaveBeenCalledTimes(5);
  });

  it('covers default fetch fallback, untyped DELETE, bodyless POST, and signal-omitted PUT/DELETE', async () => {
    TestBed.configureTestingModule({
      providers: [ApiClientService, { provide: AuthService, useValue: mockAuth }],
    });
    const defaultService = TestBed.inject(ApiClientService);
    expect(defaultService).toBeTruthy();

    TestBed.resetTestingModule();
    mockFetch
      .mockResolvedValueOnce(new Response(null, { status: 204 }))
      .mockResolvedValueOnce(jsonResponse({ id: '6', name: 'PostNoBody' }))
      .mockResolvedValueOnce(jsonResponse({ id: '7', name: 'PutNoSig' }))
      .mockResolvedValueOnce(jsonResponse({ id: '8', name: 'DelNoSig' }))
      .mockResolvedValueOnce(new Response(null, { status: 204 }));

    TestBed.configureTestingModule({
      providers: [
        ApiClientService,
        { provide: AuthService, useValue: mockAuth },
        { provide: FETCH_IMPL, useValue: mockFetch },
      ],
    });
    service = TestBed.inject(ApiClientService);

    await service.delete('/api/items/6');
    expect(await service.post('/api/items', undefined, testSchema)).toEqual({
      id: '6',
      name: 'PostNoBody',
    });
    expect(await service.put('/api/items/7', { name: 'PutNoSig' }, testSchema)).toEqual({
      id: '7',
      name: 'PutNoSig',
    });
    expect(await service.delete('/api/items/8', testSchema)).toEqual({
      id: '8',
      name: 'DelNoSig',
    });
    await service.post('/api/items');
    expect(mockFetch).toHaveBeenCalledTimes(5);
  });
});
