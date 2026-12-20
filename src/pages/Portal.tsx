import { useState, useMemo, useEffect } from 'react'
import {
  ArrowRight,
  Clock,
  Search,
  X,
  History,
  Layers
} from 'lucide-react'
import { COURSES, type CourseItem } from '../data/courses'
import { LINKS } from '../data/links'
import { CourseIcon } from '../components/CourseIcon'
import {
  RECENT_COURSES_EVENT,
  clearRecentCourses,
  getRecentCourseIds,
  getUniqueSemesters,
  groupCoursesBySemester,
  matchesCourseQuery,
  parseSemesters,
  recordCourseVisit
} from '../lib/courseUtils'

function CourseCard({
  course,
  onVisit
}: {
  course: CourseItem
  onVisit: (courseId: string) => void
}) {
  const isLive = course.status === 'live'
  const isDev = course.status === 'development'
  const metrics = course.metrics

  const content = (
    <>
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2 min-w-0">
            <CourseIcon icon={course.icon} size={15} className="text-muted shrink-0" />
            <span className="text-xs font-mono font-medium text-fg truncate">
              {course.code}
            </span>
          </div>

          {isLive ? (
            <span className="text-xs font-medium text-subtle shrink-0">
              {course.semester} · {course.credits} {course.credits === 1 ? 'credit' : 'credits'}
            </span>
          ) : (
            <span
              className={`text-[11px] font-medium px-2 py-0.5 rounded shrink-0 ${
                isDev ? 'bg-warn-soft text-warn' : 'bg-surface-2 text-subtle'
              }`}
            >
              {isDev ? 'In development' : 'Scheduled'}
            </span>
          )}
        </div>

        <h3 className="text-lg font-semibold leading-snug tracking-tight text-fg group-hover:text-accent transition-colors mb-2">
          {course.title}
        </h3>

        <p className="text-sm text-muted leading-relaxed mb-4 line-clamp-3">
          {course.description}
        </p>

        {metrics && (
          <div className="text-xs font-mono text-subtle mb-3">
            {metrics.modules} modules · {metrics.topics} topics · {metrics.visualizers} labs
          </div>
        )}

        {course.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-5">
            {course.tags.slice(0, 3).map(t => (
              <span
                key={t}
                className="text-[11px] px-2 py-0.5 rounded bg-surface text-subtle font-medium border border-line"
              >
                {t}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="pt-1">
        {isLive ? (
          <span className="btn btn-primary w-full h-10 justify-between px-3.5 text-sm font-semibold group-hover:bg-accent-strong group-hover:border-accent-strong">
            <span>Open studio</span>
            <ArrowRight size={15} className="group-hover:translate-x-0.5 transition-transform" />
          </span>
        ) : (
          <button
            disabled
            className="btn w-full h-10 justify-center text-sm font-medium opacity-60 cursor-not-allowed bg-surface"
          >
            <Clock size={14} />
            <span>{isDev ? 'Integration in progress' : 'Curriculum scheduled'}</span>
          </button>
        )}
      </div>
    </>
  )

  if (isLive) {
    return (
      <a
        href={course.route}
        onClick={() => onVisit(course.id)}
        className="card group flex flex-col justify-between p-5 transition-colors duration-150 hover:border-accent/60 cursor-pointer"
      >
        {content}
      </a>
    )
  }

  return (
    <div className="card flex flex-col justify-between p-5 transition-colors duration-150">
      {content}
    </div>
  )
}

export function Portal() {
  const [statusFilter, setStatusFilter] = useState<'all' | 'live' | 'pipeline'>('all')
  const [semesterFilter, setSemesterFilter] = useState<string>('ALL')
  const [searchQuery, setSearchQuery] = useState('')
  const [recentIds, setRecentIds] = useState<string[]>(() => getRecentCourseIds())

  useEffect(() => {
    function syncRecent() {
      setRecentIds(getRecentCourseIds())
    }
    window.addEventListener(RECENT_COURSES_EVENT, syncRecent)
    window.addEventListener('storage', syncRecent)
    window.addEventListener('pageshow', syncRecent)
    return () => {
      window.removeEventListener(RECENT_COURSES_EVENT, syncRecent)
      window.removeEventListener('storage', syncRecent)
      window.removeEventListener('pageshow', syncRecent)
    }
  }, [])

  const liveCount = useMemo(() => COURSES.filter(c => c.status === 'live').length, [])
  const pipelineCount = useMemo(() => COURSES.filter(c => c.status !== 'live').length, [])
  const semesters = useMemo(() => getUniqueSemesters(COURSES), [])

  const recentCourses = useMemo(
    () =>
      recentIds
        .map(id => COURSES.find(c => c.id === id))
        .filter((c): c is CourseItem => Boolean(c && c.status === 'live')),
    [recentIds]
  )

  const filteredCourses = useMemo(() => {
    return COURSES.filter(course => {
      if (statusFilter === 'live' && course.status !== 'live') return false
      if (statusFilter === 'pipeline' && course.status === 'live') return false
      if (semesterFilter !== 'ALL' && !parseSemesters(course.semester).includes(semesterFilter)) {
        return false
      }
      if (!matchesCourseQuery(course, searchQuery)) return false
      return true
    })
  }, [statusFilter, semesterFilter, searchQuery])

  const shouldGroupBySemester =
    semesterFilter === 'ALL' && statusFilter === 'all' && filteredCourses.length > 6

  const semesterGroups = useMemo(
    () => (shouldGroupBySemester ? groupCoursesBySemester(filteredCourses) : []),
    [shouldGroupBySemester, filteredCourses]
  )

  function handleVisit(courseId: string) {
    setRecentIds(recordCourseVisit(courseId))
  }

  function handleClearRecent() {
    clearRecentCourses()
    setRecentIds([])
  }

  function resetFilters() {
    setStatusFilter('all')
    setSemesterFilter('ALL')
    setSearchQuery('')
  }

  return (
    <div className="mx-auto max-w-[1780px] px-4 sm:px-6 lg:px-10 pb-16">
      <section className="pt-8 pb-6 border-b border-line">
        <div className="max-w-3xl">
          <h1 className="text-2xl sm:text-4xl font-semibold tracking-tight text-fg leading-tight">
            KTU 2024 Course Studios
          </h1>
          <p className="text-sm sm:text-base text-muted mt-2 leading-relaxed">
            In-browser Python, C, Java, and Verilog labs with step-by-step algorithm traces and mapped university PYQs.
          </p>
        </div>

        <div className="mt-6 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search
              size={15}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-subtle pointer-events-none"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Filter by course, code, semester, or topic"
              aria-label="Search courses"
              className="input w-full h-10 pl-10 pr-9"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-subtle hover:text-fg p-1 rounded cursor-pointer"
                aria-label="Clear search"
              >
                <X size={14} />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSemesterFilter('ALL')}
              className={`px-3 py-1.5 text-xs rounded-lg border transition-colors cursor-pointer ${
                semesterFilter === 'ALL'
                  ? 'bg-accent text-accent-fg border-accent font-semibold'
                  : 'bg-elevated border-line text-muted hover:text-fg'
              }`}
            >
              All semesters
            </button>
            {semesters.map(sem => (
              <button
                key={sem}
                type="button"
                onClick={() => setSemesterFilter(sem)}
                className={`px-3 py-1.5 text-xs rounded-lg border transition-colors cursor-pointer ${
                  semesterFilter === sem
                    ? 'bg-accent text-accent-fg border-accent font-semibold'
                    : 'bg-elevated border-line text-muted hover:text-fg'
                }`}
              >
                {sem}
              </button>
            ))}
          </div>
        </div>
      </section>

      {recentCourses.length > 0 && (
        <section className="pt-6 pb-2">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="inline-flex items-center gap-2 text-xs font-medium text-subtle">
              <History size={14} />
              <span>Recently visited</span>
            </div>
            <button
              type="button"
              onClick={handleClearRecent}
              className="text-xs text-subtle hover:text-fg transition-colors cursor-pointer"
            >
              Clear
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {recentCourses.map(course => (
              <a
                key={course.id}
                href={course.route}
                onClick={() => handleVisit(course.id)}
                className="card group flex items-center justify-between gap-3 px-3.5 py-3 hover:border-subtle/50 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <CourseIcon icon={course.icon} size={16} className="text-muted shrink-0" />
                  <div className="min-w-0">
                    <div className="font-medium text-sm text-fg group-hover:text-accent transition-colors truncate">
                      {course.shortLabel || course.title}
                    </div>
                    <div className="text-[11px] font-mono text-subtle truncate">
                      {course.code} · {course.semester}
                    </div>
                  </div>
                </div>
                <ArrowRight
                  size={14}
                  className="text-subtle group-hover:text-fg group-hover:translate-x-0.5 transition-all shrink-0"
                />
              </a>
            ))}
          </div>
        </section>
      )}

      <section id="courses-catalog" className="pt-7 pb-12 border-b border-line scroll-mt-20">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
          <h2 className="text-xl sm:text-2xl font-semibold tracking-tight">
            Course directory
          </h2>

          {pipelineCount > 0 ? (
            <div className="flex items-center p-1 bg-surface rounded-lg border border-line self-start sm:self-auto shrink-0">
              <button
                onClick={() => setStatusFilter('all')}
                className={`px-3 py-1 text-xs rounded-md transition-colors cursor-pointer ${
                  statusFilter === 'all'
                    ? 'bg-accent text-accent-fg font-semibold'
                    : 'font-medium text-muted hover:text-fg'
                }`}
              >
                All ({COURSES.length})
              </button>
              <button
                onClick={() => setStatusFilter('live')}
                className={`px-3 py-1 text-xs rounded-md transition-colors cursor-pointer ${
                  statusFilter === 'live'
                    ? 'bg-accent text-accent-fg font-semibold'
                    : 'font-medium text-muted hover:text-fg'
                }`}
              >
                Live ({liveCount})
              </button>
              <button
                onClick={() => setStatusFilter('pipeline')}
                className={`px-3 py-1 text-xs rounded-md transition-colors cursor-pointer ${
                  statusFilter === 'pipeline'
                    ? 'bg-accent text-accent-fg font-semibold'
                    : 'font-medium text-muted hover:text-fg'
                }`}
              >
                Pipeline ({pipelineCount})
              </button>
            </div>
          ) : (
            <span className="text-xs font-mono text-subtle">
              {filteredCourses.length} of {liveCount} studios
            </span>
          )}
        </div>

        {filteredCourses.length === 0 ? (
          <div className="card p-10 text-center">
            <Layers size={24} className="mx-auto text-subtle mb-3" />
            <h3 className="text-base font-semibold mb-1">No matching courses</h3>
            <p className="text-sm text-muted mb-4">
              Try adjusting your search query or semester filter.
            </p>
            <button type="button" onClick={resetFilters} className="btn btn-primary h-9 px-4 text-xs">
              Reset filters
            </button>
          </div>
        ) : shouldGroupBySemester ? (
          <div className="flex flex-col gap-10">
            {semesterGroups.map(group => (
              <div key={group.semester}>
                <div className="flex items-center justify-between gap-2 mb-4 pb-2 border-b border-line">
                  <div className="flex items-center gap-2.5">
                    <span className="text-xs font-mono font-semibold text-accent">
                      {group.semester}
                    </span>
                    <h3 className="text-base font-semibold tracking-tight">{group.label}</h3>
                  </div>
                  <span className="text-xs text-subtle">
                    {group.courses.length} {group.courses.length === 1 ? 'course' : 'courses'}
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {group.courses.map(course => (
                    <CourseCard key={course.id} course={course} onVisit={handleVisit} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredCourses.map(course => (
              <CourseCard key={course.id} course={course} onVisit={handleVisit} />
            ))}
          </div>
        )}
      </section>

      <section className="pt-10 pb-4 grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
        <div>
          <h3 className="text-sm font-semibold text-fg mb-1.5">Browser runtimes</h3>
          <p className="text-sm text-muted leading-relaxed">
            Run Python, C, Java, and Verilog directly in the browser with no local IDE setup.
          </p>
        </div>
        <div>
          <h3 className="text-sm font-semibold text-fg mb-1.5">Step-by-step traces</h3>
          <p className="text-sm text-muted leading-relaxed">
            Inspect recursion trees, sorting passes, and logic circuits one step at a time.
          </p>
        </div>
        <div>
          <h3 className="text-sm font-semibold text-fg mb-1.5">Request a subject</h3>
          <p className="text-sm text-muted leading-relaxed mb-3">
            Missing a KTU 2024 subject you need for upcoming exams? Let the SAC team know.
          </p>
          <a
            href={LINKS.suggestWhatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:underline"
          >
            <span>Suggest a course</span>
            <ArrowRight size={14} />
          </a>
        </div>
      </section>
    </div>
  )
}
