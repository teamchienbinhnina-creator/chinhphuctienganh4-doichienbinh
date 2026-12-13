const DEVICE_ID_STORAGE_KEY = 'eq4_device_id_v1';
const DEVICE_ID_COOKIE_KEY = 'eq4_dev_id';

function isValidDeviceId(raw: string | null | undefined): raw is string {
  return Boolean(raw && /^[a-zA-Z0-9_\-]{8,64}$/.test(raw));
}

function generateDeviceId(): string {
  try {
    if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
      const bytes = new Uint8Array(12);
      window.crypto.getRandomValues(bytes);
      const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
      return `dev_${hex}`;
    }
  } catch {
    // Fallback below
  }
  const rand = `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 12)}`;
  return `dev_${rand}`.replace(/[^a-zA-Z0-9_\-]/g, '').slice(0, 48);
}

function readCookieDeviceId(): string | null {
  try {
    if (typeof document === 'undefined' || !document.cookie) return null;
    const parts = document.cookie.split(';');
    for (const part of parts) {
      const [k, v] = part.trim().split('=');
      if (k === DEVICE_ID_COOKIE_KEY && isValidDeviceId(v)) {
        return v;
      }
    }
  } catch {
    // Ignore cookie access issues in restricted iframes
  }
  return null;
}

function persistDeviceId(id: string): void {
  try {
    window.localStorage.setItem(DEVICE_ID_STORAGE_KEY, id);
  } catch {
    // Ignore quota/privacy mode errors
  }
  try {
    document.cookie = `${DEVICE_ID_COOKIE_KEY}=${id}; path=/; max-age=31536000; SameSite=Lax`;
  } catch {
    // Ignore cookie errors
  }
}

export function getCurrentDeviceId(): string {
  try {
    const stored = window.localStorage.getItem(DEVICE_ID_STORAGE_KEY);
    if (isValidDeviceId(stored)) {
      return stored;
    }
  } catch {
    // Fallback to cookie/new ID
  }

  const fromCookie = readCookieDeviceId();
  if (fromCookie) {
    persistDeviceId(fromCookie);
    return fromCookie;
  }

  const fresh = generateDeviceId();
  persistDeviceId(fresh);
  return fresh;
}

const SESSION_ID_KEY = 'eq4_active_session_id_v1';
let memorySessionId: string | null = null;

function generateSessionId(): string {
  try {
    if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
      const bytes = new Uint8Array(10);
      window.crypto.getRandomValues(bytes);
      const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
      return `ses_${hex}`;
    }
  } catch {
    // Fallback below
  }
  const rand = `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
  return `ses_${rand}`.replace(/[^a-zA-Z0-9_\-]/g, '').slice(0, 48);
}

export function getCurrentSessionId(): string {
  if (memorySessionId && isValidDeviceId(memorySessionId)) {
    return memorySessionId;
  }
  try {
    const stored = window.sessionStorage.getItem(SESSION_ID_KEY);
    if (isValidDeviceId(stored)) {
      memorySessionId = stored;
      return stored;
    }
  } catch {
    // Ignore storage errors
  }
  const fresh = generateSessionId();
  memorySessionId = fresh;
  try {
    window.sessionStorage.setItem(SESSION_ID_KEY, fresh);
  } catch {
    // Ignore storage errors
  }
  return fresh;
}

export function rotateCurrentSessionId(): string {
  const fresh = generateSessionId();
  memorySessionId = fresh;
  try {
    window.sessionStorage.setItem(SESSION_ID_KEY, fresh);
  } catch {
    // Ignore storage errors
  }
  return fresh;
}

export function getCurrentDeviceLabel(): string {
  if (typeof navigator === 'undefined') return 'Thiết bị học tập';
  const ua = navigator.userAgent || '';

  let os = 'Máy tính';
  if (/iPhone/i.test(ua)) os = 'iPhone';
  else if (/iPad/i.test(ua) || (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1)) os = 'iPad';
  else if (/Android/i.test(ua)) os = /Mobile/i.test(ua) ? 'Điện thoại Android' : 'Máy tính bảng Android';
  else if (/Windows/i.test(ua)) os = 'Windows';
  else if (/Macintosh|Mac OS X/i.test(ua)) os = 'macOS';
  else if (/CrOS/i.test(ua)) os = 'Chromebook';
  else if (/Linux/i.test(ua)) os = 'Linux';

  let browser = 'Trình duyệt';
  if (/Edg\//i.test(ua)) browser = 'Edge';
  else if (/OPR\//i.test(ua) || /Opera/i.test(ua)) browser = 'Opera';
  else if (/Cốc Cốc|coc_coc_browser/i.test(ua)) browser = 'Cốc Cốc';
  else if (/Chrome|CriOS/i.test(ua)) browser = 'Chrome';
  else if (/Firefox|FxiOS/i.test(ua)) browser = 'Firefox';
  else if (/Safari/i.test(ua)) browser = 'Safari';

  return `${os} · ${browser}`.slice(0, 80);
}
