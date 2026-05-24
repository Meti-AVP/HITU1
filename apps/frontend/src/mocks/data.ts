/**
 * In-memory demo dataset for HITU.
 *
 * This powers the fully client-side "demo mode" deployment (e.g. Vercel) so the
 * platform behaves like the real backend without any server, database, Redis,
 * Ollama or OR-Tools. Data is realistic (Egyptian university context) and is
 * mutated in-memory during a session (create/update/delete persist until reload).
 */

export type Role = 'admin' | 'doctor' | 'assistant' | 'student'

let _seq = 1000
export const uid = (prefix = 'id') => `${prefix}-${(++_seq).toString(36)}-${Date.now().toString(36).slice(-4)}`

export const DAYS = ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday']
export const SLOTS = [
  { start: '08:00', end: '10:00' },
  { start: '10:00', end: '12:00' },
  { start: '12:00', end: '14:00' },
  { start: '14:00', end: '16:00' },
  { start: '16:00', end: '18:00' },
]

const nowISO = () => new Date().toISOString()
const daysFromNow = (d: number) => new Date(Date.now() + d * 86400000).toISOString()

// ── Semesters ──────────────────────────────────────────────────────────────
export const semesters: any[] = [
  { id: 'sem-fall-2025', name: 'Fall 2025', academic_year: '2025/2026', semester_number: 1, status: 'active', start_date: '2025-09-15', end_date: '2026-01-15', is_active: true, created_at: '2025-08-01T09:00:00Z', description: 'First term of the 2025/2026 academic year.' },
  { id: 'sem-spring-2025', name: 'Spring 2025', academic_year: '2024/2025', semester_number: 2, status: 'completed', start_date: '2025-02-10', end_date: '2025-06-10', is_active: false, created_at: '2025-01-05T09:00:00Z', description: 'Second term of the 2024/2025 academic year.' },
  { id: 'sem-fall-2024', name: 'Fall 2024', academic_year: '2024/2025', semester_number: 1, status: 'archived', start_date: '2024-09-15', end_date: '2025-01-15', is_active: false, created_at: '2024-08-01T09:00:00Z', description: 'Archived term.' },
  { id: 'sem-spring-2026', name: 'Spring 2026', academic_year: '2025/2026', semester_number: 2, status: 'upcoming', start_date: '2026-02-10', end_date: '2026-06-10', is_active: false, created_at: '2025-11-20T09:00:00Z', description: 'Upcoming term — planning phase.' },
]
const ACTIVE = 'sem-fall-2025'

// ── Departments ────────────────────────────────────────────────────────────
export const departments: any[] = [
  { id: 'dept-cs', name: 'Computer Science', code: 'CS', description: 'Core computing, algorithms and software systems.', student_count: 1240, head_of_department: 'Dr. Ahmed Hassan', semester_id: ACTIVE, created_at: nowISO() },
  { id: 'dept-se', name: 'Software Engineering', code: 'SE', description: 'Software design, architecture and quality.', student_count: 860, head_of_department: 'Dr. Mona Adel', semester_id: ACTIVE, created_at: nowISO() },
  { id: 'dept-ai', name: 'Artificial Intelligence', code: 'AI', description: 'Machine learning, data science and intelligent systems.', student_count: 540, head_of_department: 'Dr. Khaled Ibrahim', semester_id: ACTIVE, created_at: nowISO() },
  { id: 'dept-it', name: 'Information Technology', code: 'IT', description: 'Networks, infrastructure and IT operations.', student_count: 720, head_of_department: 'Dr. Tarek Saad', semester_id: ACTIVE, created_at: nowISO() },
  { id: 'dept-is', name: 'Information Systems', code: 'IS', description: 'Business systems and data management.', student_count: 610, head_of_department: 'Dr. Nourhan Samir', semester_id: ACTIVE, created_at: nowISO() },
  { id: 'dept-net', name: 'Computer Networks', code: 'NET', description: 'Networking, security and distributed systems.', student_count: 430, head_of_department: 'Dr. Yasser Kamal', semester_id: ACTIVE, created_at: nowISO() },
]

