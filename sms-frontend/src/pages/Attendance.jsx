import { useState, useEffect } from 'react';
import { getClasses, getAttendanceByClassAndDate, markAttendance, deleteAttendance } from '../data/db';

export default function Attendance() {
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [attendanceData, setAttendanceData] = useState([]);
  const [saved, setSaved] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => { (async () => setClasses(await getClasses()))(); }, []);

  const loadAttendance = async () => { if (!selectedClass || !date) return; setSaved(false); setAttendanceData(await getAttendanceByClassAndDate(selectedClass, date)); };
  useEffect(() => { loadAttendance(); }, [selectedClass, date]);

  const setStatus = (studentId, status) => setAttendanceData(prev => prev.map(s => s.id === studentId ? { ...s, attendanceStatus: status } : s));

  const handleSave = async () => {
    setSubmitting(true);
    await markAttendance(attendanceData.map(s => ({ studentId: s.id, studentName: s.name, class: selectedClass, date, status: s.attendanceStatus || 'Absent' })));
    setSubmitting(false); setSaved(true); setTimeout(() => setSaved(false), 3000);
  };

  const presentCount = attendanceData.filter(s => s.attendanceStatus === 'Present').length;
  const absentCount = attendanceData.filter(s => s.attendanceStatus === 'Absent').length;
  const lateCount = attendanceData.filter(s => s.attendanceStatus === 'Late').length;
  const unmarkedCount = attendanceData.filter(s => !s.attendanceStatus).length;

  const handleClearAttendance = async (studentId, attendanceId) => {
    if (!attendanceId) return;
    await deleteAttendance(attendanceId);
    await loadAttendance();
  };

  const btnClass = (status, current) =>
    `inline-flex items-center gap-2 px-3 py-[0.3rem] text-[0.8rem] rounded-[6px] font-semibold cursor-pointer transition-all duration-200 ${
      current === status
        ? status === 'Present' ? 'bg-success text-white border-success shadow-[0_2px_8px_rgba(16,185,129,0.3)]' :
          status === 'Absent' ? 'bg-danger text-white border-danger shadow-[0_2px_8px_rgba(239,68,68,0.3)]' :
          'bg-warning text-white border-warning shadow-[0_2px_8px_rgba(245,158,11,0.3)]'
        : 'bg-transparent border border-border text-' + (status === 'Present' ? 'success' : status === 'Absent' ? 'danger' : 'warning')
    }`;

  return (
    <div>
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

      {selectedClass && date && attendanceData.length > 0 && (
        <>
          <div className="flex gap-4 mb-4 flex-wrap">
            <span className="px-4 py-2 rounded-[6px] font-semibold text-[0.85rem] bg-success-bg text-emerald-800">Present: {presentCount}</span>
            <span className="px-4 py-2 rounded-[6px] font-semibold text-[0.85rem] bg-danger-bg text-red-800">Absent: {absentCount}</span>
            <span className="px-4 py-2 rounded-[6px] font-semibold text-[0.85rem] bg-warning-bg text-amber-800">Late: {lateCount}</span>
            <span className="px-4 py-2 rounded-[6px] font-semibold text-[0.85rem] bg-muted text-text-secondary">Unmarked: {unmarkedCount}</span>
          </div>

          <div className="bg-card rounded-[14px] shadow-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr>
                    <th className="text-left px-5 py-[0.9rem] text-[0.72rem] font-bold uppercase tracking-wider text-text-secondary bg-table-header border-b-2 border-border">Student ID</th>
                    <th className="text-left px-5 py-[0.9rem] text-[0.72rem] font-bold uppercase tracking-wider text-text-secondary bg-table-header border-b-2 border-border">Name</th>
                    <th className="text-left px-5 py-[0.9rem] text-[0.72rem] font-bold uppercase tracking-wider text-text-secondary bg-table-header border-b-2 border-border">Gender</th>
                    <th className="text-left px-5 py-[0.9rem] text-[0.72rem] font-bold uppercase tracking-wider text-text-secondary bg-table-header border-b-2 border-border">Status</th>
                    <th className="text-left px-5 py-[0.9rem] text-[0.72rem] font-bold uppercase tracking-wider text-text-secondary bg-table-header border-b-2 border-border">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {attendanceData.map(s => (
                    <tr key={s.id} className={`transition-colors duration-150 odd:bg-table-row ${s.attendanceStatus === 'Present' ? 'bg-emerald-50/40' : s.attendanceStatus === 'Absent' ? 'bg-red-50/40' : s.attendanceStatus === 'Late' ? 'bg-amber-50/40' : ''}`}>
                      <td className="px-5 py-[0.85rem] border-b border-border-light"><span className="inline-block px-[0.3rem] py-[0.15rem] rounded-full text-[0.72rem] font-semibold uppercase tracking-wider bg-primary-bg text-primary">{s.id}</span></td>
                      <td className="px-5 py-[0.85rem] border-b border-border-light"><strong>{s.name}</strong></td>
                      <td className="px-5 py-[0.85rem] border-b border-border-light">{s.gender}</td>
                      <td className="px-5 py-[0.85rem] border-b border-border-light">
                        {s.attendanceStatus
                          ? <span className={`inline-block px-[0.3rem] py-[0.15rem] rounded-full text-[0.72rem] font-semibold uppercase tracking-wider ${s.attendanceStatus === 'Present' ? 'bg-success-bg text-emerald-800' : s.attendanceStatus === 'Late' ? 'bg-warning-bg text-amber-800' : 'bg-danger-bg text-red-800'}`}>{s.attendanceStatus}</span>
                          : <span className="inline-block px-[0.3rem] py-[0.15rem] rounded-full text-[0.72rem] font-semibold uppercase tracking-wider bg-muted text-text-secondary">Not Marked</span>}
                      </td>
                      <td className="px-5 py-[0.85rem] border-b border-border-light">
                        <div className="flex gap-1.5 flex-wrap">
                          <button className={btnClass('Present', s.attendanceStatus)} onClick={() => setStatus(s.id, 'Present')}>Present</button>
                          <button className={btnClass('Absent', s.attendanceStatus)} onClick={() => setStatus(s.id, 'Absent')}>Absent</button>
                          <button className={btnClass('Late', s.attendanceStatus)} onClick={() => setStatus(s.id, 'Late')}>Late</button>
                          {s.attendanceStatus && (
                            <button className="inline-flex items-center gap-2 px-3 py-[0.3rem] text-[0.8rem] rounded-[6px] font-semibold cursor-pointer transition-all duration-200 bg-transparent border border-border text-text-secondary hover:border-danger hover:text-danger hover:bg-danger-bg" onClick={() => handleClearAttendance(s.id, s.attendanceId)}>Clear</button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex items-center gap-4 py-4">
            {saved && <div className="flex items-center gap-2 px-4 py-3 rounded-[6px] text-sm font-medium bg-success-bg text-emerald-800 border border-emerald-200">Attendance saved successfully!</div>}
            <button className="form-btn-primary w-auto px-9 py-[0.85rem] text-[1rem] font-bold hover:shadow-[0_8px_25px_rgba(79,70,229,0.4)] disabled:opacity-55 disabled:cursor-not-allowed" onClick={handleSave} disabled={submitting}>{submitting ? 'Saving...' : 'Save Attendance'}</button>
          </div>
        </>
      )}

      {selectedClass && attendanceData.length === 0 && (
        <div className="bg-card rounded-[14px] shadow-card"><div className="text-center py-12 text-text-secondary text-[0.95rem]">No students found in this class.</div></div>
      )}
    </div>
  );
}
