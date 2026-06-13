import { api, setToken } from '../services/api';

const DB_KEY = 'sms_db';

const seedData = {
  users: [
    { id: 1, username: 'admin', password: 'admin123', role: 'admin', name: 'Dean of Studies', avatar: '' }
  ],
  students: [],
  attendance: [],
  attendanceIdCounter: 1,
  schoolSettings: {
    schoolName: 'Springfield Elementary School',
    address: '100 Education Lane, Springfield',
    phone: '+1-555-0000',
    email: 'admin@springfield.edu',
    dateFormat: 'YYYY-MM-DD',
    academicYear: '2025-2026'
  }
};

function loadDB() {
  const raw = localStorage.getItem(DB_KEY);
  if (!raw) {
    saveDB(seedData);
    return JSON.parse(JSON.stringify(seedData));
  }
  return JSON.parse(raw);
}

function saveDB(data) {
  localStorage.setItem(DB_KEY, JSON.stringify(data));
}

export function authenticate(username, password) {
  return api.post('/auth/login', { username, password })
    .then((res) => {
      setToken(res.token);
      localStorage.setItem('sms_user', JSON.stringify({
        id: res.user.id,
        username: res.user.username,
        role: res.user.role,
        name: res.user.name,
        avatar: res.user.avatar || ''
      }));
      return { success: true, user: res.user };
    })
    .catch((err) => ({ success: false, message: err.data?.message || err.message }));
}

export async function getStudents() {
  try {
    const res = await api.get('/students');
    return res.data;
  } catch {
    return loadDB().students;
  }
}

export async function addStudent(student) {
  try {
    const res = await api.post('/students', student);
    return res.data;
  } catch (err) {
    const db = loadDB();
    const maxId = db.students.reduce((max, s) => {
      const num = parseInt(s.id.replace('STU', ''), 10);
      return num > max ? num : max;
    }, 0);
    student.id = `STU${String(maxId + 1).padStart(3, '0')}`;
    student.registrationDate = new Date().toISOString().split('T')[0];
    student.status = 'Active';
    db.students.push(student);
    saveDB(db);
    return student;
  }
}

export async function updateStudent(id, updates) {
  try {
    const res = await api.put(`/students/${id}`, updates);
    return res.data;
  } catch {
    const db = loadDB();
    const idx = db.students.findIndex(s => s.id === id);
    if (idx === -1) return null;
    db.students[idx] = { ...db.students[idx], ...updates };
    saveDB(db);
    return db.students[idx];
  }
}

export async function deleteStudent(id) {
  try {
    await api.del(`/students/${id}`);
  } catch {
    const db = loadDB();
    const idx = db.students.findIndex(s => s.id === id);
    if (idx !== -1) {
      db.students.splice(idx, 1);
      saveDB(db);
    }
  }
}

export async function getClasses() {
  try {
    const students = await getStudents();
    const classes = [...new Set(students.map(s => s.class || s.className))].sort();
    return classes;
  } catch {
    const db = loadDB();
    return [...new Set(db.students.map(s => s.class))].sort();
  }
}

export async function getAttendanceByClassAndDate(className, date) {
  try {
    const query = new URLSearchParams({ class: className, date }).toString();
    const res = await api.get(`/attendance?${query}`);
    return res.data.map(r => ({
      id: r._id || r.student || r.id,
      studentId: r.studentId,
      name: r.name || `${r.firstName || ''} ${r.lastName || ''}`.trim(),
      gender: r.gender,
      class: r.class || r.className,
      attendanceStatus: r.attendanceStatus || r.status,
      attendanceId: r.id || r._id
    }));
  } catch {
    const db = loadDB();
    const students = db.students.filter(s => s.class === className);
    const records = db.attendance.filter(a => a.class === className && a.date === date);
    const recordMap = {};
    records.forEach(r => { recordMap[r.studentId] = r; });
    return students.map(s => ({
      ...s,
      attendanceStatus: recordMap[s.id] ? recordMap[s.id].status : null,
      attendanceId: recordMap[s.id] ? recordMap[s.id].id : null
    }));
  }
}