// ── Halls ──────────────────────────────────────────────────────────────────
export const halls: any[] = [
  { id: 'hall-a101', name: 'Alan Turing Hall', code: 'A-101', capacity: 150, hall_type: 'lecture', building: 'A', floor: 1, has_projector: true, has_ac: true, has_computers: false, is_active: true },
  { id: 'hall-b201', name: 'Grace Hopper Hall', code: 'B-201', capacity: 120, hall_type: 'lecture', building: 'B', floor: 2, has_projector: true, has_ac: true, has_computers: false, is_active: true },
  { id: 'hall-c301', name: 'Main Amphitheater', code: 'C-301', capacity: 300, hall_type: 'amphitheater', building: 'C', floor: 3, has_projector: true, has_ac: true, has_computers: false, is_active: true },
  { id: 'hall-d105', name: 'Dijkstra Hall', code: 'D-105', capacity: 90, hall_type: 'lecture', building: 'D', floor: 1, has_projector: true, has_ac: true, has_computers: false, is_active: true },
  { id: 'hall-l101', name: 'Ada Lovelace Lab', code: 'L-101', capacity: 40, hall_type: 'lab', building: 'L', floor: 1, has_projector: true, has_ac: true, has_computers: true, is_active: true },
  { id: 'hall-l102', name: 'von Neumann Lab', code: 'L-102', capacity: 40, hall_type: 'lab', building: 'L', floor: 1, has_projector: true, has_ac: true, has_computers: true, is_active: true },
  { id: 'hall-l103', name: 'Knuth Lab', code: 'L-103', capacity: 35, hall_type: 'lab', building: 'L', floor: 2, has_projector: true, has_ac: true, has_computers: true, is_active: true },
  { id: 'hall-s101', name: 'Seminar Room 1', code: 'S-101', capacity: 30, hall_type: 'seminar', building: 'S', floor: 1, has_projector: true, has_ac: true, has_computers: false, is_active: true },
]

// ── Users: doctors / assistants / students ───────────────────────────────────
export const doctors: any[] = [
  { id: 'doc-ahmed', full_name: 'Dr. Ahmed Hassan', email: 'ahmed.hassan@hitu.edu', department_id: 'dept-cs', max_hours_per_week: 16, current_hours: 12, created_at: nowISO() },
  { id: 'doc-mona', full_name: 'Dr. Mona Adel', email: 'mona.adel@hitu.edu', department_id: 'dept-se', max_hours_per_week: 16, current_hours: 10, created_at: nowISO() },
  { id: 'doc-khaled', full_name: 'Dr. Khaled Ibrahim', email: 'khaled.ibrahim@hitu.edu', department_id: 'dept-ai', max_hours_per_week: 14, current_hours: 13, created_at: nowISO() },
  { id: 'doc-tarek', full_name: 'Dr. Tarek Saad', email: 'tarek.saad@hitu.edu', department_id: 'dept-it', max_hours_per_week: 16, current_hours: 8, created_at: nowISO() },
  { id: 'doc-nourhan', full_name: 'Dr. Nourhan Samir', email: 'nourhan.samir@hitu.edu', department_id: 'dept-is', max_hours_per_week: 14, current_hours: 11, created_at: nowISO() },
  { id: 'doc-yasser', full_name: 'Dr. Yasser Kamal', email: 'yasser.kamal@hitu.edu', department_id: 'dept-net', max_hours_per_week: 16, current_hours: 14, created_at: nowISO() },
  { id: 'doc-hany', full_name: 'Dr. Hany Fathy', email: 'hany.fathy@hitu.edu', department_id: 'dept-cs', max_hours_per_week: 16, current_hours: 9, created_at: nowISO() },
  { id: 'doc-dalia', full_name: 'Dr. Dalia Mostafa', email: 'dalia.mostafa@hitu.edu', department_id: 'dept-ai', max_hours_per_week: 14, current_hours: 7, created_at: nowISO() },
]

export const assistants: any[] = [
  { id: 'ta-sara', full_name: 'Eng. Sara Mohamed', email: 'sara.mohamed@hitu.edu', department_id: 'dept-cs', max_hours_per_week: 20, current_hours: 14, created_at: nowISO() },
  { id: 'ta-omar', full_name: 'Eng. Omar Khaled', email: 'omar.khaled@hitu.edu', department_id: 'dept-se', max_hours_per_week: 20, current_hours: 16, created_at: nowISO() },
  { id: 'ta-mariam', full_name: 'Eng. Mariam Adel', email: 'mariam.adel@hitu.edu', department_id: 'dept-ai', max_hours_per_week: 20, current_hours: 12, created_at: nowISO() },
  { id: 'ta-youssef', full_name: 'Eng. Youssef Tarek', email: 'youssef.tarek@hitu.edu', department_id: 'dept-it', max_hours_per_week: 20, current_hours: 18, created_at: nowISO() },
  { id: 'ta-salma', full_name: 'Eng. Salma Hassan', email: 'salma.hassan@hitu.edu', department_id: 'dept-is', max_hours_per_week: 20, current_hours: 10, created_at: nowISO() },
  { id: 'ta-kareem', full_name: 'Eng. Kareem Nabil', email: 'kareem.nabil@hitu.edu', department_id: 'dept-net', max_hours_per_week: 20, current_hours: 15, created_at: nowISO() },
]

