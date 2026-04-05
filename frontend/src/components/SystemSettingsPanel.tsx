import React from 'react';
import { SystemSettings } from '../types';
import { ChevronRight, LogOut, Monitor, Type } from 'lucide-react';
import { Button } from './ui/Button';

interface SystemSettingsPanelProps {
  settings: SystemSettings;
  onUpdateSettings: (settings: SystemSettings) => void;
  onBack: () => void;
  onLogout: () => void;
}

export const SystemSettingsPanel: React.FC<SystemSettingsPanelProps> = ({ settings, onUpdateSettings, onBack, onLogout }) => {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={onBack} className="p-2 -ml-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 transition-colors">
          <ChevronRight className="rotate-180" size={20} />
        </button>
        <h2 className="text-xl font-bold text-slate-900">系统设置</h2>
      </div>

      <div className="glass-card overflow-hidden">
        {/* Theme Settings */}
        <div className="p-6 border-b border-slate-100">
          <div className="flex items-center gap-3 mb-4">
            <Monitor className="text-orange-500" size={20} />
          </div>
          <div className="grid grid-cols-3 gap-3">
            {[
              { id: 'light', label: '浅色模式' },
              { id: 'dark', label: '深色模式' },
              { id: 'system', label: '跟随系统' }
            ].map((theme) => (
              <button
                key={theme.id}
                onClick={() => onUpdateSettings({ ...settings, theme: theme.id as any })}
                className={`py-2 px-3 rounded-lg border text-sm font-medium transition-all ${
                  settings.theme === theme.id 
                    ? 'border-orange-500 bg-orange-50 text-orange-700 shadow-sm' 
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                {theme.label}
              </button>
            ))}
          </div>
        </div>

        {/* Font Size Settings */}
        <div className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <Type className="text-amber-500" size={20} />
          </div>
          <div className="grid grid-cols-3 gap-3">
            {[
              { id: 'small', label: '小' },
              { id: 'medium', label: '标准' },
              { id: 'large', label: '大' }
            ].map((size) => (
              <button
                key={size.id}
                onClick={() => onUpdateSettings({ ...settings, fontSize: size.id as any })}
                className={`py-2 px-3 rounded-lg border text-sm font-medium transition-all ${
                  settings.fontSize === size.id 
                    ? 'border-amber-500 bg-amber-50 text-amber-700 shadow-sm' 
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                {size.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="glass-card p-5">
        <Button variant="danger" onClick={onLogout} className="w-full gap-2">
          <LogOut size={16} />
          退出登录
        </Button>
      </div>
    </div>
  );
};
