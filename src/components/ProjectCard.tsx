'use client';

import Link from 'next/link';
import { Project, BRAND_COLORS, BrandColorKey } from '@/lib/types';
import { getAllResources } from '@/lib/store';
import { getProjectIcon, getProjectInitial, ProjectIconMark } from '@/lib/project-icons';
import { useMemo } from 'react';

interface ProjectCardProps {
  project: Project;
}

export default function ProjectCard({ project }: ProjectCardProps) {
  const color = BRAND_COLORS[project.color as BrandColorKey] || BRAND_COLORS.pink;
  const icon = getProjectIcon(project);
  const initial = getProjectInitial(project.name);

  const resourceCount = useMemo(() => {
    return getAllResources().filter((r) => r.projectId === project.id).length;
  }, [project.id]);

  return (
    <Link href={`/projects/${project.id}`} className="block group">
      <div className="glass-card overflow-hidden h-full">
        {/* Color accent bar */}
        <div className="h-1.5 w-full" style={{ background: `linear-gradient(90deg, ${color.bg}, ${color.text})` }} />

        <div className="p-5">
          {/* Header */}
          <div className="flex items-start justify-between mb-3">
            <ProjectIconMark icon={icon} colorKey={project.color} initial={initial} className="w-12 h-12" />
            <span
              className="text-xs font-medium px-2.5 py-1 rounded-full"
              style={{ backgroundColor: color.light, color: color.text }}
            >
              {resourceCount} รายการ
            </span>
          </div>

          {/* Content */}
          <h3 className="font-semibold text-foreground text-base mb-1.5 group-hover:text-brand-pink transition-colors line-clamp-1">
            {project.name}
          </h3>
          <p className="text-sm text-muted line-clamp-2 leading-relaxed">
            {project.description}
          </p>

          {/* Footer */}
          <div className="mt-4 pt-3 border-t border-border flex items-center justify-between">
            <span className="text-xs text-muted">
              {new Date(project.updatedAt).toLocaleDateString('th-TH', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
              })}
            </span>
            <span className="text-xs font-medium text-brand-pink opacity-0 group-hover:opacity-100 transition-opacity">
              เปิด →
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