const FIRST = ['Omar', 'Mariam', 'Youssef', 'Salma', 'Kareem', 'Nada', 'Hassan', 'Layla', 'Mostafa', 'Habiba', 'Ali', 'Farida', 'Khalid', 'Jana', 'Tarek', 'Malak', 'Ziad', 'Hana', 'Adham', 'Rana', 'Seif', 'Aya', 'Karim', 'Lina', 'Marwan', 'Dina', 'Hamza', 'Nourhan', 'Bishoy', 'Mai']
const LAST = ['Khalid', 'Adel', 'Hassan', 'Ibrahim', 'Mahmoud', 'Saad', 'Fathy', 'Kamal', 'Samir', 'Nabil', 'Mostafa', 'Ashraf', 'Sobhy', 'Refaat', 'Zaki']
const DEPT_CODES = ['CS', 'SE', 'AI', 'IT', 'IS', 'NET']

export const students: any[] = Array.from({ length: 36 }).map((_, i) => {
  const fn = FIRST[i % FIRST.length]
  const ln = LAST[i % LAST.length]
  const dept = DEPT_CODES[i % DEPT_CODES.length]
  const year = 2022 + (i % 4)
  return {
    id: `std-${i + 1}`,
    email: `${fn.toLowerCase()}.${ln.toLowerCase()}${i}@student.hitu.edu`,
    full_name: `${fn} ${ln}`,
    role: 'student',
    department: dept,
    student_id: `${dept}-${year}-${String(100 + i).padStart(4, '0')}`,
    gpa: Math.round((2.4 + (i % 16) * 0.1) * 100) / 100,
    is_active: i % 11 !== 0,
    created_at: nowISO(),
  }
})

// ── Courses ──────────────────────────────────────────────────────────────────
type CourseSeed = [string, string, string, string, number] // code, name, deptId, level, students
const COURSE_SEED: CourseSeed[] = [
  ['CS101', 'Introduction to Programming', 'dept-cs', '1', 150],
  ['CS102', 'Discrete Mathematics', 'dept-cs', '1', 140],
  ['CS201', 'Data Structures', 'dept-cs', '2', 120],
  ['CS202', 'Computer Organization', 'dept-cs', '2', 110],
  ['CS301', 'Algorithms', 'dept-cs', '3', 95],
  ['CS302', 'Operating Systems', 'dept-cs', '3', 90],
  ['CS401', 'Distributed Systems', 'dept-cs', '4', 60],
  ['SE201', 'Software Engineering Fundamentals', 'dept-se', '2', 100],
  ['SE301', 'Software Architecture', 'dept-se', '3', 80],
  ['SE302', 'Software Testing & QA', 'dept-se', '3', 78],
  ['AI301', 'Machine Learning', 'dept-ai', '3', 85],
  ['AI401', 'Deep Learning', 'dept-ai', '4', 55],
  ['AI402', 'Natural Language Processing', 'dept-ai', '4', 48],
  ['IT201', 'Database Systems', 'dept-it', '2', 130],
  ['IT301', 'Web Technologies', 'dept-it', '3', 92],
  ['IS201', 'Information Systems Analysis', 'dept-is', '2', 88],
  ['IS301', 'Business Intelligence', 'dept-is', '3', 70],
  ['NET301', 'Computer Networks', 'dept-net', '3', 75],
  ['NET401', 'Network Security', 'dept-net', '4', 50],
  ['CS303', 'Database Design Lab', 'dept-cs', '3', 84],
]

export const courses: any[] = COURSE_SEED.map(([code, name, deptId, level, count], i) => ({
  id: `course-${code.toLowerCase()}`,
  name,
  code,
  description: `${name} — core module for level ${level} students.`,
  credit_hours: 3,
  lecture_count: 2,
  section_count: level === '4' ? 1 : 2,
  lab_count: code.includes('Lab') || code.startsWith('AI') || code.startsWith('NET') ? 1 : 0,
  student_count: count,
  level,
  department_id: deptId,
  semester_id: ACTIVE,
  doctor_id: doctors[i % doctors.length].id,
  is_active: true,
  created_at: nowISO(),
}))

