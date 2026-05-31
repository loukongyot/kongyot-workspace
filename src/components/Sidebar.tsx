'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const navItems = [
  { href: '/dashboard', label: 'แดชบอร์ด', icon: '🏠' },
  { href: '/projects', label: 'โปรเจกต์', icon: '📂' },
  { href: '/feed', label: 'ฟีด', icon: '📰' },
  { href: '/settings', label: 'ตั้งค่า', icon: '⚙️' },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden md:flex flex-col w-64 min-h-screen border-r border-border bg-surface">
      {/* Brand */}
      <div className="p-6 border-b border-border">
        <Link href="/dashboard" className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-xl gradient-bg flex items-center justify-center text-white font-bold text-lg shadow-lg">
            K
          </div>
          <div>
            <h1 className="font-bold text-base text-foreground group-hover:text-brand-pink transition-colors">
              Kongyot Workspace
            </h1>
            <p className="text-xs text-muted">Personal Platform</p>
          </div>
        </Link>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-4 space-y-1">
        {navItems.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                isActive
                  ? 'bg-brand-pink/10 text-brand-pink shadow-sm'
                  : 'text-muted hover:bg-surface-hover hover:text-foreground'
              }`}
            >
              <span className="text-lg">{item.icon}</span>
              <span>{item.label}</span>
              {isActive && (
                <span className="ml-auto w-1.5 h-1.5 rounded-full bg-brand-pink animate-pulse-dot" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Owner */}
      <div className="p-4 border-t border-border">
        <div className="flex items-center gap-3 px-4 py-3">
          <div className="w-8 h-8 rounded-full bg-brand-purple/20 flex items-center justify-center text-sm">
            👤
          </div>
          <div>
            <p className="text-sm font-medium text-foreground">Kongyot Loungon</p>
            <p className="text-xs text-muted">Owner</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
