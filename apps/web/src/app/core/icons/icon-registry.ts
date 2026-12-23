import { MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';
import { ICONS } from './icons';

export function registerMaterialSymbols(registry: MatIconRegistry, sanitizer: DomSanitizer): void {
  for (const [name, svgContent] of Object.entries(ICONS)) {
    registry.addSvgIconLiteral(name, sanitizer.bypassSecurityTrustHtml(svgContent));
  }
}
