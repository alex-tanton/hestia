import { vi } from 'vitest';

export interface NotificationMockHandle {
  restore: () => void;
  subscribeMock: ReturnType<typeof vi.fn>;
  requestPermissionMock: ReturnType<typeof vi.fn>;
}

/**
 * Stubs globalThis.Notification, globalThis.PushManager, and navigator.serviceWorker
 * for deterministic Web Push tests, returning a restore() cleanup function.
 */
export function installNotificationMocks(options?: {
  permission?: NotificationPermission;
  supported?: boolean;
}): NotificationMockHandle {
  const permission = options?.permission ?? 'granted';
  const supported = options?.supported ?? true;

  const originalNotification = Object.getOwnPropertyDescriptor(globalThis, 'Notification');
  const originalPushManager = Object.getOwnPropertyDescriptor(globalThis, 'PushManager');
  const originalServiceWorker = Object.getOwnPropertyDescriptor(navigator, 'serviceWorker');

  const requestPermissionMock = vi.fn().mockResolvedValue(permission);
  const subscribeMock = vi.fn().mockResolvedValue({
    toJSON: () => ({
      endpoint: 'https://push.example.com/sub/123',
      keys: {
        p256dh:
          'BEl62iUYgUivxIkv69yViEuiBIa-Ib9-SkvMeAtA3LFgDzkrxZJjSgSnfckjBJuBkr3qBUYIHBQFLXYp5Nksh8',
        auth: 'tBHItJI5svbpez7KI4CCXg',
      },
    }),
  });

  Object.defineProperty(globalThis, 'Notification', {
    value: {
      permission,
      requestPermission: requestPermissionMock,
    },
    configurable: true,
    writable: true,
  });

  if (supported) {
    Object.defineProperty(globalThis, 'PushManager', {
      value: () => undefined,
      configurable: true,
      writable: true,
    });
  } else {
    Reflect.deleteProperty(globalThis, 'PushManager');
  }

  Object.defineProperty(navigator, 'serviceWorker', {
    value: {
      ready: Promise.resolve({
        pushManager: {
          subscribe: subscribeMock,
        },
      }),
    },
    configurable: true,
    writable: true,
  });

  return {
    subscribeMock,
    requestPermissionMock,
    restore: () => {
      if (originalNotification) {
        Object.defineProperty(globalThis, 'Notification', originalNotification);
      } else {
        Reflect.deleteProperty(globalThis, 'Notification');
      }
      if (originalPushManager) {
        Object.defineProperty(globalThis, 'PushManager', originalPushManager);
      } else {
        Reflect.deleteProperty(globalThis, 'PushManager');
      }
      if (originalServiceWorker) {
        Object.defineProperty(navigator, 'serviceWorker', originalServiceWorker);
      } else {
        Reflect.deleteProperty(navigator, 'serviceWorker');
      }
    },
  };
}

export interface AudioAndVibrateMockHandle {
  restore: () => void;
  vibrateMock: ReturnType<typeof vi.fn>;
  audioContextSpy: ReturnType<typeof vi.fn>;
}

/**
 * Stubs Web Audio API (AudioContext / webkitAudioContext) and navigator.vibrate
 * for deterministic scanner feedback tests, returning a restore() cleanup function.
 */
