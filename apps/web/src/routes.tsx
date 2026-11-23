import type { RouteObject } from 'react-router';

export function createRoutes(): RouteObject[] {
  return [
    {
      path: '*',
      element: null,
    },
  ];
}

export const routes: RouteObject[] = createRoutes();
