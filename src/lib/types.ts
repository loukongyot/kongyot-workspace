// Types for Kongyot Workspace

export interface Project {
  id: string;
  name: string;
  description: string;
  color: string; // brand color key
  icon?: ProjectIconKey;
  createdAt: string;
  updatedAt: string;
}

export interface Resource {
  id: string;
  projectId: string;
  name: string;
  type: ResourceType;
  url: string;
  note: string;
  createdAt: string;
  updatedAt: string;
}

export type ResourceType =
  | 'google-form'
  | 'google-sheet'
  | 'apps-script'
  | 'google-drive'
  | 'canva'
  | 'chatgpt'
  | 'youtube'
  | 'website'
  | 'other';

export interface FeedItem {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  videoUrl?: string;
  sourceUrl: string;
  sourceName: string;
  source?: string;
  date: string;
  publishedAt?: string;
  summary?: string;
  category: FeedCategory;
  type: 'article' | 'video';
  contentType?: 'article' | 'video';
  // Future fields
  rssUrl?: string;
  aiSummary?: string | null;
  videoId?: string; // YouTube video ID for embeds
  sourcePriority?: 'education' | 'technology' | 'general';
}

export type FeedCategory =
  | 'education'
  | 'ai'
  | 'edtech'
  | 'teaching'
  | 'kindergarten'
  | 'primary'
  | 'secondary'
  | 'all';

export type ProjectIconKey =
  | 'student'
  | 'tour'
  | 'ebook'
  | 'id-card'
  | 'stats'
  | 'schedule'
  | 'certificate'
  | 'folder';

export const RESOURCE_TYPE_LABELS: Record<ResourceType, string> = {
  'google-form': 'Google Form',
  'google-sheet': 'Google Sheet',
  'apps-script': 'Apps Script',
  'google-drive': 'Google Drive',
  'canva': 'Canva',
  'chatgpt': 'ChatGPT',
  'youtube': 'YouTube',
  'website': 'เว็บไซต์',
  'other': 'อื่นๆ',
};

export const FEED_CATEGORY_LABELS: Record<FeedCategory, string> = {
  all: 'ทั้งหมด',
  education: 'การศึกษา',
  ai: 'AI',
  edtech: 'EdTech',
  teaching: 'สื่อการสอน',
  kindergarten: 'อนุบาล',
  primary: 'ประถม',
  secondary: 'มัธยม',
};

export const BRAND_COLORS = {
  pink: { bg: '#f05193', light: '#fce4ef', text: '#c73d76' },
  blue: { bg: '#009FD1', light: '#e0f4fb', text: '#007da6' },
  purple: { bg: '#6b5095', light: '#ede8f5', text: '#533d78' },
  brown: { bg: '#ba5835', light: '#f5e6df', text: '#943f24' },
} as const;

export type BrandColorKey = keyof typeof BRAND_COLORS;
