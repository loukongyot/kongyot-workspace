import { Project, ProjectIconKey, Resource } from './types';

const PROJECTS_KEY = 'kongyot_projects';
const RESOURCES_KEY = 'kongyot_resources';
const SEEDED_KEY = 'kongyot_seeded';

// --- Helpers ---

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

function getItem<T>(key: string): T[] {
  if (typeof window === 'undefined') return [];
  const raw = localStorage.getItem(key);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as T[];
  } catch {
    return [];
  }
}

function setItem<T>(key: string, data: T[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(key, JSON.stringify(data));
}

const DEMO_PROJECTS: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>[] = [
  {
    name: '[โรงเรียนสุขฤทัย ชลบุรี] งานระบบติดตามการรับสมัครนักเรียน (Enrollment Tracking System)',
    description: 'ระบบติดตามสถานะการรับสมัครนักเรียน',
    color: 'pink',
    icon: 'student',
  },
  {
    name: 'Book a Tour (ครูกวางกรอก)',
    description: 'นัดหมายเยี่ยมชมโรงเรียน',
    color: 'blue',
    icon: 'tour',
  },
  {
    name: 'Ebook นักเรียน 2569',
    description: 'ข้อมูลคู่มือนักเรียน',
    color: 'purple',
    icon: 'ebook',
  },
  {
    name: 'งานบัตรรับนักเรียน',
    description: 'ระบบจัดการบัตรรับนักเรียน',
    color: 'brown',
    icon: 'id-card',
  },
  {
    name: 'งานเก็บสถิติรายวันแจ้งไลน์ auto',
    description: 'สรุปและแจ้งเตือนผ่าน Line',
    color: 'pink',
    icon: 'stats',
  },
  {
    name: 'ตารางสอน ปีการศึกษา 2569',
    description: 'ตารางสอนครูและนักเรียน',
    color: 'blue',
    icon: 'schedule',
  },
  {
    name: 'รายชื่อนักเรียน ภาค 1 ปีการศึกษา 2569',
    description: 'ฐานข้อมูลรายชื่อนักเรียน',
    color: 'purple',
    icon: 'student',
  },
  {
    name: 'งานอบรม+เกียรติบัตร',
    description: 'ข้อมูลและหลักฐานการอบรม',
    color: 'brown',
    icon: 'certificate',
  }
];

const DEMO_RESOURCES_MAP: Record<number, Omit<Resource, 'id' | 'projectId' | 'createdAt' | 'updatedAt'>[]> = {
  0: [
    { name: 'Google Sheet ระบบติดตาม', type: 'google-sheet', url: 'https://docs.google.com/spreadsheets/d/1tLZ2LXwoPw__4GB7IhYPVpQ7edU9icsYun_poSeaWPQ/edit?gid=1848069033#gid=1848069033', note: 'Sheet สำหรับระบบติดตามการรับสมัครนักเรียน' }
  ],
  1: [
    { name: 'Google Form Book a Tour', type: 'google-form', url: 'https://docs.google.com/forms/d/1ofLD4mbTFdzdErl_NP_EmEzHJQwuEJK8RHXIK6tGbEk/edit', note: 'ฟอร์มสำหรับครูกวางกรอก' },
    { name: 'Google Sheet Book a Tour', type: 'google-sheet', url: 'https://docs.google.com/spreadsheets/d/1yLqh3FsTV-g-TwpQXUxyUx5jHdg5a-Hg5oTadPMgQ0Y/edit?resourcekey=&gid=2092423302#gid=2092423302', note: 'ข้อมูลที่กรอกเข้ามาจากฟอร์ม' }
  ],
  2: [
    { name: 'Google Drive โฟลเดอร์งาน Ebook', type: 'google-drive', url: 'https://drive.google.com/drive/folders/1XEitAmxW_i1NyXnL_zABQ6-FvCq3tn48?usp=drive_link', note: 'ไฟล์งาน Ebook ทั้งหมด' },
    { name: 'Canva Design 1', type: 'canva', url: 'https://www.canva.com/design/DAHJvcqdAug/tv20IBPgQXCRj1DyAYNhfg/edit', note: 'งานออกแบบ 1' },
    { name: 'Canva Design 2', type: 'canva', url: 'https://www.canva.com/design/DAHKAV7BqcI/E_jv_DeawLzDkdKrvVxKTQ/edit', note: 'งานออกแบบ 2' },
    { name: 'Canva Design 3', type: 'canva', url: 'https://www.canva.com/design/DAHJwRWTKno/mdVCPRcR9RzBOqoAns9yww/edit', note: 'งานออกแบบ 3' }
  ],
  3: [
    { name: 'Google Form บัตรรับนักเรียน', type: 'google-form', url: 'https://docs.google.com/forms/d/1S_M3gkYB_RVJAx_2XhwRyayfSM3xZW1KRKJ7nnhJPeM/edit', note: 'ฟอร์มสำหรับรับนักเรียน' },
    { name: 'Google Sheet บัตรรับนักเรียน', type: 'google-sheet', url: 'https://docs.google.com/spreadsheets/d/13MPHFSUYFNHy7RDQGTAMWfeyHW9tRcx5mSLoRXJB04Y/edit?resourcekey=&gid=896142259#gid=896142259', note: 'ชีตรับข้อมูล' },
    { name: 'Apps Script โปรแกรมสร้างบัตร', type: 'apps-script', url: 'https://script.google.com/u/0/home/projects/1BSqupz_HKSsyQy8zTb5FCyUWss2aw8nwMb9iEpOtJhiOAzb5SimGN6aP/edit', note: 'สคริปต์สำหรับจัดการบัตร' },
    { name: 'Google Slide ต้นฉบับบัตร', type: 'other', url: 'https://docs.google.com/presentation/d/1iiRVe-A6Uo5gFbsu8Rc-XT0Y_93q6QPZkvfmZjGDrpU/edit?slide=id.p#slide=id.p', note: 'Slide บัตรรับนักเรียน' },
    { name: 'Google Drive เก็บรูปบัตรที่สร้างเสร็จ', type: 'google-drive', url: 'https://drive.google.com/drive/folders/1R4TNR7krpW2zGDWuK2inNyAzXldpFbFb', note: 'โฟลเดอร์สำหรับเก็บภาพบัตร' }
  ],
  4: [
    { name: 'Google Form แจ้งยอด', type: 'google-form', url: 'https://docs.google.com/forms/d/1530zbWxQiUkkViIS2YKDu5QXLg0GOGpThYUebeqXbp8/edit', note: 'ฟอร์มสำหรับกรอกยอดแต่ละวัน' },
    { name: 'Google Sheet รวมยอด', type: 'google-sheet', url: 'https://docs.google.com/spreadsheets/d/1zXttTfK6419kUML0vxZ2cRnbIRIVkn2xt8q9s5EcaTg/edit?resourcekey=&gid=1411515635#gid=1411515635', note: 'สรุปผล' },
    { name: 'Apps Script แจ้งเตือนไลน์', type: 'apps-script', url: 'https://script.google.com/u/0/home/projects/1UF93BjQ8sOTRlTBn8DPdECRhGkVno3zX0gVzi6RQp3LlnPrf4X4de2XI/edit', note: 'สคริปต์ Line Notify' }
  ],
  5: [
    { name: 'Google Sheet ตารางสอน', type: 'google-sheet', url: 'https://docs.google.com/spreadsheets/d/1PJefI5KbFRxR_GRM8G0iANVKwx5LuOHNt94JJfgZeN0/edit?gid=0#gid=0', note: 'ชีตตารางสอน 2569' },
    { name: 'Google Drive เก็บตารางสอนแต่ละห้อง', type: 'google-drive', url: 'https://drive.google.com/drive/folders/1XGf9k7noHsdMj8RHoy9z6OxuaOyXUuHB?usp=sharing', note: 'โฟลเดอร์รวบรวมไฟล์แยกตามห้อง' }
  ],
  6: [
    { name: 'Google Sheet รายชื่อนักเรียน', type: 'google-sheet', url: 'https://docs.google.com/spreadsheets/d/1FpHIIiCyl9ueB08Ko2qHNyTrk_NNMKNk9MQIgzPBhak/edit?gid=676585952#gid=676585952', note: 'รายชื่อ ภาค 1' }
  ],
  7: [
    { name: 'Google Drive งานอบรมและเกียรติบัตร', type: 'google-drive', url: 'https://drive.google.com/drive/folders/12WqkDjDMeHTi5-VfNC0DXSPYhtZTAV3C?usp=sharing', note: 'โฟลเดอร์สำหรับเก็บผลงาน' }
  ]
};

function seedDemoData(): void {
  if (typeof window === 'undefined') return;
  if (localStorage.getItem(SEEDED_KEY)) return;

  const now = new Date().toISOString();
  const projects: Project[] = DEMO_PROJECTS.map((p, i) => ({
    ...p,
    id: generateId() + `-${i}`,
    createdAt: now,
    updatedAt: now,
  }));

  const resources: Resource[] = [];
  projects.forEach((project, idx) => {
    const demoResources = DEMO_RESOURCES_MAP[idx] || [];
    demoResources.forEach((r, ri) => {
      resources.push({
        ...r,
        id: generateId() + `-${idx}-${ri}`,
        projectId: project.id,
        createdAt: now,
        updatedAt: now,
      });
    });
  });

  setItem(PROJECTS_KEY, projects);
  setItem(RESOURCES_KEY, resources);
  localStorage.setItem(SEEDED_KEY, 'true');
}

// --- Projects CRUD ---

export function getProjects(): Project[] {
  seedDemoData();
  return getItem<Project>(PROJECTS_KEY).sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );
}

