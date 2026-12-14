import { useState, useRef, useEffect, useMemo } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Menu,
  X,
  LayoutGrid,
  Info,
  ChevronDown,
  Search,
  ArrowRight
} from 'lucide-react'
import { href } from '../lib/router'
import { COURSES } from '../data/courses'
import { CourseIcon } from './CourseIcon'
import {
  groupCoursesBySemester,
  matchesCourseQuery,
  recordCourseVisit
} from '../lib/courseUtils'

export function Navbar({ section }: { section: string }) {
  const [open, setOpen] = useState(false)
  const [coursesOpen, setCoursesOpen] = useState(false)
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [paletteQuery, setPaletteQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)

  const dropdownRef = useRef<HTMLDivElement>(null)
  const paletteInputRef = useRef<HTMLInputElement>(null)
  const paletteListRef = useRef<HTMLDivElement>(null)

  const liveCourses = useMemo(() => COURSES.filter(c => c.status === 'live'), [])
  const groupedLiveCourses = useMemo(() => groupCoursesBySemester(liveCourses), [liveCourses])

  const paletteResults = useMemo(
    () => COURSES.filter(c => matchesCourseQuery(c, paletteQuery)),
    [paletteQuery]
  )

  useEffect(() => {
    setActiveIndex(0)
  }, [paletteQuery, paletteOpen])

  useEffect(() => {
    if (!paletteOpen) return
    const activeEl = paletteListRef.current?.querySelector<HTMLElement>('[data-palette-active="true"]')
    activeEl?.scrollIntoView({ block: 'nearest' })
  }, [activeIndex, paletteOpen])

  useEffect(() => {
    if (paletteOpen) {
      const timer = window.setTimeout(() => paletteInputRef.current?.focus(), 20)
      return () => window.clearTimeout(timer)
    }
    setPaletteQuery('')
  }, [paletteOpen])

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setCoursesOpen(false)
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setCoursesOpen(false)
        setOpen(false)
        setPaletteOpen(prev => !prev)
        return
      }
      if (event.key === 'Escape') {
        setCoursesOpen(false)
        setPaletteOpen(false)
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [])

  function handlePaletteKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (paletteResults.length === 0) return
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setActiveIndex(prev => (prev + 1) % paletteResults.length)
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActiveIndex(prev => (prev - 1 + paletteResults.length) % paletteResults.length)
    } else if (event.key === 'Enter') {
      const target = paletteResults[activeIndex]
      if (target && target.status === 'live') {
        event.preventDefault()
        recordCourseVisit(target.id)
        setPaletteOpen(false)
        window.location.href = target.route
      }
    }
  }

  return (
    <>
      <header className="navbar sticky top-0 z-40 border-b border-line backdrop-blur-xl safe-x">
        <div className="mx-auto max-w-[1780px] flex items-center gap-2 h-16 px-4 sm:px-6 lg:px-10">
          <a href={href('/')} className="group flex items-center gap-2 sm:gap-3 mr-1 sm:mr-3 min-w-0">
            <img src="/ksucet-light.png" alt="KSU CET" className="h-8 sm:h-9 w-auto dark:hidden print:block" />
            <img src="/ksucet-dark.png" alt="KSU CET" className="h-8 sm:h-9 w-auto hidden dark:block print:hidden" />
            <span className="w-px h-7 bg-line mx-0 sm:mx-1" aria-hidden />
            <span className="sac-logo-wrap">
              <img src="/santa-hat.png" alt="" aria-hidden="true" className="santa-hat" />
              <img src="/logo-light.png" alt="SAC LEARN logo" className="h-8 sm:h-9 w-auto dark:hidden print:block" />
              <img src="/logo.png" alt="SAC LEARN logo" className="h-8 sm:h-9 w-auto hidden dark:block print:hidden" />
            </span>
            <span className="leading-tight min-w-0">
              <span className="block font-semibold text-sm sm:text-[15px] whitespace-nowrap">SAC LEARN</span>
              <span className="hidden sm:block text-[11px] text-subtle font-medium">Student Assist Cell · CET</span>
            </span>
          </a>

          <nav className="hidden md:flex items-center gap-1 ml-4">
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setCoursesOpen(o => !o)}
                className={`tab inline-flex items-center gap-1.5 transition-colors ${coursesOpen ? 'text-accent bg-accent-soft' : ''}`}
                aria-expanded={coursesOpen}
              >
                <LayoutGrid size={15} />
                <span>Courses</span>
                <ChevronDown
                  size={14}
                  className={`transition-transform duration-200 ${coursesOpen ? 'rotate-180 text-accent' : 'text-subtle'}`}
                />
              </button>

              <AnimatePresence>
                {coursesOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.98 }}
                    transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute left-1/2 -translate-x-1/2 lg:left-0 lg:translate-x-0 top-full mt-2 w-[min(640px,calc(100vw-2rem))] max-h-[75vh] overflow-y-auto p-3.5 rounded-2xl border border-line bg-[var(--toolbar-bg)] backdrop-blur-2xl shadow-2xl z-50 scrollbar-thin"
                  >
                    <div className="flex items-center justify-between px-2 pb-2 mb-2 border-b border-line/70">
                      <span className="text-[11px] font-semibold tracking-wider uppercase text-subtle">
                        Live Interactive Studios ({liveCourses.length})
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setCoursesOpen(false)
                          setPaletteOpen(true)
                        }}
                        className="inline-flex items-center gap-1.5 text-[11px] text-subtle hover:text-accent transition-colors cursor-pointer"
                      >
                        <Search size={12} />
                        <span>Quick Jump</span>
                        <kbd className="kbd">⌘K</kbd>
                      </button>
                    </div>

                    <div className="flex flex-col gap-3.5">
                      {groupedLiveCourses.map(group => (
                        <div key={group.semester}>
                          <div className="flex items-center justify-between px-2 mb-1.5">
                            <span className="text-[11px] font-semibold uppercase tracking-wider text-accent">
                              {group.label}
                            </span>
                            <span className="text-[11px] text-subtle">
                              {group.courses.length} {group.courses.length === 1 ? 'course' : 'courses'}
                            </span>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                            {group.courses.map(course => {
                              const accent = course.accentColor || '#E6B85C'
                              return (
                                <a
                                  key={course.id}
                                  href={course.route}
                                  onClick={() => {
                                    recordCourseVisit(course.id)
                                    setCoursesOpen(false)
                                  }}
                                  className="group flex items-start gap-2.5 p-2.5 rounded-xl border border-transparent hover:border-line hover:bg-surface-2/80 transition-all"
                                >
                                  <div
                                    className="w-8 h-8 rounded-lg grid place-items-center shrink-0 mt-0.5 group-hover:scale-105 transition-transform"
                                    style={{ backgroundColor: `${accent}1a`, color: accent }}
                                  >
                                    <CourseIcon icon={course.icon} size={16} />
                                  </div>
                                  <div className="min-w-0 flex-1">
                                    <div className="flex items-center justify-between gap-1.5">
                                      <span className="font-semibold text-[13px] text-fg group-hover:text-accent transition-colors truncate">
                                        {course.title}
                                      </span>
                                      <span className="w-1.5 h-1.5 rounded-full bg-good shrink-0" title="Live" />
                                    </div>
                                    <div className="text-[11px] text-subtle mt-0.5 font-mono truncate">
                                      {course.code} · {course.semester}
                                    </div>
                                  </div>
                                </a>
                              )
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <a href={href('/about')} className={`tab ${section === 'about' ? 'tab-active' : ''}`}>
              <Info size={15} />
              <span>About</span>
            </a>
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="btn h-9 px-3 text-xs font-medium text-muted hover:text-fg gap-2"
              aria-label="Search courses (Command+K)"
            >
              <Search size={14} className="text-accent shrink-0" />
              <span className="hidden sm:inline">Search / Quick Jump</span>
              <span className="sm:hidden">Search</span>
              <kbd className="kbd hidden sm:inline-flex items-center">⌘K</kbd>
            </button>

            <button
              className="btn btn-icon md:hidden shrink-0"
              onClick={() => setOpen(o => !o)}
              aria-label="Menu"
            >
              {open ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {open && (
            <motion.nav
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="md:hidden overflow-hidden border-t border-line bg-[var(--toolbar-bg)] backdrop-blur-xl"
            >
              <div className="max-h-[calc(100dvh-4.5rem)] overflow-y-auto p-4 flex flex-col gap-4 scrollbar-thin">
                {groupedLiveCourses.map(group => (
                  <div key={group.semester} className="flex flex-col gap-2">
                    <div className="flex items-center justify-between px-1">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-accent">
                        {group.label}
                      </span>
                      <span className="text-[11px] text-subtle">{group.courses.length}</span>
                    </div>
                    {group.courses.map(course => {
                      const accent = course.accentColor || '#E6B85C'
                      return (
                        <a
                          key={course.id}
                          href={course.route}
                          onClick={() => {
                            recordCourseVisit(course.id)
                            setOpen(false)
                          }}
                          className="flex items-center justify-between gap-3 p-3 rounded-xl border border-line bg-elevated text-sm font-medium"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div
                              className="w-8 h-8 rounded-lg grid place-items-center shrink-0"
                              style={{ backgroundColor: `${accent}1a`, color: accent }}
                            >
                              <CourseIcon icon={course.icon} size={16} />
                            </div>
                            <div className="min-w-0">
                              <div className="truncate font-semibold text-fg">{course.title}</div>
                              <div className="text-[11px] font-mono text-subtle truncate">
                                {course.code} · {course.semester}
                              </div>
                            </div>
                          </div>
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-good-soft text-good shrink-0">
                            Live
                          </span>
                        </a>
                      )
                    })}
                  </div>
                ))}

                <div className="pt-2 border-t border-line flex flex-col gap-1">
                  <a
                    href={href('/about')}
                    onClick={() => setOpen(false)}
                    className="tab justify-start"
                  >
                    <Info size={16} />
                    About SAC Learn
                  </a>
                </div>
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>

      <AnimatePresence>
        {paletteOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.14 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-start justify-center pt-[12vh] px-4"
            onClick={() => setPaletteOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
              onClick={e => e.stopPropagation()}
              className="w-full max-w-xl rounded-2xl border border-line bg-[var(--toolbar-bg)] backdrop-blur-2xl shadow-2xl overflow-hidden"
              role="dialog"
              aria-modal="true"
              aria-label="Quick Jump Course Search"
            >
              <div className="flex items-center gap-3 px-4 py-3 border-b border-line">
                <Search size={17} className="text-accent shrink-0" />
                <input
                  ref={paletteInputRef}
                  type="text"
                  value={paletteQuery}
                  onChange={e => setPaletteQuery(e.target.value)}
                  onKeyDown={handlePaletteKeyDown}
                  placeholder="Search by course title, code, semester, or topic..."
                  className="w-full bg-transparent text-sm text-fg placeholder:text-subtle outline-none"
                />
                {paletteQuery && (
                  <button
                    type="button"
                    onClick={() => setPaletteQuery('')}
                    className="text-subtle hover:text-fg p-1 rounded-md cursor-pointer"
                    aria-label="Clear search"
                  >
                    <X size={15} />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setPaletteOpen(false)}
                  className="kbd cursor-pointer"
                >
                  esc
                </button>
              </div>

              <div ref={paletteListRef} className="max-h-[55vh] overflow-y-auto p-2 scrollbar-thin">
                {paletteResults.length === 0 ? (
                  <div className="py-10 px-4 text-center">
                    <p className="text-sm text-muted">No courses match "{paletteQuery}".</p>
                    <button
                      type="button"
                      onClick={() => setPaletteQuery('')}
                      className="btn btn-sm mt-3"
                    >
                      Clear search
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col gap-1">
                    {paletteResults.map((course, idx) => {
                      const accent = course.accentColor || '#E6B85C'
                      const isActive = idx === activeIndex
                      const isLive = course.status === 'live'
                      return (
                        <a
                          key={course.id}
                          data-palette-active={isActive}
                          href={isLive ? course.route : undefined}
                          onMouseEnter={() => setActiveIndex(idx)}
                          onClick={e => {
                            if (!isLive) {
                              e.preventDefault()
                              return
                            }
                            recordCourseVisit(course.id)
                            setPaletteOpen(false)
                          }}
                          className={`flex items-center justify-between gap-3 p-2.5 rounded-xl border transition-all ${
                            isActive
                              ? 'border-accent/40 bg-accent-soft/60'
                              : 'border-transparent hover:bg-surface-2/60'
                          } ${!isLive ? 'opacity-60 cursor-not-allowed' : ''}`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div
                              className="w-9 h-9 rounded-lg grid place-items-center shrink-0"
                              style={{ backgroundColor: `${accent}1a`, color: accent }}
                            >
                              <CourseIcon icon={course.icon} size={17} />
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="font-semibold text-sm text-fg truncate">
                                  {course.title}
                                </span>
                                {course.shortLabel && (
                                  <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-surface-2 text-subtle shrink-0">
                                    {course.shortLabel}
                                  </span>
                                )}
                              </div>
                              <div className="text-xs text-subtle font-mono truncate mt-0.5">
                                {course.code} · {course.semester}
                                {course.tags.length > 0 ? ` · ${course.tags.slice(0, 2).join(', ')}` : ''}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <span
                              className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                                isLive ? 'bg-good-soft text-good' : 'bg-surface-2 text-subtle'
                              }`}
                            >
                              {isLive ? 'Live' : 'Soon'}
                            </span>
                            {isLive && (
                              <ArrowRight
                                size={14}
                                className={isActive ? 'text-accent' : 'text-subtle'}
                              />
                            )}
                          </div>
                        </a>
                      )
                    })}
                  </div>
                )}
              </div>

              <div className="px-4 py-2 border-t border-line bg-surface/40 flex items-center justify-between text-[11px] text-subtle">
                <div className="flex items-center gap-3">
                  <span><kbd className="kbd">↑↓</kbd> navigate</span>
                  <span><kbd className="kbd">↵</kbd> open</span>
                </div>
                <span>{paletteResults.length} {paletteResults.length === 1 ? 'course' : 'courses'}</span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
