import { NextResponse } from 'next/server';
import Parser from 'rss-parser';
import { createHash } from 'crypto';
import { FeedCategory, FeedItem } from '@/lib/types';

export const dynamic = 'force-dynamic';

type SourceCategory = Exclude<FeedCategory, 'all'>;

type FeedSource = {
  name: string;
  url: string;
  category: SourceCategory;
  type: 'rss' | 'future';
  priority: 'education' | 'technology' | 'general';
};

type RssItem = {
  title?: string;
  link?: string;
  guid?: string;
  pubDate?: string;
  isoDate?: string;
  content?: string;
  contentSnippet?: string;
  summary?: string;
  enclosure?: {
    url?: string;
    type?: string;
  };
  image?: string;
  ['itunes:image']?: MediaEntry;
  ['media:content']?: MediaEntry | MediaEntry[];
  ['media:thumbnail']?: MediaEntry | MediaEntry[];
};

type MediaEntry = {
  $?: {
    url?: string;
    medium?: string;
    type?: string;
  };
};

const FEED_SOURCES: FeedSource[] = [
  { name: 'ครูบ้านนอก', url: 'https://www.kroobannok.com/rss.xml', category: 'education', type: 'rss', priority: 'education' },
  { name: 'Google Thailand Blog', url: 'https://thailand.googleblog.com/feeds/posts/default?alt=rss', category: 'ai', type: 'rss', priority: 'technology' },
  { name: 'Microsoft News Thailand', url: 'https://news.microsoft.com/th-th/feed/', category: 'ai', type: 'rss', priority: 'technology' },
  { name: 'beartai', url: 'https://www.beartai.com/feed', category: 'ai', type: 'rss', priority: 'technology' },
  { name: 'THE STANDARD', url: 'https://thestandard.co/feed/', category: 'ai', type: 'rss', priority: 'general' },
  { name: 'มติชนออนไลน์', url: 'https://www.matichon.co.th/feed', category: 'education', type: 'rss', priority: 'general' },
];

const FUTURE_SOURCES: FeedSource[] = [
  { name: 'กระทรวงศึกษาธิการ', url: 'https://www.moe.go.th/', category: 'education', type: 'future', priority: 'education' },
  { name: 'สพฐ.', url: 'https://www.obec.go.th/', category: 'education', type: 'future', priority: 'education' },
  { name: 'Canva ประเทศไทย', url: 'https://www.canva.com/th_th/', category: 'teaching', type: 'future', priority: 'technology' },
];

const RELEVANT_KEYWORDS = [
  'AI', 'ปัญญาประดิษฐ์', 'เอไอ',
  'การศึกษา', 'โรงเรียน', 'ครู', 'นักเรียน', 'ห้องเรียน',
  'สื่อการสอน', 'เทคโนโลยีการศึกษา', 'EdTech', 'ดิจิทัล',
  'อนุบาล', 'ปฐมวัย', 'ประถม', 'มัธยม',
  'STEM', 'โค้ดดิ้ง', 'Coding', 'วิทยาการคำนวณ',
  'Canva', 'Google Classroom', 'Google for Education',
  'Microsoft Education', 'การเรียนรู้', 'หลักสูตร',
  'OBEC', 'สพฐ', 'กระทรวงศึกษาธิการ',
];

const STRONG_RELEVANT_KEYWORDS = [
  'AI เพื่อการศึกษา', 'AI สำหรับครู', 'เอไอเพื่อการศึกษา', 'ปัญญาประดิษฐ์เพื่อการศึกษา',
  'การศึกษา', 'โรงเรียน', 'ครู', 'นักเรียน', 'ห้องเรียน',
  'สื่อการสอน', 'เทคโนโลยีการศึกษา', 'EdTech',
  'อนุบาล', 'ปฐมวัย', 'ประถม', 'มัธยม',
  'STEM', 'โค้ดดิ้ง', 'Coding', 'วิทยาการคำนวณ',
  'Canva', 'Google Classroom', 'Google for Education',
  'Microsoft Education', 'การเรียนรู้', 'หลักสูตร',
  'OBEC', 'สพฐ', 'กระทรวงศึกษาธิการ',
];

