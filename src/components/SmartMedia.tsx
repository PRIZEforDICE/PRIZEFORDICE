import { CSSProperties, useEffect, useRef } from 'react';
import { resolveAppAssetUrl } from '../utils/assetUrl';

export function isVideoMediaUrl(src?: string): boolean {
  if (!src) return false;
  const cleaned = src.trim().toLowerCase();
  if (cleaned.startsWith('data:video/')) return true;
  const withoutQuery = cleaned.split('?')[0].split('#')[0];
  return (
    withoutQuery.endsWith('.mp4') ||
    withoutQuery.endsWith('.webm') ||
    withoutQuery.endsWith('.mov') ||
    withoutQuery.endsWith('.m4v')
  );
}

export function isSafeHttpOrRelativeUrl(url?: string): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/') || trimmed.startsWith('mailto:')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

interface SmartMediaProps {
  src: string;
  alt: string;
  className?: string;
  style?: CSSProperties;
  loading?: 'lazy' | 'eager';
  onError?: () => void;
}

function SmartVideo({
  src,
  alt,
  className,
  style,
  onError,
}: {
  src: string;
  alt: string;
  className: string;
  style?: CSSProperties;
  onError?: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const el = videoRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        if (entry.isIntersecting) {
          void el.play().catch(() => {});
        } else if (!el.paused) {
          el.pause();
        }
      },
      { threshold: 0.08 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [src]);

  return (
    <video
      ref={videoRef}
      src={src}
      aria-label={alt}
      muted
      autoPlay
      loop
      playsInline
      preload="metadata"
      onError={onError}
      style={style}
      className={className}
    />
  );
}

export function SmartMedia({
  src,
  alt,
  className = 'w-full h-full object-cover',
  style,
  loading = 'lazy',
  onError,
}: SmartMediaProps) {
  const resolvedSrc = resolveAppAssetUrl(src);
  if (!resolvedSrc) {
    return <div aria-hidden="true" style={style} className={className} />;
  }

  if (isVideoMediaUrl(resolvedSrc)) {
    return (
      <SmartVideo
        src={resolvedSrc}
        alt={alt}
        onError={onError}
        style={style}
        className={className}
      />
    );
  }

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      loading={loading}
      decoding="async"
      onError={onError}
      style={style}
      className={className}
    />
  );
}
