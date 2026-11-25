import { Injectable, InjectionToken, inject } from '@angular/core';
import type { z } from 'zod';
import {
  createApiClient,
  type ApiClient,
  type AuthPort,
  type HttpMethod,
} from '../../../lib/api/client';
import { AuthService } from '../auth/auth.service';

export const FETCH_IMPL = new InjectionToken<typeof fetch>('FETCH_IMPL');

@Injectable({ providedIn: 'root' })
export class ApiClientService {
  private readonly auth = inject(AuthService);
  private readonly fetchImpl = inject(FETCH_IMPL, { optional: true });
  private readonly client: ApiClient;

  constructor() {
    const authPort: AuthPort = {
      getAccessToken: () => this.auth.getAccessToken(),
      refreshAccessToken: () => this.auth.refreshAccessToken(),
      onUnauthorized: () => this.auth.onUnauthorized(),
    };

    this.client = createApiClient(authPort, this.fetchImpl ?? fetch);
  }

  request<S extends z.ZodType>(params: {
    method: HttpMethod;
    path: string;
    schema: S;
    body?: unknown;
    signal?: AbortSignal;
  }): Promise<z.infer<S>> {
    return this.client.request(params);
  }

  send(params: {
    method: HttpMethod;
    path: string;
    body?: unknown;
    signal?: AbortSignal;
  }): Promise<void> {
    return this.client.send(params);
  }

  get<T>(path: string, schema: z.ZodType<T>, signal?: AbortSignal): Promise<T> {
    return this.request({
      method: 'GET',
      path,
      schema,
      ...(signal ? { signal } : {}),
    });
  }

  post<T>(path: string, body?: unknown, schema?: z.ZodType<T>, signal?: AbortSignal): Promise<T> {
    if (schema) {
      return this.request({
        method: 'POST',
        path,
        schema,
        ...(body !== undefined ? { body } : {}),
        ...(signal ? { signal } : {}),
      });
    }
    return this.send({
      method: 'POST',
      path,
      ...(body !== undefined ? { body } : {}),
      ...(signal ? { signal } : {}),
    }) as unknown as Promise<T>;
  }

  put<T>(path: string, body?: unknown, schema?: z.ZodType<T>, signal?: AbortSignal): Promise<T> {
    if (schema) {
      return this.request({
        method: 'PUT',
        path,
        schema,
        ...(body !== undefined ? { body } : {}),
        ...(signal ? { signal } : {}),
      });
    }
    return this.send({
      method: 'PUT',
      path,
      ...(body !== undefined ? { body } : {}),
      ...(signal ? { signal } : {}),
    }) as unknown as Promise<T>;
  }

  delete<T = void>(path: string, schema?: z.ZodType<T>, signal?: AbortSignal): Promise<T> {
    if (schema) {
      return this.request({
        method: 'DELETE',
        path,
        schema,
        ...(signal ? { signal } : {}),
      });
    }
    return this.send({
      method: 'DELETE',
      path,
      ...(signal ? { signal } : {}),
    }) as unknown as Promise<T>;
  }
}
