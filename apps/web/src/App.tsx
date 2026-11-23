import { QueryClientProvider, type QueryClient } from '@tanstack/react-query';
import { PersistQueryClientProvider, type Persister } from '@tanstack/react-query-persist-client';
import type { ReactElement, ReactNode } from 'react';
import { RouterProvider, createBrowserRouter } from 'react-router';
import { ErrorBoundary } from './components/states/ErrorBoundary.tsx';
import { ErrorState } from './components/states/StateBlocks.tsx';
import { ToastProvider } from './components/ui/Toast.tsx';
import { ApiProvider } from './lib/api/api-context.tsx';
import type { AuthClient } from './lib/auth/auth-client.ts';
import { reportClientError } from './lib/error-reporting.ts';
import { PERSIST_MAX_AGE_MS } from './lib/offline/persist.ts';
import type { RealtimePort } from './lib/realtime/realtime-port.ts';
import { routes } from './routes.tsx';

export interface AppProvidersProps {
  auth: AuthClient;
  queryClient: QueryClient;
  realtime?: RealtimePort | undefined;
  persister?: Persister | undefined;
  flushPersister?: Persister | undefined;
  children: ReactNode;
}

function QueryProvider({
  queryClient,
  persister,
  children,
}: Pick<AppProvidersProps, 'queryClient' | 'persister' | 'children'>): ReactElement {
  if (persister === undefined) {
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
  }
  return (
    <PersistQueryClientProvider
      client={queryClient}
      persistOptions={{ persister, maxAge: PERSIST_MAX_AGE_MS, buster: __APP_VERSION__ }}
      onSuccess={() => {
        void queryClient.resumePausedMutations();
      }}
    >
      {children}
    </PersistQueryClientProvider>
  );
}

export function AppProviders({
  auth,
  queryClient,
  realtime,
  persister,
  flushPersister,
  children,
}: AppProvidersProps): ReactElement {
  return (
    <QueryProvider queryClient={queryClient} persister={persister}>
      <ApiProvider auth={auth} realtime={realtime} flushPersister={flushPersister}>
        <ToastProvider>
          <ErrorBoundary
            onError={(error) => {
              reportClientError(error);
            }}
            fallback={(reset) => (
              <main className="mx-auto max-w-160 p-4">
                <ErrorState
                  message="Something went wrong. Try again, or reload."
                  onRetry={reset}
                  alternative={{
                    label: 'Reload',
                    onAction: () => {
                      window.location.reload();
                    },
                  }}
                />
              </main>
            )}
          >
            {children}
          </ErrorBoundary>
        </ToastProvider>
      </ApiProvider>
    </QueryProvider>
  );
}

const router = createBrowserRouter(routes);

export function App({
  auth,
  queryClient,
  realtime,
  persister,
  flushPersister,
}: Omit<AppProvidersProps, 'children'>): ReactElement {
  return (
    <AppProviders
      auth={auth}
      queryClient={queryClient}
      realtime={realtime}
      persister={persister}
      flushPersister={flushPersister}
    >
      <RouterProvider router={router} />
    </AppProviders>
  );
}
