import React from 'react';
import { 
  Home, 
  Package, 
  ShoppingCart, 
  Users, 
  FolderOpen, 
  BarChart3, 
  Settings, 
  LogOut,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  X,
  Store
} from 'lucide-react';

export default function Sidebar({ 
  activeTab, 
  setActiveTab, 
  isCollapsed, 
  setIsCollapsed, 
  isMobileOpen, 
  setIsMobileOpen,
  onLogout 
}) {
  const menuItems = [
    { id: 'dashboard', name: 'Dashboard', icon: Home },
    { id: 'products', name: 'Products', icon: Package },
    { id: 'orders', name: 'Orders', icon: ShoppingCart },
    { id: 'pos', name: 'POS Sales', icon: Store },
    { id: 'customers', name: 'Customers', icon: Users },
    { id: 'categories', name: 'Categories', icon: FolderOpen },
    { id: 'reports', name: 'Reports', icon: BarChart3 },
    { id: 'settings', name: 'Settings', icon: Settings },
  ];

  const handleNavClick = (tabId) => {
    setActiveTab(tabId);
    if (isMobileOpen) {
      setIsMobileOpen(false);
    }
  };

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full bg-white text-slate-700 border-r border-slate-200">
      {/* Brand Header */}
      <div className={`flex items-center justify-between p-4 border-b border-slate-150 h-16 ${isCollapsed && !isMobileOpen ? 'justify-center' : ''}`}>
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-orange-600 shrink-0 shadow-sm">
            <Sparkles className="w-5 h-5 text-white animate-pulse" />
          </div>
          {(!isCollapsed || isMobileOpen) && (
            <span className="font-extrabold text-lg tracking-tight text-slate-800">
              FestiBlast
            </span>
          )}
        </div>
        
        {/* Mobile close button */}
        {isMobileOpen && (
          <button 
            onClick={() => setIsMobileOpen(false)}
            className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-800 transition-colors duration-200"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Navigation Items */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto custom-scrollbar">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => handleNavClick(item.id)}
              className={`flex items-center w-full px-3 py-3 text-sm font-semibold rounded-xl transition-all duration-200 group ${
                isActive
                  ? 'bg-orange-600 text-white shadow-sm'
                  : 'text-slate-500 hover:bg-orange-50 hover:text-orange-600'
              } ${isCollapsed && !isMobileOpen ? 'justify-center' : 'gap-3'}`}
              title={isCollapsed && !isMobileOpen ? item.name : undefined}
            >
              <Icon className={`w-5 h-5 transition-transform duration-200 shrink-0 ${!isActive && 'group-hover:scale-105'}`} />
              {(!isCollapsed || isMobileOpen) && (
                <span className="truncate">{item.name}</span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Footer / Logout Section */}
      <div className="p-3 border-t border-slate-150 bg-slate-50/50">
        <button
          onClick={onLogout}
          className={`flex items-center w-full px-3 py-3 text-sm font-semibold rounded-xl text-rose-600 hover:bg-rose-50 hover:text-rose-700 transition-all duration-200 ${
            isCollapsed && !isMobileOpen ? 'justify-center' : 'gap-3'
          }`}
          title={isCollapsed && !isMobileOpen ? 'Logout' : undefined}
        >
          <LogOut className="w-5 h-5 shrink-0" />
          {(!isCollapsed || isMobileOpen) && <span>Logout</span>}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Sidebar Backdrop */}
      {isMobileOpen && (
        <div 
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-sm lg:hidden transition-opacity duration-300"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* Mobile Drawer */}
      <div className={`fixed inset-y-0 left-0 z-50 w-72 transform ${
        isMobileOpen ? 'translate-x-0' : '-translate-x-full'
      } transition-transform duration-300 ease-in-out lg:hidden`}>
        {renderSidebarContent()}
      </div>

      {/* Desktop Sidebar (Permanent sidebar with variable width) */}
      <div className={`hidden lg:block h-screen sticky top-0 shrink-0 transition-all duration-300 ease-in-out ${
        isCollapsed ? 'w-20' : 'w-64'
      }`}>
        {renderSidebarContent()}

        {/* Collapse toggle button pinned on desktop border */}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="absolute -right-3 top-20 flex items-center justify-center w-6 h-6 rounded-full border border-slate-200 bg-white hover:bg-slate-50 text-slate-500 hover:text-slate-800 transition-colors duration-200 shadow-sm"
        >
          {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>
    </>
  );
}
