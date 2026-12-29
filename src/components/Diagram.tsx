import { useId } from 'react'
import { useReducedMotion, motion } from 'framer-motion'
import {
  ArrowUpRight,
  BellRing,
  BrainCircuit,
  ChartNoAxesCombined,
  Cloud,
  Cpu,
  Droplets,
  FileInput,
  GlobeLock,
  ListChecks,
  LockKeyhole,
  Monitor,
  Radio,
  Search,
  Server,
  ShieldCheck,
  UsersRound,
  Waves,
  Waypoints,
  type LucideIcon,
} from 'lucide-react'
import type { Project, ProjectID } from '../data/projects'
import { spring } from './motion'

export function ProjectGlyph({ project, shared = true }: { project: Project; shared?: boolean }) {
  return (
    <motion.span
      className="project-glyph"
      transition={spring}
      layoutId={shared ? `project-icon-${project.id}` : undefined}
    >
      <project.icon size={23} />
    </motion.span>
  )
}

export function Tags({ tags }: { tags: string[] }) {
  return (
    <span className="tags flex flex-wrap gap-1.5">
      {tags.map((tag) => (
        <span key={tag}>{tag}</span>
      ))}
    </span>
  )
}

// Main flow across the top, with a secondary service on a dedicated link.
const ports = [
  [61, 73],
  [230, 73],
  [399, 73],
  [230, 183],
]
const lines = ['M90 73H199', 'M261 73H371', 'M230 153V104']

const components: Record<ProjectID, [LucideIcon, LucideIcon, LucideIcon, LucideIcon]> = {
  soc: [FileInput, ShieldCheck, ChartNoAxesCombined, Cloud],
  audit: [Waypoints, ShieldCheck, Server, UsersRound],
  esp32: [Radio, Cpu, Monitor, Waves],
  hydro: [Droplets, ChartNoAxesCombined, BellRing, BrainCircuit],
  netfreex: [Monitor, LockKeyhole, Server, GlobeLock],
  llm: [ListChecks, BrainCircuit, Search, Cloud],
}

export function Diagram({ project, mini = false }: { project: Project; mini?: boolean }) {
  const key = useId()
  const reduced = useReducedMotion()
  const icons = components[project.id]
  return (
    <svg
      className="diagram"
      viewBox={mini ? '0 24 460 198' : '0 0 460 244'}
      role="img"
      aria-label={`${project.nodes[0]} to ${project.nodes[1]} to ${project.nodes[2]}, with ${project.nodes[3]} connected to ${project.nodes[1]}`}
    >
      <defs>
        <pattern id={key} width="15" height="15" patternUnits="userSpaceOnUse">
          <circle cx="1.5" cy="1.5" r=".9" fill="var(--meta)" opacity=".35" />
        </pattern>
      </defs>
      <path fill={`url(#${key})`} d="M0 0h460v244H0z" />
      {lines.map((d, i) => (
        <g key={d}>
          <path d={d} fill="none" stroke="var(--accent)" opacity=".45" strokeDasharray="3 3" />
          <circle
            r="3"
            fill="var(--accent)"
            opacity=".9"
            transform={
              reduced ? ['translate(140 73)', 'translate(310 73)', 'translate(230 130)'][i] : undefined
            }
          >
            {!reduced && (
              <animateMotion path={d} dur="3.8s" repeatCount="indefinite" begin={`-${i * 1.8}s`} />
            )}
          </circle>
        </g>
      ))}
      {ports.map(([cx, cy], i) => {
        const Icon = icons[i]
        const center = i === 1
        return (
          <g key={`${cx},${cy}`} transform={`translate(${cx} ${cy})`}>
            {center && (
              <rect
                x="-36"
                y="-36"
                width="72"
                height="72"
                rx="21"
                fill="none"
                stroke="var(--accent-line)"
              />
            )}
            <rect
              x="-28"
              y="-28"
              width="56"
              height="56"
              rx="15"
              fill="var(--surface)"
              stroke={center ? 'var(--accent)' : 'var(--line-hover)'}
            />
            <Icon x="-13" y="-13" size={26} color={center ? 'var(--accent)' : 'var(--text)'} />
            {!mini && (
              <text
                y={center ? -48 : 49}
                textAnchor="middle"
                fill={center ? 'var(--accent-ink)' : 'var(--text)'}
                fontSize="13"
                fontFamily="var(--font-mono)"
              >
                {project.nodes[i]}
              </text>
            )}
          </g>
        )
      })}
    </svg>
  )
}

export function Preview({ project }: { project: Project }) {
  return (
    <div className="project-preview" aria-hidden>
      <div className="flex items-center justify-between">
        <span className="eyebrow">
          {project.year} · {project.domain}
        </span>
        <ArrowUpRight size={16} />
      </div>
      <div className="preview-head">
        <h3>{project.title}</h3>
        <Diagram project={project} mini />
      </div>
      <p>{project.mission}</p>
      <Tags tags={project.tags.slice(0, 3)} />
    </div>
  )
}
