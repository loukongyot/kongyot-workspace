'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { FeedCategory, FEED_CATEGORY_LABELS, FeedItem } from '@/lib/types';
import FeedCard from '@/components/FeedCard';

type FeedResponse = {
  items: FeedItem[];
  lastUpdated: string;
  failedSources?: string[];
};

const categoryOrder: FeedCategory[] = ['all', 'education', 'ai', 'edtech', 'teaching', 'kindergarten', 'primary', 'secondary'];

export default function FeedPage() {
  const [category, setCategory] = useState<FeedCategory>('all');
  const [query, setQuery] = useState('');
  const [items, setItems] = useState<FeedItem[]>([]);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  const [failedSources, setFailedSources] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadFeed = useCallback(async (silent = false) => {
    if (silent) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError(null);

    try {
      const response = await fetch('/api/feed', { cache: 'no-store' });
      if (!response.ok) {
        throw new Error('ไม่สามารถโหลดข่าวออนไลน์ได้');
      }

      const data = (await response.json()) as FeedResponse;
      setItems(data.items ?? []);
      setLastUpdated(data.lastUpdated ?? new Date().toISOString());
      setFailedSources(data.failedSources ?? []);
    } catch (feedError) {
      setError(feedError instanceof Error ? feedError.message : 'เกิดข้อผิดพลาดในการโหลดฟีด');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    const initialLoadId = window.setTimeout(() => loadFeed(), 0);
    const intervalId = window.setInterval(() => loadFeed(true), 10 * 60 * 1000);
    return () => {
      window.clearTimeout(initialLoadId);
      window.clearInterval(intervalId);
    };
  }, [loadFeed]);

  const filtered = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return items.filter((item) => {
      const matchesCategory = category === 'all' || item.category === category;
      const matchesQuery =
        !normalizedQuery ||
        [item.title, item.description, item.sourceName, item.category].join(' ').toLowerCase().includes(normalizedQuery);

      return matchesCategory && matchesQuery;
    });
  }, [category, items, query]);

  const categories = categoryOrder.map((key) => [key, FEED_CATEGORY_LABELS[key]] as [FeedCategory, string]);

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-8 py-6 md:py-10">
      {/* Header */}
      <div className="mb-6 animate-fade-in-up flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">📰 ฟีดข่าว AI และการศึกษาไทย</h1>
          <p className="text-sm text-muted mt-1">
            ข่าวออนไลน์ภาษาไทยจาก RSS เกี่ยวกับ AI, การศึกษา, EdTech, สื่อการสอน, อนุบาล, ประถม และมัธยม
          </p>
          <p className="text-xs font-medium text-brand-blue-dark mt-2">
            คัดกรองเฉพาะข่าว AI การศึกษา เทคโนโลยี และสื่อการสอน
          </p>
        </div>
        <div className="text-xs text-muted md:text-right">
          <p>ข่าวที่ผ่านการคัดกรอง {filtered.length} รายการ</p>
          <p>อัปเดตล่าสุด: {lastUpdated ? formatDateTime(lastUpdated) : 'กำลังโหลด'}</p>
        </div>
      </div>

      {/* Controls */}
      <div className="mb-6 glass-card p-4 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
        <div className="grid gap-3 md:grid-cols-[1fr_auto_auto]">
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="ค้นหาหัวข้อ แหล่งข่าว หมวดหมู่ หรือสรุป..."
            className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground outline-none focus:border-brand-pink"
          />
          <select
            value={category}
            onChange={(event) => setCategory(event.target.value as FeedCategory)}
            className="rounded-xl border border-border bg-background px-4 py-3 text-sm font-medium text-foreground outline-none focus:border-brand-pink"
          >
            {categories.map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => loadFeed(true)}
            disabled={loading || refreshing}
            className="btn-primary justify-center disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {refreshing ? 'กำลังรีเฟรช...' : 'รีเฟรช'}
          </button>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-2 pt-4 -mx-4 px-4 md:mx-0 md:px-0 scrollbar-hide">
          {categories.map(([key, label]) => (
            <button
              key={key}
              onClick={() => setCategory(key)}
              className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
                category === key
                  ? 'bg-brand-pink text-white shadow-md shadow-brand-pink/20'
                  : 'bg-surface border border-border text-muted hover:bg-surface-hover hover:text-foreground'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {failedSources.length > 0 && (
        <div className="mb-6 glass-card p-4 border-brand-brown/30 text-sm text-muted animate-fade-in-up">
          บางแหล่งข่าวยังโหลดไม่สำเร็จ: {failedSources.join(', ')}
        </div>
      )}

      {/* Feed Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="glass-card overflow-hidden">
              <div className="aspect-video bg-surface-hover animate-pulse" />
              <div className="p-4 space-y-3">
                <div className="h-4 w-24 rounded bg-surface-hover animate-pulse" />
                <div className="h-5 w-4/5 rounded bg-surface-hover animate-pulse" />
                <div className="h-16 rounded bg-surface-hover animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="glass-card p-8 text-center animate-fade-in-up">
          <p className="text-3xl mb-3">⚠️</p>
          <p className="font-semibold text-foreground">โหลดฟีดข่าวไม่สำเร็จ</p>
          <p className="text-sm text-muted mt-2">{error}</p>
          <button type="button" onClick={() => loadFeed()} className="btn-primary mt-5">
            ลองโหลดอีกครั้ง
          </button>
        </div>
      ) : filtered.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 stagger-children">
          {filtered.map((item, index) => (
            <FeedCard key={`${item.id}-${item.sourceUrl}-${index}`} item={item} />
          ))}
        </div>
      ) : (
        <div className="glass-card p-12 text-center animate-fade-in-up">
          <p className="text-3xl mb-3">📭</p>
          <p className="text-muted">ไม่มีเนื้อหาในหมวดนี้</p>
        </div>
      )}
    </div>
  );
}

function formatDateTime(value: string) {
  return new Intl.DateTimeFormat('th-TH', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value));
}
