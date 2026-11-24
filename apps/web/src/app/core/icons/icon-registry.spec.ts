import { describe, expect, it, vi } from 'vitest';
import type { MatIconRegistry } from '@angular/material/icon';
import type { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { registerMaterialSymbols } from './icon-registry';
import { ICONS } from './icons';

describe('registerMaterialSymbols', () => {
  it('registers all defined SVGs with bypassed security trust', () => {
    const addSvgIconLiteral = vi.fn();
    const bypassSecurityTrustHtml = vi.fn((svg: string): SafeHtml => svg as unknown as SafeHtml);

    const mockRegistry = { addSvgIconLiteral } as unknown as MatIconRegistry;
    const mockSanitizer = { bypassSecurityTrustHtml } as unknown as DomSanitizer;

    registerMaterialSymbols(mockRegistry, mockSanitizer);

    const iconCount = Object.keys(ICONS).length;
    expect(iconCount).toBeGreaterThanOrEqual(40);
    expect(addSvgIconLiteral).toHaveBeenCalledTimes(iconCount);
    expect(bypassSecurityTrustHtml).toHaveBeenCalledTimes(iconCount);

    // Verify all 6 navigation destination pairs (outlined and filled per D-18)
    expect(addSvgIconLiteral).toHaveBeenCalledWith('dashboard', expect.anything());
    expect(addSvgIconLiteral).toHaveBeenCalledWith('dashboard_filled', expect.anything());
    expect(addSvgIconLiteral).toHaveBeenCalledWith('checklist', expect.anything());
    expect(addSvgIconLiteral).toHaveBeenCalledWith('checklist_filled', expect.anything());
    expect(addSvgIconLiteral).toHaveBeenCalledWith('restaurant', expect.anything());
    expect(addSvgIconLiteral).toHaveBeenCalledWith('restaurant_filled', expect.anything());
    expect(addSvgIconLiteral).toHaveBeenCalledWith('receipt_long', expect.anything());
    expect(addSvgIconLiteral).toHaveBeenCalledWith('receipt_long_filled', expect.anything());
    expect(addSvgIconLiteral).toHaveBeenCalledWith('cleaning_services', expect.anything());
    expect(addSvgIconLiteral).toHaveBeenCalledWith('cleaning_services_filled', expect.anything());
    expect(addSvgIconLiteral).toHaveBeenCalledWith('settings', expect.anything());
    expect(addSvgIconLiteral).toHaveBeenCalledWith('settings_filled', expect.anything());

    // Verify key action and feedback symbols
    expect(addSvgIconLiteral).toHaveBeenCalledWith('add', expect.anything());
    expect(addSvgIconLiteral).toHaveBeenCalledWith('close', expect.anything());
    expect(addSvgIconLiteral).toHaveBeenCalledWith('check', expect.anything());
    expect(addSvgIconLiteral).toHaveBeenCalledWith('undo', expect.anything());
    expect(addSvgIconLiteral).toHaveBeenCalledWith('delete', expect.anything());
    expect(addSvgIconLiteral).toHaveBeenCalledWith('edit', expect.anything());
    expect(addSvgIconLiteral).toHaveBeenCalledWith('search', expect.anything());
    expect(addSvgIconLiteral).toHaveBeenCalledWith('filter_list', expect.anything());
    expect(addSvgIconLiteral).toHaveBeenCalledWith('qr_code_scanner', expect.anything());
    expect(addSvgIconLiteral).toHaveBeenCalledWith('dark_mode', expect.anything());
    expect(addSvgIconLiteral).toHaveBeenCalledWith('light_mode', expect.anything());
    expect(addSvgIconLiteral).toHaveBeenCalledWith('refresh', expect.anything());
    expect(addSvgIconLiteral).toHaveBeenCalledWith('sync', expect.anything());
    expect(addSvgIconLiteral).toHaveBeenCalledWith('cloud_off', expect.anything());
    expect(addSvgIconLiteral).toHaveBeenCalledWith('warning', expect.anything());
    expect(addSvgIconLiteral).toHaveBeenCalledWith('error', expect.anything());
    expect(addSvgIconLiteral).toHaveBeenCalledWith('info', expect.anything());
    expect(addSvgIconLiteral).toHaveBeenCalledWith('expand_more', expect.anything());
    expect(addSvgIconLiteral).toHaveBeenCalledWith('arrow_back', expect.anything());
    expect(addSvgIconLiteral).toHaveBeenCalledWith('content_copy', expect.anything());
    expect(addSvgIconLiteral).toHaveBeenCalledWith('sort', expect.anything());
    expect(addSvgIconLiteral).toHaveBeenCalledWith('person', expect.anything());
    expect(addSvgIconLiteral).toHaveBeenCalledWith('group', expect.anything());
    expect(addSvgIconLiteral).toHaveBeenCalledWith('notification_important', expect.anything());
    expect(addSvgIconLiteral).toHaveBeenCalledWith('notifications', expect.anything());
    expect(addSvgIconLiteral).toHaveBeenCalledWith('schedule', expect.anything());
    expect(addSvgIconLiteral).toHaveBeenCalledWith('more_vert', expect.anything());
    expect(addSvgIconLiteral).toHaveBeenCalledWith('menu', expect.anything());
    expect(addSvgIconLiteral).toHaveBeenCalledWith('share', expect.anything());
    expect(addSvgIconLiteral).toHaveBeenCalledWith('logout', expect.anything());
  });

  it('ensures all registered SVGs declare standard attributes and safe paths', () => {
    for (const [, svg] of Object.entries(ICONS)) {
      expect(svg).toContain('xmlns="http://www.w3.org/2000/svg"');
      expect(svg).toContain('viewBox="0 -960 960 960"');
      expect(svg).toContain('fill="currentColor"');
      expect(svg).toContain('height="24"');
      expect(svg).toContain('width="24"');
      expect(svg).not.toMatch(/<script|<foreignObject|<style|<use|javascript:/i);
    }
  });
});
