/**
 * Demo request router — maps every /api/v1/* call to the in-memory dataset.
 * Returns { status, data } shaped exactly like the real FastAPI backend so the
 * UI behaves identically without a server.
 */
import * as db from './data'

const TOKEN_PREFIX = 'demo-token.'
export const makeToken = (role: db.Role) => `${TOKEN_PREFIX}${role}`

type Result = { status: number; data: any }
const ok = (data: any, status = 200): Result => ({ status, data })
const created = (data: any): Result => ({ status: 201, data })
const notFound = (msg = 'Not found'): Result => ({ status: 404, data: { detail: msg } })

function getHeader(headers: any, name: string): string | undefined {
  if (!headers) return undefined
  if (typeof headers.get === 'function') return headers.get(name) || headers.get(name.toLowerCase()) || undefined
  return headers[name] ?? headers[name.toLowerCase()] ?? headers[name.toUpperCase()] ?? undefined
}

function roleFromToken(headers: any): db.Role {
  const auth = getHeader(headers, 'Authorization') || ''
  const token = auth.replace(/^Bearer\s+/i, '')
  if (token.startsWith(TOKEN_PREFIX)) {
    const role = token.slice(TOKEN_PREFIX.length) as db.Role
    if (['admin', 'doctor', 'assistant', 'student'].includes(role)) return role
  }
  return 'admin'
}

const courseName = (code: string) => db.courses.find((c) => c.code === code)?.name || code
const hallName = (code: string) => db.halls.find((h) => h.code === code)?.name || code
const titleCase = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

// ── Derived shapes ───────────────────────────────────────────────────────────

function dashboardOverview(): any {
  const active = db.semesters.find((s) => s.is_active)
  return {
    overview: {
      total_semesters: db.semesters.length,
      active_semester: active ? { id: active.id, name: active.name, academic_year: active.academic_year } : null,
      total_departments: db.departments.length,
      total_courses: db.courses.length,
      total_halls: db.halls.length,
    },
    user_statistics: {
      total_doctors: db.doctors.length,
      total_assistants: db.assistants.length,
      total_students: db.departments.reduce((a, d) => a + (d.student_count || 0), 0),
    },
    recent_semesters: db.semesters.slice(0, 5).map((s) => ({
      id: s.id, name: s.name, academic_year: s.academic_year, status: s.status, is_active: s.is_active,
    })),
  }
}

function semesterStats(id: string): any {
  const sem = db.semesters.find((s) => s.id === id) || db.semesters[0]
  const cs = db.courses.filter((c) => c.semester_id === sem.id)
  const list = cs.length ? cs : db.courses
  return {
    semester_id: sem.id,
    semester_name: sem.name,
    total_courses: list.length,
    total_departments: db.departments.length,
    total_students: list.reduce((a, c) => a + c.student_count, 0),
    total_credit_hours: list.reduce((a, c) => a + c.credit_hours, 0),
    total_lectures: list.reduce((a, c) => a + c.lecture_count, 0),
    total_sections: list.reduce((a, c) => a + c.section_count, 0),
    status: sem.status,
    is_active: sem.is_active,
  }
}

function departmentStats(id: string): any {
  const dep = db.departments.find((d) => d.id === id) || db.departments[0]
  const cs = db.courses.filter((c) => c.department_id === dep.id)
  return {
    department_id: dep.id,
    department_name: dep.name,
    department_code: dep.code,
    total_courses: cs.length,
    total_students: dep.student_count,
    head_of_department: dep.head_of_department,
  }
}

/** Returns an array (for TimetableViewer) that also carries summary props (for managers). */
function personSchedule(id: string, name: string): any {
  const entries = db.schedule.slice(0, 6)
  const arr: any = entries.map((e) => ({ ...e }))
  arr.doctor_id = id
  arr.doctor_name = name
  arr.assistant_id = id
  arr.assistant_name = name
  arr.total_assigned_hours = entries.length * 2
  arr.max_hours = 16
  arr.courses_assigned = new Set(entries.map((e) => e.course)).size
  arr.schedule_entries = entries.map((e) => ({
    day: titleCase(e.day),
    time_slot: `${e.start} - ${e.end}`,
    course_name: courseName(e.course),
    hall_name: hallName(e.hall),
  }))
  return arr
}

function lmsCourses(): any[] {
  return db.courses.slice(0, 8).map((c) => ({
    id: c.id, code: c.code, name: c.name, department_id: c.department_id, semester_id: c.semester_id,
  }))
}

