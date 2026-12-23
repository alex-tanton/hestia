import { describe, expect, it, beforeEach, afterEach, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { DOCUMENT } from '@angular/common';
import { ThemeService, type ThemePreference } from './theme.service';

describe('ThemeService', () => {
  let service: ThemeService;
  let mockHtml: HTMLElement;

  beforeEach(() => {
    localStorage.clear();
    mockHtml = document.createElement('html');
    TestBed.configureTestingModule({
      providers: [ThemeService, { provide: DOCUMENT, useValue: { documentElement: mockHtml } }],
    });
  });

  afterEach(() => {
    localStorage.clear();
    TestBed.resetTestingModule();
  });

  it('initializes with default auto preference when localStorage is empty', () => {
    service = TestBed.inject(ThemeService);
    expect(service.preference()).toBe('auto');
  });

  it('initializes with saved preference from localStorage', () => {
    localStorage.setItem('hestia-theme', 'dark');
    service = TestBed.inject(ThemeService);
    expect(service.preference()).toBe('dark');
    expect(service.isDark()).toBe(true);
  });

  it('falls back to auto if localStorage contains invalid preference value', () => {
    localStorage.setItem('hestia-theme', 'invalid-mode');
    service = TestBed.inject(ThemeService);
    expect(service.preference()).toBe('auto');
  });

  it('applies dark-theme class to documentElement when preference is set to dark', () => {
    service = TestBed.inject(ThemeService);
    service.setPreference('dark');
    TestBed.flushEffects();

    expect(service.isDark()).toBe(true);
    expect(mockHtml.classList.contains('dark-theme')).toBe(true);
    expect(localStorage.getItem('hestia-theme')).toBe('dark');
  });

  it('removes dark-theme class when preference is set to light', () => {
    service = TestBed.inject(ThemeService);
    service.setPreference('dark');
    TestBed.flushEffects();
    expect(mockHtml.classList.contains('dark-theme')).toBe(true);

    service.setPreference('light');
    TestBed.flushEffects();
    expect(service.isDark()).toBe(false);
    expect(mockHtml.classList.contains('dark-theme')).toBe(false);
    expect(localStorage.getItem('hestia-theme')).toBe('light');
  });

  it('sanitizes invalid preference values in setPreference to auto', () => {
    service = TestBed.inject(ThemeService);
    service.setPreference('unexpected-value' as ThemePreference);
    expect(service.preference()).toBe('auto');
    expect(localStorage.getItem('hestia-theme')).toBe('auto');
  });

  it('handles localStorage errors gracefully without throwing', () => {
    const setItemSpy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError');
    });

    service = TestBed.inject(ThemeService);
    expect(() => {
      service.setPreference('dark');
    }).not.toThrow();
    expect(service.preference()).toBe('dark');

    setItemSpy.mockRestore();
  });

  it('exposes preference and isDark as readonly signals', () => {
    service = TestBed.inject(ThemeService);
    expect('set' in service.preference).toBe(false);
    expect('update' in service.preference).toBe(false);
    expect('set' in service.isDark).toBe(false);
    expect('update' in service.isDark).toBe(false);
  });
});
