import { useState, useMemo, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  ArrowRight,
  Terminal,
  BookOpen,
  Cpu,
  Sparkles,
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
  const accent = course.accentColor || '#2563eb'
  const metrics = course.metrics

  return (
    <div
      className={`card relative overflow-hidden flex flex-col justify-between p-6 transition-all duration-200 ${
        isLive ? 'border-accent/40 shadow-sm hover:border-accent' : 'border-line/80 hover:border-line'
      }`}
    >
      <div
        className="absolute inset-x-0 top-0 h-1"
        style={{ backgroundColor: accent }}
        aria-hidden
      />

      <div>
        <div className="flex items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className="w-10 h-10 rounded-xl border grid place-items-center shrink-0"
              style={{
                backgroundColor: `${accent}18`,
                color: accent,
                borderColor: `${accent}35`
              }}
            >
              <CourseIcon icon={course.icon} size={20} />
            </div>
            <div className="min-w-0">
              <span className="block text-xs font-mono font-semibold text-fg truncate">
                {course.code}
              </span>
              <span className="block text-[11px] font-medium text-subtle truncate">
                {course.semester} · {course.credits} {course.credits === 1 ? 'Credit' : 'Credits'}
              </span>
            </div>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full shrink-0 ${
              isLive
                ? 'bg-good-soft text-good'
                : isDev
                  ? 'bg-warn-soft text-warn'
                  : 'bg-surface-2 text-subtle'
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                isLive ? 'bg-good animate-pulse' : isDev ? 'bg-warn' : 'bg-subtle'
              }`}
            />
            {isLive ? 'Live Studio' : isDev ? 'In Development' : 'Scheduled'}
          </span>
        </div>

        <h3 className="text-xl font-semibold leading-snug tracking-tight mb-2.5">
          {course.title}
        </h3>

        <p className="text-sm text-muted leading-relaxed mb-4">
          {course.description}
        </p>

        {metrics && (
          <div className="grid grid-cols-3 gap-2 mb-4 p-2.5 rounded-xl bg-surface/70 border border-line/70 text-center">
            <div>
              <div className="text-sm font-semibold text-fg">{metrics.modules}</div>
              <div className="text-[11px] text-subtle">Modules</div>
            </div>
            <div className="border-x border-line/70">
              <div className="text-sm font-semibold text-fg">{metrics.topics}</div>
              <div className="text-[11px] text-subtle">Topics</div>
            </div>
            <div>
              <div className="text-sm font-semibold text-fg">{metrics.visualizers}</div>
              <div className="text-[11px] text-subtle">Labs</div>
            </div>
          </div>
        )}

        <div className="flex flex-wrap gap-1.5 mb-5">
          {course.tags.map(t => (
            <span
              key={t}
              className="text-[11px] px-2 py-0.5 rounded bg-surface text-subtle font-medium border border-line/60"
            >
              {t}
            </span>
          ))}
        </div>
      </div>

      <div className="pt-1">
        {isLive ? (
          <a
            href={course.route}
            onClick={() => onVisit(course.id)}
            className="btn btn-primary w-full h-11 justify-center text-sm font-medium"
          >
            Enter Course Workspace
            <ArrowRight size={16} />
          </a>
        ) : (
          <button
            disabled
            className="btn w-full h-11 justify-center text-sm font-medium opacity-70 cursor-not-allowed bg-surface border border-line"
          >
            <Clock size={15} />
            {isDev ? 'Integration in Progress' : 'Curriculum Scheduled'}
          </button>
        )}
      </div>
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
      <section className="relative pt-6 pb-6 sm:pt-7 sm:pb-7 lg:pt-8 lg:pb-8 border-b border-line">
        <div className="absolute inset-0 -z-10 grid-bg opacity-40 [mask-image:radial-gradient(ellipse_at_top,black,transparent_75%)]" />
        <div className="max-w-4xl">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-accent-soft text-accent border border-accent/20 mb-2.5"
          >
            <Sparkles size={13} />
            <span>KSU CET Academic Excellence Initiative</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.04 }}
            className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight leading-[1.08]"
          >
            Master Engineering Courses{' '}
            <span className="text-accent">Through Interactive Systems.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.08 }}
            className="text-sm sm:text-base text-muted mt-2.5 max-w-3xl leading-relaxed"
          >
            Zero-latency browser compilers, deterministic stepper visualizers, and KTU syllabus-synchronized problem banks.
          </motion.p>
        </div>

        <div className="mt-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-subtle pointer-events-none"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search by course, code, semester, or topic..."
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
              className={`px-3 py-1.5 text-xs rounded-lg border transition-all cursor-pointer ${
                semesterFilter === 'ALL'
                  ? 'bg-[image:var(--accent-gradient)] text-[var(--accent-contrast)] border-transparent font-semibold shadow-sm'
                  : 'bg-[var(--card-glass)] border-line text-muted hover:text-fg'
              }`}
            >
              All Semesters
            </button>
            {semesters.map(sem => (
              <button
                key={sem}
                type="button"
                onClick={() => setSemesterFilter(sem)}
                className={`px-3 py-1.5 text-xs rounded-lg border transition-all cursor-pointer ${
                  semesterFilter === sem
                    ? 'bg-[image:var(--accent-gradient)] text-[var(--accent-contrast)] border-transparent font-semibold shadow-sm'
                    : 'bg-[var(--card-glass)] border-line text-muted hover:text-fg'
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
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-accent">
              <History size={14} />
              <span>Recently Visited</span>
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
            {recentCourses.map(course => {
              const accent = course.accentColor || '#2563eb'
              return (
                <a
                  key={course.id}
                  href={course.route}
                  onClick={() => handleVisit(course.id)}
                  className="card group flex items-center justify-between gap-3 p-3.5 hover:border-accent transition-all"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="w-9 h-9 rounded-lg grid place-items-center shrink-0"
                      style={{ backgroundColor: `${accent}1a`, color: accent }}
                    >
                      <CourseIcon icon={course.icon} size={17} />
                    </div>
                    <div className="min-w-0">
                      <div className="font-semibold text-sm text-fg group-hover:text-accent transition-colors truncate">
                        {course.shortLabel || course.title}
                      </div>
                      <div className="text-[11px] font-mono text-subtle truncate">
                        {course.code} · {course.semester}
                      </div>
                    </div>
                  </div>
                  <ArrowRight
                    size={15}
                    className="text-subtle group-hover:text-accent group-hover:translate-x-0.5 transition-all shrink-0"
                  />
                </a>
              )
            })}
          </div>
        </section>
      )}

      <section id="courses-catalog" className="pt-7 pb-14 sm:pt-8 sm:pb-16 border-b border-line scroll-mt-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <div className="text-xs font-semibold tracking-wider uppercase text-accent mb-1">
              Curriculum Catalog
            </div>
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight">
              Interactive Course Studios
            </h2>
          </div>

          {pipelineCount > 0 ? (
            <div className="flex items-center p-1 bg-[var(--card-glass)] backdrop-blur-md rounded-xl border border-line self-start sm:self-auto shrink-0">
              <button
                onClick={() => setStatusFilter('all')}
                className={`px-3 py-1.5 text-xs rounded-lg transition-all cursor-pointer ${
                  statusFilter === 'all'
                    ? 'bg-[image:var(--accent-gradient)] text-[var(--accent-contrast)] font-semibold shadow-sm'
                    : 'font-medium text-muted hover:text-fg'
                }`}
              >
                All ({COURSES.length})
              </button>
              <button
                onClick={() => setStatusFilter('live')}
                className={`px-3 py-1.5 text-xs rounded-lg transition-all cursor-pointer ${
                  statusFilter === 'live'
                    ? 'bg-[image:var(--accent-gradient)] text-[var(--accent-contrast)] font-semibold shadow-sm'
                    : 'font-medium text-muted hover:text-fg'
                }`}
              >
                Live ({liveCount})
              </button>
              <button
                onClick={() => setStatusFilter('pipeline')}
                className={`px-3 py-1.5 text-xs rounded-lg transition-all cursor-pointer ${
                  statusFilter === 'pipeline'
                    ? 'bg-[image:var(--accent-gradient)] text-[var(--accent-contrast)] font-semibold shadow-sm'
                    : 'font-medium text-muted hover:text-fg'
                }`}
              >
                Pipeline ({pipelineCount})
              </button>
            </div>
          ) : (
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[var(--card-glass)] border border-line text-xs font-medium text-muted self-start sm:self-auto">
              <span className="w-2 h-2 rounded-full bg-good animate-pulse" />
              <span>
                {filteredCourses.length} of {liveCount} Live Studios
              </span>
            </div>
          )}
        </div>

        {filteredCourses.length === 0 ? (
          <div className="card p-10 text-center">
            <Layers size={28} className="mx-auto text-subtle mb-3" />
            <h3 className="text-lg font-semibold mb-1">No matching courses</h3>
            <p className="text-sm text-muted mb-4">
              Try adjusting your search query or semester filter.
            </p>
            <button type="button" onClick={resetFilters} className="btn btn-primary h-9 px-4 text-xs">
              Reset Filters
            </button>
          </div>
        ) : shouldGroupBySemester ? (
          <div className="flex flex-col gap-10">
            {semesterGroups.map(group => (
              <div key={group.semester}>
                <div className="flex items-center justify-between gap-2 mb-4 pb-2 border-b border-line/70">
                  <div className="flex items-center gap-2.5">
                    <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-accent-soft text-accent">
                      {group.semester}
                    </span>
                    <h3 className="text-lg font-semibold tracking-tight">{group.label}</h3>
                  </div>
                  <span className="text-xs text-subtle">
                    {group.courses.length} {group.courses.length === 1 ? 'course' : 'courses'}
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {group.courses.map(course => (
                    <CourseCard key={course.id} course={course} onVisit={handleVisit} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCourses.map(course => (
              <CourseCard key={course.id} course={course} onVisit={handleVisit} />
            ))}
          </div>
        )}

        {(statusFilter === 'all' || statusFilter === 'pipeline') && (
          <div className="mt-8 card p-6 sm:p-8 border border-dashed border-accent/40 bg-surface/50 backdrop-blur-sm flex flex-col lg:flex-row lg:items-center justify-between gap-6 transition-all hover:border-accent">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full text-xs font-semibold bg-accent-soft text-accent border border-accent/20 mb-3">
                <Sparkles size={13} />
                <span>Curriculum Expansion in Progress</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-semibold tracking-tight mb-2">
                More Courses Coming Soon
              </h3>
              <p className="text-sm text-muted leading-relaxed mb-4">
                We are actively digitizing and engineering interactive environments for additional KTU courses. Stepper engines, browser compilers, and syllabus question paper analyses are in development.
              </p>
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs text-subtle font-medium mr-1.5">Planned tracks:</span>
                {['Database Management Systems', 'Operating Systems', 'Computer Networks', 'Formal Languages & Automata'].map(track => (
                  <span key={track} className="text-[11px] font-medium px-2.5 py-1 rounded-md bg-surface text-subtle border border-line">
                    {track}
                  </span>
                ))}
              </div>
            </div>

            <div className="shrink-0">
              <a
                href={LINKS.suggestWhatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary h-11 px-5 text-xs font-semibold justify-center shadow-sm"
              >
                <span>Suggest a Course</span>
                <ArrowRight size={15} />
              </a>
            </div>
          </div>
        )}
      </section>

      <section className="py-12 sm:py-16">
        <div className="max-w-3xl mb-8 sm:mb-10">
          <div className="text-xs font-semibold tracking-wider uppercase text-accent mb-1.5">System Design</div>
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight">Built Different From Static PDF Notes</h2>
          <p className="text-muted text-sm sm:text-base mt-2">
            Traditional engineering study consists of reading static PDFs without runtime feedback. SAC Learn embeds computational environments directly inside the syllabus.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="card p-6 border border-line/80">
            <div className="w-10 h-10 rounded-xl bg-accent-soft text-accent grid place-items-center mb-5">
              <Terminal size={20} />
            </div>
            <h3 className="text-lg font-semibold mb-2">WebAssembly In-Browser Runtimes</h3>
            <p className="text-sm text-muted leading-relaxed">
              Targeted course kernels operating purely inside client browsers via WebAssembly. Zero backend setup, zero server compute costs, and instant code verification.
            </p>
          </div>

          <div className="card p-6 border border-line/80">
            <div className="w-10 h-10 rounded-xl bg-accent-soft text-accent grid place-items-center mb-5">
              <Cpu size={20} />
            </div>
            <h3 className="text-lg font-semibold mb-2">Deterministic State Steppers</h3>
            <p className="text-sm text-muted leading-relaxed">
              Step forward and backward through recursion trees, divide-and-conquer partitions, stack frames, and state lookups with explicit variable mutation watches.
            </p>
          </div>

          <div className="card p-6 border border-line/80">
            <div className="w-10 h-10 rounded-xl bg-accent-soft text-accent grid place-items-center mb-5">
              <BookOpen size={20} />
            </div>
            <h3 className="text-lg font-semibold mb-2">KTU Question Paper Correlation</h3>
            <p className="text-sm text-muted leading-relaxed">
              Previous year university examination problems mapped against syllabus sub-clauses, tagged with frequency trends, mark allocations, and model implementations.
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}
