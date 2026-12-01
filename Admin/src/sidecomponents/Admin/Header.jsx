import React, { useState, useRef, useEffect } from 'react';
import { 
  Bell, 
  Search, 
  Menu, 
  User, 
  LogOut, 
  Settings, 
  ChevronDown, 
  CheckCircle, 
  AlertCircle, 
  ShoppingBag 
} from 'lucide-react';

export default function Header({ activeTab, setIsMobileOpen, onLogout }) {
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const [showNotificationsDropdown, setShowNotificationsDropdown] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  const profileRef = useRef(null);
  const notificationRef = useRef(null);

  // Close dropdowns when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setShowProfileDropdown(false);
      }
      if (notificationRef.current && !notificationRef.current.contains(event.target)) {
        setShowNotificationsDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Mock Notifications
  const notifications = [
    { id: 1, text: "New order #1084 received", type: "order", time: "5 min ago", icon: ShoppingBag, color: "text-blue-500 bg-blue-50" },
    { id: 2, text: "Product 'Rocket Bomb' stock is low", type: "alert", time: "2 hrs ago", icon: AlertCircle, color: "text-amber-500 bg-amber-50" },
    { id: 3, text: "Customer registered: Sarah Connor", type: "user", time: "5 hrs ago", icon: User, color: "text-orange-500 bg-orange-50" },
    { id: 4, text: "System sync complete", type: "system", time: "1 day ago", icon: CheckCircle, color: "text-emerald-500 bg-emerald-50" }
  ];

  // Capitalize active tab title
  const getPageTitle = () => {
    if (!activeTab) return 'Dashboard';
    return activeTab.charAt(0).toUpperCase() + activeTab.slice(1);
  };

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between w-full h-16 px-4 bg-white border-b border-slate-200 shadow-sm md:px-6">
      {/* Page Title & Hamburger Mobile Toggle */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => setIsMobileOpen(true)}
          className="p-1.5 -ml-1.5 rounded-lg lg:hidden hover:bg-slate-100 text-slate-600 transition-colors"
          aria-label="Open Sidebar"
        >
          <Menu className="w-6 h-6" />
        </button>
        <h1 className="hidden sm:block text-xl font-bold text-slate-800 tracking-tight">
          {getPageTitle()}
        </h1>
      </div>

      {/* Right Side: Search, Notifications, Profile */}
      <div className="flex items-center gap-2 md:gap-4 flex-1 justify-end max-w-xl">
        {/* Search Input */}
        <div className="relative w-full max-w-xs hidden md:block">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            placeholder="Search products, orders..."
            className="w-full py-1.5 pl-9 pr-4 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-505 text-slate-700 placeholder-slate-400 transition-all"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {/* Notifications Bell */}
        <div className="relative" ref={notificationRef}>
          <button
            onClick={() => setShowNotificationsDropdown(!showNotificationsDropdown)}
            className="relative p-2 rounded-xl text-slate-600 hover:bg-slate-100 hover:text-slate-800 transition-colors focus:outline-none"
            aria-label="View notifications"
          >
            <Bell className="w-5 h-5" />
            <span className="absolute top-1.5 right-1.5 flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-orange-500"></span>
            </span>
          </button>

          {/* Notifications Dropdown */}
          {showNotificationsDropdown && (
            <div className="absolute right-0 mt-2 w-80 bg-white border border-slate-100 rounded-2xl shadow-xl z-50 overflow-hidden py-1 animate-in fade-in slide-in-from-top-2 duration-200">
              <div className="px-4 py-2.5 border-b border-slate-100 flex items-center justify-between">
                <span className="font-bold text-slate-800 text-sm">Notifications</span>
                <span className="text-[11px] font-semibold text-orange-600 bg-orange-50 px-2 py-0.5 rounded-full">
                  4 New
                </span>
              </div>
              <div className="divide-y divide-slate-50 max-h-80 overflow-y-auto">
                {notifications.map((notif) => {
                  const NotifIcon = notif.icon;
                  return (
                    <div key={notif.id} className="p-3 hover:bg-slate-50 transition-colors cursor-pointer flex gap-3">
                      <div className={`p-1.5 rounded-xl shrink-0 w-8 h-8 flex items-center justify-center ${notif.color}`}>
                        <NotifIcon className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-slate-700 leading-tight truncate">{notif.text}</p>
                        <span className="text-[10px] text-slate-400 mt-1 block">{notif.time}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="px-4 py-2 border-t border-slate-100 bg-slate-50/50 text-center">
                <button className="text-xs font-semibold text-orange-600 hover:text-orange-700 transition-colors">
                  Mark all as read
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Vertical Separator */}
        <div className="h-6 w-px bg-slate-200 hidden md:block" />

        {/* Profile Avatar Dropdown */}
        <div className="relative" ref={profileRef}>
          <button
            onClick={() => setShowProfileDropdown(!showProfileDropdown)}
            className="flex items-center gap-2 p-1 rounded-xl hover:bg-slate-50 transition-colors text-left focus:outline-none"
          >
            <div className="w-9 h-9 rounded-xl bg-orange-600 text-white flex items-center justify-center font-bold text-sm shadow-sm">
              FA
            </div>
            <div className="hidden sm:flex flex-col select-none pr-1">
              <span className="text-sm font-semibold text-slate-800 leading-none">FestiBlast Admin</span>
              <span className="text-[10px] text-slate-400 mt-0.5">admin@festiblast.com</span>
            </div>
            <ChevronDown className="w-4 h-4 text-slate-400 hidden sm:block" />
          </button>

          {/* Profile Dropdown Menu */}
          {showProfileDropdown && (
            <div className="absolute right-0 mt-2 w-52 bg-white border border-slate-100 rounded-2xl shadow-xl z-50 overflow-hidden py-1.5 animate-in fade-in slide-in-from-top-2 duration-200">
              <div className="px-4 py-2 border-b border-slate-50 sm:hidden">
                <p className="text-xs font-semibold text-slate-800">FestiBlast Admin</p>
                <p className="text-[10px] text-slate-400 truncate">admin@festiblast.com</p>
              </div>
              <button 
                onClick={() => { setShowProfileDropdown(false); alert('Mock profile details settings page'); }}
                className="flex items-center gap-2.5 w-full px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
              >
                <User className="w-4 h-4 text-slate-400" />
                My Profile
              </button>
              <button 
                onClick={() => { setShowProfileDropdown(false); alert('Mock application settings page'); }}
                className="flex items-center gap-2.5 w-full px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
              >
                <Settings className="w-4 h-4 text-slate-400" />
                Settings
              </button>
              <div className="h-px bg-slate-100 my-1" />
              <button
                onClick={onLogout}
                className="flex items-center gap-2.5 w-full px-4 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
