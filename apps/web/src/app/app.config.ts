import {
  ApplicationConfig,
  provideAppInitializer,
  provideZoneChangeDetection,
  inject,
  isDevMode,
} from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { provideServiceWorker } from '@angular/service-worker';
import { provideTanStackQuery, QueryClient } from '@tanstack/angular-query';
import { MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';

import { routes } from './app.routes';
import { registerMaterialSymbols } from './core/icons/icon-registry';
import {
  createCachePersister,
  DEFAULT_QUERY_OPTIONS,
  PERSIST_MAX_AGE_MS,
  withPersistQueryClient,
} from './core/offline/query-persister';
import { configureOnlineSync } from './core/queries/base-query';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes, withComponentInputBinding()),
    provideServiceWorker('ngsw-worker.js', {
      enabled: !isDevMode(),
      registrationStrategy: 'registerWhenStable:30000',
    }),
    provideAppInitializer(() => {
      registerMaterialSymbols(inject(MatIconRegistry), inject(DomSanitizer));
      configureOnlineSync();
    }),
    provideTanStackQuery(
      () =>
        new QueryClient({
          defaultOptions: {
            queries: DEFAULT_QUERY_OPTIONS,
          },
        }),
      withPersistQueryClient(() => ({
        persistOptions: {
          persister: createCachePersister(),
          maxAge: PERSIST_MAX_AGE_MS,
        },
      })),
    ),
  ],
};
