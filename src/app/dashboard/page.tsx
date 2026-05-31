'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Project, Resource } from '@/lib/types';
import { getProjects, getAllResources } from '@/lib/store';
import ProjectCard from '@/components/ProjectCard';

export default function DashboardPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [resources, setResources] = useState<Resource[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const timerId = window.setTimeout(() => {
      setProjects(getProjects());
      setResources(getAllResources());
      setMounted(true);
    }, 0);
    return () => window.clearTimeout(timerId);
  }, []);

  if (!mounted) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-8 h-8 rounded-full border-2 border-brand-pink border-t-transparent animate-spin" />
      </div>
    );
  }

  const recentProjects = projects.slice(0, 4);

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-8 py-6 md:py-10">
      {/* Welcome Banner */}
      <div className="gradient-bg rounded-2xl p-6 md:p-8 mb-8 text-white relative overflow-hidden animate-fade-in-up">
        <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-1/3 w-24 h-24 bg-white/5 rounded-full translate-y-1/2" />
        <div className="relative">
          <p className="text-sm text-white/80 mb-1">ยินดีต้อนรับกลับมา 👋</p>
          <h1 className="text-2xl md:text-3xl font-bold mb-2">Kongyot Workspace</h1>
          <p className="text-sm text-white/70">
            แพลตฟอร์มจัดการโปรเจกต์และทรัพยากรส่วนตัว โดย Kongyot Loungon
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8 stagger-children">
        <StatCard
          icon="📂"
          label="โปรเจกต์ทั้งหมด"
          value={projects.length}
          color="#f05193"
        />
        <StatCard
          icon="🔗"
          label="ทรัพยากรทั้งหมด"
          value={resources.length}
          color="#009FD1"
        />
        <StatCard
          icon="🕒"
          label="อัปเดตล่าสุด"
          value={projects.length > 0
            ? new Date(projects[0].updatedAt).toLocaleDateString('th-TH', { day: 'numeric', month: 'short' })
            : '-'
          }
          color="#6b5095"
          isText
        />
        <StatCard
          icon="📰"
          label="ฟีดการศึกษา"
          value="8 รายการ"
          color="#ba5835"
          isText
        />
      </div>

      {/* Recent Projects */}
      <div className="mb-8 animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-foreground">
            โปรเจกต์ล่าสุด
          </h2>
          <Link
            href="/projects"
            className="text-sm font-medium text-brand-pink hover:text-brand-pink-dark transition-colors"
          >
            ดูทั้งหมด →
          </Link>
        </div>
        {recentProjects.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 stagger-children">
            {recentProjects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        ) : (
          <div className="glass-card p-8 text-center">
            <p className="text-muted text-sm">ยังไม่มีโปรเจกต์</p>
            <Link href="/projects" className="btn-primary mt-4 inline-flex">
              สร้างโปรเจกต์ใหม่
            </Link>
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
        <h2 className="text-lg font-semibold text-foreground mb-4">ทางลัด</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <QuickAction href="/projects" icon="➕" label="สร้างโปรเจกต์ใหม่" />
          <QuickAction href="/feed" icon="📰" label="อ่านฟีดการศึกษา" />
          <QuickAction href="/settings" icon="💾" label="ส่งออกข้อมูล" />
          <QuickAction href="/projects" icon="🔍" label="ค้นหาโปรเจกต์" />
        </div>
      </div>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  color,
  isText = false,
}: {
  icon: string;
  label: string;
  value: number | string;
  color: string;
  isText?: boolean;
}) {
  return (
    <div className="glass-card p-4 md:p-5">
      <div className="flex items-center gap-3 mb-3">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center text-lg"
          style={{ backgroundColor: `${color}15` }}
        >
          {icon}
        </div>
      </div>
      <p className={`font-bold ${isText ? 'text-base' : 'text-2xl'} text-foreground`}>
        {typeof value === 'number' ? value.toLocaleString() : value}
      </p>
      <p className="text-xs text-muted mt-0.5">{label}</p>
    </div>
  );
}

function QuickAction({
  href,
  icon,
  label,
}: {
  href: string;
  icon: string;
  label: string;
}) {
  return (
    <Link
      href={href}
      className="glass-card p-4 flex flex-col items-center gap-2 text-center hover:border-brand-pink/30 group"
    >
      <span className="text-2xl group-hover:scale-110 transition-transform">{icon}</span>
      <span className="text-xs font-medium text-muted group-hover:text-foreground transition-colors">
        {label}
      </span>
    </Link>
  );
}