const EXCLUDED_KEYWORDS = [
  'การเมือง', 'เลือกตั้ง', 'รัฐบาล', 'พรรค', 'สภา',
  'อาชญากรรม', 'ฆ่า', 'ยิง', 'อุบัติเหตุ',
  'บันเทิง', 'ดารา', 'ละคร', 'เพลง',
  'กีฬา', 'ฟุตบอล', 'หวย', 'ลอตเตอรี่',
  'เศรษฐกิจ', 'หุ้น', 'ทอง', 'ราคาน้ำมัน',
  'ดูดวง', 'แฟชั่น', 'อาหาร', 'ท่องเที่ยว',
];

const parser = new Parser<Record<string, unknown>, RssItem>({
  timeout: 10000,
  customFields: {
    item: ['media:content', 'media:thumbnail', 'itunes:image', 'image'],
  },
});

export async function GET() {
  const results = await Promise.allSettled(
    FEED_SOURCES.filter((source) => source.type === 'rss').map(async (source) => {
      const feed = await parser.parseURL(source.url);
      return feed.items.map((item) => normalizeItem(item, source)).filter(Boolean) as FeedItem[];
    })
  );

  const items = results
    .flatMap((result) => (result.status === 'fulfilled' ? result.value : []))
    .filter((item) => isRelevantThaiArticle(item))
    .reduce<FeedItem[]>((uniqueItems, item) => (isDuplicateItem(item, uniqueItems) ? uniqueItems : [...uniqueItems, item]), [])
    .sort((a, b) => new Date(b.publishedAt ?? b.date).getTime() - new Date(a.publishedAt ?? a.date).getTime())
    .slice(0, 50);

  const failedSources = results
    .map((result, index) => (result.status === 'rejected' ? FEED_SOURCES[index].name : null))
    .filter(Boolean);

  return NextResponse.json(
    {
      items,
      lastUpdated: new Date().toISOString(),
      failedSources,
      futureSources: FUTURE_SOURCES.map(({ name, url, category }) => ({ name, url, category })),
    },
    {
      headers: {
        'Cache-Control': 'no-store',
      },
    }
  );
}

function normalizeItem(item: RssItem, source: FeedSource): FeedItem | null {
  const title = stripHtml(item.title ?? '').trim();
  const sourceUrl = item.link ?? '';

  if (!title || !sourceUrl) {
    return null;
  }

  const rawSummary = item.contentSnippet ?? item.summary ?? item.content ?? '';
  const description = stripHtml(rawSummary).replace(/\s+/g, ' ').trim().slice(0, 300);
  const videoUrl = extractVideoUrl(item);
  const contentType = videoUrl ? 'video' : 'article';
  const category = inferCategory(`${title} ${description} ${source.name}`, source.category);

  return {
    id: stableId(source.name, sourceUrl, item.guid ?? title),
    title,
    description: description || 'เปิดอ่านรายละเอียดจากแหล่งข่าวต้นฉบับ',
    summary: description || 'เปิดอ่านรายละเอียดจากแหล่งข่าวต้นฉบับ',
    imageUrl: extractImageUrl(item),
    videoUrl,
    sourceUrl,
    sourceName: source.name,
    source: source.name,
    date: parseDate(item.isoDate ?? item.pubDate),
    publishedAt: parseDate(item.isoDate ?? item.pubDate),
    category,
    type: contentType,
    contentType,
    aiSummary: null,
    rssUrl: source.url,
    sourcePriority: source.priority,
  };
}

function parseDate(value?: string) {
  const date = value ? new Date(value) : new Date();
  return Number.isNaN(date.getTime()) ? new Date().toISOString() : date.toISOString();
}

