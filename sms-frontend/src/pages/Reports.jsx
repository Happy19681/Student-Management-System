import { useState, useEffect } from 'react';
import { getClasses, getAttendanceReport, getAllAttendance } from '../data/db';

export default function Reports() {
  const [classes, setClasses] = useState([]);
  const [classFilter, setClassFilter] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [report, setReport] = useState([]);
  const [allAttendance, setAllAttendance] = useState([]);
  const [view, setView] = useState('summary');

  useEffect(() => { (async () => { setClasses(await getClasses()); setAllAttendance(await getAllAttendance()); })(); }, []);
  useEffect(() => { (async () => { setReport(await getAttendanceReport(classFilter, dateFrom, dateTo)); })(); }, [classFilter, dateFrom, dateTo]);

  const totalRecords = allAttendance.length;
  const presentCount = allAttendance.filter(a => a.status === 'Present').length;
  const absentCount = allAttendance.filter(a => a.status === 'Absent').length;
  const lateCount = allAttendance.filter(a => a.status === 'Late').length;
  const permissionCount = allAttendance.filter(a => a.status === 'On Permission').length;
  const effectivePresent = presentCount + permissionCount;
  const rP = totalRecords ? (effectivePresent / totalRecords) * 100 : 0;
  const rL = totalRecords ? (lateCount / totalRecords) * 100 : 0;
  const rA = totalRecords ? (absentCount / totalRecords) * 100 : 0;
  const overallPresentPercent = totalRecords ? ((presentCount + permissionCount) / totalRecords * 100).toFixed(1) : 0;

  const exportCSV = () => {
    const headers = 'Student ID,Student Name,Class,Present,Absent,Late,On Permission,Total,Attendance %\n';
    const rows = report.map(r => `${r.studentId},${r.studentName},${r.class},${r.present},${r.absent},${r.late},${r.onPermission},${r.total},${r.total ? (((r.present + r.onPermission) / r.total) * 100).toFixed(1) : 0}%`).join('\n');
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `attendance-report-${new Date().toISOString().split('T')[0]}.csv`;
    a.click(); URL.revokeObjectURL(url);
  };

  const btnClass = (isActive) => `inline-flex items-center gap-2 px-4 py-[0.4rem] text-[0.85rem] font-semibold cursor-pointer transition-all duration-200 ${isActive ? 'bg-gradient-to-br from-primary to-primary-dark text-white shadow-[0_2px_8px_rgba(79,70,229,0.25)]' : 'bg-transparent border border-border text-text hover:border-primary hover:text-primary'} ${!isActive ? 'rounded-[6px]' : ''}`;

  return (
    <div>
      <div className="flex items-center justify-between gap-4 mb-6 flex-wrap">
        <div className="flex gap-3 items-center flex-wrap">
          <select value={classFilter} onChange={e => setClassFilter(e.target.value)} className="form-input w-[180px] max-md:w-full cursor-pointer"><option value="">All Classes</option>{classes.map(c => <option key={c}>{c}</option>)}</select>
          <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} className="form-input" placeholder="From" />
          <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} className="form-input" placeholder="To" />
        </div>
        <div className="flex gap-3 items-center flex-wrap">
          <div className="flex gap-0">
            <button className={`${btnClass(view === 'summary')} rounded-l-[6px] rounded-r-none ${view === 'summary' ? 'rounded-r-none' : ''} ${view !== 'summary' ? 'rounded-l-[6px]' : ''}`} onClick={() => setView('summary')}>Summary</button>
            <button className={`${btnClass(view === 'details')} rounded-l-none rounded-r-[6px] ${view === 'details' ? 'rounded-l-none' : ''} ${view !== 'details' ? 'rounded-r-[6px]' : ''} ${view !== 'summary' && view !== 'details' ? 'rounded-[6px]' : ''}`} onClick={() => setView('details')}>Details</button>
          </div>
          <button className="form-btn-primary w-auto" onClick={exportCSV}>Export CSV</button>
        </div>
      </div>

      {view === 'summary' && (
        <>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-5 mb-6">
            <div className="bg-card rounded-[14px] px-6 py-5 shadow-card flex items-center gap-4 relative overflow-hidden"><div className="stat-card-border" style={{ background: 'var(--color-primary)'}}></div><span className="text-[2rem]">📊</span><div><div className="text-[1.75rem] font-extrabold leading-tight text-text">{totalRecords}</div><div className="text-[0.8rem] text-text-secondary font-medium">Total Records</div></div></div>
            <div className="bg-card rounded-[14px] px-6 py-5 shadow-card flex items-center gap-4 relative overflow-hidden"><div className="stat-card-border" style={{ background: 'var(--color-success)'}}></div><span className="text-[2rem]">✅</span><div><div className="text-[1.75rem] font-extrabold leading-tight text-text">{presentCount + permissionCount}</div><div className="text-[0.8rem] text-text-secondary font-medium">Present (with Permission)</div></div><div className="absolute top-3 right-4 text-[0.72rem] text-text-secondary font-semibold">{overallPresentPercent}%</div></div>
            <div className="bg-card rounded-[14px] px-6 py-5 shadow-card flex items-center gap-4 relative overflow-hidden"><div className="stat-card-border" style={{ background: 'var(--color-warning)'}}></div><span className="text-[2rem]">⏰</span><div><div className="text-[1.75rem] font-extrabold leading-tight text-text">{lateCount}</div><div className="text-[0.8rem] text-text-secondary font-medium">Late</div></div><div className="absolute top-3 right-4 text-[0.72rem] text-text-secondary font-semibold">{totalRecords ? ((lateCount / totalRecords) * 100).toFixed(1) : 0}%</div></div>
            <div className="bg-card rounded-[14px] px-6 py-5 shadow-card flex items-center gap-4 relative overflow-hidden"><div className="stat-card-border" style={{ background: 'var(--color-danger)'}}></div><span className="text-[2rem]">❌</span><div><div className="text-[1.75rem] font-extrabold leading-tight text-text">{absentCount}</div><div className="text-[0.8rem] text-text-secondary font-medium">Absent</div></div><div className="absolute top-3 right-4 text-[0.72rem] text-text-secondary font-semibold">{totalRecords ? ((absentCount / totalRecords) * 100).toFixed(1) : 0}%</div></div>
          </div>

          <div className="bg-card rounded-[14px] shadow-card overflow-hidden mb-6">
            <div className="px-6 py-[1.125rem] border-b border-border"><h3 className="text-[0.95rem] font-bold text-text">Overall Attendance Distribution</h3></div>
            <div className="relative h-8 mx-6 my-3 rounded-xl overflow-hidden bg-muted">
              <div className="absolute inset-0" style={{
                background: totalRecords ? (() => {
                  const s = [];
                  if (effectivePresent > 0) s.push(`#10B981 0%`, `#059669 ${Math.max(0, rP - 1.5)}%`);
                  if (lateCount > 0) {
                    s.push(`#F59E0B ${effectivePresent > 0 ? Math.min(100, rP + 1.5) : 0}%`);
                    s.push(`#D97706 ${Math.max(0, rP + rL - 1.5)}%`);
                  }
                  if (absentCount > 0) {
                    s.push(`#EF4444 ${effectivePresent + lateCount > 0 ? Math.min(100, rP + rL + 1.5) : 0}%`);
                    s.push(`#DC2626 100%`);
                  }
                  return `linear-gradient(to right, ${s.join(', ')})`;
                })() : 'none'
              }}></div>
              {effectivePresent > 0 && (
                <span className="absolute inset-y-0 flex items-center font-bold text-[0.82rem] text-white px-3 z-[1]" style={{ left: 0, width: `${rP}%` }}>
                  Present {effectivePresent}
                </span>
              )}
              {lateCount > 0 && (
                <span className="absolute inset-y-0 flex items-center justify-center font-bold text-[0.82rem] text-white px-3 z-[1]" style={{ left: `${rP}%`, width: `${rL}%` }}>
                  Late {lateCount}
                </span>
              )}
              {absentCount > 0 && (
                <span className="absolute inset-y-0 flex items-center justify-center font-bold text-[0.82rem] text-white px-3 z-[1]" style={{ left: `${rP + rL}%`, width: `${rA}%` }}>
                  Absent {absentCount}
                </span>
              )}
            </div>
          </div>

          {report.length > 0 && (
            <div className="bg-card rounded-[14px] shadow-card overflow-hidden">
              <div className="px-6 py-[1.125rem] border-b border-border"><h3 className="text-[0.95rem] font-bold text-text">Per-Student Attendance Summary</h3></div>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead><tr>{['Student ID','Name','Class','Present','Absent','Late','On Permission','Total','% Attendance'].map(h => <th key={h} className="text-left px-5 py-[0.9rem] text-[0.72rem] font-bold uppercase tracking-wider text-text-secondary bg-table-header border-b-2 border-border">{h}</th>)}</tr></thead>
                  <tbody>{report.map(r => { const pct = r.total ? (((r.present + r.onPermission) / r.total) * 100).toFixed(1) : 0; return (
                    <tr key={r.studentId} className="transition-colors duration-150 hover:bg-hover odd:bg-table-row">
                      <td className="px-5 py-[0.85rem] border-b border-border-light"><span className="inline-block px-[0.3rem] py-[0.15rem] rounded-full text-[0.72rem] font-semibold uppercase tracking-wider bg-primary-bg text-primary">{r.studentId}</span></td>
                      <td className="px-5 py-[0.85rem] border-b border-border-light"><strong>{r.studentName}</strong></td>
                      <td className="px-5 py-[0.85rem] border-b border-border-light">{r.class}</td>
                      <td className="px-5 py-[0.85rem] border-b border-border-light"><span className="inline-block px-[0.3rem] py-[0.15rem] rounded-full text-[0.72rem] font-semibold uppercase tracking-wider bg-success-bg text-emerald-800">{r.present}</span></td>
                      <td className="px-5 py-[0.85rem] border-b border-border-light"><span className="inline-block px-[0.3rem] py-[0.15rem] rounded-full text-[0.72rem] font-semibold uppercase tracking-wider bg-danger-bg text-red-800">{r.absent}</span></td>
                      <td className="px-5 py-[0.85rem] border-b border-border-light"><span className="inline-block px-[0.3rem] py-[0.15rem] rounded-full text-[0.72rem] font-semibold uppercase tracking-wider bg-warning-bg text-amber-800">{r.late}</span></td>
                      <td className="px-5 py-[0.85rem] border-b border-border-light"><span className="inline-block px-[0.3rem] py-[0.15rem] rounded-full text-[0.72rem] font-semibold uppercase tracking-wider bg-purple-100 text-purple-800">{r.onPermission}</span></td>
                      <td className="px-5 py-[0.85rem] border-b border-border-light">{r.total}</td>
                      <td className="px-5 py-[0.85rem] border-b border-border-light"><div className="flex items-center gap-2 min-w-[120px]"><div className="h-[7px] bg-gradient-to-r from-success to-primary rounded-full transition-all duration-700" style={{ width: `${Math.min(pct, 100)}%`, minWidth: '4px' }}></div><span className="text-[0.8rem] font-semibold min-w-[38px]">{pct}%</span></div></td>
                    </tr> )})}</tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}

      {view === 'details' && (
        <div className="bg-card rounded-[14px] shadow-card overflow-hidden">
          <div className="px-6 py-[1.125rem] border-b border-border"><h3 className="text-[0.95rem] font-bold text-text">All Attendance Records</h3></div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead><tr>{['Record ID','Student Name','Class','Date','Status'].map(h => <th key={h} className="text-left px-5 py-[0.9rem] text-[0.72rem] font-bold uppercase tracking-wider text-text-secondary bg-table-header border-b-2 border-border">{h}</th>)}</tr></thead>
              <tbody>
                {allAttendance.length === 0 && <tr><td colSpan="5" className="text-center py-12 text-text-secondary">No attendance records found</td></tr>}
                {[...allAttendance].reverse().map(a => (
                  <tr key={a.id} className="transition-colors duration-150 hover:bg-hover odd:bg-table-row">
                    <td className="px-5 py-[0.85rem] border-b border-border-light"><span className="inline-block px-[0.3rem] py-[0.15rem] rounded-full text-[0.72rem] font-semibold uppercase tracking-wider bg-primary-bg text-primary">{a.id}</span></td>
                    <td className="px-5 py-[0.85rem] border-b border-border-light"><strong>{a.studentName}</strong></td>
                    <td className="px-5 py-[0.85rem] border-b border-border-light">{a.class}</td>
                    <td className="px-5 py-[0.85rem] border-b border-border-light">{a.date}</td>
                    <td className="px-5 py-[0.85rem] border-b border-border-light">
                      <span className={`inline-block px-[0.3rem] py-[0.15rem] rounded-full text-[0.72rem] font-semibold uppercase tracking-wider ${
                        a.status === 'Present' ? 'bg-success-bg text-emerald-800' : a.status === 'Late' ? 'bg-warning-bg text-amber-800' : a.status === 'On Permission' ? 'bg-info-bg text-blue-800' : 'bg-danger-bg text-red-800'
                      }`}>{a.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
