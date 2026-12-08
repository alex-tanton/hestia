import type { BreakpointObserver, BreakpointState } from '@angular/cdk/layout';

type ObservedBreakpoint = ReturnType<BreakpointObserver['observe']>;
type ObservedSubscription = ReturnType<ObservedBreakpoint['subscribe']>;

export type BreakpointPreset = 'mobile' | 'tablet' | 'desktop';

export const BREAKPOINT_QUERIES = {
  mobileMax: '(max-width: 599.98px)',
  tabletMin: '(min-width: 600px)',
  tabletMax: '(max-width: 839.98px)',
  desktopMin: '(min-width: 840px)',
} as const;

function buildBreakpointMap(preset: BreakpointPreset): Record<string, boolean> {
  switch (preset) {
    case 'mobile':
      return {
        [BREAKPOINT_QUERIES.mobileMax]: true,
        [BREAKPOINT_QUERIES.tabletMin]: false,
        [BREAKPOINT_QUERIES.tabletMax]: true,
        [BREAKPOINT_QUERIES.desktopMin]: false,
      };
    case 'tablet':
      return {
        [BREAKPOINT_QUERIES.mobileMax]: false,
        [BREAKPOINT_QUERIES.tabletMin]: true,
        [BREAKPOINT_QUERIES.tabletMax]: true,
        [BREAKPOINT_QUERIES.desktopMin]: false,
      };
    case 'desktop':
      return {
        [BREAKPOINT_QUERIES.mobileMax]: false,
        [BREAKPOINT_QUERIES.tabletMin]: true,
        [BREAKPOINT_QUERIES.tabletMax]: false,
        [BREAKPOINT_QUERIES.desktopMin]: true,
      };
  }
}

export interface MockBreakpointController {
  observe(value: string | readonly string[]): ObservedBreakpoint;
  isMatched(value: string | readonly string[]): boolean;
  setMatches(queryOrPreset: BreakpointPreset | Record<string, boolean> | boolean): void;
  getPreset(): BreakpointPreset;
}

/**
 * Creates a deterministic BreakpointObserver mock supporting mobile (<600px),
 * tablet (>=600px & <840px), and desktop (>=840px) viewport transitions.
 */
export function createMockBreakpointObserver(
  initialWidth: BreakpointPreset = 'desktop',
): MockBreakpointController {
  let currentPreset: BreakpointPreset = initialWidth;
  let currentMap: Record<string, boolean> = buildBreakpointMap(initialWidth);
  const listeners = new Set<(map: Record<string, boolean>) => void>();

  const toQueryArray = (value: string | readonly string[]): string[] =>
    typeof value === 'string' ? [value] : [...value];

  const computeState = (queries: string[], map: Record<string, boolean>): BreakpointState => {
    const breakpoints: Record<string, boolean> = {};
    let matches = false;
    for (const q of queries) {
      const matched = Boolean(map[q]);
      breakpoints[q] = matched;
      if (matched) {
        matches = true;
      }
    }
    return { matches, breakpoints };
  };

  const notifyAll = () => {
    for (const listener of [...listeners]) {
      listener(currentMap);
    }
  };

  return {
    observe(value: string | readonly string[]): ObservedBreakpoint {
      const queries = toQueryArray(value);
      return {
        subscribe(
          observerOrNext?:
            ((value: BreakpointState) => void) | { next?: (value: BreakpointState) => void },
        ): ObservedSubscription {
          const nextFn =
            typeof observerOrNext === 'function' ? observerOrNext : observerOrNext?.next;
          const listener = (map: Record<string, boolean>) => {
            nextFn?.(computeState(queries, map));
          };
          listeners.add(listener);
          listener(currentMap);
          return {
            closed: false,
            unsubscribe() {
              listeners.delete(listener);
            },
          } as ObservedSubscription;
        },
      } as unknown as ObservedBreakpoint;
    },

    isMatched(value: string | readonly string[]): boolean {
      const queries = toQueryArray(value);
      return computeState(queries, currentMap).matches;
    },

    setMatches(queryOrPreset: BreakpointPreset | Record<string, boolean> | boolean): void {
      if (typeof queryOrPreset === 'boolean') {
        currentPreset = queryOrPreset ? 'mobile' : 'desktop';
        currentMap = buildBreakpointMap(currentPreset);
        notifyAll();
        return;
      }

      if (typeof queryOrPreset === 'string') {
        currentPreset = queryOrPreset;
        currentMap = buildBreakpointMap(queryOrPreset);
        notifyAll();
        return;
      }

      currentMap = {
        ...currentMap,
        ...queryOrPreset,
      };
      notifyAll();
    },

    getPreset(): BreakpointPreset {
      return currentPreset;
    },
  };
}
