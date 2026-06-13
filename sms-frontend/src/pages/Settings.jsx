import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { getSchoolSettings, updateSchoolSettings, changePassword, exportAllData, resetAllData } from '../data/db';

function FileUpload({ onFile }) {
  const inputRef = useRef(null);
  const handleChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { alert('File too large. Max 2MB.'); return; }
    const reader = new FileReader();
    reader.onload = () => onFile(reader.result);
    reader.readAsDataURL(file);
  };
  return (<><input ref={inputRef} type="file" accept="image/*" onChange={handleChange} className="hidden" /><button type="button" className="inline-flex items-center gap-2 px-3 py-[0.3rem] text-[0.8rem] bg-transparent border border-border rounded-[6px] text-text font-semibold cursor-pointer transition-all duration-200 hover:border-primary hover:text-primary" onClick={() => inputRef.current?.click()}>Choose Photo</button></>);
}

function Section({ title, icon, children, defaultOpen }) {
  const [open, setOpen] = useState(defaultOpen ?? true);
  return (
    <div className="bg-card rounded-[14px] shadow-card overflow-hidden transition-all duration-200 hover:shadow-card-hover">
      <button onClick={() => setOpen(!open)} className="flex items-center gap-3 w-full px-6 py-[1.125rem] border-none bg-none cursor-pointer text-[1rem] text-text transition-all duration-200 text-left hover:bg-hover">
        <span className="text-[1.2rem] w-7 text-center flex-shrink-0">{icon}</span>
        <span className="font-bold flex-1">{title}</span>
        <svg className={`text-text-secondary transition-transform duration-200 ${open ? 'rotate-180' : ''}`} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9"/></svg>
      </button>
      {open && <div className="px-6 py-5 pt-0 border-t border-border">
        <div className="pt-5">{children}</div>
      </div>}
    </div>
  );
}

