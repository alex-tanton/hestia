import type { RouteObject } from 'react-router';
import { StarterScreen } from './screens/StarterScreen.tsx';

export function createRoutes(): RouteObject[] {
  return [
    {
      path: '*',
      element: <StarterScreen />,
    },
  ];
}

export const routes: RouteObject[] = createRoutes();
