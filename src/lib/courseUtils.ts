import { COURSES, type CourseItem } from '../data/courses'

const RECENT_COURSES_KEY = 'saclearn-recent-courses'
const MAX_RECENT_COURSES = 4

export function parseSemesters(semester?: string): string[] {
  if (!semester) return []
  return semester
    .split(/[/,&]+/)
    .map(part => part.trim().toUpperCase())
    .filter(Boolean)
}

export function getPrimarySemester(semester?: string): string {
  return parseSemesters(semester)[0] || 'Other'
}

export function getUniqueSemesters(courses: CourseItem[]): string[] {
  const set = new Set<string>()
  for (const course of courses) {
    for (const sem of parseSemesters(course.semester)) {
      set.add(sem)
    }
  }
  return Array.from(set).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
}

export function formatSemesterLabel(semester: string): string {
  const match = /^S(\d+)$/i.exec(semester.trim())
  if (match) return `Semester ${match[1]}`
  return semester
}

export function groupCoursesBySemester(courses: CourseItem[]): Array<{ semester: string; label: string; courses: CourseItem[] }> {
  const map = new Map<string, CourseItem[]>()
  for (const course of courses) {
    const key = getPrimarySemester(course.semester)
    const list = map.get(key)
    if (list) {
      list.push(course)
    } else {
      map.set(key, [course])
    }
  }
  return Array.from(map.entries())
    .sort(([a], [b]) => a.localeCompare(b, undefined, { numeric: true }))
    .map(([semester, items]) => ({
      semester,
      label: formatSemesterLabel(semester),
      courses: items
    }))
}

export function matchesCourseQuery(course: CourseItem, rawQuery: string): boolean {
  const query = rawQuery.trim().toLowerCase()
  if (!query) return true
  const haystack = [
    course.title,
    course.code,
    course.shortLabel ?? '',
    course.semester,
    course.category,
    ...course.tags
  ]
    .join(' ')
    .toLowerCase()
  return query.split(/\s+/).every(term => haystack.includes(term))
}

export function getRecentCourseIds(): string[] {
  try {
    const raw = localStorage.getItem(RECENT_COURSES_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    const validIds = new Set(COURSES.map(c => c.id))
    return parsed
      .filter((id): id is string => typeof id === 'string' && validIds.has(id))
      .slice(0, MAX_RECENT_COURSES)
  } catch {
    return []
  }
}

export const RECENT_COURSES_EVENT = 'saclearn-recent-courses-updated'

function notifyRecentUpdated() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(RECENT_COURSES_EVENT))
  }
}

export function recordCourseVisit(courseId: string): string[] {
  const next = [courseId, ...getRecentCourseIds().filter(id => id !== courseId)].slice(0, MAX_RECENT_COURSES)
  try {
    localStorage.setItem(RECENT_COURSES_KEY, JSON.stringify(next))
  } catch {
    return next
  }
  notifyRecentUpdated()
  return next
}

export function clearRecentCourses(): void {
  try {
    localStorage.removeItem(RECENT_COURSES_KEY)
  } catch {
    return
  }
  notifyRecentUpdated()
}
