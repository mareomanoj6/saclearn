import coursesData from './courses.json'

export interface CourseItem {
  id: string
  code: string
  title: string
  shortLabel?: string
  navSubtitle?: string
  semester: string
  scheme: string
  credits: number
  category: string
  status: 'live' | 'development' | 'planned'
  description: string
  route: string
  accentColor: string
  icon?: string
  tags: string[]
  metrics?: {
    modules: number
    topics: number
    visualizers: number
  }
}

export const COURSES: CourseItem[] = coursesData as CourseItem[]
