import { Project, ProjectIconKey, BRAND_COLORS, BrandColorKey } from './types';

type ProjectIconOption = {
  key: ProjectIconKey;
  label: string;
  keywords: string[];
  paths: string[];
};

export const PROJECT_ICON_OPTIONS: ProjectIconOption[] = [
  { key: 'student', label: 'นักเรียน / รับสมัคร', keywords: ['student', 'enrollment', 'รับสมัคร', 'รายชื่อ', 'นักเรียน'], paths: ['M12 12a4 4 0 1 0-4-4 4 4 0 0 0 4 4Z', 'M4.75 21a7.25 7.25 0 0 1 14.5 0'] },
  { key: 'tour', label: 'เยี่ยมชม / นัดหมาย', keywords: ['book a tour', 'tour', 'เยี่ยมชม', 'นัดหมาย', 'กรอก'], paths: ['M8 2v4M16 2v4M4 9h16', 'M5 5h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Z', 'M12 13.5a2.25 2.25 0 1 0 0-4.5 2.25 2.25 0 0 0 0 4.5ZM12 13.5V18'] },
  { key: 'ebook', label: 'Ebook / หนังสือ', keywords: ['ebook', 'book', 'หนังสือ', 'คู่มือ'], paths: ['M5 4.5A2.5 2.5 0 0 1 7.5 2H20v18H7.5A2.5 2.5 0 0 0 5 22V4.5Z', 'M5 4.5V22M9 6h7M9 10h7'] },
  { key: 'id-card', label: 'บัตรนักเรียน', keywords: ['card', 'บัตร', 'id'], paths: ['M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v11a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 17.5v-11Z', 'M8 9h4M8 13h3M14.5 10.25h2.5M14.5 13.75h2.5M8.5 17h7'] },
  { key: 'stats', label: 'สถิติ / รายงาน', keywords: ['stats', 'stat', 'chart', 'สถิติ', 'ยอด', 'รายวัน', 'line', 'ไลน์'], paths: ['M5 19V9M12 19V5M19 19v-7', 'M4 21h16'] },
  { key: 'schedule', label: 'ตารางเวลา', keywords: ['schedule', 'calendar', 'ตาราง', 'สอน', 'เวลา'], paths: ['M8 2v4M16 2v4M4 8h16M6 4h12a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z', 'M8 12h3M13 12h3M8 16h3M13 16h3'] },
  { key: 'certificate', label: 'เกียรติบัตร', keywords: ['certificate', 'award', 'อบรม', 'เกียรติบัตร', 'รางวัล'], paths: ['M12 15a5 5 0 1 0 0-10 5 5 0 0 0 0 10Z', 'M9 14.2 7.5 22l4.5-2 4.5 2-1.5-7.8', 'M9.5 10.2 11.2 12l3.4-4'] },
  { key: 'folder', label: 'โปรเจกต์ทั่วไป', keywords: [], paths: ['M3.5 7A2.5 2.5 0 0 1 6 4.5h4l2 2H18A2.5 2.5 0 0 1 20.5 9v8.5A2.5 2.5 0 0 1 18 20H6a2.5 2.5 0 0 1-2.5-2.5V7Z'] },
];

export function inferProjectIcon(name: string, description = ''): ProjectIconKey {
  const text = `${name} ${description}`.toLowerCase();
  return PROJECT_ICON_OPTIONS.find((option) => option.keywords.some((keyword) => text.includes(keyword)))?.key ?? 'folder';
}

export function getProjectIcon(project: Pick<Project, 'name' | 'description' | 'icon'>): ProjectIconKey {
  return project.icon ?? inferProjectIcon(project.name, project.description);
}

export function getProjectInitial(name: string) {
  return name.trim().charAt(0).toUpperCase() || 'K';
}

export function ProjectIconMark({ icon, colorKey, initial, className = 'w-12 h-12' }: { icon: ProjectIconKey; colorKey: string; initial: string; className?: string }) {
  const option = PROJECT_ICON_OPTIONS.find((item) => item.key === icon);
  const color = BRAND_COLORS[colorKey as BrandColorKey] ?? BRAND_COLORS.pink;

  return (
    <div
      className={`${className} relative flex shrink-0 items-center justify-center overflow-hidden rounded-2xl shadow-sm ring-1 ring-black/5`}
      style={{ background: `linear-gradient(135deg, ${color.bg}, ${color.text})`, color: 'white' }}
    >
      <div className="absolute inset-0 bg-white/10" />
      {option ? (
        <svg viewBox="0 0 24 24" className="relative h-[54%] w-[54%]" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          {option.paths.map((path) => (
            <path key={path} d={path} />
          ))}
        </svg>
      ) : (
        <span className="relative text-lg font-bold">{initial}</span>
      )}
    </div>
  );
}