export function installAudioAndVibrateMocks(): AudioAndVibrateMockHandle {
  const originalAudioContext = Object.getOwnPropertyDescriptor(globalThis, 'AudioContext');
  const originalWebkitAudioContext = Object.getOwnPropertyDescriptor(
    globalThis,
    'webkitAudioContext',
  );
  const originalVibrate = Object.getOwnPropertyDescriptor(navigator, 'vibrate');

  const audioContextSpy = vi.fn(() => ({
    currentTime: 0,
    destination: {},
    state: 'running',
    createOscillator: () => ({
      type: 'sine',
      frequency: {
        setValueAtTime: vi.fn(),
        exponentialRampToValueAtTime: vi.fn(),
      },
      connect: vi.fn(),
      start: vi.fn(),
      stop: vi.fn(),
    }),
    createGain: () => ({
      gain: {
        setValueAtTime: vi.fn(),
        exponentialRampToValueAtTime: vi.fn(),
      },
      connect: vi.fn(),
    }),
    close: vi.fn().mockResolvedValue(undefined),
    resume: vi.fn().mockResolvedValue(undefined),
  }));

  Object.defineProperty(globalThis, 'AudioContext', {
    value: audioContextSpy,
    configurable: true,
    writable: true,
  });
  Object.defineProperty(globalThis, 'webkitAudioContext', {
    value: audioContextSpy,
    configurable: true,
    writable: true,
  });

  const vibrateMock = vi.fn().mockReturnValue(true);
  Object.defineProperty(navigator, 'vibrate', {
    value: vibrateMock,
    configurable: true,
    writable: true,
  });

  return {
    vibrateMock,
    audioContextSpy,
    restore: () => {
      if (originalAudioContext) {
        Object.defineProperty(globalThis, 'AudioContext', originalAudioContext);
      } else {
        Reflect.deleteProperty(globalThis, 'AudioContext');
      }
      if (originalWebkitAudioContext) {
        Object.defineProperty(globalThis, 'webkitAudioContext', originalWebkitAudioContext);
      } else {
        Reflect.deleteProperty(globalThis, 'webkitAudioContext');
      }
      if (originalVibrate) {
        Object.defineProperty(navigator, 'vibrate', originalVibrate);
      } else {
        Reflect.deleteProperty(navigator, 'vibrate');
      }
    },
  };
}

export interface MockMediaStreamHandle {
  stream: MediaStream;
  track: {
    stop: ReturnType<typeof vi.fn>;
    applyConstraints: ReturnType<typeof vi.fn>;
    getCapabilities: ReturnType<typeof vi.fn>;
    getSettings: ReturnType<typeof vi.fn>;
  };
}

/**
 * Creates a deterministic MediaStream mock with stoppable video tracks and applyConstraints.
 */
export function createMockMediaStream(): MockMediaStreamHandle {
  const track = {
    stop: vi.fn(),
    applyConstraints: vi.fn().mockResolvedValue(undefined),
    getCapabilities: vi.fn().mockReturnValue({ torch: true }),
    getSettings: vi.fn().mockReturnValue({ facingMode: 'environment' }),
  };

  const stream = {
    id: 'mock-media-stream',
    active: true,
    getTracks: () => [track],
    getVideoTracks: () => [track],
    getAudioTracks: () => [],
  } as unknown as MediaStream;

  return { stream, track };
}

export interface BarcodeDetectorMockHandle {
  restore: () => void;
  detectMock: ReturnType<typeof vi.fn>;
}

/**
 * Stubs globalThis.BarcodeDetector for deterministic barcode scanning tests.
 */
export function installBarcodeDetectorMock(
  detections: { rawValue: string; format: string }[] = [],
): BarcodeDetectorMockHandle {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'BarcodeDetector');
  const detectMock = vi.fn().mockResolvedValue(detections);

  class MockBarcodeDetector {
    static getSupportedFormats = vi.fn().mockResolvedValue(['ean_13', 'upc_a', 'qr_code']);
    detect = detectMock;
  }

  Object.defineProperty(globalThis, 'BarcodeDetector', {
    value: MockBarcodeDetector,
    configurable: true,
    writable: true,
  });

  return {
    detectMock,
    restore: () => {
      if (original) {
        Object.defineProperty(globalThis, 'BarcodeDetector', original);
      } else {
        Reflect.deleteProperty(globalThis, 'BarcodeDetector');
      }
    },
  };
}

export interface MockIdbStore {
  get: <T>(key: IDBValidKey) => Promise<T | undefined>;
  set: (key: IDBValidKey, value: unknown) => Promise<void>;
  del: (key: IDBValidKey) => Promise<void>;
  clear: () => Promise<void>;
  keys: () => Promise<IDBValidKey[]>;
}

/**
 * Creates an in-memory idb-keyval compatible store for deterministic offline persistence tests.
 */
export function createMockIdbKeyval(): MockIdbStore {
  const store = new Map<IDBValidKey, unknown>();
  return {
    get: <T>(key: IDBValidKey) => Promise.resolve(store.get(key) as T | undefined),
    set: (key: IDBValidKey, value: unknown) => {
      store.set(key, value);
      return Promise.resolve();
    },
    del: (key: IDBValidKey) => {
      store.delete(key);
      return Promise.resolve();
    },
    clear: () => {
      store.clear();
      return Promise.resolve();
    },
    keys: () => Promise.resolve(Array.from(store.keys())),
  };
}
