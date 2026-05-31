import React from 'react';
import { ResourceType } from './types';

const iconMap: Record<ResourceType, { emoji: string; color: string }> = {
  'google-form': { emoji: '📋', color: '#7248B9' },
  'google-sheet': { emoji: '📊', color: '#0F9D58' },
  'apps-script': { emoji: '⚡', color: '#4285F4' },
  'google-drive': { emoji: '📁', color: '#FBBC04' },
  'canva': { emoji: '🎨', color: '#00C4CC' },
  'chatgpt': { emoji: '🤖', color: '#10A37F' },
  'youtube': { emoji: '▶️', color: '#FF0000' },
  'website': { emoji: '🌐', color: '#009FD1' },
  'other': { emoji: '📎', color: '#6b7280' },
};

export function ResourceIcon({
  type,
  size = 20,
}: {
  type: ResourceType;
  size?: number;
}) {
  const { emoji, color } = iconMap[type] || iconMap.other;

  return (
    <span
      role="img"
      aria-label={type}
      style={{
        fontSize: size,
        width: size + 12,
        height: size + 12,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: '0.5rem',
        backgroundColor: `${color}18`,
        flexShrink: 0,
      }}
    >
      {emoji}
    </span>
  );
}

export function getResourceColor(type: ResourceType): string {
  return iconMap[type]?.color || '#6b7280';
}
