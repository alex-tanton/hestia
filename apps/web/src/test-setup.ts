import '@analogjs/vitest-angular/setup-zone';
import { getTestBed } from '@angular/core/testing';
import {
  BrowserDynamicTestingModule,
  platformBrowserDynamicTesting,
} from '@angular/platform-browser-dynamic/testing';
import '@testing-library/jest-dom/vitest';
import { vi, type MockInstance } from 'vitest';

getTestBed().initTestEnvironment(BrowserDynamicTestingModule, platformBrowserDynamicTesting());

let consoleErrorSpy: MockInstance | null = null;
let consoleWarnSpy: MockInstance | null = null;
let capturedRuntimeErrors: string[] = [];

const formatConsoleArgs = (args: unknown[]): string =>
  args
    .map((arg) => {
      if (arg instanceof Error) {
        return arg.stack ?? arg.message;
      }
      if (typeof arg === 'string') {
        return arg;
      }
      try {
        return JSON.stringify(arg);
      } catch {
        return String(arg);
      }
    })
    .join(' ');

beforeEach(() => {
  capturedRuntimeErrors = [];

  if (!vi.isMockFunction(console.error)) {
    consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation((...args: unknown[]) => {
      capturedRuntimeErrors.push(`[console.error] ${formatConsoleArgs(args)}`);
    });
  } else {
    consoleErrorSpy = null;
  }

  if (!vi.isMockFunction(console.warn)) {
    consoleWarnSpy = vi.spyOn(console, 'warn').mockImplementation((...args: unknown[]) => {
      const formatted = formatConsoleArgs(args);
      if (/\bNG0\d+/.test(formatted)) {
        capturedRuntimeErrors.push(`[NG0*] ${formatted}`);
      }
    });
  } else {
    consoleWarnSpy = null;
  }
});

afterEach(() => {
  consoleErrorSpy?.mockRestore();
  consoleErrorSpy = null;
  consoleWarnSpy?.mockRestore();
  consoleWarnSpy = null;
  getTestBed().resetTestingModule();

  if (capturedRuntimeErrors.length > 0) {
    const errors = [...capturedRuntimeErrors];
    capturedRuntimeErrors = [];
    throw new Error(
      `Unexpected console.error or Angular NG0* runtime warning(s) detected:\n${errors.join('\n')}`,
    );
  }
});

if (typeof window !== 'undefined' && typeof window.matchMedia !== 'function') {
  window.matchMedia = (query: string): MediaQueryList => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(() => false),
  });
}

globalThis.ResizeObserver = class {
  observe = vi.fn();
  unobserve = vi.fn();
  disconnect = vi.fn();
};

if (typeof globalThis.IntersectionObserver === 'undefined') {
  globalThis.IntersectionObserver = class IntersectionObserverShim implements IntersectionObserver {
    readonly root: Element | Document | null = null;
    readonly rootMargin = '0px';
    readonly scrollMargin = '0px';
    readonly thresholds: readonly number[] = [0];
    observe = vi.fn();
    unobserve = vi.fn();
    disconnect = vi.fn();
    takeRecords = (): IntersectionObserverEntry[] => [];
  };
}

window.scrollTo = vi.fn();
Element.prototype.scrollTo = () => undefined;
Element.prototype.scrollIntoView = () => undefined;
