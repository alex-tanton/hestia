import { Component, Injectable } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideTanStackQuery, QueryClient } from '@tanstack/angular-query';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  BaseDomainQueryService,
  configureOnlineSync,
  createDomainQuery,
  focusManager,
  injectDomainQuery,
  onlineManager,
} from './base-query';

interface TestItem {
  id: string;
  name: string;
}

@Injectable()
class TestDomainService extends BaseDomainQueryService {
  readonly query = this.createQuery(() => ({
    queryKey: ['service-items'],
    queryFn: () => Promise.resolve<TestItem[]>([{ id: '1', name: 'Item 1' }]),
  }));
}

@Component({
  template: '',
  standalone: true,
})
class TestQueryComponent {
  readonly query = injectDomainQuery(() => ({
    queryKey: ['component-items'],
    queryFn: () => Promise.resolve<TestItem[]>([{ id: '2', name: 'Item 2' }]),
  }));
}

describe('base-query', () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    queryClient = new QueryClient({
      defaultOptions: {
        queries: {
          retry: false,
          staleTime: 0,
        },
      },
    });

    TestBed.configureTestingModule({
      providers: [provideTanStackQuery(() => queryClient), TestDomainService],
    });
  });

  afterEach(() => {
    queryClient.clear();
    onlineManager.setOnline(true);
    focusManager.setFocused(true);
  });

  describe('injectDomainQuery', () => {
    it('executes query and updates Signal values reactively upon completion', async () => {
      const fixture = TestBed.createComponent(TestQueryComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.query.data()).toBeUndefined();
      expect(component.query.isLoading()).toBe(true);
      expect(component.query.isError()).toBe(false);
      expect(component.query.error()).toBeNull();

      await vi.waitFor(() => {
        expect(component.query.isLoading()).toBe(false);
        expect(component.query.isSuccess()).toBe(true);
        expect(component.query.data()).toEqual([{ id: '2', name: 'Item 2' }]);
      });
    });

    it('propagates errors without unhandled rejections', async () => {
      const errorQuery = TestBed.runInInjectionContext(() =>
        injectDomainQuery(() => ({
          queryKey: ['failing-query'],
          queryFn: () => Promise.reject(new Error('Network failure')),
          retry: false,
        })),
      );

      await vi.waitFor(() => {
        expect(errorQuery.isLoading()).toBe(false);
        expect(errorQuery.isError()).toBe(true);
        expect(errorQuery.error()).toBeInstanceOf(Error);
        expect(errorQuery.error()?.message).toBe('Network failure');
      });
    });

    it('refetches query on demand via refetch method', async () => {
      let callCount = 0;
      const dynamicQuery = TestBed.runInInjectionContext(() =>
        createDomainQuery(() => ({
          queryKey: ['refetch-items'],
          queryFn: () => {
            callCount++;
            return Promise.resolve({ count: callCount });
          },
        })),
      );

      await vi.waitFor(() => {
        expect(dynamicQuery.data()).toEqual({ count: 1 });
      });

      await dynamicQuery.refetch();

      await vi.waitFor(() => {
        expect(dynamicQuery.data()).toEqual({ count: 2 });
      });
    });
  });

  describe('BaseDomainQueryService', () => {
    it('creates domain query and binds signals within service injection context', async () => {
      const service = TestBed.inject(TestDomainService);

      expect(service.query.isLoading()).toBe(true);

      await vi.waitFor(() => {
        expect(service.query.isLoading()).toBe(false);
        expect(service.query.data()).toEqual([{ id: '1', name: 'Item 1' }]);
      });
    });
  });

  describe('onlineManager auto-sync', () => {
    it('refetches stale queries upon online reconnection', async () => {
      let queryCount = 0;
      const syncQuery = TestBed.runInInjectionContext(() =>
        injectDomainQuery(() => ({
          queryKey: ['sync-items'],
          queryFn: () => {
            queryCount++;
            return Promise.resolve({ count: queryCount });
          },
          staleTime: 0,
        })),
      );

      await vi.waitFor(() => {
        expect(syncQuery.data()).toEqual({ count: 1 });
      });

      // Simulate network disconnection
      onlineManager.setOnline(false);
      expect(onlineManager.isOnline()).toBe(false);

      // Simulate reconnection
      onlineManager.setOnline(true);
      expect(onlineManager.isOnline()).toBe(true);

      // Stale query refetches automatically on reconnect
      await vi.waitFor(() => {
        expect(syncQuery.data()).toEqual({ count: 2 });
      });
    });

    it('exposes active onlineManager and focusManager instances', () => {
      expect(typeof onlineManager.isOnline).toBe('function');
      expect(typeof onlineManager.setOnline).toBe('function');
      expect(typeof focusManager.isFocused).toBe('function');
      expect(typeof focusManager.setFocused).toBe('function');
    });

    it('configures online and focus listeners when configureOnlineSync is called', () => {
      const addEventSpy = vi.spyOn(window, 'addEventListener');
      configureOnlineSync();
      expect(addEventSpy).toHaveBeenCalledWith('online', expect.any(Function), false);
      expect(addEventSpy).toHaveBeenCalledWith('offline', expect.any(Function), false);
      expect(addEventSpy).toHaveBeenCalledWith('visibilitychange', expect.any(Function), false);
      expect(addEventSpy).toHaveBeenCalledWith('focus', expect.any(Function), false);
      addEventSpy.mockRestore();
    });
  });
});
