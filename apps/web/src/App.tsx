import { QueryClientProvider, type QueryClient } from '@tanstack/react-query';
import { PersistQueryClientProvider, type Persister } from '@tanstack/react-query-persist-client';
import type { ReactElement, ReactNode } from 'react';
import { RouterProvider, createBrowserRouter } from 'react-router';
import { ApiProvider } from './lib/api/api-context.tsx';
import type { AuthClient } from './lib/auth/auth-client.ts';
import { PERSIST_MAX_AGE_MS } from './lib/offline/persist.ts';
import type { RealtimePort } from './lib/realtime/realtime-port.ts';
import { routes } from './routes.tsx';

export interface AppProvidersProps {
  auth: AuthClient;
  queryClient: QueryClient;
  realtime?: RealtimePort | undefined;
  persister?: Persister | undefined;
  flushPersister?: Persister | undefined;
  children?: ReactNode;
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
        {children}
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
