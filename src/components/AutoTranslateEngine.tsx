import { useEffect, useRef } from 'react';
import { Language, useLanguage } from '../context/LanguageContext';

const SKIP_TAGS = new Set([
  'SCRIPT',
  'STYLE',
  'NOSCRIPT',
  'CODE',
  'PRE',
  'TEXTAREA',
  'INPUT',
  'SVG',
  'CANVAS',
  'MATH',
  'TEMPLATE',
]);

const PROTECTED_EXACT = new Set([
  'PRIZE FOR DICE',
  'PRIZEFORDICE.COM',
  'PRIZE',
  'DICE',
  'DICERED',
  'DICEBLUE',
  'SONRAY MUSIC',
  'TADA LABELS',
  'TADA ENTERTAINMENT',
  'DICETUBE',
  'DOCUMENTARY OF DICE',
  'DICE SOCIAL UPDATE',
  'TODAY UPDATE',
  'PRIZE GUIDE',
  'GALLERY',
  'MIN',
  'ALEX',
  'JAY',
  'APO',
  'JISANG',
  'OBO',
  'CHEESE',
  'MADDOC',
  'OTTO',
  'FRAME',
  'X',
  'TIKTOK',
  'INSTAGRAM',
  'IG',
  'YOUTUBE',
  'SPOTIFY',
  'APPLE MUSIC',
  'YOUTUBE MUSIC',
  'JOOX',
  'TH',
  'EN',
  'ZH',
  'JA',
  'KO',
  'ID',
  'VI',
  'MS',
]);

const CACHE_PREFIX = 'pfd_tr_v1_';
const MAX_LOCAL_CACHE_ENTRIES = 1200;

function readLocalCache(lang: Language): Record<string, string> {
  if (lang === 'th') return {};
  try {
    const raw = window.localStorage.getItem(`${CACHE_PREFIX}${lang}`);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
      ? (parsed as Record<string, string>)
      : {};
  } catch {
    return {};
  }
}

function writeLocalCache(lang: Language, map: Record<string, string>) {
  if (lang === 'th') return;
  try {
    const entries = Object.entries(map);
    const trimmed =
      entries.length > MAX_LOCAL_CACHE_ENTRIES
        ? Object.fromEntries(entries.slice(entries.length - MAX_LOCAL_CACHE_ENTRIES))
        : map;
    window.localStorage.setItem(`${CACHE_PREFIX}${lang}`, JSON.stringify(trimmed));
  } catch {
    // Ignore storage quota errors
  }
}

function hasThaiScript(text: string): boolean {
  return /[\u0E00-\u0E7F]/.test(text);
}

