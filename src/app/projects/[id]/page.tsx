'use client';

import { useState, useEffect, useCallback, use } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Project,
  Resource,
  ResourceType,
  RESOURCE_TYPE_LABELS,
  BRAND_COLORS,
  BrandColorKey,
  ProjectIconKey,
} from '@/lib/types';
import {
  getProject,
  getResources,
  createResource,
  updateResource,
  deleteResource,
  deleteProject,
  updateProject,
} from '@/lib/store';
import { detectResourceType } from '@/lib/detect-type';
import ResourceRow from '@/components/ResourceRow';
import Modal from '@/components/Modal';
import EmptyState from '@/components/EmptyState';
import { PROJECT_ICON_OPTIONS, inferProjectIcon, getProjectIcon, getProjectInitial, ProjectIconMark } from '@/lib/project-icons';

export default function ProjectDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();

  const [project, setProject] = useState<Project | null>(null);
  const [resources, setResources] = useState<Resource[]>([]);
  const [mounted, setMounted] = useState(false);

  const [isResourceModal, setIsResourceModal] = useState(false);
  const [editingResource, setEditingResource] = useState<Resource | null>(null);
  const [resName, setResName] = useState('');
  const [resType, setResType] = useState<ResourceType>('website');
  const [resUrl, setResUrl] = useState('');
  const [resNote, setResNote] = useState('');

  const [isEditProjectModal, setIsEditProjectModal] = useState(false);
  const [editName, setEditName] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editColor, setEditColor] = useState<BrandColorKey>('pink');
  const [editIcon, setEditIcon] = useState<ProjectIconKey>('folder');

  const refresh = useCallback(() => {
    const currentProject = getProject(id);
    setProject(currentProject ?? null);
    setResources(currentProject ? getResources(id) : []);
  }, [id]);

  useEffect(() => {
    const timerId = window.setTimeout(() => {
      refresh();
      setMounted(true);
    }, 0);
    return () => window.clearTimeout(timerId);
  }, [refresh]);

  useEffect(() => {
    if (!resUrl) return;
    const timerId = window.setTimeout(() => {
      setResType(detectResourceType(resUrl));
    }, 0);
    return () => window.clearTimeout(timerId);
  }, [resUrl]);

  const openAddResource = () => {
    setEditingResource(null);
    setResName('');
    setResType('website');
    setResUrl('');
    setResNote('');
    setIsResourceModal(true);
  };

  const openEditResource = (resource: Resource) => {
    setEditingResource(resource);
    setResName(resource.name);
    setResType(resource.type);
    setResUrl(resource.url);
    setResNote(resource.note);
    setIsResourceModal(true);
  };

  const handleResourceSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!resName.trim() || !resUrl.trim()) return;

    if (editingResource) {
      updateResource(editingResource.id, { name: resName, type: resType, url: resUrl, note: resNote });
    } else {
      createResource({ projectId: id, name: resName, type: resType, url: resUrl, note: resNote });
    }

    setIsResourceModal(false);
    refresh();
  };

  const handleDeleteResource = (resourceId: string) => {
    if (confirm('ต้องการลบทรัพยากรนี้หรือไม่?')) {
      deleteResource(resourceId);
      refresh();
    }
  };

  const openEditProject = () => {
    if (!project) return;
    setEditName(project.name);
    setEditDesc(project.description);
    setEditColor(project.color as BrandColorKey);
    setEditIcon(project.icon ?? inferProjectIcon(project.name, project.description));
    setIsEditProjectModal(true);
  };

  const handleEditProjectSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!editName.trim()) return;

    updateProject(id, {
      name: editName,
      description: editDesc,
      color: editColor,
      icon: editIcon,
    });
    setIsEditProjectModal(false);
    refresh();
  };

  const handleDeleteProject = () => {
    if (confirm('คุณต้องการลบโปรเจกต์นี้หรือไม่? ทรัพยากรทั้งหมดจะถูกลบด้วย')) {
      deleteProject(id);
      router.push('/projects');
    }
  };

  if (!mounted) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-8 h-8 rounded-full border-2 border-brand-pink border-t-transparent animate-spin" />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="max-w-6xl mx-auto px-4 md:px-8 py-10">
        <EmptyState
          icon="❌"
          title="ไม่พบโปรเจกต์"
          description="โปรเจกต์นี้อาจถูกลบแล้ว"
          action={
            <Link href="/projects" className="btn-primary">
              กลับไปหน้าโปรเจกต์
            </Link>
          }
        />
      </div>
    );
  }

  const color = BRAND_COLORS[project.color as BrandColorKey] || BRAND_COLORS.pink;
  const projectIcon = getProjectIcon(project);
  const projectInitial = getProjectInitial(project.name);

  return (
    <div className="max-w-4xl mx-auto px-4 md:px-8 py-6 md:py-10">
      <div className="flex items-center gap-2 text-sm text-muted mb-6 animate-fade-in-up">
        <Link href="/projects" className="hover:text-foreground transition-colors">
          📂 โปรเจกต์
        </Link>
        <span>/</span>
        <span className="text-foreground font-medium truncate">{project.name}</span>
      </div>

      <div className="glass-card overflow-hidden mb-6 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
        <div className="h-2" style={{ background: `linear-gradient(90deg, ${color.bg}, ${color.text})` }} />
        <div className="p-5 md:p-6">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
            <div className="flex items-start gap-4 min-w-0">
              <ProjectIconMark icon={projectIcon} colorKey={project.color} initial={projectInitial} className="w-16 h-16" />
              <div className="min-w-0">
                <h1 className="text-xl md:text-2xl font-bold text-foreground mb-1 break-words">{project.name}</h1>
                <p className="text-sm text-muted leading-relaxed">{project.description || 'ไม่มีคำอธิบาย'}</p>
                <p className="text-xs text-muted mt-2">
                  อัปเดตล่าสุด:{' '}
                  {new Date(project.updatedAt).toLocaleDateString('th-TH', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  })}
                </p>
              </div>
            </div>

            <div className="flex gap-2 flex-shrink-0">
              <button onClick={openEditProject} className="btn-secondary text-xs">
                ✏️ แก้ไข
              </button>
              <button onClick={handleDeleteProject} className="btn-danger text-xs">
                🗑️ ลบ
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
        <div className="flex items-center justify-between gap-3 mb-4">
          <h2 className="text-lg font-semibold text-foreground">🔗 ทรัพยากร ({resources.length})</h2>
          <button onClick={openAddResource} className="btn-primary text-xs">
            ➕ เพิ่มทรัพยากร
          </button>
        </div>

        {resources.length > 0 ? (
          <div className="space-y-3 stagger-children">
            {resources.map((resource) => (
              <ResourceRow key={resource.id} resource={resource} onEdit={openEditResource} onDelete={handleDeleteResource} />
            ))}
          </div>
        ) : (
          <EmptyState
            icon="🔗"
            title="ยังไม่มีทรัพยากร"
            description="เพิ่มลิงก์ ไฟล์ หรือเครื่องมือที่ใช้ในโปรเจกต์นี้"
            action={
              <button onClick={openAddResource} className="btn-primary">
                ➕ เพิ่มทรัพยากรแรก
              </button>
            }
          />
        )}
      </div>

      <Modal isOpen={isResourceModal} onClose={() => setIsResourceModal(false)} title={editingResource ? 'แก้ไขทรัพยากร' : 'เพิ่มทรัพยากรใหม่'}>
        <form onSubmit={handleResourceSubmit} className="space-y-5">
          <Field label="URL / ลิงก์">
            <input
              type="url"
              value={resUrl}
              onChange={(event) => setResUrl(event.target.value)}
              placeholder="https://..."
              className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface text-sm text-foreground placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-brand-pink/30 focus:border-brand-pink transition-all"
              required
              autoFocus
            />
            {resUrl && (
              <p className="text-xs text-muted mt-1.5">
                ตรวจพบ: <span className="font-medium text-brand-blue">{RESOURCE_TYPE_LABELS[resType]}</span>
              </p>
            )}
          </Field>

          <Field label="ชื่อทรัพยากร">
            <input
              type="text"
              value={resName}
              onChange={(event) => setResName(event.target.value)}
              placeholder="เช่น Google Sheet รายชื่อนักเรียน"
              className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface text-sm text-foreground placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-brand-pink/30 focus:border-brand-pink transition-all"
              required
            />
          </Field>

          <Field label="ประเภท">
            <select value={resType} onChange={(event) => setResType(event.target.value as ResourceType)} className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-brand-pink/30 focus:border-brand-pink transition-all">
              {Object.entries(RESOURCE_TYPE_LABELS).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
          </Field>

          <Field label="บันทึกเพิ่มเติม">
            <textarea value={resNote} onChange={(event) => setResNote(event.target.value)} placeholder="หมายเหตุเพิ่มเติม..." rows={2} className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface text-sm text-foreground placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-brand-pink/30 focus:border-brand-pink transition-all resize-none" />
          </Field>

          <ModalActions onCancel={() => setIsResourceModal(false)} submitLabel={editingResource ? '💾 บันทึก' : '➕ เพิ่ม'} />
        </form>
      </Modal>

      <Modal isOpen={isEditProjectModal} onClose={() => setIsEditProjectModal(false)} title="แก้ไขโปรเจกต์">
        <form onSubmit={handleEditProjectSubmit} className="space-y-5">
          <Field label="ชื่อโปรเจกต์">
            <input type="text" value={editName} onChange={(event) => setEditName(event.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-brand-pink/30 focus:border-brand-pink transition-all" required />
          </Field>

          <Field label="คำอธิบาย">
            <textarea value={editDesc} onChange={(event) => setEditDesc(event.target.value)} rows={3} className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-brand-pink/30 focus:border-brand-pink transition-all resize-none" />
          </Field>

          <Field label="สีโปรเจกต์">
            <div className="flex gap-3">
              {(Object.keys(BRAND_COLORS) as BrandColorKey[]).map((key) => (
                <button key={key} type="button" onClick={() => setEditColor(key)} className={`w-10 h-10 rounded-xl border-2 transition-all ${editColor === key ? 'border-foreground scale-110 shadow-lg' : 'border-transparent hover:scale-105'}`} style={{ backgroundColor: BRAND_COLORS[key].bg }} aria-label={`เลือกสี ${key}`} />
              ))}
            </div>
          </Field>

          <div>
            <div className="flex items-center justify-between gap-3 mb-2">
              <label className="block text-sm font-medium text-foreground">ไอคอนโปรเจกต์</label>
              <button type="button" onClick={() => setEditIcon(inferProjectIcon(editName, editDesc))} className="text-xs font-medium text-brand-pink hover:text-brand-pink-dark">
                เดาจากชื่อ
              </button>
            </div>
            <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
              {PROJECT_ICON_OPTIONS.map((option) => (
                <button key={option.key} type="button" onClick={() => setEditIcon(option.key)} title={option.label} className={`rounded-2xl border p-2 transition-all ${editIcon === option.key ? 'border-brand-pink bg-brand-pink/10 shadow-sm' : 'border-border hover:border-brand-pink/40 hover:bg-surface-hover'}`}>
                  <ProjectIconMark icon={option.key} colorKey={editColor} initial={getProjectInitial(editName)} className="mx-auto w-11 h-11" />
                </button>
              ))}
            </div>
          </div>

          <ModalActions onCancel={() => setIsEditProjectModal(false)} submitLabel="💾 บันทึก" />
        </form>
      </Modal>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-sm font-medium text-foreground mb-1.5">{label}</label>
      {children}
    </div>
  );
}

function ModalActions({ onCancel, submitLabel }: { onCancel: () => void; submitLabel: string }) {
  return (
    <div className="flex gap-3 pt-2">
      <button type="submit" className="btn-primary flex-1 justify-center">
        {submitLabel}
      </button>
      <button type="button" onClick={onCancel} className="btn-secondary">
        ยกเลิก
      </button>
    </div>
  );
}
