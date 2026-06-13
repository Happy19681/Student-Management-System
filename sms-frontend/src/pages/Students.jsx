import { useState, useEffect } from 'react';
import { getStudents, addStudent, updateStudent, deleteStudent, getClasses } from '../data/db';
import Modal from '../components/Modal';

const emptyForm = { name: '', gender: 'Male', dob: '', class: 'Grade 4', parentPhone: '', address: '' };

export default function Students() {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState('');
  const [classFilter, setClassFilter] = useState('');
  const [classes, setClasses] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const load = async () => { setStudents(await getStudents()); setClasses(await getClasses()); };
  useEffect(() => { load(); }, []);

  const filtered = students.filter(s => {
    const m = !search || s.name.toLowerCase().includes(search.toLowerCase()) || s.id.toLowerCase().includes(search.toLowerCase());
    const c = !classFilter || s.class === classFilter;
    return m && c;
  });

  const openAdd = () => { setEditingId(null); setForm(emptyForm); setModalOpen(true); };
  const openEdit = (s) => { setEditingId(s.id); setForm({ name: s.name, gender: s.gender, dob: s.dob, class: s.class, parentPhone: s.parentPhone, address: s.address }); setModalOpen(true); };
  const handleSave = async (e) => { e.preventDefault(); editingId ? await updateStudent(editingId, form) : await addStudent(form); setModalOpen(false); await load(); };
  const handleDelete = async (id) => { await deleteStudent(id); setConfirmDelete(null); await load(); };
  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  return (
    <div>
      <div className="flex items-center justify-between gap-4 mb-6 flex-wrap">
        <div className="flex gap-3 items-center flex-wrap">
          <input type="text" placeholder="Search by name or ID..." value={search} onChange={e => setSearch(e.target.value)} className="form-input w-[240px] max-md:w-full text-[0.92rem]" />
          <select value={classFilter} onChange={e => setClassFilter(e.target.value)} className="form-input w-[180px] max-md:w-full cursor-pointer">
            <option value="">All Classes</option>
            {classes.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <button className="inline-flex items-center gap-2 px-5 py-[0.55rem] border-none rounded-[6px] bg-gradient-to-br from-primary to-primary-dark text-white font-semibold cursor-pointer transition-all duration-200 shadow-[0_2px_8px_rgba(79,70,229,0.25)] hover:translate-y-[-2px] hover:shadow-[0_6px_20px_rgba(79,70,229,0.35)]" onClick={openAdd}>+ Register New Student</button>
      </div>

      <div className="bg-card rounded-[14px] shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr>
                {['Student ID','Name','Gender','Class','Parent Phone','Status','Registered','Actions'].map(h => (
                  <th key={h} className="text-left px-5 py-[0.9rem] text-[0.72rem] font-bold uppercase tracking-wider text-text-secondary bg-table-header border-b-2 border-border sticky top-0">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && <tr><td colSpan="8" className="text-center py-12 text-text-secondary text-[0.95rem]">No students found</td></tr>}
              {filtered.map(s => (
                <tr key={s.id} className="transition-colors duration-150 hover:bg-hover odd:bg-table-row odd:hover:bg-hover">
                  <td className="px-5 py-[0.85rem] border-b border-border-light text-[0.92rem]"><span className="inline-block px-[0.3rem] py-[0.15rem] rounded-full text-[0.72rem] font-semibold uppercase tracking-wider bg-primary-bg text-primary">{s.id}</span></td>
                  <td className="px-5 py-[0.85rem] border-b border-border-light text-[0.92rem]"><strong>{s.name}</strong></td>
                  <td className="px-5 py-[0.85rem] border-b border-border-light text-[0.92rem]">{s.gender}</td>
                  <td className="px-5 py-[0.85rem] border-b border-border-light text-[0.92rem]">{s.class}</td>
                  <td className="px-5 py-[0.85rem] border-b border-border-light text-[0.92rem]">{s.parentPhone}</td>
                  <td className="px-5 py-[0.85rem] border-b border-border-light text-[0.92rem]"><span className={`inline-block px-[0.3rem] py-[0.15rem] rounded-full text-[0.72rem] font-semibold uppercase tracking-wider ${s.status === 'Active' ? 'bg-success-bg text-emerald-800' : 'bg-muted text-text-secondary'}`}>{s.status}</span></td>
                  <td className="px-5 py-[0.85rem] border-b border-border-light text-[0.92rem]">{s.registrationDate}</td>
                  <td className="px-5 py-[0.85rem] border-b border-border-light text-[0.92rem]"><div className="flex gap-1.5"><button className="inline-flex items-center gap-2 px-[0.85rem] py-[0.3rem] text-[0.8rem] bg-transparent border border-border rounded-[6px] font-semibold cursor-pointer transition-all duration-200 text-text hover:border-primary hover:text-primary" onClick={() => openEdit(s)}>Edit</button><button className="inline-flex items-center gap-2 px-[0.85rem] py-[0.3rem] text-[0.8rem] bg-transparent border border-border rounded-[6px] font-semibold cursor-pointer transition-all duration-200 text-danger hover:border-danger hover:bg-danger-bg" onClick={() => setConfirmDelete(s.id)}>Delete</button></div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editingId ? 'Edit Student' : 'Register New Student'}>
        <form onSubmit={handleSave} className="flex flex-col gap-1">
          <div className="grid grid-cols-2 gap-4 max-md:grid-cols-1">
            <div className="mb-4"><label className="form-label">Full Name</label><input name="name" value={form.name} onChange={handleChange} required className="form-input w-full" /></div>
            <div className="mb-4"><label className="form-label">Gender</label><select name="gender" value={form.gender} onChange={handleChange} className="form-input w-full cursor-pointer"><option>Male</option><option>Female</option></select></div>
          </div>
          <div className="grid grid-cols-2 gap-4 max-md:grid-cols-1">
            <div className="mb-4"><label className="form-label">Date of Birth</label><input type="date" name="dob" value={form.dob} onChange={handleChange} required className="form-input w-full" /></div>
            <div className="mb-4"><label className="form-label">Class</label><select name="class" value={form.class} onChange={handleChange} className="form-input w-full cursor-pointer"><option>Grade 4</option><option>Grade 5</option><option>Grade 6</option><option>Grade 7</option></select></div>
          </div>
          <div className="mb-4"><label className="form-label">Parent Phone</label><input name="parentPhone" value={form.parentPhone} onChange={handleChange} required className="form-input w-full" /></div>
          <div className="mb-4"><label className="form-label">Address</label><textarea name="address" value={form.address} onChange={handleChange} required rows="2" className="form-input w-full resize-y"></textarea></div>
          <button type="submit" className="form-btn-primary">{editingId ? 'Update Student' : 'Register Student'}</button>
        </form>
      </Modal>

      <Modal isOpen={!!confirmDelete} onClose={() => setConfirmDelete(null)} title="Confirm Delete">
        <p className="text-text-secondary">Are you sure you want to delete this student? This action cannot be undone.</p>
        <div className="flex gap-3 justify-end mt-4"><button className="inline-flex items-center gap-2 px-5 py-[0.55rem] border border-border rounded-[6px] bg-transparent text-text font-semibold cursor-pointer transition-all duration-200 hover:border-primary hover:text-primary" onClick={() => setConfirmDelete(null)}>Cancel</button><button className="inline-flex items-center gap-2 px-5 py-[0.55rem] border-none rounded-[6px] bg-gradient-to-br from-danger to-danger-dark text-white font-semibold cursor-pointer transition-all duration-200 hover:shadow-[0_4px_12px_rgba(239,68,68,0.35)]" onClick={() => handleDelete(confirmDelete)}>Delete</button></div>
      </Modal>
    </div>
  );
}
