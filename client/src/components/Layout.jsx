import { Outlet, Link, useLocation } from 'react-router-dom';
import { BookOpen, User, Briefcase, FileText, Award, CheckCircle, RefreshCw, AlertTriangle, LogOut, Menu, X, ChevronRight, GraduationCap } from 'lucide-react';
import { useForm } from '../context/FormContext';
import { useState } from 'react';

import { API_BASE } from '../api/config';

const Layout = () => {
  const { saveStatus, data } = useForm();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems = [
    { to: '/dashboard', label: 'Dashboard', icon: User },
    { to: '/part-a', label: 'Part A (General Info)', icon: FileText },
    { to: '/part-b', label: 'Part B Category I', icon: BookOpen },
    { to: '/part-c', label: 'Part B Category II', icon: Briefcase },
    { to: '/part-d', label: 'Part B Category III', icon: Award },
    { to: '/part-e', label: 'Summary', icon: FileText },
    { to: '/faculty/report', label: 'Export Report', icon: FileText, isExternal: true }
  ];

  return (
    <div className="flex flex-col min-h-screen bg-gradient-to-b from-[#fff5f5] via-[#ffeef0] to-[#fce8eb] font-sans">
      {/* Top Navbar matching Crimson Red Theme */}
      <nav className="bg-gradient-to-r from-[#2b0004] via-[#5c0612] to-[#800f1d] shadow-xl border-b border-white/10 sticky top-0 z-40">
        <div className="max-w-full mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setSidebarOpen(true)}
                className="text-white/80 hover:text-white hover:bg-white/10 p-2 rounded-xl transition-colors cursor-pointer"
                title="Open Menu"
              >
                <Menu size={24} />
              </button>
              <div className="flex-shrink-0">
                <a href="/faculty/appraisal/dashboard" className="text-white font-extrabold text-lg sm:text-xl tracking-tight uppercase flex items-center gap-2.5">
                  <div className="p-1.5 rounded-xl bg-red-600/30 text-red-200 border border-red-400/30 shadow-md">
                    <GraduationCap className="h-5 w-5" />
                  </div>
                  <span className="hidden sm:inline font-sans tracking-wider">Faculty Milestone Manager</span>
                  <span className="sm:hidden font-mono">FMM</span>
                </a>
              </div>
            </div>
            
            <div className="flex items-center gap-3.5">
              {/* Autosave Indicator */}
              <div className="hidden md:flex items-center px-3.5 py-1 rounded-full text-xs font-semibold bg-[#d4af37]/20 border border-[#d4af37]/50 text-[#f3e5ab] shadow-sm">
                {saveStatus === 'saving' && (
                  <span className="flex items-center text-white">
                    <RefreshCw className="animate-spin mr-1.5 h-3.5 w-3.5" />
                    Saving...
                  </span>
                )}
                {saveStatus === 'saved' && (
                  <span className="flex items-center text-[#f3e5ab]">
                    <CheckCircle className="mr-1.5 h-3.5 w-3.5 text-[#d4af37]" />
                    Saved
                  </span>
                )}
                {saveStatus === 'error' && (
                  <span className="flex items-center text-rose-300">
                    <AlertTriangle className="mr-1.5 h-3.5 w-3.5" />
                    Offline
                  </span>
                )}
              </div>

              <div className="flex items-center gap-3">
                <span className="text-white text-xs font-semibold hidden md:inline-flex items-center gap-2 bg-white/10 hover:bg-white/15 px-3.5 py-1.5 rounded-full border border-white/20 backdrop-blur-md">
                  <User size={14} className="text-red-200" />
                  {data.profile?.name || data.data?.profile?.name || 'Faculty'}
                </span>
                <button
                  onClick={async () => {
                    localStorage.removeItem('fmm_token');
                    localStorage.removeItem('fmm_user');
                    sessionStorage.clear();
                    // Notify server to destroy session (best-effort, don't block on it)
                    try {
                      await fetch(`${API_BASE}/api/logout`, { method: 'POST', credentials: 'include' });
                    } catch (_) {}
                    window.location.replace('/login');
                  }}
                  className="flex items-center gap-1.5 bg-white hover:bg-red-50 text-[#800f1d] px-4 py-1.5 rounded-xl text-xs font-extrabold shadow-md hover:shadow-lg transition-all cursor-pointer border border-white"
                >
                  <LogOut size={14} />
                  Logout
                </button>
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Offcanvas Sidebar */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 transition-opacity" 
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar Panel */}
      <div 
        className={`fixed inset-y-0 left-0 w-72 bg-[#3b040a] border-r border-red-900/50 shadow-2xl z-50 transform transition-transform duration-300 ease-in-out ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <div className="flex items-center justify-between p-4 border-b border-red-900/50 bg-gradient-to-r from-[#2b0004] via-[#5c0612] to-[#800f1d] text-white">
          <h2 className="text-base font-extrabold flex items-center gap-2 uppercase tracking-wide">
            <Menu size={18} className="text-red-400" /> Navigation
          </h2>
          <button 
            onClick={() => setSidebarOpen(false)}
            className="text-white/80 hover:text-white p-1 rounded-lg hover:bg-white/10 cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>
        
        <div className="py-3 overflow-y-auto h-full pb-20">
          <div className="px-4 py-2 mb-2 text-xs font-bold text-red-200/80 uppercase tracking-wider">
            Portal Sections
          </div>
          <nav className="space-y-1.5 px-3">
            {navItems.map((item) => {
              const isActive = !item.isExternal && location.pathname === item.to;
              const Icon = item.icon;
              
              if (item.isExternal) {
                const token = localStorage.getItem('fmm_token') || '';
                const tokenQuery = token ? `?token=${encodeURIComponent(token)}` : '';
                const reportUrl = API_BASE ? `${API_BASE}${item.to}${tokenQuery}` : `${item.to}${tokenQuery}`;
                return (
                  <a
                    key={item.to}
                    href={reportUrl}
                    className="group flex items-center px-4 py-3 text-sm font-semibold rounded-xl text-slate-200 hover:text-white hover:bg-red-900/40 border border-transparent hover:border-red-700/40 transition-colors"
                  >
                    <Icon className="mr-3 h-5 w-5 text-red-300 group-hover:text-white" />
                    {item.label}
                  </a>
                );
              }
              
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setSidebarOpen(false)}
                  className={`group flex items-center px-4 py-3 text-sm font-bold rounded-xl transition-all ${
                    isActive
                      ? 'bg-gradient-to-r from-[#e63946] to-[#d90429] text-white shadow-lg shadow-red-600/30 border border-red-400/30'
                      : 'text-slate-200 hover:bg-red-900/40 hover:text-white border border-transparent'
                  }`}
                >
                  <Icon 
                    className={`mr-3 h-5 w-5 ${isActive ? 'text-white' : 'text-red-300 group-hover:text-white'}`} 
                  />
                  {item.label}
                  {isActive && <ChevronRight size={16} className="ml-auto text-white/70" />}
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6 flex justify-between items-center">
          <h2 className="text-2xl font-extrabold text-[#5c0612] dark:text-white tracking-tight">
            Appraisal Form {data.academicYear?.label || '2025-26'}
          </h2>
        </div>
        
        {/* React Pages render here */}
        <div className="bg-white/95 backdrop-blur-md shadow-2xl shadow-red-950/10 border border-white/80 rounded-3xl overflow-hidden min-h-[500px]">
          <Outlet />
        </div>
      </main>
    </div>
  );



};

export default Layout;
