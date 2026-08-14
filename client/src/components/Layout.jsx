import { Outlet, Link, useLocation } from 'react-router-dom';
import { BookOpen, User, Briefcase, FileText, Award, CheckCircle, RefreshCw, AlertTriangle, LogOut, Menu, X, ChevronRight, GraduationCap } from 'lucide-react';
import { useForm } from '../context/FormContext';
import { useState } from 'react';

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
    <div className="flex flex-col min-h-screen bg-slate-50 dark:bg-slate-950 font-sans">
      {/* Top Navbar matching Login Page dark-red theme */}
      <nav className="bg-gradient-to-r from-slate-900 via-red-950 to-slate-900 shadow-xl border-b border-white/10 sticky top-0 z-40">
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
                  <div className="p-1.5 rounded-xl bg-gradient-to-tr from-[#e63946] to-[#ef233c] text-white shadow-md shadow-red-500/30">
                    <GraduationCap className="h-5 w-5" />
                  </div>
                  <span className="hidden sm:inline font-sans">Faculty Milestone Manager</span>
                  <span className="sm:hidden font-mono">FMM</span>
                </a>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              {/* Autosave Indicator */}
              <div className="hidden md:flex items-center px-3 py-1 rounded-full text-xs font-medium bg-white/10 backdrop-blur-md border border-white/10">
                {saveStatus === 'saving' && (
                  <span className="flex items-center text-white">
                    <RefreshCw className="animate-spin mr-1.5 h-3.5 w-3.5" />
                    Saving...
                  </span>
                )}
                {saveStatus === 'saved' && (
                  <span className="flex items-center text-emerald-300">
                    <CheckCircle className="mr-1.5 h-3.5 w-3.5" />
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
                <span className="text-white/80 text-sm font-semibold hidden md:inline-flex items-center gap-1.5 bg-white/10 px-3 py-1.5 rounded-xl border border-white/10">
                  <User size={14} className="text-red-400" />
                  {data.profile?.name || data.data?.profile?.name || 'Faculty'}
                </span>
                <button
                  onClick={() => {
                    localStorage.clear();
                    sessionStorage.clear();
                    window.location.href = '/logout';
                  }}
                  className="flex items-center gap-1.5 bg-gradient-to-r from-[#e63946] to-[#ef233c] text-white px-4 py-1.5 rounded-xl text-sm font-bold hover:opacity-95 shadow-md shadow-red-500/20 transition-all cursor-pointer border border-white/20"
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
        className={`fixed inset-y-0 left-0 w-72 bg-slate-900 border-r border-slate-800 shadow-2xl z-50 transform transition-transform duration-300 ease-in-out ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <div className="flex items-center justify-between p-4 border-b border-slate-800 bg-gradient-to-r from-slate-900 via-red-950 to-slate-900 text-white">
          <h2 className="text-base font-extrabold flex items-center gap-2 uppercase tracking-wide">
            <Menu size={18} className="text-red-500" /> Navigation
          </h2>
          <button 
            onClick={() => setSidebarOpen(false)}
            className="text-white/80 hover:text-white p-1 rounded-lg hover:bg-white/10 cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>
        
        <div className="py-3 overflow-y-auto h-full pb-20">
          <div className="px-4 py-2 mb-2 text-xs font-bold text-slate-400 uppercase tracking-wider">
            Portal Sections
          </div>
          <nav className="space-y-1.5 px-3">
            {navItems.map((item) => {
              const isActive = !item.isExternal && location.pathname === item.to;
              const Icon = item.icon;
              
              if (item.isExternal) {
                return (
                  <a
                    key={item.to}
                    href={item.to}
                    className="group flex items-center px-4 py-3 text-sm font-semibold rounded-xl text-slate-300 hover:text-white hover:bg-red-950/40 border border-transparent hover:border-red-800/40 transition-colors"
                  >
                    <Icon className="mr-3 h-5 w-5 text-slate-400 group-hover:text-red-400" />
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
                      ? 'bg-gradient-to-r from-[#e63946] to-[#ef233c] text-white shadow-lg shadow-red-500/25'
                      : 'text-slate-300 hover:bg-slate-800/80 hover:text-white border border-transparent'
                  }`}
                >
                  <Icon 
                    className={`mr-3 h-5 w-5 ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-red-400'}`} 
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
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Appraisal Form {data.academicYear?.label || '2025-26'}
          </h2>
        </div>
        
        {/* React Pages render here with rounded-3xl Login card styling */}
        <div className="bg-white dark:bg-slate-900 shadow-xl border border-slate-200/80 dark:border-slate-800 rounded-3xl overflow-hidden min-h-[500px]">
          <Outlet />
        </div>
      </main>
    </div>
  );

};

export default Layout;