export function getProject(id: string): Project | undefined {
  return getProjects().find((p) => p.id === id);
}

export function createProject(data: Pick<Project, 'name' | 'description' | 'color'> & { icon?: ProjectIconKey }): Project {
  const now = new Date().toISOString();
  const project: Project = {
    ...data,
    id: generateId(),
    createdAt: now,
    updatedAt: now,
  };
  const projects = getProjects();
  projects.unshift(project);
  setItem(PROJECTS_KEY, projects);
  return project;
}

export function updateProject(id: string, data: Partial<Pick<Project, 'name' | 'description' | 'color' | 'icon'>>): Project | undefined {
  const projects = getProjects();
  const idx = projects.findIndex((p) => p.id === id);
  if (idx === -1) return undefined;
  projects[idx] = { ...projects[idx], ...data, updatedAt: new Date().toISOString() };
  setItem(PROJECTS_KEY, projects);
  return projects[idx];
}

export function deleteProject(id: string): void {
  const projects = getProjects().filter((p) => p.id !== id);
  setItem(PROJECTS_KEY, projects);
  // Also delete associated resources
  const allResources = getItem<Resource>(RESOURCES_KEY).filter((r) => r.projectId !== id);
  setItem(RESOURCES_KEY, allResources);
}

// --- Resources CRUD ---

