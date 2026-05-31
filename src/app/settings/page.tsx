'use client';

import { useState } from 'react';
import { exportData, clearAllData, resetToDemo } from '@/lib/store';
import { useTheme, ThemeMode } from '@/components/ThemeProvider';

export default function SettingsPage() {
  const [showExport, setShowExport] = useState(false);
  const [exportedData, setExportedData] = useState('');
  const { theme, setTheme } = useTheme();

  const handleExport = () => {
    const data = exportData();
    setExportedData(data);
    setShowExport(true);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(exportedData);
    alert('คัดลอกข้อมูลแล้ว!');
  };

  const handleDownload = () => {
    const blob = new Blob([exportedData], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kongyot-workspace-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleClearData = () => {
    if (confirm('⚠️ คุณต้องการลบข้อมูลทั้งหมดหรือไม่? การกระทำนี้ไม่สามารถย้อนกลับได้')) {
      clearAllData();
      window.location.reload();
    }
  };

  const handleResetDemo = () => {
    if (confirm('ต้องการรีเซ็ตเป็นข้อมูลตัวอย่างหรือไม่? ข้อมูลปัจจุบันจะถูกแทนที่')) {
      resetToDemo();
      window.location.reload();
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 md:px-8 py-6 md:py-10">
      {/* Header */}
      <div className="mb-8 animate-fade-in-up">
        <h1 className="text-2xl font-bold text-foreground">⚙️ ตั้งค่า</h1>
        <p className="text-sm text-muted mt-1">จัดการข้อมูลและการตั้งค่าต่างๆ</p>
      </div>

      <div className="space-y-6">
        {/* Theme */}
        <div className="glass-card p-6 animate-fade-in-up" style={{ animationDelay: '0.03s' }}>
          <h2 className="font-semibold text-foreground mb-4 flex items-center gap-2">
            <span>🌓</span>
            <span>ธีมแสดงผล</span>
          </h2>
          <p className="text-sm text-muted mb-4">
            เลือกโหมดสว่างหรือโหมดมืดเอง ระบบจะจดจำไว้ในเครื่องนี้
          </p>
          <div className="grid grid-cols-2 gap-3">
            <ThemeButton
              label="โหมดสว่าง"
              icon="☀️"
              value="light"
              activeTheme={theme}
              onSelect={setTheme}
            />
            <ThemeButton
              label="โหมดมืด"
              icon="🌙"
              value="dark"
              activeTheme={theme}
              onSelect={setTheme}
            />
          </div>
        </div>

        {/* Brand Info */}
        <div className="glass-card p-6 animate-fade-in-up" style={{ animationDelay: '0.05s' }}>
          <h2 className="font-semibold text-foreground mb-4 flex items-center gap-2">
            <span>🏷️</span>
            <span>ข้อมูลแพลตฟอร์ม</span>
          </h2>
          <div className="space-y-3">
            <div className="flex items-center justify-between py-2 border-b border-border">
              <span className="text-sm text-muted">ชื่อ</span>
              <span className="text-sm font-medium text-foreground">Kongyot Workspace</span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-border">
              <span className="text-sm text-muted">เจ้าของ</span>
              <span className="text-sm font-medium text-foreground">Kongyot Loungon</span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-border">
              <span className="text-sm text-muted">เวอร์ชัน</span>
              <span className="text-sm font-medium text-foreground">1.0.0</span>
            </div>
            <div className="flex items-center justify-between py-2">
              <span className="text-sm text-muted">เทคโนโลยี</span>
              <span className="text-sm font-medium text-foreground">
                Next.js + TypeScript + Tailwind
              </span>
            </div>
          </div>
        </div>

        {/* Brand Colors */}
        <div className="glass-card p-6 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
          <h2 className="font-semibold text-foreground mb-4 flex items-center gap-2">
            <span>🎨</span>
            <span>สีแบรนด์</span>
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { name: 'Pink', color: '#f05193' },
              { name: 'Blue', color: '#009FD1' },
              { name: 'Purple', color: '#6b5095' },
              { name: 'Brown', color: '#ba5835' },
            ].map((item) => (
              <div key={item.name} className="flex items-center gap-3 p-3 rounded-xl bg-surface-hover">
                <div
                  className="w-8 h-8 rounded-lg shadow-sm"
                  style={{ backgroundColor: item.color }}
                />
                <div>
                  <p className="text-xs font-medium text-foreground">{item.name}</p>
                  <p className="text-[10px] text-muted">{item.color}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Data Management */}
        <div className="glass-card p-6 animate-fade-in-up" style={{ animationDelay: '0.15s' }}>
          <h2 className="font-semibold text-foreground mb-4 flex items-center gap-2">
            <span>💾</span>
            <span>จัดการข้อมูล</span>
          </h2>
          <p className="text-sm text-muted mb-4">
            ข้อมูลทั้งหมดถูกเก็บไว้ใน localStorage ของเบราว์เซอร์
          </p>
          <div className="space-y-3">
            <button onClick={handleExport} className="btn-secondary w-full justify-center">
              📤 ส่งออกข้อมูล (JSON)
            </button>
            <button onClick={handleResetDemo} className="btn-secondary w-full justify-center">
              🔄 รีเซ็ตเป็นข้อมูลตัวอย่าง
            </button>
            <button onClick={handleClearData} className="btn-danger w-full justify-center">
              🗑️ ลบข้อมูลทั้งหมด
            </button>
          </div>
        </div>

        {/* Export Data View */}
        {showExport && (
          <div className="glass-card p-6 animate-fade-in-up">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-semibold text-foreground flex items-center gap-2">
                <span>📋</span>
                <span>ข้อมูลที่ส่งออก</span>
              </h2>
              <div className="flex gap-2">
                <button onClick={handleCopy} className="btn-secondary text-xs">
                  📋 คัดลอก
                </button>
                <button onClick={handleDownload} className="btn-primary text-xs">
                  ⬇️ ดาวน์โหลด
                </button>
              </div>
            </div>
            <pre className="text-xs text-muted bg-surface-hover p-4 rounded-xl overflow-x-auto max-h-64">
              {exportedData}
            </pre>
          </div>
        )}

        {/* Future: Supabase */}
        <div className="glass-card p-6 border-brand-purple/20 animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
          <div className="flex items-start gap-3">
            <span className="text-xl">🚀</span>
            <div>
              <p className="text-sm font-medium text-foreground mb-1">เร็วๆ นี้</p>
              <p className="text-xs text-muted leading-relaxed">
                • เตรียม Supabase สำหรับ Cloud Database และ Storage แล้ว<br />
                • RSS Feed คัดกรองข่าว AI/การศึกษา/EdTech ภาษาไทย<br />
                • เตรียมโครง AI Summary สำหรับสรุปบทความอัตโนมัติ<br />
                • ธีมโหมดสว่าง/โหมดมืดแบบเลือกเอง
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ThemeButton({
  label,
  icon,
  value,
  activeTheme,
  onSelect,
}: {
  label: string;
  icon: string;
  value: ThemeMode;
  activeTheme: ThemeMode;
  onSelect: (theme: ThemeMode) => void;
}) {
  const active = activeTheme === value;

  return (
    <button
      type="button"
      onClick={() => onSelect(value)}
      className={`rounded-2xl border p-4 text-left transition-all ${
        active
          ? 'border-brand-pink bg-brand-pink/10 shadow-md shadow-brand-pink/10'
          : 'border-border bg-surface hover:border-brand-pink/40 hover:bg-surface-hover'
      }`}
    >
      <span className="block text-2xl mb-2">{icon}</span>
      <span className="block text-sm font-semibold text-foreground">{label}</span>
      <span className="block text-xs text-muted mt-1">{active ? 'กำลังใช้งาน' : 'แตะเพื่อเลือก'}</span>
    </button>
  );
}
