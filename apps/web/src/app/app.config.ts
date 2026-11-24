import { ApplicationConfig, provideAppInitializer, inject, isDevMode } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { provideServiceWorker } from '@angular/service-worker';
import { provideTanStackQuery, QueryClient } from '@tanstack/angular-query';
import { MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';

import { routes } from './app.routes';
import { registerMaterialSymbols } from './core/icons/icon-registry';
import {
  createCachePersister,
  PERSIST_MAX_AGE_MS,
  withPersistQueryClient,
} from './core/offline/query-persister';
import { configureOnlineSync } from './core/queries/base-query';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes, withComponentInputBinding()),
    provideAnimationsAsync(),
    provideServiceWorker('ngsw-worker.js', {
      enabled: !isDevMode(),
      registrationStrategy: 'registerWhenStable:30000',
    }),
    provideAppInitializer(() => {
      registerMaterialSymbols(inject(MatIconRegistry), inject(DomSanitizer));
      configureOnlineSync();
    }),
    provideTanStackQuery(
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 5 * 60 * 1000,
            gcTime: 24 * 60 * 60 * 1000,
            refetchOnWindowFocus: true,
            retry: 2,
          },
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