export function getResources(projectId: string): Resource[] {
  seedDemoData();
  return getItem<Resource>(RESOURCES_KEY)
    .filter((r) => r.projectId === projectId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export function getAllResources(): Resource[] {
  seedDemoData();
  return getItem<Resource>(RESOURCES_KEY);
}

export function createResource(data: Pick<Resource, 'projectId' | 'name' | 'type' | 'url' | 'note'>): Resource {
  const now = new Date().toISOString();
  const resource: Resource = {
    ...data,
    id: generateId(),
    createdAt: now,
    updatedAt: now,
  };
  const resources = getItem<Resource>(RESOURCES_KEY);
  resources.unshift(resource);
  setItem(RESOURCES_KEY, resources);
  return resource;
}

export function updateResource(id: string, data: Partial<Pick<Resource, 'name' | 'type' | 'url' | 'note'>>): Resource | undefined {
  const resources = getItem<Resource>(RESOURCES_KEY);
  const idx = resources.findIndex((r) => r.id === id);
  if (idx === -1) return undefined;
  resources[idx] = { ...resources[idx], ...data, updatedAt: new Date().toISOString() };
  setItem(RESOURCES_KEY, resources);
  return resources[idx];
}

export function deleteResource(id: string): void {
  const resources = getItem<Resource>(RESOURCES_KEY).filter((r) => r.id !== id);
  setItem(RESOURCES_KEY, resources);
}

// --- Data Management ---

export function exportData(): string {
  return JSON.stringify({
    projects: getItem<Project>(PROJECTS_KEY),
    resources: getItem<Resource>(RESOURCES_KEY),
    exportedAt: new Date().toISOString(),
  }, null, 2);
}

export function clearAllData(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(PROJECTS_KEY);
  localStorage.removeItem(RESOURCES_KEY);
  localStorage.removeItem(SEEDED_KEY);
}

export function resetToDemo(): void {
  clearAllData();
  seedDemoData();
}
