import { ResourceType } from './types';

/**
 * Auto-detect resource type from URL
 */
export function detectResourceType(url: string): ResourceType {
  if (!url) return 'other';

  const lower = url.toLowerCase();

  // Google Forms
  if (lower.includes('docs.google.com/forms') || lower.includes('forms.gle')) {
    return 'google-form';
  }

  // Google Sheets
  if (lower.includes('docs.google.com/spreadsheets')) {
    return 'google-sheet';
  }

  // Apps Script
  if (lower.includes('script.google.com') || lower.includes('apps-script')) {
    return 'apps-script';
  }

  // Google Drive
  if (lower.includes('drive.google.com') || lower.includes('docs.google.com')) {
    return 'google-drive';
  }

  // Canva
  if (lower.includes('canva.com')) {
    return 'canva';
  }

  // ChatGPT
  if (lower.includes('chat.openai.com') || lower.includes('chatgpt.com')) {
    return 'chatgpt';
  }

  // YouTube
  if (
    lower.includes('youtube.com') ||
    lower.includes('youtu.be') ||
    lower.includes('youtube-nocookie.com')
  ) {
    return 'youtube';
  }

  // Default
  if (lower.startsWith('http://') || lower.startsWith('https://')) {
    return 'website';
  }

  return 'other';
}