// ── Generated schedule (weekly timetable) ────────────────────────────────────
// Each entry carries BOTH the SchedulerPage grid shape (day/start/type/course/hall/level)
// AND the TimetableViewer shape (day_of_week/start_time/entry_type) so both render.
function buildSchedule(): any[] {
  const plan: Array<[string, number, string, string, string, number]> = [
    // [day, slotIdx, courseCode, hallCode, type, level]
    ['Saturday', 0, 'CS101', 'A-101', 'lecture', 1],
    ['Saturday', 1, 'CS201', 'B-201', 'lecture', 2],
    ['Saturday', 2, 'AI301', 'D-105', 'lecture', 3],
    ['Saturday', 3, 'CS301', 'L-101', 'section', 3],
    ['Sunday', 0, 'SE201', 'B-201', 'lecture', 2],
    ['Sunday', 1, 'CS301', 'A-101', 'lecture', 3],
    ['Sunday', 2, 'IT201', 'C-301', 'lecture', 2],
    ['Sunday', 3, 'AI401', 'L-102', 'lab', 4],
    ['Monday', 0, 'CS102', 'A-101', 'lecture', 1],
    ['Monday', 1, 'SE301', 'D-105', 'lecture', 3],
    ['Monday', 2, 'NET301', 'B-201', 'lecture', 3],
    ['Monday', 3, 'CS201', 'L-101', 'section', 2],
    ['Tuesday', 0, 'AI301', 'B-201', 'lecture', 3],
    ['Tuesday', 1, 'CS401', 'D-105', 'lecture', 4],
    ['Tuesday', 2, 'IS201', 'A-101', 'lecture', 2],
    ['Tuesday', 3, 'CS303', 'L-103', 'lab', 3],
    ['Wednesday', 0, 'IT301', 'B-201', 'lecture', 3],
    ['Wednesday', 1, 'AI402', 'D-105', 'lecture', 4],
    ['Wednesday', 2, 'CS302', 'A-101', 'lecture', 3],
    ['Wednesday', 3, 'NET401', 'L-102', 'lab', 4],
    ['Thursday', 0, 'IS301', 'D-105', 'lecture', 3],
    ['Thursday', 1, 'SE302', 'B-201', 'lecture', 3],
    ['Thursday', 2, 'CS101', 'L-101', 'section', 1],
  ]
  return plan.map(([day, slotIdx, code, hallCode, type, level]) => {
    const slot = SLOTS[slotIdx]
    const course = courses.find((c) => c.code === code)
    return {
      id: uid('slot'),
      semester_id: ACTIVE,
      // SchedulerPage grid shape
      day,
      start: slot.start,
      end: slot.end,
      type,
      course: code,
      hall: hallCode,
      level,
      // TimetableViewer shape
      day_of_week: day.toLowerCase(),
      start_time: `${slot.start}:00`,
      end_time: `${slot.end}:00`,
      entry_type: type,
      doctor_id: course?.doctor_id ?? null,
      ai_generated: true,
      conflict_flag: false,
    }
  })
}

export let schedule: any[] = buildSchedule()
export const regenerateSchedule = () => { schedule = buildSchedule(); return schedule }

// ── LMS: materials / assignments / notifications ─────────────────────────────
export const materials: any[] = [
  { id: 'mat-1', course_id: 'course-cs101', title: 'Week 1 — Intro & Setup', material_type: 'pdf', week_number: 1, file_size: 2_400_000, file_url: 'cs101/week1.pdf', is_published: true, created_at: daysFromNow(-30) },
  { id: 'mat-2', course_id: 'course-cs101', title: 'Week 2 — Variables & Types', material_type: 'pdf', week_number: 2, file_size: 3_100_000, file_url: 'cs101/week2.pdf', is_published: true, created_at: daysFromNow(-23) },
  { id: 'mat-3', course_id: 'course-cs201', title: 'Linked Lists — Slides', material_type: 'ppt', week_number: 3, file_size: 5_600_000, file_url: 'cs201/linkedlists.pptx', is_published: true, created_at: daysFromNow(-16) },
  { id: 'mat-4', course_id: 'course-ai301', title: 'Linear Regression — Lecture Video', material_type: 'video', week_number: 4, file_size: 88_000_000, file_url: 'ai301/regression.mp4', is_published: true, created_at: daysFromNow(-12) },
  { id: 'mat-5', course_id: 'course-cs301', title: 'Dynamic Programming Notes', material_type: 'pdf', week_number: 5, file_size: 1_900_000, file_url: 'cs301/dp.pdf', is_published: true, created_at: daysFromNow(-7) },
  { id: 'mat-6', course_id: 'course-se301', title: 'Design Patterns Reference', material_type: 'pdf', week_number: 5, file_size: 4_200_000, file_url: 'se301/patterns.pdf', is_published: true, created_at: daysFromNow(-5) },
]

