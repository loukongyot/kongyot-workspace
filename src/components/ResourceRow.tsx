'use client';

import { Resource, RESOURCE_TYPE_LABELS } from '@/lib/types';
import { ResourceIcon } from '@/lib/icons';

interface ResourceRowProps {
  resource: Resource;
  onEdit: (resource: Resource) => void;
  onDelete: (id: string) => void;
}

export default function ResourceRow({ resource, onEdit, onDelete }: ResourceRowProps) {
  return (
    <div className="glass-card p-4 flex items-center gap-4 group hover:border-brand-pink/30">
      {/* Icon */}
      <ResourceIcon type={resource.type} size={20} />

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-0.5">
          <h4 className="font-medium text-sm text-foreground truncate">
            {resource.name}
          </h4>
          <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-surface-hover text-muted whitespace-nowrap">
            {RESOURCE_TYPE_LABELS[resource.type]}
          </span>
        </div>
        {resource.note && (
          <p className="text-xs text-muted truncate">{resource.note}</p>
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={(e) => {
            e.preventDefault();
            onEdit(resource);
          }}
          className="p-2 rounded-lg hover:bg-surface-hover text-muted hover:text-foreground transition-colors"
          title="แก้ไข"
        >
          ✏️
        </button>
        <button
          onClick={(e) => {
            e.preventDefault();
            onDelete(resource.id);
          }}
          className="p-2 rounded-lg hover:bg-red-50 text-muted hover:text-red-500 transition-colors"
          title="ลบ"
        >
          🗑️
        </button>
      </div>

      {/* Open link */}
      <a
        href={resource.url}
        target="_blank"
        rel="noopener noreferrer"
        onClick={(e) => e.stopPropagation()}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-brand-blue hover:bg-brand-blue-light transition-all"
        title="เปิดลิงก์"
      >
        <span>เปิด</span>
        <span>↗</span>
      </a>
    </div>
  );
}