function stripHtml(value: string) {
  return value
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function extractImageUrl(item: RssItem) {
  const thumbnail = firstMediaUrl(item['media:thumbnail']);
  const mediaImage = firstMediaUrl(item['media:content'], true);
  const itunesImage = item['itunes:image']?.$?.url;
  const enclosureImage = item.enclosure?.type?.startsWith('image/') ? item.enclosure.url : undefined;
  const ogImage = (item.content ?? '').match(/property=["']og:image["'][^>]+content=["']([^"']+)["']/i)?.[1];
  const contentImage = (item.content ?? '').match(/<img[^>]+src=["']([^"']+)["']/i)?.[1];
  const directImage = item.image;

  return normalizeImageUrl(thumbnail ?? mediaImage ?? itunesImage ?? enclosureImage ?? ogImage ?? contentImage ?? directImage ?? '');
}

function extractVideoUrl(item: RssItem) {
  if (item.enclosure?.type?.startsWith('video/')) {
    return item.enclosure.url ?? '';
  }

  const media = Array.isArray(item['media:content'])
    ? item['media:content']
    : item['media:content']
      ? [item['media:content']]
      : [];

  return media.find((entry) => entry.$?.medium === 'video' || entry.$?.type?.startsWith('video/'))?.$?.url ?? '';
}

function firstMediaUrl(media: MediaEntry | MediaEntry[] | undefined, imageOnly = false) {
  const entries = Array.isArray(media) ? media : media ? [media] : [];
  return entries.find((entry) => !imageOnly || entry.$?.medium === 'image' || entry.$?.type?.startsWith('image/'))?.$?.url;
}

function inferCategory(text: string, fallback: SourceCategory): SourceCategory {
  const value = text.toLowerCase();

  if (/(kindergarten|preschool|early childhood|อนุบาล|ปฐมวัย)/.test(value)) return 'kindergarten';
  if (/(primary|elementary|ประถม)/.test(value)) return 'primary';
  if (/(secondary|high school|middle school|มัธยม)/.test(value)) return 'secondary';
  if (/(media|video|presentation|slides|canva|สื่อ|วิดีโอ|ใบงาน|บทเรียน)/.test(value)) return 'teaching';
  if (/(edtech|classroom technology|learning platform|lms|เทคโนโลยีการศึกษา|ดิจิทัล)/.test(value)) return 'edtech';
  if (/(ai|artificial intelligence|chatgpt|openai|gemini|copilot|microsoft|google|machine learning|ปัญญาประดิษฐ์|เอไอ)/.test(value)) return 'ai';

  return fallback;
}

function isThaiText(text: string) {
  return /[\u0E00-\u0E7F]/.test(text);
}

function isRelevantThaiArticle(item: FeedItem) {
  const searchableText = [item.title, item.description, item.summary, item.category, item.sourceName, item.source].join(' ');
  if (!isThaiText(searchableText)) return false;
  if (!hasAnyKeyword(searchableText, RELEVANT_KEYWORDS)) return false;

  const hasExcludedKeyword = hasAnyKeyword(searchableText, EXCLUDED_KEYWORDS);
  const hasStrongRelevantKeyword = hasAnyKeyword(searchableText, STRONG_RELEVANT_KEYWORDS);

  if (hasExcludedKeyword && !hasStrongRelevantKeyword) return false;
  if (item.sourcePriority === 'general' && !hasStrongRelevantKeyword) return false;

  return true;
}

function hasAnyKeyword(text: string, keywords: string[]) {
  const value = text.toLowerCase();
  return keywords.some((keyword) => value.includes(keyword.toLowerCase()));
}

function isDuplicateItem(item: FeedItem, existingItems: FeedItem[]) {
  const url = normalizeUrl(item.sourceUrl);
  const title = normalizeTitle(item.title);

  return existingItems.some((existingItem) => {
    const existingUrl = normalizeUrl(existingItem.sourceUrl);
    const existingTitle = normalizeTitle(existingItem.title);

    return existingUrl === url || existingTitle === title || title.includes(existingTitle) || existingTitle.includes(title);
  });
}

function normalizeUrl(value: string) {
  return value.split('?')[0].replace(/\/$/, '').toLowerCase();
}

function normalizeTitle(value: string) {
  return value
    .toLowerCase()
    .replace(/[^\u0E00-\u0E7Fa-z0-9]+/gi, '')
    .slice(0, 90);
}

function normalizeImageUrl(value: string) {
  if (!value || value.startsWith('data:')) return '';

  try {
    const url = new URL(value);
    if (!['http:', 'https:'].includes(url.protocol)) return '';
    return url.toString();
  } catch {
    return '';
  }
}

function stableId(...parts: string[]) {
  return createHash('sha1').update(parts.join('|')).digest('base64url');
}
