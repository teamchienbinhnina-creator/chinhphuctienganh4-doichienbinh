export interface InAppBrowserInfo {
  isInAppBrowser: boolean;
  appName: string | null;
  os: 'ios' | 'android' | 'other';
}

/**
 * Detects embedded WebViews (Zalo, Facebook, Messenger, Instagram, TikTok, Line, etc.)
 * where Google Sign-In blocks OAuth popups/redirects (403 disallowed_useragent).
 */
export function detectInAppBrowser(userAgent?: string): InAppBrowserInfo {
  const ua =
    userAgent ?? (typeof navigator !== 'undefined' && navigator.userAgent ? navigator.userAgent : '');

  const isIOS = /iPhone|iPad|iPod/i.test(ua);
  const isAndroid = /Android/i.test(ua);
  const os: 'ios' | 'android' | 'other' = isIOS ? 'ios' : isAndroid ? 'android' : 'other';

  if (!ua) {
    return { isInAppBrowser: false, appName: null, os };
  }

  if (/Zalo/i.test(ua)) {
    return { isInAppBrowser: true, appName: 'Zalo', os };
  }
  if (/FBAN|FBAV|FB_IAB|FBIOS|FB4A/i.test(ua)) {
    const isMessenger = /Messenger|Orca/i.test(ua);
    return {
      isInAppBrowser: true,
      appName: isMessenger ? 'Messenger' : 'Facebook',
      os,
    };
  }
  if (/Instagram/i.test(ua)) {
    return { isInAppBrowser: true, appName: 'Instagram', os };
  }
  if (/BytedanceWebview|musical_ly|TikTok/i.test(ua)) {
    return { isInAppBrowser: true, appName: 'TikTok', os };
  }
  if (/\bLine\//i.test(ua)) {
    return { isInAppBrowser: true, appName: 'LINE', os };
  }
  if (/MicroMessenger/i.test(ua)) {
    return { isInAppBrowser: true, appName: 'WeChat', os };
  }

  return { isInAppBrowser: false, appName: null, os };
}
