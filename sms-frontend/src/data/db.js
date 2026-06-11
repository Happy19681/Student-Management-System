const DB_KEY = 'sms_db';

const seedData = {
  users: [
    { id: 1, username: 'admin', password: 'admin123', role: 'admin', name: 'Dean of Studies', avatar: '' }
  ],
  students: [
    { id: 'STU001', name: 'Emma Johnson', gender: 'Female', dob: '2012-04-15', class: 'Grade 5', parentPhone: '+1-555-0101', address: '123 Oak Street, Springfield', registrationDate: '2024-09-01', status: 'Active' },
    { id: 'STU002', name: 'Liam Smith', gender: 'Male', dob: '2011-07-22', class: 'Grade 6', parentPhone: '+1-555-0102', address: '456 Maple Avenue, Springfield', registrationDate: '2024-09-01', status: 'Active' },
    { id: 'STU003', name: 'Sophia Williams', gender: 'Female', dob: '2013-01-10', class: 'Grade 4', parentPhone: '+1-555-0103', address: '789 Pine Road, Springfield', registrationDate: '2024-09-01', status: 'Active' },
    { id: 'STU004', name: 'Noah Brown', gender: 'Male', dob: '2012-11-05', class: 'Grade 5', parentPhone: '+1-555-0104', address: '321 Elm Street, Springfield', registrationDate: '2024-09-01', status: 'Active' },
    { id: 'STU005', name: 'Olivia Davis', gender: 'Female', dob: '2011-03-18', class: 'Grade 6', parentPhone: '+1-555-0105', address: '654 Maple Avenue, Springfield', registrationDate: '2024-09-01', status: 'Active' },
    { id: 'STU006', name: 'James Miller', gender: 'Male', dob: '2013-09-30', class: 'Grade 4', parentPhone: '+1-555-0106', address: '987 Cedar Court, Springfield', registrationDate: '2024-09-01', status: 'Active' },
    { id: 'STU007', name: 'Ava Wilson', gender: 'Female', dob: '2012-06-14', class: 'Grade 5', parentPhone: '+1-555-0107', address: '147 Walnut Drive, Springfield', registrationDate: '2024-09-01', status: 'Active' },
    { id: 'STU008', name: 'Ethan Moore', gender: 'Male', dob: '2010-12-25', class: 'Grade 7', parentPhone: '+1-555-0108', address: '258 Spruce Way, Springfield', registrationDate: '2024-09-01', status: 'Active' },
    { id: 'STU009', name: 'Isabella Taylor', gender: 'Female', dob: '2011-08-08', class: 'Grade 6', parentPhone: '+1-555-0109', address: '369 Ash Boulevard, Springfield', registrationDate: '2024-09-01', status: 'Active' },
    { id: 'STU010', name: 'Mason Anderson', gender: 'Male', dob: '2013-05-20', class: 'Grade 4', parentPhone: '+1-555-0110', address: '582 Poplar Circle, Springfield', registrationDate: '2024-09-01', status: 'Active' },
  ],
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

export function getUsers() {
  return loadDB().users;
}

export function authenticate(username, password) {
  const users = getUsers();
  return users.find(u => u.username === username && u.password === password) || null;
}

export function getStudents() {
  return loadDB().students;
}

export function addStudent(student) {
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

export function updateStudent(id, updates) {
  const db = loadDB();
  const idx = db.students.findIndex(s => s.id === id);
  if (idx === -1) return null;
  db.students[idx] = { ...db.students[idx], ...updates };
  saveDB(db);
  return db.students[idx];
}

export function deleteStudent(id) {
  const db = loadDB();
  db.students = db.students.filter(s => s.id !== id);
  saveDB(db);
}

export function getClasses() {
  const db = loadDB();
  const classes = [...new Set(db.students.map(s => s.class))];
  return classes.sort();
}

export function getAttendanceByClassAndDate(className, date) {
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

export function markAttendance(records) {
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
}

export function getAttendanceByDate(date) {
  const db = loadDB();
  return db.attendance.filter(a => a.date === date);
}

export function getAllAttendance() {
  return loadDB().attendance;
}

export function getStudentsNeedingPermissionCheck(date, className) {
  const db = loadDB();
  const records = db.attendance.filter(a => a.date === date && a.class === className);
  return records.filter(r => r.status === 'Absent');
}

export function updateAttendanceStatus(attendanceId, newStatus) {
  const db = loadDB();
  const idx = db.attendance.findIndex(a => a.id === attendanceId);
  if (idx === -1) return false;
  db.attendance[idx].status = newStatus;
  saveDB(db);
  return true;
}

export function getDashboardStats() {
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

export function getSchoolSettings() {
  return loadDB().schoolSettings || seedData.schoolSettings;
}

export function updateSchoolSettings(settings) {
  const db = loadDB();
  db.schoolSettings = { ...db.schoolSettings, ...settings };
  saveDB(db);
  return db.schoolSettings;
}

export function updateUserProfile(userId, updates) {
  const db = loadDB();
  const idx = db.users.findIndex(u => u.id === userId);
  if (idx === -1) return null;
  db.users[idx] = { ...db.users[idx], ...updates };
  saveDB(db);
  return db.users[idx];
}

export function changePassword(userId, currentPassword, newPassword) {
  const db = loadDB();
  const user = db.users.find(u => u.id === userId);
  if (!user) return { success: false, message: 'User not found' };
  if (user.password !== currentPassword) return { success: false, message: 'Current password is incorrect' };
  user.password = newPassword;
  saveDB(db);
  return { success: true, message: 'Password changed successfully' };
}

export function exportAllData() {
  return loadDB();
}

export function resetAllData() {
  const fresh = JSON.parse(JSON.stringify(seedData));
  saveDB(fresh);
  return fresh;
}

export function getAttendanceReport(classFilter, dateFrom, dateTo) {
  let records = getAllAttendance();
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
