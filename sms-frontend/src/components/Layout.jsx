import { useState, useEffect, useRef } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { path: '/dashboard', label: 'Dashboard', icon: '📊' },
  { path: '/students', label: 'Students', icon: '👨‍🎓' },
  { path: '/attendance', label: 'Attendance', icon: '📋' },
  { path: '/permission', label: 'Permission', icon: '🔑' },
  { path: '/reports', label: 'Reports', icon: '📈' },
  { path: '/settings', label: 'Settings', icon: '⚙️' },
];

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [dark, setDark] = useState(() => localStorage.getItem('sms_dark') === 'true');
  const [exiting, setExiting] = useState(false);
  const prevPath = useRef(location.pathname);

  useEffect(() => {
    if (prevPath.current !== location.pathname) {
      setExiting(true);
      const timer = setTimeout(() => {
        setExiting(false);
        prevPath.current = location.pathname;
      }, 200);
      return () => clearTimeout(timer);
    }
  }, [location.pathname]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    localStorage.setItem('sms_dark', dark);
  }, [dark]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="flex min-h-screen">
      <aside className="sidebar-bg w-[260px] min-h-screen fixed top-0 left-0 z-[100] flex flex-col shadow-[4px_0_20px_rgba(0,0,0,0.1)] max-md:w-16">
        <div className="flex items-center gap-3 px-5 py-6 border-b border-white/6 max-md:justify-center max-md:px-3">
          <div className="w-[42px] h-[42px] rounded-xl bg-gradient-to-br from-primary-light to-primary flex items-center justify-center font-extrabold text-[0.85rem] text-white tracking-[0.05em] shadow-[0_4px_12px_rgba(79,70,229,0.4)] flex-shrink-0">SMS</div>
          <h2 className="text-white text-[1rem] font-bold tracking-tight max-md:hidden">Student MS</h2>
        </div>
        <nav className="flex-1 px-2.5 py-3">
          {navItems.map(item => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-[6px] text-white/55 font-medium transition-all duration-200 mb-0.5 relative ${isActive ? 'bg-gradient-to-r from-indigo-500/35 to-purple-500/20 text-white font-semibold shadow-[0_2px_8px_rgba(79,70,229,0.2)] max-md:justify-center' : 'hover:bg-white/7 hover:text-white/85 hover:translate-x-[3px] max-md:justify-center'}`
              }
            >
              <span className="text-[1.15rem] w-6 text-center opacity-90">{item.icon}</span>
              <span className="text-[0.88rem] max-md:hidden">{item.label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="px-5 py-4 border-t border-white/6 max-md:px-3">
          <div className="flex items-center gap-3 mb-3 max-md:justify-center">
            <div className="w-[38px] h-[38px] rounded-full bg-gradient-to-br from-primary-light to-primary flex items-center justify-center font-bold text-[0.9rem] text-white shadow-[0_2px_8px_rgba(79,70,229,0.3)] overflow-hidden flex-shrink-0">
              {user?.avatar ? (
                <img src={user.avatar} alt={user.name} className="w-full h-full object-cover rounded-full" />
              ) : (
                user?.name?.charAt(0) || 'A'
              )}
            </div>
            <div className="max-md:hidden">
              <div className="text-white font-semibold text-[0.85rem]">{user?.name}</div>
              <div className="text-white/40 text-[0.73rem] capitalize">{user?.role}</div>
            </div>
          </div>
          <div className="flex gap-2 mb-2">
            <button onClick={() => setDark(!dark)} className="flex-1 py-2 bg-white/5 border border-white/8 rounded-[6px] text-white/55 cursor-pointer font-medium transition-all duration-200 hover:bg-white/10 hover:border-white/20 hover:text-white/85 max-md:text-[0.7rem] flex items-center justify-center gap-2" title={dark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}>
              {dark ? <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg> : <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>}
              <span className="max-md:hidden">{dark ? 'Light' : 'Dark'}</span>
            </button>
          </div>
          <button className="w-full py-2 bg-white/5 border border-white/8 rounded-[6px] text-white/55 cursor-pointer font-medium transition-all duration-200 hover:bg-red-500/12 hover:border-red-500/20 hover:text-red-300 max-md:text-[0.7rem]" onClick={handleLogout}>Logout</button>
        </div>
      </aside>
      <main className="ml-[260px] flex-1 flex flex-col max-md:ml-16 text-text">
        <header className="sticky top-0 z-50 px-8 py-[1.1rem] backdrop-blur-xl border-b border-border flex items-center justify-between max-md:px-4 max-md:flex-col max-md:gap-1 max-md:items-start" style={{ backgroundColor: 'var(--color-header)' }}>
          <h1 className="text-[1rem] font-bold text-text tracking-tight">Student Management System</h1>
          <div className="text-[0.82rem] text-text-secondary font-medium">{new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</div>
        </header>
        <div key={location.pathname} className={`p-8 flex-1 max-md:p-4 ${exiting ? 'page-exit' : 'page-enter'}`}>{children}</div>
      </main>
    </div>
  );
}
