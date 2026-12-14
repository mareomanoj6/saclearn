import type { CSSProperties } from 'react'
import {
  Terminal,
  Cpu,
  Workflow,
  Sigma,
  Code2,
  CircuitBoard,
  BookOpen,
  Globe,
  Layers,
  Sparkles,
  type LucideIcon
} from 'lucide-react'

const ICON_MAP: Record<string, LucideIcon> = {
  terminal: Terminal,
  cpu: Cpu,
  workflow: Workflow,
  sigma: Sigma,
  code2: Code2,
  'circuit-board': CircuitBoard,
  'book-open': BookOpen,
  globe: Globe,
  layers: Layers,
  sparkles: Sparkles
}

export function getCourseIcon(icon?: string): LucideIcon {
  if (!icon) return BookOpen
  return ICON_MAP[icon.toLowerCase()] || BookOpen
}

interface CourseIconProps {
  icon?: string
  size?: number
  className?: string
  style?: CSSProperties
}

export function CourseIcon({ icon, size = 18, className, style }: CourseIconProps) {
  const Icon = getCourseIcon(icon)
  return <Icon size={size} className={className} style={style} />
}
