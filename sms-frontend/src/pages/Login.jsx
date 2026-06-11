import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Particles() {
  const particles = Array.from({ length: 30 }, (_, i) => ({
    id: i,
    left: `${Math.random() * 100}%`,
    top: `${Math.random() * 100}%`,
    size: `${2 + Math.random() * 6}px`,
    delay: `${Math.random() * 5}s`,
    duration: `${3 + Math.random() * 4}s`,
  }));

  return (
    <div className="absolute inset-0 pointer-events-none">
      {particles.map(p => (
        <div
          key={p.id}
          className="absolute bg-white rounded-full opacity-0 animate-particle-float"
          style={{ left: p.left, top: p.top, width: p.size, height: p.size, animationDelay: p.delay, animationDuration: p.duration }}
        />
      ))}
    </div>
  );
}

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [focusedField, setFocusedField] = useState(null);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    setTimeout(() => {
      const result = login(username, password);
      if (result.success) {
        navigate('/dashboard');
      } else {
        setError(result.message);
        setLoading(false);
      }
    }, 800);
  };

  const inputGroupClass = (field) =>
    `login-input-group relative mb-4 flex items-center bg-white/5 rounded-xl border overflow-hidden ${
      focusedField === field ? 'focused border-indigo-300/40 bg-white/8 shadow-[0_0_0_4px_rgba(129,140,248,0.08)]' : 'border-white/8'
    } ${(field === 'username' ? username : password) ? 'border-white/12' : ''}`;

  return (
    <div className="min-h-screen flex items-center justify-center relative bg-[#08051A] overflow-hidden">
      <div className="absolute inset-0 overflow-hidden">
        <div className="gradient-orb orb-1 animate-orb-float" style={{ animationDelay: '0s' }}></div>
        <div className="gradient-orb orb-2 animate-orb-float" style={{ animationDelay: '-5s' }}></div>
        <div className="gradient-orb orb-3 animate-orb-float" style={{ animationDelay: '-10s' }}></div>
        <div className="gradient-orb orb-4 animate-orb-float" style={{ animationDelay: '-7s' }}></div>
      </div>
      <Particles />
      <div className="login-grid-bg"></div>

      <div className="relative z-10 flex items-center gap-16 max-lg:gap-0">
        <div className="relative w-[420px] max-w-[90vw] animate-card-entrance">
          <div className="login-card-glow animate-glow-rotate"></div>
          <div className="relative bg-white/4 backdrop-blur-[30px] border border-white/8 rounded-[20px] px-10 py-11 z-10 overflow-hidden max-sm:px-6 max-sm:py-8">
            <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-white/15 to-transparent"></div>
            <div className="text-center mb-8">
              <div className="inline-flex w-[60px] h-[60px] rounded-2xl bg-gradient-to-br from-primary to-permission items-center justify-center text-white mb-4 animate-logo-pulse">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 10v6M2 10l10-5 10 5-10 5z"/>
                  <path d="M6 12v5c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2v-5"/>
                </svg>
              </div>
              <h1 className="text-white text-[1.4rem] font-extrabold tracking-tight">Student Management</h1>
              <p className="text-white/40 text-[0.85rem] mt-1">Dean of Studies Portal</p>
            </div>

            <form onSubmit={handleSubmit}>
              {error && (
                <div className="flex items-center gap-2 px-4 py-3 rounded-[6px] text-sm font-medium bg-red-500/15 border border-red-500/30 text-red-300 mb-4 animate-shake">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>
                  {error}
                </div>
              )}

              <div className={inputGroupClass('username')}>
                <div className="pl-4 text-white/25 flex items-center transition-all duration-200" style={{ color: focusedField === 'username' ? 'var(--color-primary-light)' : '' }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                    <circle cx="12" cy="7" r="4"/>
                  </svg>
                </div>
                <input
                  type="text"
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  placeholder="Username"
                  onFocus={() => setFocusedField('username')}
                  onBlur={() => setFocusedField(null)}
                  className="flex-1 bg-transparent border-none px-4 py-[0.9rem] text-white text-[0.95rem] font-medium placeholder:text-white/20 placeholder:font-normal outline-none"
                  required
                />
                <div className="input-highlight"></div>
              </div>

              <div className={inputGroupClass('password')}>
                <div className="pl-4 text-white/25 flex items-center transition-all duration-200" style={{ color: focusedField === 'password' ? 'var(--color-primary-light)' : '' }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                    <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                  </svg>
                </div>
                <input
                  type="password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Password"
                  onFocus={() => setFocusedField('password')}
                  onBlur={() => setFocusedField(null)}
                  className="flex-1 bg-transparent border-none px-4 py-[0.9rem] text-white text-[0.95rem] font-medium placeholder:text-white/20 placeholder:font-normal outline-none"
                  required
                />
                <div className="input-highlight"></div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-[0.95rem] border-none rounded-xl bg-gradient-to-br from-primary to-primary-dark text-white font-bold text-[0.95rem] cursor-pointer transition-all duration-200 flex items-center justify-center gap-2 mt-2 relative overflow-hidden hover:translate-y-[-2px] hover:shadow-[0_8px_25px_rgba(79,70,229,0.4)] active:translate-y-0 disabled:opacity-55 disabled:cursor-not-allowed animate-btn-pulse"
              >
                {loading ? (
                  <div className="flex items-center gap-3">
                    <div className="w-5 h-5 border-2.5 border-white/20 border-t-white rounded-full animate-spin"></div>
                    <span>Signing in...</span>
                  </div>
                ) : (
                  <>
                    <span className="relative z-1">Sign In</span>
                    <svg className="relative z-1" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M9 18l6-6-6-6"/>
                    </svg>
                  </>
                )}
              </button>
            </form>

            <div className="mt-7">
              <div className="flex items-center gap-3 mb-3">
                <div className="flex-1 h-[1px] bg-white/6"></div>
                <span className="text-[0.72rem] text-white/25 font-medium uppercase tracking-widest">Demo Access</span>
                <div className="flex-1 h-[1px] bg-white/6"></div>
              </div>
              <div className="flex items-center justify-center gap-4 bg-white/3 border border-white/6 rounded-[10px] px-4 py-[0.65rem]">
                <div className="flex flex-col items-center gap-0.5">
                  <span className="text-[0.65rem] text-white/25 uppercase tracking-wider font-semibold">Username</span>
                  <span className="font-mono text-[0.85rem] text-white/55 font-medium bg-white/4 px-2 py-0.5 rounded-[4px]">admin</span>
                </div>
                <div className="w-[1px] h-[30px] bg-white/6"></div>
                <div className="flex flex-col items-center gap-0.5">
                  <span className="text-[0.65rem] text-white/25 uppercase tracking-wider font-semibold">Password</span>
                  <span className="font-mono text-[0.85rem] text-white/55 font-medium bg-white/4 px-2 py-0.5 rounded-[4px]">admin123</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="hidden xl:block relative w-[300px] h-[400px]">
          <div className="absolute w-[200px] h-[200px] rounded-full border border-white/6 top-[10%] left-[10%] animate-deco-float"></div>
          <div className="absolute w-[140px] h-[140px] rounded-full border border-purple-500/10 top-[35%] right-[5%] animate-deco-float" style={{ animationDelay: '-3s' }}></div>
          <div className="absolute w-[80px] h-[80px] rounded-full border border-cyan-500/10 bottom-[20%] left-[20%] animate-deco-float" style={{ animationDelay: '-6s' }}></div>
          <svg className="absolute w-full h-full top-0 left-0 animate-deco-svg-float" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
            <path fill="rgba(255,255,255,0.03)" d="M45.3,-60.5C58.2,-52.4,67.7,-37.4,72.4,-20.8C77.1,-4.2,77,13.9,70.1,29.4C63.3,44.9,49.7,57.7,34.1,66.4C18.5,75.1,0.9,79.7,-16.2,76.1C-33.3,72.5,-49.9,60.8,-61.8,44.8C-73.7,28.8,-80.8,8.5,-78.5,-10.8C-76.2,-30.1,-64.5,-48.4,-49.1,-58.1C-33.7,-67.8,-14.6,-68.9,2.6,-72.5C19.8,-76,35.8,-82,45.3,-60.5Z" transform="translate(100 100)" />
          </svg>
        </div>
      </div>
    </div>
  );
}
