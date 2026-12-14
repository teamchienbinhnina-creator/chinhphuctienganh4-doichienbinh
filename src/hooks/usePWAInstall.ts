import { useEffect, useState } from 'react';

export interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export type DevicePlatformKind = 'desktop' | 'android' | 'ios';

interface SharedPWAState {
  deferredPrompt: BeforeInstallPromptEvent | null;
  isInstalled: boolean;
}

const listeners = new Set<() => void>();

function detectStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    window.matchMedia('(display-mode: window-controls-overlay)').matches ||
    (window.navigator as unknown as { standalone?: boolean }).standalone === true
  );
}

const sharedState: SharedPWAState = {
  deferredPrompt: null,
  isInstalled: detectStandalone(),
};

let initialized = false;

function notifyAll() {
  listeners.forEach((fn) => fn());
}

/**
 * Initialize module-level listeners once so `beforeinstallprompt` is never missed
 * even before specific React pages (like Settings) are mounted.
 */
export function initPWAListeners(): void {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;

  sharedState.isInstalled = detectStandalone();

  window.addEventListener('beforeinstallprompt', (e: Event) => {
    e.preventDefault();
    sharedState.deferredPrompt = e as BeforeInstallPromptEvent;
    notifyAll();
  });

  window.addEventListener('appinstalled', () => {
    sharedState.isInstalled = true;
    sharedState.deferredPrompt = null;
    notifyAll();
  });

  const mql = window.matchMedia('(display-mode: standalone)');
  const onDisplayChange = (evt: MediaQueryListEvent) => {
    if (evt.matches) {
      sharedState.isInstalled = true;
      sharedState.deferredPrompt = null;
      notifyAll();
    }
  };
  if (typeof mql.addEventListener === 'function') {
    mql.addEventListener('change', onDisplayChange);
  }
}

// Start capturing immediately when this module is imported
initPWAListeners();

function detectPlatformInfo(): {
  platform: DevicePlatformKind;
  isIOS: boolean;
  isMacSafari: boolean;
  browserLabel: string;
  isEmbeddedIframe: boolean;
} {
  if (typeof window === 'undefined') {
    return {
      platform: 'desktop',
      isIOS: false,
      isMacSafari: false,
      browserLabel: 'Trình duyệt',
      isEmbeddedIframe: false,
    };
  }

  const ua = window.navigator.userAgent || '';
  const uaLower = ua.toLowerCase();
  const isIOSDevice =
    /iphone|ipad|ipod/.test(uaLower) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isAndroid = /android/.test(uaLower);

  const isEdge = /edg\//i.test(ua);
  const isCocCoc = /coc_coc_browser/i.test(ua);
  const isChrome = /chrome|crios/i.test(ua) && !isEdge && !isCocCoc && !/opr\//i.test(ua);
  const isSafari = /safari/i.test(ua) && !isChrome && !isEdge && !isCocCoc && !/firefox|fxios/i.test(ua);
  const isMacSafari = !isIOSDevice && /macintosh/i.test(ua) && isSafari;

  const browserLabel = isCocCoc
    ? 'Cốc Cốc'
    : isEdge
      ? 'Microsoft Edge'
      : isChrome
        ? 'Google Chrome'
        : isSafari
          ? 'Safari'
          : 'Trình duyệt';

  let isEmbeddedIframe = false;
  try {
    isEmbeddedIframe = window.self !== window.top;
  } catch {
    isEmbeddedIframe = true;
  }

  return {
    platform: isIOSDevice ? 'ios' : isAndroid ? 'android' : 'desktop',
    isIOS: isIOSDevice,
    isMacSafari,
    browserLabel,
    isEmbeddedIframe,
  };
}

export function usePWAInstall() {
  const [, forceUpdate] = useState(0);
  const [installing, setInstalling] = useState(false);
  const [platformInfo] = useState(() => detectPlatformInfo());

  useEffect(() => {
    initPWAListeners();
    const onChange = () => forceUpdate((n) => n + 1);
    listeners.add(onChange);
    return () => {
      listeners.delete(onChange);
    };
  }, []);

  const install = async (): Promise<'accepted' | 'dismissed' | 'unavailable'> => {
    const promptEvent = sharedState.deferredPrompt;
    if (!promptEvent) return 'unavailable';
    setInstalling(true);
    try {
      await promptEvent.prompt();
      const { outcome } = await promptEvent.userChoice;
      if (outcome === 'accepted') {
        sharedState.isInstalled = true;
        sharedState.deferredPrompt = null;
        notifyAll();
        return 'accepted';
      }
      return 'dismissed';
    } catch {
      return 'unavailable';
    } finally {
      setInstalling(false);
    }
  };

  return {
    isInstallable: Boolean(sharedState.deferredPrompt),
    isInstalled: sharedState.isInstalled,
    installing,
    ...platformInfo,
    install,
  };
}

export function useOnlineStatus(): boolean {
  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return isOnline;
}
