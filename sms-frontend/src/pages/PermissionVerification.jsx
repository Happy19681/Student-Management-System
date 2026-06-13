import { useState, useEffect } from 'react';
import { getClasses, getAttendanceByClassAndDate, updateAttendanceStatus } from '../data/db';

function simulatePermissionAPI(studentId, studentName) {
  return new Promise((resolve) => {
    setTimeout(() => {
      const hasPermission = Math.random() > 0.4;
      resolve({ hasPermission, message: hasPermission ? `Permission verified for ${studentName}` : `No permission record found for ${studentName}` });
    }, 1200 + Math.random() * 800);
  });
}

export default function PermissionVerification() {
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [absentStudents, setAbsentStudents] = useState([]);
  const [checking, setChecking] = useState({});
  const [results, setResults] = useState({});
  const [allChecked, setAllChecked] = useState(false);

  useEffect(() => { (async () => setClasses(await getClasses()))(); }, []);

  const loadAbsentStudents = async () => {
    if (!selectedClass || !date) return;
    setAllChecked(false); setResults({});
    const data = await getAttendanceByClassAndDate(selectedClass, date);
    setAbsentStudents(data.filter(s => s.attendanceStatus === 'Absent'));
  };
  useEffect(() => { loadAbsentStudents(); }, [selectedClass, date]);

  const handleVerify = async (student) => {
    if (checking[student.id]) return;
    setChecking(prev => ({ ...prev, [student.id]: true }));
    const r = await simulatePermissionAPI(student.id, student.name);
    setChecking(prev => ({ ...prev, [student.id]: false }));
    await updateAttendanceStatus(student.attendanceId, r.hasPermission ? 'On Permission' : 'Absent');
    setResults(prev => ({ ...prev, [student.id]: { status: r.hasPermission ? 'On Permission' : 'Absent', message: r.message } }));
  };

  const handleVerifyAll = async () => {
    for (const s of absentStudents) { if (!results[s.id]) await handleVerify(s); }
    setAllChecked(true);
  };

  const verifiedCount = Object.keys(results).length;
  const onPermissionCount = Object.values(results).filter(r => r.status === 'On Permission').length;
  const confirmedAbsentCount = Object.values(results).filter(r => r.status === 'Absent').length;

  return (
    <div>
      <div className="bg-card rounded-[14px] px-6 py-4 shadow-card mb-6"><p className="text-text-secondary text-[0.9rem]">Verify why absent students are missing. The system will check the external Permission/Gate Management API.</p></div>

      <div className="bg-card rounded-[14px] px-6 py-5 shadow-card mb-6">
        <div className="flex gap-6 items-end flex-wrap">
          <div className="mb-0 min-w-[200px]"><label className="form-label">Select Class</label>
            <select value={selectedClass} onChange={e => setSelectedClass(e.target.value)} className="form-input w-full cursor-pointer">
              <option value="">-- Choose a class --</option>
              {classes.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div className="mb-0 min-w-[200px]"><label className="form-label">Date</label>
            <input type="date" value={date} onChange={e => setDate(e.target.value)} className="form-input w-full" />
          </div>
        </div>
      </div>

      {selectedClass && date && (
        <>
          {absentStudents.length === 0 && (
            <div className="bg-card rounded-[14px] shadow-card"><div className="text-center py-12"><span className="text-[3rem]">✅</span><p className="text-text-secondary mt-2">No absent students to verify for this class and date.</p></div></div>
          )}

          {absentStudents.length > 0 && (
            <>
              <div className="flex gap-4 mb-4 flex-wrap">
                <span className="px-4 py-2 rounded-[6px] font-semibold text-[0.85rem] bg-danger-bg text-red-800">Total Absent: {absentStudents.length}</span>
                <span className="px-4 py-2 rounded-[6px] font-semibold text-[0.85rem] bg-purple-100 text-purple-800">On Permission: {onPermissionCount}</span>
                <span className="px-4 py-2 rounded-[6px] font-semibold text-[0.85rem] bg-danger-bg text-red-800">Confirmed Absent: {confirmedAbsentCount}</span>
                <span className="px-4 py-2 rounded-[6px] font-semibold text-[0.85rem] bg-muted text-text-secondary">Pending: {absentStudents.length - verifiedCount}</span>
              </div>

              <div className="bg-card rounded-[14px] shadow-card overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr>
                        {['Student ID','Name','Class','Current Status','API Result','Action'].map(h => (
                          <th key={h} className="text-left px-5 py-[0.9rem] text-[0.72rem] font-bold uppercase tracking-wider text-text-secondary bg-table-header border-b-2 border-border">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {absentStudents.map(s => (
                        <tr key={s.id} className={`transition-colors duration-150 odd:bg-table-row ${results[s.id]?.status === 'On Permission' ? 'bg-purple-50/40' : results[s.id]?.status === 'Absent' ? 'bg-red-50/40' : ''}`}>
                          <td className="px-5 py-[0.85rem] border-b border-border-light"><span className="inline-block px-[0.3rem] py-[0.15rem] rounded-full text-[0.72rem] font-semibold uppercase tracking-wider bg-primary-bg text-primary">{s.id}</span></td>
                          <td className="px-5 py-[0.85rem] border-b border-border-light"><strong>{s.name}</strong></td>
                          <td className="px-5 py-[0.85rem] border-b border-border-light">{s.class}</td>
                          <td className="px-5 py-[0.85rem] border-b border-border-light"><span className="inline-block px-[0.3rem] py-[0.15rem] rounded-full text-[0.72rem] font-semibold uppercase tracking-wider bg-danger-bg text-red-800">Absent</span></td>
                          <td className="px-5 py-[0.85rem] border-b border-border-light">
                            {checking[s.id] && (
                              <div className="flex items-center gap-2 text-primary font-medium text-[0.85rem]">
                                <div className="w-[18px] h-[18px] border-2.5 border-transparent border-t-primary rounded-full animate-spin"></div>
                                <span>Checking API...</span>
                              </div>
                            )}
                            {results[s.id] && !checking[s.id] && (
                              <div className="flex items-start gap-2">
                                <span className="text-[1.2rem]">{results[s.id].status === 'On Permission' ? '✅' : '❌'}</span>
                                <div className="text-[0.85rem] leading-tight">
                                  <strong className={results[s.id].status === 'On Permission' ? 'text-success' : 'text-danger'}>{results[s.id].status}</strong>
                                  <br /><small className="text-text-secondary">{results[s.id].message}</small>
                                </div>
                              </div>
                            )}
                            {!results[s.id] && !checking[s.id] && <span className="inline-block px-[0.3rem] py-[0.15rem] rounded-full text-[0.72rem] font-semibold uppercase tracking-wider bg-muted text-text-secondary">Not Checked</span>}
                          </td>
                          <td className="px-5 py-[0.85rem] border-b border-border-light">
                            {!results[s.id] ? (
                              <button className="inline-flex items-center gap-2 px-3 py-[0.3rem] text-[0.8rem] border-none rounded-[6px] bg-gradient-to-br from-primary to-primary-dark text-white font-semibold cursor-pointer transition-all duration-200 shadow-[0_2px_8px_rgba(79,70,229,0.25)] hover:translate-y-[-1px] hover:shadow-[0_4px_12px_rgba(79,70,229,0.35)] disabled:opacity-55" onClick={() => handleVerify(s)} disabled={checking[s.id]}>{checking[s.id] ? 'Checking...' : 'Verify'}</button>
                            ) : (
                              <span className={`inline-block px-[0.3rem] py-[0.15rem] rounded-full text-[0.72rem] font-semibold uppercase tracking-wider ${results[s.id].status === 'On Permission' ? 'bg-success-bg text-emerald-800' : 'bg-danger-bg text-red-800'}`}>Final: {results[s.id].status}</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="flex items-center gap-4 py-4">
                {allChecked && <div className="flex items-center gap-2 px-4 py-3 rounded-[6px] text-sm font-medium bg-success-bg text-emerald-800 border border-emerald-200">All students checked! {onPermissionCount} student(s) marked as 'On Permission', {confirmedAbsentCount} remain 'Absent'.</div>}
                <button className="form-btn-primary w-auto px-9 py-[0.85rem] text-[1rem] font-bold hover:shadow-[0_8px_25px_rgba(79,70,229,0.4)] disabled:opacity-55 disabled:cursor-not-allowed"
                  onClick={handleVerifyAll} disabled={verifiedCount === absentStudents.length}>
                  {verifiedCount === absentStudents.length ? 'All Verified' : `Verify All (${absentStudents.length - verifiedCount} remaining)`}
                </button>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}
