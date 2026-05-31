'use client';

import { useState, useEffect, useCallback } from 'react';
import { Project, BRAND_COLORS, BrandColorKey, ProjectIconKey } from '@/lib/types';
import { getProjects, createProject, updateProject, deleteProject } from '@/lib/store';
import { PROJECT_ICON_OPTIONS, inferProjectIcon, getProjectInitial, ProjectIconMark } from '@/lib/project-icons';
import ProjectCard from '@/components/ProjectCard';
import SearchBar from '@/components/SearchBar';
import Modal from '@/components/Modal';
import EmptyState from '@/components/EmptyState';

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [mounted, setMounted] = useState(false);

  // Form state
  const [formName, setFormName] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [formColor, setFormColor] = useState<BrandColorKey>('pink');
  const [formIcon, setFormIcon] = useState<ProjectIconKey>('folder');

  const refreshProjects = useCallback(() => {
    setProjects(getProjects());
  }, []);

  useEffect(() => {
    const timerId = window.setTimeout(() => {
      refreshProjects();
      setMounted(true);
    }, 0);
    return () => window.clearTimeout(timerId);
  }, [refreshProjects]);

  const filtered = projects.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.description.toLowerCase().includes(search.toLowerCase())
  );

  const openCreate = () => {
    setEditingProject(null);
    setFormName('');
    setFormDesc('');
    setFormColor('pink');
    setFormIcon('folder');
    setIsModalOpen(true);
  };

  const openEdit = (project: Project) => {
    setEditingProject(project);
    setFormName(project.name);
    setFormDesc(project.description);
    setFormColor(project.color as BrandColorKey);
    setFormIcon(project.icon ?? inferProjectIcon(project.name, project.description));
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) return;

    if (editingProject) {
      updateProject(editingProject.id, {
        name: formName,
        description: formDesc,
        color: formColor,
        icon: formIcon,
      });
    } else {
      createProject({
        name: formName,
        description: formDesc,
        color: formColor,
        icon: formIcon,
      });
    }
    setIsModalOpen(false);
    refreshProjects();
  };

  const handleDelete = (id: string) => {
    if (confirm('คุณต้องการลบโปรเจกต์นี้หรือไม่? ทรัพยากรทั้งหมดจะถูกลบด้วย')) {
      deleteProject(id);
      refreshProjects();
    }
  };

  if (!mounted) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-8 h-8 rounded-full border-2 border-brand-pink border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-8 py-6 md:py-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 animate-fade-in-up">
        <div>
          <h1 className="text-2xl font-bold text-foreground">📂 โปรเจกต์</h1>
          <p className="text-sm text-muted mt-1">
            จัดการโปรเจกต์และทรัพยากรทั้งหมดของคุณ
          </p>
        </div>
        <button onClick={openCreate} className="btn-primary">
          <span>➕</span>
          <span>สร้างโปรเจกต์ใหม่</span>
        </button>
      </div>

      {/* Search */}
      <div className="mb-6 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="ค้นหาโปรเจกต์..."
        />
      </div>

      {/* Projects Grid */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 stagger-children">
          {filtered.map((project) => (
            <div key={project.id} className="relative group/actions">
              <ProjectCard project={project} />
              {/* Hover actions */}
              <div className="absolute top-6 right-4 flex gap-1 opacity-0 group-hover/actions:opacity-100 transition-opacity z-10">
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    openEdit(project);
                  }}
                  className="p-1.5 rounded-lg bg-surface/90 backdrop-blur-sm border border-border hover:bg-surface-hover text-xs shadow-sm"
                  title="แก้ไข"
                >
                  ✏️
                </button>
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    handleDelete(project.id);
                  }}
                  className="p-1.5 rounded-lg bg-surface/90 backdrop-blur-sm border border-border hover:bg-red-50 text-xs shadow-sm"
                  title="ลบ"
                >
                  🗑️
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : search ? (
        <EmptyState
          icon="🔍"
          title="ไม่พบโปรเจกต์"
          description={`ไม่พบโปรเจกต์ที่ตรงกับ "${search}"`}
          action={
            <button onClick={() => setSearch('')} className="btn-secondary">
              ล้างการค้นหา
            </button>
          }
        />
      ) : (
        <EmptyState
          icon="📂"
          title="ยังไม่มีโปรเจกต์"
          description="เริ่มสร้างโปรเจกต์แรกของคุณเพื่อจัดการทรัพยากร"
          action={
            <button onClick={openCreate} className="btn-primary">
              ➕ สร้างโปรเจกต์ใหม่
            </button>
          }
        />
      )}

      {/* Create/Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingProject ? 'แก้ไขโปรเจกต์' : 'สร้างโปรเจกต์ใหม่'}
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">
              ชื่อโปรเจกต์
            </label>
            <input
              type="text"
              value={formName}
              onChange={(e) => setFormName(e.target.value)}
              placeholder="เช่น โครงการพัฒนาสื่อ"
              className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface text-sm text-foreground placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-brand-pink/30 focus:border-brand-pink transition-all"
              required
              autoFocus
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">
              คำอธิบาย
            </label>
            <textarea
              value={formDesc}
              onChange={(e) => setFormDesc(e.target.value)}
              placeholder="อธิบายรายละเอียดโปรเจกต์..."
              rows={3}
              className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface text-sm text-foreground placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-brand-pink/30 focus:border-brand-pink transition-all resize-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              สีโปรเจกต์
            </label>
            <div className="flex gap-3">
              {(Object.keys(BRAND_COLORS) as BrandColorKey[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setFormColor(key)}
                  className={`w-10 h-10 rounded-xl border-2 transition-all ${
                    formColor === key
                      ? 'border-foreground scale-110 shadow-lg'
                      : 'border-transparent hover:scale-105'
                  }`}
                  style={{ backgroundColor: BRAND_COLORS[key].bg }}
                />
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between gap-3 mb-2">
              <label className="block text-sm font-medium text-foreground">
                ไอคอนโปรเจกต์
              </label>
              <button
                type="button"
                onClick={() => setFormIcon(inferProjectIcon(formName, formDesc))}
                className="text-xs font-medium text-brand-pink hover:text-brand-pink-dark"
              >
                เดาจากชื่อ
              </button>
            </div>
            <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
              {PROJECT_ICON_OPTIONS.map((option) => (
                <button
                  key={option.key}
                  type="button"
                  onClick={() => setFormIcon(option.key)}
                  title={option.label}
                  className={`rounded-2xl border p-2 transition-all ${
                    formIcon === option.key
                      ? 'border-brand-pink bg-brand-pink/10 shadow-sm'
                      : 'border-border hover:border-brand-pink/40 hover:bg-surface-hover'
                  }`}
                >
                  <ProjectIconMark
                    icon={option.key}
                    colorKey={formColor}
                    initial={getProjectInitial(formName)}
                    className="mx-auto w-11 h-11"
                  />
                </button>
              ))}
            </div>
            <p className="text-xs text-muted mt-2">
              ถ้าไม่แน่ใจ กด “เดาจากชื่อ” เพื่อเลือกไอคอนอัตโนมัติ
            </p>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="submit" className="btn-primary flex-1 justify-center">
              {editingProject ? '💾 บันทึก' : '➕ สร้าง'}
            </button>
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="btn-secondary"
            >
              ยกเลิก
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
