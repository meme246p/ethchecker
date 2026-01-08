import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { UserRole } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  userRole?: UserRole | null;
  onLogout: () => void;
}

const Layout: React.FC<LayoutProps> = ({ children, userRole, onLogout }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isDark, setIsDark] = useState(false);
  const [activeInternalTab, setActiveInternalTab] = useState<string>('ID');

  useEffect(() => {
    const root = window.document.documentElement;
    const initialTheme = localStorage.getItem('theme');
    if (initialTheme === 'dark' || (!initialTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      setIsDark(true);
      root.classList.add('dark');
    }
  }, []);

  // Listen for tab changes from the dashboard itself to keep sidebar in sync
  useEffect(() => {
    const handleSyncTab = (e: any) => {
      setActiveInternalTab(e.detail);
    };
    window.addEventListener('switch-tab', handleSyncTab);
    return () => window.removeEventListener('switch-tab', handleSyncTab);
  }, []);

  const toggleTheme = () => {
    const root = window.document.documentElement;
    if (isDark) {
      root.classList.remove('dark');
      localStorage.setItem('theme', 'light');
      setIsDark(false);
    } else {
      root.classList.add('dark');
      localStorage.setItem('theme', 'dark');
      setIsDark(true);
    }
  };

  const isActive = (path: string) => location.pathname === path;
  const isIndividual = userRole === UserRole.INDIVIDUAL;

  const handleTabSwitch = (tab: string) => {
    setActiveInternalTab(tab);
    if (!isActive('/dashboard')) {
      navigate('/dashboard');
      // Delay to ensure the dashboard component has mounted and is listening
      setTimeout(() => {
        window.dispatchEvent(new CustomEvent('switch-tab', { detail: tab }));
      }, 100);
    } else {
      window.dispatchEvent(new CustomEvent('switch-tab', { detail: tab }));
    }
  };

  const getNavClass = (active: boolean) => 
    `flex items-center space-x-3 px-4 py-3 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all shrink-0 ${
      active ? 'bg-emerald-600 text-white shadow-md' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
    }`;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
      <header className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 sticky top-0 z-50 transition-colors h-16 shrink-0 flex items-center">
        <div className="max-w-[1700px] mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 md:w-10 md:h-10 bg-gradient-to-br from-emerald-500 to-emerald-700 rounded-xl shadow-lg shadow-emerald-500/20 flex items-center justify-center transform hover:scale-105 transition-transform">
                <span className="text-white font-black text-lg md:text-xl">E</span>
              </div>
              <div className="hidden xs:block">
                <Link to="/" className="text-lg md:text-xl font-black text-slate-900 dark:text-white tracking-tighter">
                  ETH-Checker
                </Link>
                <div className="text-[8px] md:text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-widest leading-none">Federal System</div>
              </div>
            </div>

            <nav className="flex items-center space-x-2 md:space-x-4">
              <button
                onClick={toggleTheme}
                className="p-1.5 md:p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 transition-all"
                aria-label="Toggle Dark Mode"
              >
                {isDark ? (
                  <svg className="w-4 h-4 md:w-5 md:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707m12.728 0l-.707-.707M6.343 6.343l-.707-.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"></path></svg>
                ) : (
                  <svg className="w-4 h-4 md:w-5 md:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"></path></svg>
                )}
              </button>

              {userRole ? (
                <div className="flex items-center space-x-3 md:space-x-4 pl-3 md:pl-4 border-l border-slate-200 dark:border-slate-800">
                  <button
                    onClick={() => { onLogout(); navigate('/'); }}
                    className="px-3 md:px-4 py-2 text-[9px] font-black uppercase tracking-widest text-slate-500 hover:text-red-500 transition-colors"
                  >
                    Exit
                  </button>
                </div>
              ) : (
                <div className="flex items-center space-x-2 md:space-x-3">
                  <Link to="/login" className="px-3 md:px-4 py-2 text-[10px] font-black uppercase tracking-widest text-slate-600 dark:text-slate-400 hover:text-slate-900 transition-colors">Login</Link>
                  <Link to="/signup" className="px-4 md:px-5 py-2 md:py-2.5 bg-emerald-600 text-white rounded-xl text-[9px] font-black uppercase tracking-[0.2em] shadow-lg shadow-emerald-500/10 transition-all active:scale-95">
                    Enroll
                  </Link>
                </div>
              )}
            </nav>
          </div>
        </div>
      </header>

      <div className="flex-grow flex flex-col md:flex-row w-full max-w-[1700px] mx-auto min-h-0">
        {userRole && (
          <aside className="w-full md:w-64 lg:w-72 bg-white dark:bg-slate-900 border-b md:border-b-0 md:border-r border-slate-200 dark:border-slate-800 flex flex-col shrink-0">
            <div className="p-4 md:p-6">
              <div className="p-4 bg-emerald-50 dark:bg-emerald-950/20 rounded-2xl border border-emerald-100 dark:border-emerald-900/50">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-900 flex items-center justify-center shrink-0">
                    <svg className="w-5 h-5 text-emerald-600 dark:text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path></svg>
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] font-black text-slate-900 dark:text-white truncate">Federal Auth</p>
                    <p className="text-[8px] text-emerald-600 dark:text-emerald-400 font-black uppercase tracking-wider truncate">GCM-Quantum L4</p>
                  </div>
                </div>
              </div>
            </div>

            <nav className="flex flex-row md:flex-col px-4 space-x-2 md:space-x-0 md:space-y-1 overflow-x-auto md:overflow-y-auto pb-4 md:pb-6 scrollbar-none scroll-smooth">
              <Link to="/dashboard" onClick={() => handleTabSwitch('ID')} className={getNavClass(isActive('/dashboard') && activeInternalTab === 'ID')}>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"></path></svg>
                <span>Dashboard</span>
              </Link>

              <Link to="/directory" className={getNavClass(isActive('/directory'))}>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
                <span>Directory</span>
              </Link>

              {isIndividual && (
                <>
                  <button onClick={() => handleTabSwitch('VAULT')} className={getNavClass(isActive('/dashboard') && activeInternalTab === 'VAULT')}>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path></svg>
                    <span>Vault</span>
                  </button>
                  <button onClick={() => handleTabSwitch('SYNC')} className={getNavClass(isActive('/dashboard') && activeInternalTab === 'SYNC')}>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                    <span>Telemetry</span>
                  </button>
                  <button onClick={() => handleTabSwitch('COMMS')} className={getNavClass(isActive('/dashboard') && activeInternalTab === 'COMMS')}>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"></path></svg>
                    <span>Comms</span>
                  </button>
                  <button onClick={() => handleTabSwitch('PRIVACY')} className={getNavClass(isActive('/dashboard') && activeInternalTab === 'PRIVACY')}>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path></svg>
                    <span>Privacy</span>
                  </button>
                  <button onClick={() => handleTabSwitch('SETTINGS')} className={getNavClass(isActive('/dashboard') && activeInternalTab === 'SETTINGS')}>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                    <span>Settings</span>
                  </button>
                </>
              )}
            </nav>
          </aside>
        )}
        <main className="flex-grow p-4 sm:p-6 lg:p-8 w-full overflow-y-auto overflow-x-hidden min-h-0 bg-white/40 dark:bg-slate-950/40">
          <div className="max-w-full">
            {children}
          </div>
        </main>
      </div>

      <footer className="bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 py-6 transition-colors shrink-0">
        <div className="max-w-[1700px] mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center space-x-3">
            <div className="w-6 h-6 bg-emerald-600 rounded flex items-center justify-center shrink-0">
              <span className="text-white font-black text-[10px]">E</span>
            </div>
            <span className="text-[10px] font-black text-slate-900 dark:text-white uppercase tracking-tighter">ETH-Checker Federated Layer</span>
          </div>
          <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">
            © 2026 Fayda Demo Architecture | by @baribx
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Layout;