function generationResult(strategy: string): any {
  db.regenerateSchedule()
  const solve = Math.round((1.8 + Math.random() * 2.2) * 10) / 10
  const dayDist: Record<string, number> = {}
  db.schedule.forEach((e) => { dayDist[e.day_of_week] = (dayDist[e.day_of_week] || 0) + 1 })
  return {
    success: true,
    status: 'OPTIMAL',
    entries_generated: db.schedule.length,
    conflicts_detected: 0,
    solve_time_seconds: solve,
    deleted_previous: 0,
    optimization_strategy: strategy || 'balanced',
    statistics: {
      total_slots: db.DAYS.length * db.SLOTS.length * db.halls.length,
      used_slots: db.schedule.length,
      courses_scheduled: new Set(db.schedule.map((e) => e.course)).size,
      utilization_rate: Math.round((db.schedule.length / (db.DAYS.length * db.SLOTS.length * db.halls.length)) * 1000) / 10,
      day_distribution: dayDist,
    },
  }
}

function usersList(page = 1, pageSize = 20): any {
  const all = [
    db.DEMO_USERS.admin,
    ...db.doctors.map((d) => ({ id: d.id, email: d.email, full_name: d.full_name, role: 'doctor', department: 'CS', is_active: true, created_at: d.created_at })),
    ...db.assistants.map((a) => ({ id: a.id, email: a.email, full_name: a.full_name, role: 'assistant', department: 'CS', is_active: true, created_at: a.created_at })),
    ...db.students.map((s) => ({ id: s.id, email: s.email, full_name: s.full_name, role: 'student', department: s.department, is_active: s.is_active, created_at: s.created_at })),
  ]
  const startIdx = (page - 1) * pageSize
  return {
    items: all.slice(startIdx, startIdx + pageSize),
    total: all.length,
    page,
    page_size: pageSize,
    pages: Math.ceil(all.length / pageSize),
  }
}

// ── Main router ──────────────────────────────────────────────────────────────

