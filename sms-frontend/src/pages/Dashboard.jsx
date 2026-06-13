import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getDashboardStats, getStudents, getAttendanceByDate } from '../data/db';

function AnimatedNumber({ value, duration = 1500 }) {
  const [display, setDisplay] = useState(0);
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const startTime = Date.now();
    const animate = () => {
      const progress = Math.min((Date.now() - startTime) / duration, 1);
      setDisplay(Math.floor(0 + (value - 0) * (1 - Math.pow(1 - progress, 3))));
      if (progress < 1) requestAnimationFrame(animate);
    };
    requestAnimationFrame(animate);
  }, [value, duration]);

  return <span>{display.toLocaleString()}</span>;
}

function StatCard({ icon, value, label, trend, type }) {
  const colors = { primary: 'from-primary to-primary-dark', success: 'from-success to-success-dark', warning: 'from-warning to-warning-dark', danger: 'from-danger to-danger-dark' };
  const bgColors = { primary: 'bg-primary-bg', success: 'bg-success-bg', warning: 'bg-warning-bg', danger: 'bg-danger-bg' };
  const textColors = { primary: 'text-primary', success: 'text-success', warning: 'text-warning', danger: 'text-danger' };

  return (
    <div className={`relative bg-card rounded-[14px] px-6 py-5 shadow-card flex items-center gap-4 overflow-hidden transition-all duration-200 hover:translate-y-[-4px] hover:shadow-lg animate-fade-in-up ${type === 'primary' ? '' : ''}`}
      style={{ animationDelay: `${['0.05s','0.1s','0.15s','0.2s'][['primary','success','warning','danger'].indexOf(type)]}` }}>
      <div className="stat-shape s1" style={{ color: `var(--color-${type === 'primary' ? 'primary' : type})` }}></div>
      <div className="stat-shape s2" style={{ color: `var(--color-${type === 'primary' ? 'primary' : type})` }}></div>
      <div className="stat-card-border" style={{ background: `var(--color-${type === 'primary' ? 'primary' : type})` }}></div>
      <div className={`w-12 h-12 rounded-[14px] ${bgColors[type]} flex items-center justify-center text-[1.5rem] flex-shrink-0`}>
        <span>{icon}</span>
      </div>
      <div className="flex-1">
        <div className="text-[1.85rem] font-extrabold leading-[1.1] text-text tracking-tight">
          <AnimatedNumber value={value} />
        </div>
        <div className="text-[0.78rem] text-text-secondary font-medium mt-0.5">{label}</div>
      </div>
      {trend !== undefined && (
        <div className="absolute top-3 right-4 text-[0.72rem] text-text-secondary font-semibold bg-muted px-2 py-0.5 rounded-[6px]">
          <span className="text-success">&#8593;</span> {trend}
        </div>
      )}
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [recentStudents, setRecentStudents] = useState([]);
  const [todayAttendance, setTodayAttendance] = useState([]);
  const [greeting, setGreeting] = useState('');

  useEffect(() => {
    (async () => {
      setStats(await getDashboardStats());
      const students = await getStudents();
      setRecentStudents(students.slice(-5).reverse());
      const today = new Date().toISOString().split('T')[0];
      setTodayAttendance(await getAttendanceByDate(today));
      const h = new Date().getHours();
      setGreeting(h < 12 ? 'Good Morning' : h < 18 ? 'Good Afternoon' : 'Good Evening');
    })();
  }, []);

  if (!stats) return <div className="text-center py-12 text-text-secondary">Loading dashboard...</div>;

  const presentCount = todayAttendance.filter(a => a.status === 'Present' || a.status === 'On Permission').length;
  const absentCount = todayAttendance.filter(a => a.status === 'Absent').length;
  const lateCount = todayAttendance.filter(a => a.status === 'Late').length;
  const totalToday = presentCount + absentCount + lateCount;
  const pP = totalToday ? (presentCount / totalToday) * 100 : 0;
  const pL = totalToday ? (lateCount / totalToday) * 100 : 0;
  const pA = totalToday ? (absentCount / totalToday) * 100 : 0;

  const quickActions = [
    { icon: '👤', label: 'Register Student', path: '/students', desc: 'Add new student records', color: '#4F46E5' },
    { icon: '📋', label: 'Take Attendance', path: '/attendance', desc: 'Mark today attendance', color: '#10B981' },
    { icon: '🔑', label: 'Check Permissions', path: '/permission', desc: 'Verify student absences', color: '#8B5CF6' },
    { icon: '📈', label: 'View Reports', path: '/reports', desc: 'Analytics & summaries', color: '#F59E0B' },
  ];

  return (
    <div className="animate-fade-in-up">
      <div className="relative bg-gradient-to-br from-[#1E1B4B] via-[#312E81] via-[#4338CA] to-primary rounded-[14px] px-9 py-8 mb-7 overflow-hidden shadow-[0_4px_25px_rgba(79,70,229,0.25)] max-md:px-6 max-md:py-6">
        <div className="absolute inset-0 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at 20% 50%, rgba(255,255,255,0.04) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(139,92,246,0.08) 0%, transparent 50%), radial-gradient(circle at 40% 80%, rgba(6,182,212,0.06) 0%, transparent 50%)' }}></div>
        <div className="relative z-10 flex items-start justify-between max-md:flex-col max-md:gap-4">
          <div className="text-white">
            <span className="text-[0.8rem] font-medium text-white/50 uppercase tracking-wider">{greeting},</span>
            <h2 className="text-[1.65rem] font-extrabold tracking-tight mb-1">{user?.name}</h2>
            <p className="text-white/50 text-[0.9rem]">Here's your school overview for today</p>
          </div>
          <div className="flex items-center gap-3 bg-white/8 border border-white/10 rounded-[14px] px-5 py-3 backdrop-blur-[10px]">
            <div className="text-[2rem] font-extrabold text-white leading-none">{new Date().toLocaleDateString('en-US', { day: 'numeric' })}</div>
            <div className="flex flex-col text-[0.78rem] text-white/50 leading-tight">
              <span>{new Date().toLocaleDateString('en-US', { month: 'long' })}</span>
              <span>{new Date().toLocaleDateString('en-US', { year: 'numeric' })}</span>
            </div>
          </div>
        </div>
        <div className="relative z-10 flex items-center gap-6 mt-6 pt-5 border-t border-white/6 max-md:flex-wrap max-md:gap-3">
          <div className="flex flex-col gap-0.5">
            <span className="text-[1.15rem] font-extrabold text-white">{totalToday}</span>
            <span className="text-[0.7rem] text-white/40 uppercase tracking-wider font-semibold">Today's Records</span>
          </div>
          <div className="w-[1px] h-[30px] bg-white/10"></div>
          <div className="flex flex-col gap-0.5">
            <span className="text-[1.15rem] font-extrabold text-white">{stats.totalStudents}</span>
            <span className="text-[0.7rem] text-white/40 uppercase tracking-wider font-semibold">Total Students</span>
          </div>
          <div className="w-[1px] h-[30px] bg-white/10"></div>
          <div className="flex flex-col gap-0.5">
            <span className="text-[1.15rem] font-extrabold text-white">{stats.activeStudents}</span>
            <span className="text-[0.7rem] text-white/40 uppercase tracking-wider font-semibold">Active</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-5 mb-7">
        <StatCard icon="👨‍🎓" value={stats.totalStudents} label="Total Students" trend={`${stats.activeStudents} active`} type="primary" />
        <StatCard icon="✅" value={presentCount} label="Present Today" type="success" />
        <StatCard icon="⏰" value={lateCount} label="Late Today" type="warning" />
        <StatCard icon="❌" value={absentCount} label="Absent Today" type="danger" />
      </div>

      {totalToday > 0 && (
        <div className="bg-card rounded-[14px] shadow-card overflow-hidden mb-7 transition-all duration-200 hover:shadow-card-hover animate-fade-in-up" style={{ animationDelay: '0.25s' }}>
          <div className="flex items-center justify-between gap-3 px-6 py-[1.125rem] border-b border-border flex-wrap max-md:flex-col max-md:items-start">
            <div className="flex items-center gap-2.5 text-[0.95rem] font-bold text-text">
              <span className="w-2 h-2 rounded-full bg-primary animate-dot-pulse"></span>
              Today's Attendance Distribution
            </div>
            <div className="flex gap-4 text-[0.78rem] font-medium text-text-secondary">
              <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-success"></span>Present</span>
              <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-warning"></span>Late</span>
              <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-danger"></span>Absent</span>
            </div>
          </div>
          <div className="relative h-[2rem] mx-6 my-2 rounded-lg overflow-hidden bg-muted">
            <div className="absolute inset-0 bar-segment-glow animate-shimmer"></div>
            <div className="absolute inset-0" style={{
              background: totalToday ? (() => {
                const s = [];
                if (presentCount > 0) s.push(`#10B981 0%`, `#059669 ${Math.max(0, pP - 1.5)}%`);
                if (lateCount > 0) {
                  s.push(`#F59E0B ${presentCount > 0 ? Math.min(100, pP + 1.5) : 0}%`);
                  s.push(`#D97706 ${Math.max(0, pP + pL - 1.5)}%`);
                }
                if (absentCount > 0) {
                  s.push(`#EF4444 ${presentCount + lateCount > 0 ? Math.min(100, pP + pL + 1.5) : 0}%`);
                  s.push(`#DC2626 100%`);
                }
                return `linear-gradient(to right, ${s.join(', ')})`;
              })() : 'none'
            }}></div>
            {presentCount > 0 && (
              <span className="absolute inset-y-0 flex items-center font-bold text-[0.82rem] text-white px-3 z-[1]" style={{ left: 0, width: `${pP}%` }}>
                {Math.round(pP)}%
              </span>
            )}
            {lateCount > 0 && (
              <span className="absolute inset-y-0 flex items-center justify-center font-bold text-[0.82rem] text-white px-3 z-[1]" style={{ left: `${pP}%`, width: `${pL}%` }}>
                {Math.round(pL)}%
              </span>
            )}
            {absentCount > 0 && (
              <span className="absolute inset-y-0 flex items-center justify-center font-bold text-[0.82rem] text-white px-3 z-[1]" style={{ left: `${pP + pL}%`, width: `${pA}%` }}>
                {Math.round(pA)}%
              </span>
            )}
          </div>
          <div className="flex justify-center gap-8 px-6 pb-4 max-md:flex-wrap max-md:gap-4">
            <span className="text-[0.78rem] font-semibold text-emerald-800">Present: {presentCount}</span>
            <span className="text-[0.78rem] font-semibold text-amber-800">Late: {lateCount}</span>
            <span className="text-[0.78rem] font-semibold text-red-800">Absent: {absentCount}</span>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 gap-6 mb-6 max-lg:grid-cols-1">
        <div className="bg-card rounded-[14px] shadow-card overflow-hidden transition-all duration-200 hover:shadow-card-hover animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
          <div className="flex items-center justify-between px-6 py-[1.125rem] border-b border-border">
            <h3 className="text-[0.95rem] font-bold text-text">Quick Actions</h3>
            <span className="text-[0.7rem] font-semibold text-text-secondary bg-muted px-2 py-0.5 rounded-[6px]">4 actions</span>
          </div>
          <div className="p-5 flex flex-col gap-2">
            {quickActions.map(action => (
              <button key={action.path} onClick={() => navigate(action.path)}
                className="flex items-center gap-4 px-4 py-[0.85rem] border border-border-light rounded-[6px] bg-transparent cursor-pointer transition-all duration-200 text-left w-full hover:border-primary hover:bg-primary/8 hover:translate-x-1 hover:shadow-[0_2px_8px_rgba(79,70,229,0.08)]">
                <div className="w-11 h-11 rounded-xl flex items-center justify-center text-[1.35rem] flex-shrink-0 transition-all duration-200 group-hover:scale-105" style={{ backgroundColor: action.color + '18' }}>
                  <span style={{ color: action.color }}>{action.icon}</span>
                </div>
                <div className="flex-1">
                  <div className="font-bold text-[0.88rem] text-text">{action.label}</div>
                  <div className="text-[0.75rem] text-text-secondary">{action.desc}</div>
                </div>
                <svg className="text-[1rem] font-bold opacity-0 -translate-x-1 transition-all duration-200" style={{ color: action.color }} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M7 17l5-5-5-5M13 17l5-5-5-5"/></svg>
              </button>
            ))}
          </div>
        </div>

        <div className="bg-card rounded-[14px] shadow-card overflow-hidden transition-all duration-200 hover:shadow-card-hover animate-fade-in-up" style={{ animationDelay: '0.35s' }}>
          <div className="flex items-center justify-between px-6 py-[1.125rem] border-b border-border">
            <h3 className="text-[0.95rem] font-bold text-text">Recent Students</h3>
            <button onClick={() => navigate('/students')} className="bg-none border-none text-[0.82rem] font-semibold text-primary cursor-pointer transition-all duration-200 hover:text-primary-dark">View All &#8594;</button>
          </div>
          <div className="py-1">
            {recentStudents.map((s, idx) => (
              <div key={s.id} className="flex items-center gap-3.5 px-5 py-3 transition-all duration-150 hover:bg-hover animate-fade-in-up" style={{ animationDelay: `${idx * 0.07}s` }}>
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-[0.95rem] flex-shrink-0`}
                  style={{ backgroundColor: ['#EEF2FF','#D1FAE5','#FEF3C7','#FEE2E2','#EDE9FE'][idx], color: ['#4F46E5','#10B981','#F59E0B','#EF4444','#8B5CF6'][idx] }}>
                  {s.name.charAt(0)}
                </div>
                <div className="flex-1">
                  <div className="font-semibold text-[0.88rem] text-text">{s.name}</div>
                  <div className="text-[0.76rem] text-text-secondary mt-0.5">{s.id} &middot; {s.class}</div>
                </div>
                <span className={`inline-block px-[0.3rem] py-[0.15rem] rounded-full text-[0.72rem] font-semibold uppercase tracking-wider ${s.status === 'Active' ? 'bg-success-bg text-emerald-800' : 'bg-muted text-text-secondary'}`}>{s.status}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