function shouldSkipText(raw: string, targetLang: Language): boolean {
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length < 2) return true;
  if (PROTECTED_EXACT.has(trimmed.toUpperCase())) return true;
  // Pure numbers, symbols, punctuation, timestamps, or countdown values
  if (/^[\d\s:.,/%+\-—–•·()[\]{}#@!?|<>~=*&_°'"]+$/.test(trimmed)) return true;
  // URLs, handles, hashtags, emails
  if (/^(https?:\/\/|www\.|[@#][^\s]+|[^\s@]+@[^\s@]+\.[^\s@]+)$/i.test(trimmed)) return true;
  // When target language is English, only translate strings that still contain Thai script
  if (targetLang === 'en' && !hasThaiScript(trimmed)) return true;
  return false;
}

function preserveEdgeWhitespace(original: string, translated: string): string {
  const lead = original.match(/^\s*/)?.[0] ?? '';
  const trail = original.match(/\s*$/)?.[0] ?? '';
  return `${lead}${translated.trim()}${trail}`;
}

function isNodeExcluded(node: Node): boolean {
  let el: Element | null = node.parentElement;
  while (el) {
    if (SKIP_TAGS.has(el.tagName)) return true;
    if (el.hasAttribute('data-no-translate') || el.getAttribute('translate') === 'no') return true;
    if (el.getAttribute('contenteditable') === 'true') return true;
    el = el.parentElement;
  }
  return false;
}

export function AutoTranslateEngine() {
  const { lang, setTranslating } = useLanguage();
  const originalMapRef = useRef(new WeakMap<Text, string>());
  const lastTranslatedRef = useRef(new WeakMap<Text, string>());
  const memCacheRef = useRef<Map<Language, Record<string, string>>>(new Map());
  const inFlightRef = useRef<Set<string>>(new Set());
  const runIdRef = useRef(0);

  useEffect(() => {
    runIdRef.current += 1;
    const currentRunId = runIdRef.current;

    const restoreAllToOriginal = () => {
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      let node = walker.nextNode() as Text | null;
      while (node) {
        const orig = originalMapRef.current.get(node);
        const lastTr = lastTranslatedRef.current.get(node);
        if (orig !== undefined && lastTr !== undefined && node.nodeValue === lastTr) {
          node.nodeValue = orig;
          lastTranslatedRef.current.delete(node);
        }
        node = walker.nextNode() as Text | null;
      }
    };

    if (lang === 'th') {
      restoreAllToOriginal();
      setTranslating(false);
      return;
    }

    if (!memCacheRef.current.has(lang)) {
      memCacheRef.current.set(lang, readLocalCache(lang));
    }

    let debounceTimer: number | null = null;
    let idleCallbackId: number | null = null;
    let isDisposed = false;

    const processDomTree = async () => {
      if (isDisposed || currentRunId !== runIdRef.current) return;
      const cache = memCacheRef.current.get(lang) || {};
      const nodesToCheck: Array<{ node: Text; source: string; trimmed: string }> = [];

      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      let node = walker.nextNode() as Text | null;
      while (node) {
        if (!isNodeExcluded(node) && typeof node.nodeValue === 'string') {
          const currentVal = node.nodeValue;
          const prevOrig = originalMapRef.current.get(node);
          const prevTr = lastTranslatedRef.current.get(node);

          // If React updated this node's content cleanly since we last touched it, refresh its original text
          let sourceText = currentVal;
          if (prevOrig !== undefined) {
            if (currentVal === prevTr || currentVal === prevOrig) {
              sourceText = prevOrig;
            } else {
              originalMapRef.current.set(node, currentVal);
              lastTranslatedRef.current.delete(node);
              sourceText = currentVal;
            }
          } else {
            originalMapRef.current.set(node, currentVal);
          }

          const trimmed = sourceText.trim();
          if (!shouldSkipText(sourceText, lang)) {
            nodesToCheck.push({ node, source: sourceText, trimmed });
          } else if (prevTr !== undefined && node.nodeValue === prevTr) {
            node.nodeValue = sourceText;
            lastTranslatedRef.current.delete(node);
          }
        }
        node = walker.nextNode() as Text | null;
      }

      const missingSet = new Set<string>();
      for (const entry of nodesToCheck) {
        const cachedValue = cache[entry.trimmed];
        if (cachedValue) {
          const nextValue = preserveEdgeWhitespace(entry.source, cachedValue);
          if (entry.node.nodeValue !== nextValue) {
            entry.node.nodeValue = nextValue;
          }
          lastTranslatedRef.current.set(entry.node, nextValue);
        } else if (!inFlightRef.current.has(`${lang}:${entry.trimmed}`)) {
          missingSet.add(entry.trimmed);
        }
      }

      const missingList = Array.from(missingSet);
      if (missingList.length === 0) {
        setTranslating(false);
        return;
      }

      setTranslating(true);
      const CHUNK_SIZE = 32;
      for (let i = 0; i < missingList.length; i += CHUNK_SIZE) {
        if (isDisposed || currentRunId !== runIdRef.current) break;
        const batch = missingList.slice(i, i + CHUNK_SIZE);
        batch.forEach((s) => inFlightRef.current.add(`${lang}:${s}`));

        try {
          const res = await fetch('/api/translate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ targetLang: lang, texts: batch }),
          });
          if (res.ok) {
            const payload = (await res.json()) as { translations?: Record<string, string> };
            const map = payload.translations;
            if (map && typeof map === 'object') {
              const latestCache = memCacheRef.current.get(lang) || {};
              for (const [k, v] of Object.entries(map)) {
                if (typeof v === 'string' && v.trim()) {
                  latestCache[k] = v;
                }
              }
              memCacheRef.current.set(lang, latestCache);
              writeLocalCache(lang, latestCache);

              if (!isDisposed && currentRunId === runIdRef.current) {
                for (const entry of nodesToCheck) {
                  const tr = latestCache[entry.trimmed];
                  if (tr && entry.node.isConnected) {
                    const nextValue = preserveEdgeWhitespace(entry.source, tr);
                    if (entry.node.nodeValue !== nextValue) {
                      entry.node.nodeValue = nextValue;
                    }
                    lastTranslatedRef.current.set(entry.node, nextValue);
                  }
                }
              }
            }
          }
        } catch {
          // Keep current readable text if network/translation temporarily fails
        } finally {
          batch.forEach((s) => inFlightRef.current.delete(`${lang}:${s}`));
        }
      }

      if (!isDisposed && currentRunId === runIdRef.current) {
        setTranslating(false);
      }
    };

    const scheduleProcess = () => {
      if (debounceTimer) window.clearTimeout(debounceTimer);
      if (idleCallbackId !== null && typeof window.cancelIdleCallback === 'function') {
        window.cancelIdleCallback(idleCallbackId);
        idleCallbackId = null;
      }
      debounceTimer = window.setTimeout(() => {
        if (typeof window.requestIdleCallback === 'function') {
          idleCallbackId = window.requestIdleCallback(
            () => {
              idleCallbackId = null;
              void processDomTree();
            },
            { timeout: 160 }
          );
        } else {
          void processDomTree();
        }
      }, 140);
    };

    void processDomTree();

    const observer = new MutationObserver((mutations) => {
      const hasTranslatableMutation = mutations.some((m) => {
        if (isNodeExcluded(m.target)) return false;
        if (m.addedNodes.length === 0) return false;
        for (let i = 0; i < m.addedNodes.length; i += 1) {
          const added = m.addedNodes[i];
          if (added.nodeType === Node.TEXT_NODE) {
            if (!isNodeExcluded(added)) return true;
          } else if (added.nodeType === Node.ELEMENT_NODE) {
            const el = added as Element;
            if (
              !SKIP_TAGS.has(el.tagName) &&
              !el.hasAttribute('data-no-translate') &&
              el.getAttribute('translate') !== 'no'
            ) {
              return true;
            }
          }
        }
        return false;
      });
      if (hasTranslatableMutation) {
        scheduleProcess();
      }
    });
    observer.observe(document.body, {
      childList: true,
      subtree: true,
    });

    return () => {
      isDisposed = true;
      if (debounceTimer) window.clearTimeout(debounceTimer);
      if (idleCallbackId !== null && typeof window.cancelIdleCallback === 'function') {
        window.cancelIdleCallback(idleCallbackId);
      }
      observer.disconnect();
    };
  }, [lang, setTranslating]);

  return null;
}
