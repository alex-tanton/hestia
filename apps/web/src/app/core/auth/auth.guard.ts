import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

/**
 * Functional route guard enforcing authentication for protected routes.
 * D-22: Direct redirect to /auth with clean URL on unauthenticated access.
 */
export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (auth.isAuthenticated()) {
    return true;
  }

  // Developer preview bypass via ?dev=true query parameter
  if (typeof window !== 'undefined' && window.location.search.includes('dev=true')) {
    auth.setDevSession();
    return true;
  }

  // Wait for async Supabase session hydration when status is still 'loading'
  if (!auth.isInitialized()) {
    return auth
      .waitUntilInitialized()
      .then(() => (auth.isAuthenticated() ? true : router.createUrlTree(['/auth'])));
  }

  return router.createUrlTree(['/auth']);
};
