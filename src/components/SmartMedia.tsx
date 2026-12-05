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
    withoutQuery.endsWith('.m4v') ||
    withoutQuery.endsWith('.ogv')
  );
}

export function extractYouTubeVideoId(src?: string): string | null {
  if (!src) return null;
  const trimmed = src.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.toLowerCase().replace(/^www\./, '');
    if (host === 'youtu.be') {
      const id = parsed.pathname.split('/').filter(Boolean)[0] || '';
      return /^[a-zA-Z0-9_-]{6,20}$/.test(id) ? id : null;
    }
    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
      if (parsed.pathname === '/watch') {
        const v = parsed.searchParams.get('v') || '';
        return /^[a-zA-Z0-9_-]{6,20}$/.test(v) ? v : null;
      }
      const match = parsed.pathname.match(/^\/(?:embed|shorts|live)\/([a-zA-Z0-9_-]{6,20})/);
      if (match?.[1]) return match[1];
    }
  } catch {
    return null;
  }
  return null;
}

export function getYouTubeThumbnailUrl(src?: string): string | null {
  const id = extractYouTubeVideoId(src);
  return id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : null;
}

export function getYouTubeEmbedUrl(
  src?: string,
  options?: { autoplay?: boolean; muted?: boolean }
): string | null {
  const id = extractYouTubeVideoId(src);
  if (!id) return null;
  const params = new URLSearchParams({
    rel: '0',
    playsinline: '1',
    autoplay: options?.autoplay ? '1' : '0',
    mute: options?.muted ? '1' : '0',
  });
  return `https://www.youtube.com/embed/${id}?${params.toString()}`;
}

export function isAnyVideoUrl(src?: string): boolean {
  return isVideoMediaUrl(src) || Boolean(extractYouTubeVideoId(src));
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

  const ytThumb = getYouTubeThumbnailUrl(resolvedSrc);
  if (ytThumb) {
    return (
      <img
        src={ytThumb}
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