export default function Settings() {
  const { user, updateProfile } = useAuth();
  const [profileName, setProfileName] = useState(user?.name || '');
  const [avatarPreview, setAvatarPreview] = useState(user?.avatar || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passMessage, setPassMessage] = useState('');
  const [passMsgType, setPassMsgType] = useState('');
  const [school, setSchool] = useState({ schoolName: '', address: '', phone: '', email: '', academicYear: '' });
  const [schoolSaved, setSchoolSaved] = useState(false);
  const [profileSaved, setProfileSaved] = useState(false);
  const [resetting, setResetting] = useState(false);

  useEffect(() => {
    (async () => {
      const s = await getSchoolSettings();
      setSchool(s);
      setAvatarPreview(user?.avatar || '');
      setProfileName(user?.name || '');
    })();
  }, [user]);

  const handleProfileSave = async (e) => { e.preventDefault(); await updateProfile({ name: profileName, avatar: avatarPreview }); setProfileSaved(true); setTimeout(() => setProfileSaved(false), 3000); };
  const handleAvatarFile = (dataUrl) => setAvatarPreview(dataUrl);
  const handleRemoveAvatar = async () => { setAvatarPreview(''); await updateProfile({ name: profileName, avatar: '' }); };
  const handleSchoolSave = async (e) => { e.preventDefault(); await updateSchoolSettings(school); setSchoolSaved(true); setTimeout(() => setSchoolSaved(false), 3000); };
  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) { setPassMessage('Passwords do not match'); setPassMsgType('error'); return; }
    if (newPassword.length < 6) { setPassMessage('Password must be at least 6 characters'); setPassMsgType('error'); return; }
    const r = await changePassword(user.id, currentPassword, newPassword);
    setPassMessage(r.message); setPassMsgType(r.success ? 'success' : 'error');
    if (r.success) { setCurrentPassword(''); setNewPassword(''); setConfirmPassword(''); }
  };
  const handleExport = async () => { const data = await exportAllData(); const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = `sms-backup-${new Date().toISOString().split('T')[0]}.json`; a.click(); URL.revokeObjectURL(url); };
  const handleReset = async () => { if (window.confirm('Are you sure? This will delete ALL data and restore defaults. This cannot be undone.')) { if (window.confirm('This is permanent! All students, attendance records, and settings will be lost.')) { setResetting(true); await resetAllData(); localStorage.removeItem('sms_itemsPerPage'); localStorage.removeItem('sms_defaultClass'); window.location.reload(); } } };

  const inputClass = "form-input w-full";
  const labelClass = "form-label";
  const btnPrimary = "form-btn-primary";

  return (
    <div className="animate-fade-in-up">
      <div className="mb-6"><h2 className="text-[1.35rem] font-extrabold text-text tracking-tight">Settings</h2><p className="text-[0.88rem] text-text-secondary mt-1">Manage your system configuration, profile, and data.</p></div>

      <div className="flex flex-col gap-4">
        <Section title="Profile" icon="👤">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-6 pb-4 mb-2 border-b border-border-light">
              <div className="w-20 h-20 rounded-full overflow-hidden flex-shrink-0 shadow-[0_4px_14px_rgba(0,0,0,0.1)]">
                {avatarPreview ? <img src={avatarPreview} alt="Avatar" className="w-full h-full object-cover" /> : <div className="w-full h-full bg-gradient-to-br from-primary-light to-primary flex items-center justify-center text-[2rem] font-bold text-white">{user?.name?.charAt(0) || 'A'}</div>}
              </div>
              <div className="flex items-center gap-2 flex-wrap"><FileUpload onFile={handleAvatarFile} />{avatarPreview && <button type="button" className="inline-flex items-center gap-2 px-3 py-[0.3rem] text-[0.8rem] bg-transparent border border-border rounded-[6px] text-danger font-semibold cursor-pointer transition-all duration-200 hover:border-danger hover:bg-danger-bg" onClick={handleRemoveAvatar}>Remove</button>}<span className="w-full text-[0.75rem] text-text-light">PNG, JPG. Max 2MB.</span></div>
            </div>
            <form onSubmit={handleProfileSave} className="flex flex-col gap-1">
              <div className="mb-4"><label className={labelClass}>Full Name</label><input value={profileName} onChange={e => setProfileName(e.target.value)} required className={inputClass} /></div>
              <div className="mb-4"><label className={labelClass}>Username</label><input value={user?.username || ''} disabled className="form-input w-full bg-muted text-text-secondary cursor-not-allowed opacity-70" /></div>
              <div className="mb-4"><label className={labelClass}>Role</label><input value={user?.role || ''} disabled className="form-input w-full bg-muted text-text-secondary cursor-not-allowed opacity-70" /></div>
              {profileSaved && <div className="flex items-center gap-2 px-4 py-3 rounded-[6px] text-sm font-medium bg-success-bg text-emerald-800 border border-emerald-200 mb-4">Profile updated successfully!</div>}
              <button type="submit" className={btnPrimary}>Save Profile</button>
            </form>
          </div>
        </Section>

        <Section title="Change Password" icon="🔐">
          <form onSubmit={handlePasswordChange} className="flex flex-col gap-1">
            <div className="mb-4"><label className={labelClass}>Current Password</label><input type="password" value={currentPassword} onChange={e => setCurrentPassword(e.target.value)} required className={inputClass} /></div>
            <div className="grid grid-cols-2 gap-4 max-md:grid-cols-1">
              <div className="mb-4"><label className={labelClass}>New Password</label><input type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} required minLength={6} className={inputClass} /></div>
              <div className="mb-4"><label className={labelClass}>Confirm Password</label><input type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} required className={inputClass} /></div>
            </div>
            {passMessage && <div className={`flex items-center gap-2 px-4 py-3 rounded-[6px] text-sm font-medium mb-4 ${passMsgType === 'error' ? 'bg-danger-bg text-red-800 border border-red-200' : 'bg-success-bg text-emerald-800 border border-emerald-200'}`}>{passMessage}</div>}
            <button type="submit" className={btnPrimary}>Change Password</button>
          </form>
        </Section>

        <Section title="School Information" icon="🏫">
          <form onSubmit={handleSchoolSave} className="flex flex-col gap-1">
            <div className="mb-4"><label className={labelClass}>School Name</label><input value={school.schoolName} onChange={e => setSchool({ ...school, schoolName: e.target.value })} required className={inputClass} /></div>
            <div className="mb-4"><label className={labelClass}>Address</label><textarea value={school.address} onChange={e => setSchool({ ...school, address: e.target.value })} rows="2" className="form-input w-full resize-y" /></div>
            <div className="grid grid-cols-2 gap-4 max-md:grid-cols-1">
              <div className="mb-4"><label className={labelClass}>Phone</label><input value={school.phone} onChange={e => setSchool({ ...school, phone: e.target.value })} className={inputClass} /></div>
              <div className="mb-4"><label className={labelClass}>Email</label><input type="email" value={school.email} onChange={e => setSchool({ ...school, email: e.target.value })} className={inputClass} /></div>
            </div>
            <div className="mb-4"><label className={labelClass}>Academic Year</label><input value={school.academicYear} onChange={e => setSchool({ ...school, academicYear: e.target.value })} className={inputClass} /></div>
            {schoolSaved && <div className="flex items-center gap-2 px-4 py-3 rounded-[6px] text-sm font-medium bg-success-bg text-emerald-800 border border-emerald-200 mb-4">School settings saved!</div>}
            <button type="submit" className={btnPrimary}>Save School Info</button>
          </form>
        </Section>

        <Section title="Preferences" icon="🎨" defaultOpen={false}>
          <div className="flex flex-col gap-1">
            <div className="grid grid-cols-2 gap-4 max-md:grid-cols-1">
              <div className="mb-4"><label className={labelClass}>Date Format</label>
                <select className={inputClass} defaultValue="YYYY-MM-DD">
                  <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                  <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                  <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                </select>
              </div>
              <div className="mb-4"><label className={labelClass}>Items Per Page</label>
                <select className={inputClass} defaultValue="25">
                  <option value="10">10</option><option value="25">25</option><option value="50">50</option><option value="100">100</option>
                </select>
              </div>
            </div>
          </div>
        </Section>

        <Section title="Data Management" icon="💾">
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-4 px-5 py-4 border border-border rounded-[6px] transition-all duration-200 hover:border-primary">
              <div><strong className="block text-[0.9rem] text-text mb-0.5">Export Data</strong><p className="text-[0.8rem] text-text-secondary m-0">Download all system data as a JSON backup file.</p></div>
              <button className={btnPrimary} onClick={handleExport}>Export JSON</button>
            </div>
            <div className="flex items-center justify-between gap-4 px-5 py-4 border border-red-100 rounded-[6px] transition-all duration-200 hover:border-danger">
              <div><strong className="block text-[0.9rem] text-text mb-0.5">Reset All Data</strong><p className="text-[0.8rem] text-text-secondary m-0">Permanently delete all students, attendance records, and restore defaults.</p></div>
              <button className="inline-flex items-center justify-center gap-2 px-5 py-[0.55rem] border-none rounded-[6px] bg-gradient-to-br from-danger to-danger-dark text-white font-semibold cursor-pointer transition-all duration-200 hover:translate-y-[-2px] hover:shadow-[0_6px_20px_rgba(239,68,68,0.35)] disabled:opacity-55" onClick={handleReset} disabled={resetting}>{resetting ? 'Resetting...' : 'Reset Data'}</button>
            </div>
          </div>
        </Section>
      </div>
    </div>
  );
}