export const assignments: any[] = [
  { id: 'asg-1', course_id: 'course-cs101', title: 'Assignment 1 — Control Flow', description: 'Solve 10 problems on loops and conditionals.', deadline: daysFromNow(4), max_grade: 100, allow_late: true, is_published: true, created_at: daysFromNow(-10) },
  { id: 'asg-2', course_id: 'course-cs201', title: 'Lab Report — Binary Trees', description: 'Implement a BST with insert, delete and traversal.', deadline: daysFromNow(-2), max_grade: 50, allow_late: false, is_published: true, created_at: daysFromNow(-14) },
  { id: 'asg-3', course_id: 'course-ai301', title: 'Project — Classifier', description: 'Train and evaluate a classifier on the provided dataset.', deadline: daysFromNow(9), max_grade: 100, allow_late: true, is_published: true, created_at: daysFromNow(-6) },
  { id: 'asg-4', course_id: 'course-cs301', title: 'Problem Set — Greedy Algorithms', description: 'Prove correctness for 4 greedy strategies.', deadline: daysFromNow(6), max_grade: 80, allow_late: false, is_published: true, created_at: daysFromNow(-3) },
]

export const notifications: any[] = [
  { id: 'ntf-1', title: 'AI Timetable generated', body: 'Fall 2025 schedule was generated successfully with 0 conflicts.', notification_type: 'success', is_read: false, created_at: daysFromNow(-1) },
  { id: 'ntf-2', title: 'New assignment posted', body: 'Assignment 1 — Control Flow was posted in CS101.', notification_type: 'assignment', is_read: false, created_at: daysFromNow(-2) },
  { id: 'ntf-3', title: 'New material uploaded', body: 'Dynamic Programming Notes were uploaded to CS301.', notification_type: 'info', is_read: false, created_at: daysFromNow(-5) },
  { id: 'ntf-4', title: 'Grades published', body: 'Your grade for the Binary Trees lab is now available.', notification_type: 'grade', is_read: true, created_at: daysFromNow(-7) },
  { id: 'ntf-5', title: 'Welcome to HITU AI Platform', body: 'Your academic workspace is ready.', notification_type: 'announcement', is_read: true, created_at: daysFromNow(-20) },
]

// ── Availability (doctor/assistant) ──────────────────────────────────────────
export const availability: any[] = [
  { id: 'av-1', day: 'sunday', start_time: '08:00:00', end_time: '10:00:00', is_blocked: false, is_preferred: true, note: '' },
  { id: 'av-2', day: 'sunday', start_time: '10:00:00', end_time: '12:00:00', is_blocked: false, is_preferred: true, note: '' },
  { id: 'av-3', day: 'monday', start_time: '12:00:00', end_time: '14:00:00', is_blocked: true, is_preferred: false, note: 'Department meeting' },
  { id: 'av-4', day: 'tuesday', start_time: '08:00:00', end_time: '10:00:00', is_blocked: false, is_preferred: true, note: '' },
  { id: 'av-5', day: 'wednesday', start_time: '14:00:00', end_time: '16:00:00', is_blocked: true, is_preferred: false, note: 'Research' },
]

// ── Identities for login ─────────────────────────────────────────────────────
export const DEMO_USERS: Record<Role, any> = {
  admin: { id: 'user-admin', email: 'admin@hitu.edu', full_name: 'System Administrator', role: 'admin', department: undefined, is_active: true, created_at: nowISO() },
  doctor: { id: 'doc-ahmed', email: 'doctor@hitu.edu', full_name: 'Dr. Ahmed Hassan', role: 'doctor', department: 'CS', is_active: true, created_at: nowISO() },
  assistant: { id: 'ta-sara', email: 'assistant@hitu.edu', full_name: 'Eng. Sara Mohamed', role: 'assistant', department: 'CS', is_active: true, created_at: nowISO() },
  student: { id: 'std-1', email: 'student@hitu.edu', full_name: 'Omar Khalid', role: 'student', department: 'CS', is_active: true, created_at: nowISO() },
}

export function roleFromEmail(email: string): Role {
  const e = (email || '').toLowerCase()
  if (e.includes('admin')) return 'admin'
  if (e.includes('doctor')) return 'doctor'
  if (e.includes('assistant')) return 'assistant'
  if (e.includes('student')) return 'student'
  return 'admin' // unknown email → admin (richest demo view)
}