export async function markAttendance(records) {
  try {
    const body = records.map(r => ({
      student: r.studentId,
      status: r.status,
      date: r.date
    }));
    await api.post('/attendance/bulk', { records: body });
    return { success: true };
  } catch {
    const db = loadDB();
    const today = new Date().toISOString().split('T')[0];
    records.forEach(r => {
      const existing = db.attendance.findIndex(a => a.studentId === r.studentId && a.date === r.date);
      if (existing !== -1) {
        db.attendance[existing].status = r.status;
      } else {
        db.attendance.push({
          id: `ATT${String(db.attendanceIdCounter++).padStart(3, '0')}`,
          studentId: r.studentId,
          studentName: r.studentName,
          class: r.class,
          date: r.date,
          status: r.status
        });
      }
    });
    saveDB(db);
    return { success: true };
  }
}

export async function deleteAttendance(id) {
  try {
    await api.del(`/attendance/${id}`);
    return { success: true };
  } catch {
    const db = loadDB();
    db.attendance = db.attendance.filter(a => a.id !== id);
    saveDB(db);
    return { success: true };
  }
}

export async function getAttendanceByDate(date) {
  try {
    const query = new URLSearchParams({ date }).toString();
    const res = await api.get(`/attendance?${query}`);
    return res.data.map(r => ({
      id: r._id || r.id,
      studentId: r.studentId,
      studentName: r.name || `${r.firstName || ''} ${r.lastName || ''}`.trim(),
      class: r.class || r.className,
      date: r.date ? r.date.split?.('T')[0] || r.date : r.date,
      status: r.status || r.attendanceStatus
    }));
  } catch {
    const db = loadDB();
    return db.attendance.filter(a => a.date === date);
  }
}

export async function getAllAttendance() {
  try {
    const res = await api.get('/attendance');
    return res.data.map(r => ({
      id: r._id || r.id,
      studentId: r.studentId,
      studentName: r.name || `${r.firstName || ''} ${r.lastName || ''}`.trim(),
      class: r.class || r.className,
      date: r.date ? r.date.split?.('T')[0] || r.date : r.date,
      status: r.status || r.attendanceStatus
    }));
  } catch {
    return loadDB().attendance;
  }
}

export async function getDashboardStats() {
  try {
    const res = await api.get('/dashboard');
    return res;
  } catch {
    const db = loadDB();
    const totalStudents = db.students.length;
    const activeStudents = db.students.filter(s => s.status === 'Active').length;
    const totalAttendance = db.attendance.length;
    const today = new Date().toISOString().split('T')[0];
    const todayAttendance = db.attendance.filter(a => a.date === today);
    const presentToday = todayAttendance.filter(a => a.status === 'Present' || a.status === 'On Permission').length;
    const absentToday = todayAttendance.filter(a => a.status === 'Absent').length;
    const lateToday = todayAttendance.filter(a => a.status === 'Late').length;
    return { totalStudents, activeStudents, totalAttendance, presentToday, absentToday, lateToday, today };
  }
}

export async function getSchoolSettings() {
  try {
    const res = await api.get('/settings/school');
    return res.data;
  } catch {
    return loadDB().schoolSettings || seedData.schoolSettings;
  }
}

export async function updateSchoolSettings(settings) {
  try {
    const res = await api.put('/settings/school', settings);
    return res.data;
  } catch {
    const db = loadDB();
    db.schoolSettings = { ...db.schoolSettings, ...settings };
    saveDB(db);
    return db.schoolSettings;
  }
}

