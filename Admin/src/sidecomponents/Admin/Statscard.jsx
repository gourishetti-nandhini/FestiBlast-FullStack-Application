import React from 'react';

export default function Statscard({ title, value, subtitle, icon: Icon, accentClass, iconBgClass }) {
  return (
    <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm hover:shadow-md transition-all duration-300 transform hover:-translate-y-0.5 group">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <span className="text-sm font-semibold text-slate-400 uppercase tracking-wider block">
            {title}
          </span>
          <span className="text-2xl md:text-3xl font-extrabold text-slate-800 tracking-tight block">
            {value}
          </span>
        </div>
        <div className={`p-3 rounded-2xl transition-all duration-300 group-hover:scale-110 ${iconBgClass}`}>
          <Icon className={`w-6 h-6 ${accentClass}`} />
        </div>
      </div>
      <div className="mt-4 pt-3 border-t border-slate-50 flex items-center justify-between">
        <span className="text-xs font-medium text-slate-400">{subtitle}</span>
        <span className={`w-1.5 h-1.5 rounded-full ${iconBgClass.replace('bg-', 'bg-').split(' ')[0]}`} />
      </div>
    </div>
  );
}
