import React, { useState } from 'react';
import Sidebar from '../../sidecomponents/Admin/Sidebar';
import Header from '../../sidecomponents/Admin/Header';

export default function AdminLayout({ children, activeTab, setActiveTab, onLogout }) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  return (
    <div className="flex w-full min-h-screen bg-slate-50">
      {/* Sidebar Component */}
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab}
        isCollapsed={isCollapsed}
        setIsCollapsed={setIsCollapsed}
        isMobileOpen={isMobileOpen}
        setIsMobileOpen={setIsMobileOpen}
        onLogout={onLogout}
      />

      {/* Main Content Area */}
      <div className="flex flex-col flex-1 min-w-0 h-screen overflow-hidden">
        {/* Header Component */}
        <Header 
          activeTab={activeTab}
          setIsMobileOpen={setIsMobileOpen} 
          onLogout={onLogout}
        />

        {/* Dynamic Page Content Viewport */}
        <main className="flex-1 overflow-y-auto px-4 py-6 md:p-6 lg:p-8 bg-slate-50 custom-scrollbar">
          <div className="max-w-7xl mx-auto w-full space-y-6">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