export function handleMockRequest(
  method: string,
  rawUrl: string,
  body: any,
  params: Record<string, any> = {},
  headers: any = {},
): Result {
  const M = (method || 'GET').toUpperCase()
  let path = (rawUrl || '').split('?')[0]
  const i = path.indexOf('/api/v1')
  if (i >= 0) path = path.slice(i + '/api/v1'.length)
  if (!path.startsWith('/')) path = '/' + path
  path = path.replace(/\/$/, '') || '/'

  const seg = path.split('/').filter(Boolean) // e.g. ['academic','courses','id']
  const b = body || {}

  // ── Health ──
  if (path === '/health') return ok({ status: 'ok', environment: 'demo', version: '2.0.0', checks: { database: 'ok' } })

  // ── Auth ──
  if (path === '/auth/login' && M === 'POST') {
    const role = db.roleFromEmail(b.email || '')
    const user = { ...db.DEMO_USERS[role], email: b.email || db.DEMO_USERS[role].email }
    return ok({ access_token: makeToken(role), refresh_token: makeToken(role), token_type: 'bearer', expires_in: 1800, user })
  }
  if (path === '/auth/register' && M === 'POST') {
    const role = (b.role as db.Role) || db.roleFromEmail(b.email || '')
    const fullName = b.full_name || db.DEMO_USERS[role]?.full_name || 'New User'
    // Make new staff appear in their lists
    if (role === 'doctor') db.doctors.push({ id: db.uid('doc'), full_name: fullName, email: b.email, department_id: b.department || 'dept-cs', max_hours_per_week: 16, current_hours: 0, created_at: new Date().toISOString() })
    if (role === 'assistant') db.assistants.push({ id: db.uid('ta'), full_name: fullName, email: b.email, department_id: b.department || 'dept-cs', max_hours_per_week: 20, current_hours: 0, created_at: new Date().toISOString() })
    if (role === 'student') db.students.push({ id: db.uid('std'), full_name: fullName, email: b.email, role: 'student', department: b.department || 'CS', student_id: `NEW-${Math.floor(Math.random() * 9000) + 1000}`, gpa: 0, is_active: true, created_at: new Date().toISOString() })
    const user = { id: db.uid('user'), email: b.email, full_name: fullName, role, department: b.department, is_active: true, created_at: new Date().toISOString() }
    return created({ access_token: makeToken(role), refresh_token: makeToken(role), token_type: 'bearer', expires_in: 1800, user })
  }
  if (path === '/auth/refresh' && M === 'POST') {
    const role = roleFromToken({ Authorization: `Bearer ${b.refresh_token || ''}` })
    return ok({ access_token: makeToken(role), refresh_token: makeToken(role), token_type: 'bearer', expires_in: 1800, user: db.DEMO_USERS[role] })
  }
  if (path === '/auth/logout') return ok({ message: 'Logged out successfully' })
  if (path === '/auth/me' && M === 'GET') return ok(db.DEMO_USERS[roleFromToken(headers)])

  // ── Academic: semesters ──
  if (path === '/academic/semesters' && M === 'GET') return ok(db.semesters)
  if (path === '/academic/semesters/active' && M === 'GET') return ok(db.semesters.find((s) => s.is_active) || db.semesters[0])
  if (path === '/academic/semesters' && M === 'POST') {
    const s = { id: db.uid('sem'), name: b.name, academic_year: b.academic_year, semester_number: b.semester_number || 1, status: 'upcoming', start_date: b.start_date, end_date: b.end_date, is_active: false, description: b.description, created_at: new Date().toISOString() }
    db.semesters.unshift(s); return created(s)
  }
  if (seg[0] === 'academic' && seg[1] === 'semesters' && seg[2] && seg[3] === 'activate' && M === 'PUT') {
    db.semesters.forEach((s) => { s.is_active = false; if (s.status === 'active') s.status = 'completed' })
    const s = db.semesters.find((x) => x.id === seg[2]); if (s) { s.is_active = true; s.status = 'active' }
    return ok(s || {})
  }
  if (seg[0] === 'academic' && seg[1] === 'semesters' && seg[2] && seg[3] === 'archive' && M === 'PUT') {
    const s = db.semesters.find((x) => x.id === seg[2]); if (s) { s.status = 'archived'; s.is_active = false }
    return ok(s || {})
  }
  if (seg[0] === 'academic' && seg[1] === 'semesters' && seg[2] && M === 'GET') return ok(db.semesters.find((s) => s.id === seg[2]) || notFound().data)
  if (seg[0] === 'academic' && seg[1] === 'semesters' && seg[2] && M === 'PUT') {
    const s = db.semesters.find((x) => x.id === seg[2]); if (s) Object.assign(s, b); return ok(s || {})
  }
  if (seg[0] === 'academic' && seg[1] === 'semesters' && seg[2] && M === 'DELETE') {
    const idx = db.semesters.findIndex((x) => x.id === seg[2]); if (idx >= 0) db.semesters.splice(idx, 1); return ok({ success: true })
  }

  // ── Academic: departments ──
  if (path === '/academic/departments' && M === 'GET') return ok(db.departments)
  if (path === '/academic/departments' && M === 'POST') {
    const d = { id: db.uid('dept'), name: b.name, code: b.code, description: b.description || '', student_count: b.student_count || 0, head_of_department: b.head_of_department || '', semester_id: b.semester_id || 'sem-fall-2025', created_at: new Date().toISOString() }
    db.departments.push(d); return created(d)
  }
  if (seg[0] === 'academic' && seg[1] === 'departments' && seg[2] && M === 'PUT') {
    const d = db.departments.find((x) => x.id === seg[2]); if (d) Object.assign(d, b); return ok(d || {})
  }
  if (seg[0] === 'academic' && seg[1] === 'departments' && seg[2] && M === 'DELETE') {
    const idx = db.departments.findIndex((x) => x.id === seg[2]); if (idx >= 0) db.departments.splice(idx, 1); return ok({ success: true })
  }

  // ── Academic: courses ──
  if (path === '/academic/courses' && M === 'GET') return ok(db.courses)
  if (path === '/academic/courses' && M === 'POST') {
    const c = { id: db.uid('course'), name: b.name, code: b.code, description: b.description || '', credit_hours: b.credit_hours || 3, lecture_count: b.lecture_count ?? 2, section_count: b.section_count ?? 2, lab_count: b.lab_count ?? 0, student_count: b.student_count ?? 0, level: b.level || '1', department_id: b.department_id || 'dept-cs', semester_id: b.semester_id || 'sem-fall-2025', doctor_id: null, is_active: true, created_at: new Date().toISOString() }
    db.courses.unshift(c); return created(c)
  }
  if (seg[0] === 'academic' && seg[1] === 'courses' && seg[2] && seg[3] === 'assign-doctor' && M === 'POST') {
    const c = db.courses.find((x) => x.id === seg[2]); if (c) c.doctor_id = params.doctor_id || b.doctor_id; return ok({ message: 'Doctor assigned' })
  }
  if (seg[0] === 'academic' && seg[1] === 'courses' && seg[2] && seg[3] === 'assign-assistant' && M === 'POST') {
    return ok({ message: 'Assistant assigned successfully' })
  }
  if (seg[0] === 'academic' && seg[1] === 'courses' && seg[2] && M === 'GET') return ok(db.courses.find((c) => c.id === seg[2]) || notFound().data)
  if (seg[0] === 'academic' && seg[1] === 'courses' && seg[2] && M === 'PUT') {
    const c = db.courses.find((x) => x.id === seg[2]); if (c) Object.assign(c, b); return ok(c || {})
  }
  if (seg[0] === 'academic' && seg[1] === 'courses' && seg[2] && M === 'DELETE') {
    const idx = db.courses.findIndex((x) => x.id === seg[2]); if (idx >= 0) db.courses.splice(idx, 1); return ok({ success: true })
  }

  // ── Academic: halls ──
  if (path === '/academic/halls' && M === 'GET') {
    const t = params.hall_type
    return ok(t ? db.halls.filter((h) => h.hall_type === t) : db.halls)
  }
  if (path === '/academic/halls' && M === 'POST') {
    const h = { id: db.uid('hall'), name: b.name, code: b.code, capacity: b.capacity || 50, hall_type: b.hall_type || 'lecture', building: b.building || '', floor: b.floor ?? 1, has_projector: b.has_projector ?? true, has_ac: b.has_ac ?? true, has_computers: b.has_computers ?? false, is_active: true }
    db.halls.push(h); return created(h)
  }
  if (seg[0] === 'academic' && seg[1] === 'halls' && seg[2] && M === 'PUT') {
    const h = db.halls.find((x) => x.id === seg[2]); if (h) Object.assign(h, b); return ok(h || {})
  }
  if (seg[0] === 'academic' && seg[1] === 'halls' && seg[2] && M === 'DELETE') {
    const idx = db.halls.findIndex((x) => x.id === seg[2]); if (idx >= 0) db.halls.splice(idx, 1); return ok({ success: true })
  }

  // ── Academic: people ──
  if (path === '/academic/doctors' && M === 'GET') return ok(db.doctors)
  if (path === '/academic/assistants' && M === 'GET') return ok(db.assistants)
  if (path === '/academic/students' && M === 'GET') return ok(db.students)
  if (seg[0] === 'academic' && seg[1] === 'doctors' && seg[2] && seg[3] === 'schedule' && M === 'GET') {
    const d = db.doctors.find((x) => x.id === seg[2]); return ok(personSchedule(seg[2], d?.full_name || 'Doctor'))
  }
  if (seg[0] === 'academic' && seg[1] === 'doctors' && seg[2] && seg[3] === 'workload' && M === 'GET') {
    const cs = db.courses.filter((c) => c.doctor_id === seg[2])
    return ok({ doctor_id: seg[2], total_courses: cs.length, total_lectures: cs.reduce((a, c) => a + c.lecture_count, 0), total_sections: cs.reduce((a, c) => a + c.section_count, 0), scheduled_hours: cs.length * 4, courses: cs.map((c) => ({ id: c.id, name: c.name, code: c.code })) })
  }
  if (seg[0] === 'academic' && seg[1] === 'assistants' && seg[2] && seg[3] === 'schedule' && M === 'GET') {
    const a = db.assistants.find((x) => x.id === seg[2]); return ok(personSchedule(seg[2], a?.full_name || 'Assistant'))
  }
  if (seg[0] === 'academic' && seg[1] === 'assistants' && seg[2] && seg[3] === 'assignments' && M === 'GET') {
    return ok(db.courses.slice(0, 3).map((c) => ({ assignment_id: db.uid('asgn'), course_id: c.id, section_group: 1 })))
  }

  // ── Academic: availability ──
  if (path === '/academic/availability' && M === 'GET') return ok(db.availability)
  if (path === '/academic/availability' && M === 'PUT') return ok({ message: 'Availability updated successfully' })

  // ── Academic: statistics ──
  if (seg[0] === 'academic' && seg[1] === 'statistics' && seg[2] === 'semester' && seg[3]) return ok(semesterStats(seg[3]))
  if (seg[0] === 'academic' && seg[1] === 'statistics' && seg[2] === 'department' && seg[3]) return ok(departmentStats(seg[3]))
  if (seg[0] === 'academic' && seg[1] === 'statistics' && seg[2] === 'hall' && seg[3]) {
    return ok({ hall_id: seg[3], utilization_rate: 78, total_slots: 30, used_slots: 23, by_day: {} })
  }

  // ── Academic: dashboard ──
  if (path === '/academic/dashboard/overview' && M === 'GET') return ok(dashboardOverview())

  // ── Academic: schedule ──
  if (path === '/academic/schedule/generate' && M === 'POST') return ok(generationResult(params.optimize_for || b.optimize_for))
  if (seg[0] === 'academic' && seg[1] === 'schedule' && seg[2] === 'generate-sections' && M === 'POST') {
    return ok({ success: true, status: 'OPTIMAL', sections_generated: 6, solve_time_seconds: 1.2 })
  }
  if (seg[0] === 'academic' && seg[1] === 'schedule' && seg[2] === 'validate' && seg[3]) {
    return ok({ semester_id: seg[3], total_entries: db.schedule.length, total_conflicts: 0, is_valid: true, hall_conflicts: [], doctor_conflicts: [], assistant_conflicts: [], conflict_summary: { hall_conflicts_count: 0, doctor_conflicts_count: 0, assistant_conflicts_count: 0 } })
  }
  if (seg[0] === 'academic' && seg[1] === 'schedule' && seg[2] && M === 'GET') return ok(db.schedule)

  // ── LMS ──
  if (path === '/lms/my/courses' && M === 'GET') return ok(lmsCourses())
  if (path === '/lms/my/materials' && M === 'GET') return ok(db.materials)
  if (path === '/lms/my/assignments' && M === 'GET') return ok(db.assignments)
  if (seg[0] === 'lms' && seg[1] === 'courses' && seg[2] && seg[3] === 'materials' && M === 'GET') {
    return ok(db.materials.filter((m) => m.course_id === seg[2]))
  }
  if (seg[0] === 'lms' && seg[1] === 'courses' && seg[2] && seg[3] === 'assignments' && M === 'GET') {
    return ok(db.assignments.filter((a) => a.course_id === seg[2]))
  }
  if (path === '/lms/materials' && M === 'POST') {
    const m = { id: db.uid('mat'), course_id: b.course_id || 'course-cs101', title: b.title || 'Untitled', material_type: b.material_type || 'lecture', week_number: b.week_number || 1, file_size: 1_000_000, file_url: 'demo/file.pdf', is_published: true, created_at: new Date().toISOString() }
    db.materials.unshift(m); return created(m)
  }
  if (seg[0] === 'lms' && seg[1] === 'materials' && seg[2] && M === 'DELETE') {
    const idx = db.materials.findIndex((m) => m.id === seg[2]); if (idx >= 0) db.materials.splice(idx, 1); return ok({ message: 'Material deleted' })
  }
  if (path === '/lms/assignments' && M === 'POST') {
    const a = { id: db.uid('asg'), course_id: b.course_id, title: b.title, description: b.description || '', deadline: b.deadline, max_grade: b.max_grade || 100, allow_late: b.allow_late ?? false, is_published: true, created_at: new Date().toISOString() }
    db.assignments.unshift(a); return created(a)
  }
  if (path === '/lms/submissions' && M === 'POST') {
    return created({ id: db.uid('sub'), submitted_at: new Date().toISOString(), is_late: false, grade: null })
  }
  if (seg[0] === 'lms' && seg[1] === 'submissions' && seg[2] && seg[3] === 'grade' && M === 'PUT') {
    return ok({ id: seg[2], grade: b.grade, feedback: b.feedback, graded_at: new Date().toISOString() })
  }
  if (path === '/lms/notifications' && M === 'GET') {
    const unread = params.unread_only === true || params.unread_only === 'true'
    return ok(unread ? db.notifications.filter((n) => !n.is_read) : db.notifications)
  }
  if (path === '/lms/notifications/read-all' && M === 'PUT') {
    const count = db.notifications.filter((n) => !n.is_read).length
    db.notifications.forEach((n) => { n.is_read = true })
    return ok({ message: `Marked ${count} notifications as read` })
  }

  // ── Users ──
  if (path === '/users' && M === 'GET') return ok(usersList(Number(params.page) || 1, Number(params.page_size) || 20))
  if (path === '/users/search' && M === 'GET') {
    const q = String(params.q || '').toLowerCase()
    const all = usersList(1, 999).items
    return ok(all.filter((u: any) => u.full_name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)))
  }
  if (path === '/users/me' && M === 'PUT') return ok({ ...db.DEMO_USERS[roleFromToken(headers)], ...b })
  if (seg[0] === 'users' && seg[1] && M === 'PUT') return ok({ id: seg[1], ...b })
  if (seg[0] === 'users' && seg[1] && M === 'DELETE') return ok({ message: 'User deactivated successfully' })

  // ── AI engine (optional) ──
  if (path === '/ai/health' && M === 'GET') return ok({ status: 'ok', ollama_url: 'demo', configured_model: 'qwen2.5-coder', model_available: true, installed_models: ['qwen2.5-coder:7b'] })

  // Fallback: empty success so the UI never crashes
  return ok([])
}