export async function updateUserProfile(userId, updates) {
  try {
    const res = await api.put('/auth/profile', updates);
    if (res.user) {
      localStorage.setItem('sms_user', JSON.stringify({
        id: res.user.id,
        username: res.user.username,
        role: res.user.role,
        name: res.user.name,
        avatar: res.user.avatar || ''
      }));
    }
    return res.user || res;
  } catch {
    const db = loadDB();
    const idx = db.users.findIndex(u => u.id === userId);
    if (idx === -1) return null;
    db.users[idx] = { ...db.users[idx], ...updates };
    saveDB(db);
    return db.users[idx];
  }
}

export async function changePassword(userId, currentPassword, newPassword) {
  try {
    const res = await api.put('/auth/password', { currentPassword, newPassword });
    return res;
  } catch (err) {
    const db = loadDB();
    const user = db.users.find(u => u.id === userId);
    if (!user) return { success: false, message: 'User not found' };
    if (user.password !== currentPassword) return { success: false, message: 'Current password is incorrect' };
    user.password = newPassword;
    saveDB(db);
    return { success: true, message: 'Password changed successfully' };
  }
}

export async function exportAllData() {
  try {
    const res = await api.get('/settings/export');
    return res.data;
  } catch {
    return loadDB();
  }
}

export async function resetAllData() {
  try {
    await api.post('/settings/reset');
  } catch {
    const fresh = JSON.parse(JSON.stringify(seedData));
    saveDB(fresh);
  }
}

export async function getAttendanceReport(classFilter, dateFrom, dateTo) {
  try {
    let records;
    if (classFilter) {
      const res = await api.get(`/attendance/report/class/${encodeURIComponent(classFilter)}`);
      records = res.data;
    } else {
      const res = await api.get('/attendance');
      records = res.data;
    }
    if (dateFrom) records = records.filter(r => r.date && r.date >= dateFrom);
    if (dateTo) records = records.filter(r => r.date && r.date <= dateTo);

    const report = {};
    records.forEach(r => {
      const sid = r.studentId || r.student;
      const sname = r.name || `${r.firstName || ''} ${r.lastName || ''}`.trim() || 'Unknown';
      const cls = r.class || r.className || '';
      if (!report[sid]) {
        report[sid] = { studentId: sid, studentName: sname, class: cls, present: 0, absent: 0, late: 0, onPermission: 0, total: 0 };
      }
      const status = r.attendanceStatus || r.status;
      if (status === 'Present') report[sid].present++;
      else if (status === 'Absent') report[sid].absent++;
      else if (status === 'Late') report[sid].late++;
      else if (status === 'On Permission') report[sid].onPermission++;
      report[sid].total++;
    });
    return Object.values(report);
  } catch {
    let records = await getAllAttendance();
    if (classFilter) records = records.filter(r => r.class === classFilter);
    if (dateFrom) records = records.filter(r => r.date >= dateFrom);
    if (dateTo) records = records.filter(r => r.date <= dateTo);

    const report = {};
    records.forEach(r => {
      if (!report[r.studentId]) {
        report[r.studentId] = { studentId: r.studentId, studentName: r.studentName, class: r.class, present: 0, absent: 0, late: 0, onPermission: 0, total: 0 };
      }
      if (r.status === 'Present') report[r.studentId].present++;
      else if (r.status === 'Absent') report[r.studentId].absent++;
      else if (r.status === 'Late') report[r.studentId].late++;
      else if (r.status === 'On Permission') report[r.studentId].onPermission++;
      report[r.studentId].total++;
    });
    return Object.values(report);
  }
}

export async function getStudentsNeedingPermissionCheck(className, date) {
  const records = await getAttendanceByClassAndDate(className, date);
  return records.filter(r => r.attendanceStatus === 'Absent');
}

export async function updateAttendanceStatus(attendanceId, newStatus) {
  try {
    await api.put(`/attendance/${attendanceId}`, { status: newStatus });
    return true;
  } catch {
    const db = loadDB();
    const idx = db.attendance.findIndex(a => a.id === attendanceId);
    if (idx === -1) return false;
    db.attendance[idx].status = newStatus;
    saveDB(db);
    return true;
  }
}
