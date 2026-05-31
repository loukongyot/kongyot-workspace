'use client';

/* eslint-disable @next/next/no-img-element */

import { useMemo, useState } from 'react';
import { FeedItem, FEED_CATEGORY_LABELS } from '@/lib/types';

interface FeedCardProps {
  item: FeedItem;
}

const AI_SUMMARY_CACHE_KEY = 'kongyot_feed_ai_summaries';

export default function FeedCard({ item }: FeedCardProps) {
  const isVideo = item.contentType === 'video' || item.type === 'video';
  const [aiSummary, setAiSummary] = useState(() => getCachedSummary(item.sourceUrl) || item.aiSummary?.trim() || '');
  const [summarizing, setSummarizing] = useState(false);
  const [summaryError, setSummaryError] = useState('');

  const handleSummarize = async () => {
    if (summarizing) return;

    const cachedSummary = getCachedSummary(item.sourceUrl);
    if (cachedSummary) {
      setAiSummary(cachedSummary);
      return;
    }

    setSummarizing(true);
    setSummaryError('');

    try {
      const response = await fetch('/api/summarize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: item.title,
          excerpt: item.description || item.summary || '',
          summary: item.summary || item.description || '',
          url: item.sourceUrl,
        }),
      });
      const data = (await response.json()) as { aiSummary?: string | null; error?: string };

      if (!response.ok || !data.aiSummary) {
        throw new Error(data.error || 'สรุปด้วย AI ไม่สำเร็จ');
      }

      setAiSummary(data.aiSummary);
      setCachedSummary(item.sourceUrl, data.aiSummary);
    } catch (error) {
      setSummaryError(error instanceof Error ? error.message : 'สรุปด้วย AI ไม่สำเร็จ');
    } finally {
      setSummarizing(false);
    }
  };

  return (
    <article className="glass-card overflow-hidden group h-full flex flex-col">
        {/* Image / Video preview */}
        <div className="relative aspect-video bg-surface-hover overflow-hidden">
          {isVideo && item.videoId ? (
            <SafeFeedImage src={`https://img.youtube.com/vi/${item.videoId}/hqdefault.jpg`} title={item.title} category={item.category} />
          ) : (
            <SafeFeedImage src={item.imageUrl} title={item.title} category={item.category} />
          )}

          {/* Video play overlay */}
          {isVideo && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/20 group-hover:bg-black/30 transition-colors">
              <div className="w-14 h-14 rounded-full bg-white/90 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                <span className="text-red-500 text-2xl ml-1">▶</span>
              </div>
            </div>
          )}

          {/* Category badge */}
          <div className="absolute top-3 left-3">
            <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-white/90 text-foreground backdrop-blur-sm shadow-sm">
              {isVideo ? '🎬 วิดีโอ' : '📄 บทความ'}
            </span>
          </div>
        </div>

        {/* Content */}
        <div className="p-4 flex flex-col flex-1">
          <div className="flex items-center gap-2 text-[11px] text-muted mb-3">
            <span className="px-2 py-1 rounded-full bg-brand-blue/10 text-brand-blue-dark font-semibold">
              {FEED_CATEGORY_LABELS[item.category]}
            </span>
            <span>{item.sourceName}</span>
          </div>
          <h3 className="font-semibold text-base text-foreground mb-2 line-clamp-2 group-hover:text-brand-pink transition-colors leading-relaxed">
            {item.title}
          </h3>
          {item.description && (
            <p className="text-sm text-muted line-clamp-3 mb-4 leading-relaxed flex-1">
              {item.description}
            </p>
          )}
          <div className="mb-4 rounded-xl border border-border bg-surface-hover/70 p-3">
            <div className="mb-2 flex items-center justify-between gap-3">
              <p className="text-xs font-semibold text-foreground">AI Summary</p>
              <button
                type="button"
                onClick={handleSummarize}
                disabled={summarizing}
                className="rounded-lg bg-brand-pink px-2.5 py-1.5 text-[11px] font-semibold text-white transition-colors hover:bg-brand-pink-dark disabled:cursor-not-allowed disabled:opacity-60"
              >
                {summarizing ? 'กำลังสรุป...' : 'สรุปด้วย AI'}
              </button>
            </div>
            <p className="whitespace-pre-line text-xs leading-relaxed text-muted">
              {summarizing ? 'กำลังสร้างสรุปสำหรับครู...' : aiSummary || 'ยังไม่มีสรุป AI'}
            </p>
            {summaryError && (
              <p className="mt-2 text-xs font-medium text-red-500">
                {summaryError}
              </p>
            )}
          </div>
          <div className="flex items-center justify-between gap-3 text-xs text-muted pt-3 border-t border-border">
            <span>
              {new Date(item.publishedAt || item.date).toLocaleDateString('th-TH', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
              })}
            </span>
            <a
              href={item.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-2 rounded-lg bg-foreground text-background font-semibold hover:bg-brand-pink transition-colors"
            >
              เปิดต้นฉบับ
            </a>
          </div>
        </div>
    </article>
  );
}

function getCachedSummary(url: string) {
  if (typeof window === 'undefined' || !url) return '';

  try {
    const raw = window.localStorage.getItem(AI_SUMMARY_CACHE_KEY);
    const cache = raw ? (JSON.parse(raw) as Record<string, string>) : {};
    return cache[url] ?? '';
  } catch {
    return '';
  }
}

function setCachedSummary(url: string, summary: string) {
  if (typeof window === 'undefined' || !url || !summary) return;

  try {
    const raw = window.localStorage.getItem(AI_SUMMARY_CACHE_KEY);
    const cache = raw ? (JSON.parse(raw) as Record<string, string>) : {};
    cache[url] = summary;
    window.localStorage.setItem(AI_SUMMARY_CACHE_KEY, JSON.stringify(cache));
  } catch {
    // Ignore cache errors so summarizing still works.
  }
}

function SafeFeedImage({ src, title, category }: { src?: string; title: string; category: FeedItem['category'] }) {
  const [failed, setFailed] = useState(false);
  const safeSrc = useMemo(() => {
    if (!src || failed) return '';

    try {
      const url = new URL(src);
      return ['http:', 'https:'].includes(url.protocol) ? url.toString() : '';
    } catch {
      return '';
    }
  }, [failed, src]);

  if (!safeSrc) {
    return <FeedImagePlaceholder category={category} />;
  }

  return (
    <img
      src={safeSrc}
      alt={title}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
    />
  );
}

function FeedImagePlaceholder({ category }: { category: FeedItem['category'] }) {
  const iconByCategory: Record<FeedItem['category'], string> = {
    all: '📰',
    education: '🏫',
    ai: '✨',
    edtech: '💻',
    teaching: '🎨',
    kindergarten: '🧸',
    primary: '📚',
    secondary: '🎓',
  };

  return (
    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-brand-pink/25 via-brand-blue/20 to-brand-purple/25">
      <div className="text-center">
        <div className="text-4xl mb-2">{iconByCategory[category]}</div>
        <div className="text-xs font-semibold text-muted">{FEED_CATEGORY_LABELS[category]}</div>
      </div>
    </div>
  );
}
