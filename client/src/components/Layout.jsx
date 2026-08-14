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
    <div className="flex flex-col min-h-screen bg-[#fdfdfd] dark:bg-gray-900 font-sans">
      {/* Top Navbar matching Admin Section */}
      <nav className="bg-gradient-to-br from-[#e63946] to-[#ef233c] shadow-[0_4px_15px_rgba(230,57,70,0.25)] border-b-2 border-white/10 sticky top-0 z-40">
        <div className="max-w-full mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setSidebarOpen(true)}
                className="text-white hover:bg-white/10 p-2 rounded-md transition-colors"
                title="Open Menu"
              >
                <Menu size={28} />
              </button>
              <div className="flex-shrink-0">
                <a href="/faculty/appraisal/dashboard" className="text-white font-extrabold text-xl tracking-tight uppercase flex items-center gap-2">
                  <GraduationCap className="h-6 w-6" />
                  <span className="hidden sm:inline">Faculty Milestone Manager</span>
                  <span className="sm:hidden">FMM</span>
                </a>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              {/* Autosave Indicator */}
              <div className="hidden md:flex items-center px-3 py-1 rounded-full text-xs font-medium bg-white/10">
                {saveStatus === 'saving' && (
                  <span className="flex items-center text-white">
                    <RefreshCw className="animate-spin mr-1.5 h-3.5 w-3.5" />
                    Saving...
                  </span>
                )}
                {saveStatus === 'saved' && (
                  <span className="flex items-center text-white">
                    <CheckCircle className="mr-1.5 h-3.5 w-3.5" />
                    Saved
                  </span>
                )}
                {saveStatus === 'error' && (
                  <span className="flex items-center text-rose-200">
                    <AlertTriangle className="mr-1.5 h-3.5 w-3.5" />
                    Offline
                  </span>
                )}
              </div>

              <div className="flex items-center gap-3">
                <span className="text-white/80 text-sm font-mono hidden md:inline-flex items-center">
                  <User size={14} className="mr-1" />
                  {data.profile?.name || data.data?.profile?.name || 'Faculty'}
                </span>
                <button
                  onClick={async () => {
                    localStorage.clear();
                    try {
                      await fetch(`${API_BASE}/api/logout`, { method: 'POST', credentials: 'include' });
                    } catch (e) {}
                    window.location.href = '/login';
                  }}
                  className="flex items-center gap-1.5 bg-transparent border-2 border-white/30 text-white px-4 py-1.5 rounded-full text-sm font-bold hover:bg-white hover:text-[#e63946] transition-all cursor-pointer"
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
      {/* Backdrop */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-50 transition-opacity" 
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar Panel */}
      <div 
        className={`fixed inset-y-0 left-0 w-72 bg-white dark:bg-gray-800 shadow-2xl z-50 transform transition-transform duration-300 ease-in-out ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <div className="flex items-center justify-between p-4 border-b border-gray-100 dark:border-gray-700 bg-gradient-to-br from-[#e63946] to-[#ef233c] text-white">
          <h2 className="text-lg font-bold flex items-center gap-2">
            <Menu size={20} /> Navigation
          </h2>
          <button 
            onClick={() => setSidebarOpen(false)}
            className="text-white/80 hover:text-white p-1 rounded-md hover:bg-white/10"
          >
            <X size={24} />
          </button>
        </div>
        
        <div className="py-2 overflow-y-auto h-full pb-20">
          <div className="px-4 py-3 mb-2 text-sm font-semibold text-gray-400 uppercase tracking-wider">
            Menu
          </div>
          <nav className="space-y-1 px-2">
            {navItems.map((item) => {
              const isActive = !item.isExternal && location.pathname === item.to;
              const Icon = item.icon;
              
              if (item.isExternal) {
                return (
                  <a
                    key={item.to}
                    href={item.to}
                    className="group flex items-center px-4 py-3 text-sm font-medium rounded-lg text-gray-700 hover:text-[#e63946] hover:bg-red-50 transition-colors"
                  >
                    <Icon className="mr-3 h-5 w-5 text-gray-400 group-hover:text-[#e63946]" />
                    {item.label}
                  </a>
                );
              }
              
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setSidebarOpen(false)}
                  className={`group flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors ${
                    isActive
                      ? 'bg-red-50 text-[#e63946] dark:bg-red-900/30'
                      : 'text-gray-700 hover:bg-gray-50 hover:text-[#e63946] dark:text-gray-300 dark:hover:bg-gray-700'
                  }`}
                >
                  <Icon 
                    className={`mr-3 h-5 w-5 ${isActive ? 'text-[#e63946]' : 'text-gray-400 group-hover:text-[#e63946]'}`} 
                  />
                  {item.label}
                  {isActive && <ChevronRight size={16} className="ml-auto opacity-50" />}
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6 flex justify-between items-center">
          <h2 className="text-2xl font-bold text-gray-800 dark:text-white tracking-tight">
            Appraisal Form {data.academicYear?.label || '20__ to 20__'}
          </h2>
        </div>
        
        {/* The React Pages render here */}
        <div className="bg-white dark:bg-gray-800 shadow-[0_10px_30px_rgba(0,0,0,0.03)] border border-gray-100 rounded-2xl overflow-hidden min-h-[500px]">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default Layout;
