import React, { useEffect, useRef, useState } from 'react';

export type LazyImagePriority = 'high' | 'auto' | 'low';

interface ObserverBucket {
  observer: IntersectionObserver;
  listeners: Map<Element, () => void>;
}

// Shared singleton IntersectionObserver pool keyed by rootMargin.
// Rendering 50+ illustration cards shares ONE observer instead of allocating 50 observers.
const observerPool = new Map<string, ObserverBucket>();

// Session-level set of decoded image URLs so revisiting tabs/cards skips shimmer fade-in.
const loadedSrcCache = new Set<string>();
const inFlightPreloads = new Set<string>();

function observeElement(
  el: Element,
  rootMargin: string,
  onEnterViewport: () => void,
): () => void {
  if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') {
    onEnterViewport();
    return () => {};
  }

  let bucket = observerPool.get(rootMargin);
  if (!bucket) {
    const listeners = new Map<Element, () => void>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting || entry.intersectionRatio > 0) {
            const cb = listeners.get(entry.target);
            if (cb) {
              listeners.delete(entry.target);
              observer.unobserve(entry.target);
              cb();
            }
          }
        }
      },
      { rootMargin, threshold: 0.01 },
    );
    bucket = { observer, listeners };
    observerPool.set(rootMargin, bucket);
  }

  bucket.listeners.set(el, onEnterViewport);
  bucket.observer.observe(el);

  return () => {
    const currentBucket = observerPool.get(rootMargin);
    if (!currentBucket) return;
    currentBucket.listeners.delete(el);
    currentBucket.observer.unobserve(el);
  };
}

function isDataSaverOrSlowConnection(): boolean {
  if (typeof navigator === 'undefined') return false;
  const conn = (
    navigator as Navigator & {
      connection?: { saveData?: boolean; effectiveType?: string };
    }
  ).connection;
  if (!conn) return false;
  if (conn.saveData) return true;
  return conn.effectiveType === 'slow-2g' || conn.effectiveType === '2g';
}

/**
 * Gently preloads a small batch of upcoming illustration URLs (e.g. next quiz question)
 * during browser idle time so students see zero wait on "Next" without bloating initial load.
 * Automatically skips when Data Saver or 2G network is active.
 */
export function preloadImageUrls(urls: Array<string | null | undefined>): () => void {
  if (typeof window === 'undefined' || isDataSaverOrSlowConnection()) {
    return () => {};
  }

  const queue = Array.from(
    new Set(
      urls.filter(
        (u): u is string =>
          typeof u === 'string' &&
          u.length > 0 &&
          !loadedSrcCache.has(u) &&
          !inFlightPreloads.has(u),
      ),
    ),
  ).slice(0, 4);

  if (queue.length === 0) return () => {};

  let cancelled = false;
  const runPreload = () => {
    if (cancelled) return;
    for (const url of queue) {
      if (loadedSrcCache.has(url) || inFlightPreloads.has(url)) continue;
      inFlightPreloads.add(url);
      const img = new Image();
      img.referrerPolicy = 'no-referrer';
      img.decoding = 'async';
      img.onload = () => {
        loadedSrcCache.add(url);
        inFlightPreloads.delete(url);
      };
      img.onerror = () => {
        inFlightPreloads.delete(url);
      };
      img.src = url;
    }
  };

  const win = window as Window & {
    requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
    cancelIdleCallback?: (id: number) => void;
  };

  if (typeof win.requestIdleCallback === 'function') {
    const idleId = win.requestIdleCallback(runPreload, { timeout: 1200 });
    return () => {
      cancelled = true;
      win.cancelIdleCallback?.(idleId);
    };
  }

  const timerId = window.setTimeout(runPreload, 260);
  return () => {
    cancelled = true;
    window.clearTimeout(timerId);
  };
}

export interface SmartLazyImageProps {
  src: string;
  alt: string;
  /** Classes applied directly to the <img> element */
  className?: string;
  /** Classes applied to the outer container wrapper */
  wrapperClassName?: string;
  /** Inline styles applied directly to the <img> element (e.g. objectPosition, transform, animationDelay) */
  imgStyle?: React.CSSProperties;
  /** Inline styles applied to the outer container wrapper */
  wrapperStyle?: React.CSSProperties;
  /**
   * 'high' = above-the-fold LCP image (eager, fetchPriority="high", no IO delay)
   * 'auto' = active content image (IO rootMargin 360px, lazy, fetchPriority="auto")
   * 'low'  = card grids / below-the-fold game & lesson art (IO rootMargin 220px, lazy, fetchPriority="low")
   */
  priority?: LazyImagePriority;
  /** Custom IntersectionObserver rootMargin override */
  rootMargin?: string;
  /** Shimmer backdrop tone while image is loading */
  placeholderTone?: 'light' | 'dark' | 'transparent';
  /** When false, wrapper sizes to natural image height instead of w-full h-full */
  fill?: boolean;
  /** Optional fallback element rendered if the image fails to load */
  fallback?: React.ReactNode;
  onLoad?: () => void;
  onError?: () => void;
}

export const SmartLazyImage: React.FC<SmartLazyImageProps> = ({
  src,
  alt,
  className = '',
  wrapperClassName = '',
  imgStyle,
  wrapperStyle,
  priority = 'low',
  rootMargin,
  placeholderTone = 'light',
  fill = true,
  fallback,
  onLoad,
  onError,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  const alreadyCached = Boolean(src) && loadedSrcCache.has(src);
  const immediate = priority === 'high' || alreadyCached;

  const [shouldLoad, setShouldLoad] = useState<boolean>(immediate);
  const [loaded, setLoaded] = useState<boolean>(alreadyCached);
  const [failed, setFailed] = useState<boolean>(false);

  const effectiveMargin = rootMargin ?? (priority === 'auto' ? '360px 0px' : '220px 0px');

  // Reset state whenever src changes
  useEffect(() => {
    const cached = Boolean(src) && loadedSrcCache.has(src);
    setFailed(false);
    setLoaded(cached);
    setShouldLoad(priority === 'high' || cached);
  }, [src, priority]);

  // Attach to shared IntersectionObserver when deferred
  useEffect(() => {
    if (shouldLoad || !src) return;
    const el = containerRef.current;
    if (!el) return;
    return observeElement(el, effectiveMargin, () => {
      setShouldLoad(true);
    });
  }, [shouldLoad, src, effectiveMargin]);

  // Handle synchronous browser cache hit where onLoad might already have completed
  useEffect(() => {
    if (!shouldLoad || loaded || failed) return;
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth > 0) {
      loadedSrcCache.add(src);
      setLoaded(true);
      onLoad?.();
    }
  }, [shouldLoad, loaded, failed, src, onLoad]);

  if (failed || !src) {
    if (fallback !== undefined) {
      return <>{fallback}</>;
    }
    return null;
  }

  const shimmerClass =
    placeholderTone === 'dark'
      ? 'lazy-img-shimmer-dark'
      : placeholderTone === 'transparent'
        ? ''
        : 'lazy-img-shimmer';

  const hasCustomPosition = /\b(absolute|fixed|sticky)\b/.test(wrapperClassName);
  const posClass = hasCustomPosition ? '' : 'relative';

  const baseWrapperClass = fill
    ? `${posClass} w-full h-full overflow-hidden`
    : `${posClass} w-full flex items-center justify-center ${!loaded ? 'min-h-[120px]' : ''}`;

  return (
    <div
      ref={containerRef}
      style={wrapperStyle}
      className={`${baseWrapperClass} ${wrapperClassName}`.trim()}
    >
      {!loaded && shimmerClass && (
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 ${shimmerClass}`}
        />
      )}

      {shouldLoad && (
        <img
          ref={imgRef}
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          loading={priority === 'high' ? 'eager' : 'lazy'}
          decoding="async"
          fetchPriority={priority}
          style={imgStyle}
          onLoad={() => {
            loadedSrcCache.add(src);
            setLoaded(true);
            onLoad?.();
          }}
          onError={() => {
            setFailed(true);
            onError?.();
          }}
          className={`${className} transition-opacity duration-200 ease-out ${
            loaded ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}
    </div>
  );
};
