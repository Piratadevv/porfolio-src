import { useRef, useState, useLayoutEffect } from 'react'
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion'
import { ArrowUpRight, Layers, List, Waypoints } from 'lucide-react'
import { indexOfProject, projects, type Project } from '../data/projects'
import { useCalmPointer } from '../hooks/useMedia'
import { useActions } from './context'
import { Diagram, ProjectGlyph, Tags } from './Diagram'
import TopologyMap from './TopologyMap'
import { ease, spring } from './motion'

const views = [
  { name: 'Projects', icon: Waypoints, component: TopologyMap },
  { name: 'Stack', icon: Layers, component: Stack },
  { name: 'Archive', icon: List, component: Archive },
]
const defaultView = views.find((view) => view.name === 'Stack')!

function Folder({ project, index }: { project: Project; index: number }) {
  const { openProject } = useActions()
  const ref = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  const pinnedTop = 90 + index * 10
  // A tall card must scroll normally so its last line is always reachable.
  useLayoutEffect(() => {
    const card = ref.current!
    const fit = () => {
      card.style.position = card.offsetHeight + pinnedTop + 20 > window.innerHeight ? 'relative' : ''
      card.style.top = card.style.position ? 'auto' : pinnedTop + 'px'
    }
    const observer = new ResizeObserver(fit)
    observer.observe(card)
    window.addEventListener('resize', fit)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', fit)
    }
  }, [pinnedTop])
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'start start'] })
  const scale = useTransform(scrollYProgress, [0.15, 0.75, 1], [0.96, 1, 0.96])
  return (
    <div className="folder-position" ref={ref}>
      <motion.button
        className="folder"
        style={{ scale: reduced ? 1 : scale }}
        aria-haspopup="dialog"
        onClick={() => openProject(project)}
      >
        <span className="folder-copy">
          <span className="flex items-center gap-4">
            <ProjectGlyph project={project} />
            <span className="eyebrow">
              {indexOfProject(project)} / 06 · {project.year}
            </span>
          </span>
          <span className="folder-title">{project.title}</span>
          <span className="folder-summary">{project.summary}</span>
          <Tags tags={project.tags} />
          <span className="open-link">
            Open dossier <ArrowUpRight size={18} />
          </span>
        </span>
        <span className="folder-diagram">
          <Diagram project={project} />
        </span>
      </motion.button>
    </div>
  )
}

function Stack() {
  return (
    <div className="stack">
      {projects.map((project, index) => (
        <Folder key={project.id} project={project} index={index} />
      ))}
    </div>
  )
}

function Archive() {
  const { openProject } = useActions()
  const [active, setActive] = useState<Project | null>(null)
  const follows = useCalmPointer()
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const left = useSpring(x, spring)
  const top = useSpring(y, spring)
  return (
    <div
      className="archive"
      onPointerMove={(e) => {
        if (!follows) return
        x.set(e.clientX + 284 < window.innerWidth ? e.clientX + 22 : e.clientX - 274)
        y.set(e.clientY > 225 ? e.clientY - 212 : e.clientY + 20)
      }}
      onPointerLeave={() => setActive(null)}
    >
      <table>
        <thead>
          <tr>
            {['Project', 'Domain', 'Stack', 'Year'].map((col) => (
              <th key={col} scope="col">
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {projects.map((p) => (
            <tr
              key={p.id}
              onPointerEnter={() => {
                if (follows) setActive(p)
              }}
              onPointerLeave={() => setActive(null)}
              onClick={() => {
                setActive(null)
                openProject(p)
              }}
            >
              <td>
                <button
                  type="button"
                  aria-haspopup="dialog"
                  className="flex text-left items-center gap-4"
                >
                  <ProjectGlyph project={p} />
                  <span>
                    {p.shortTitle}
                    <small>{p.domain}</small>
                    <small className="compact-stack">{p.tags.slice(0, 2).join(' · ')}</small>
                  </span>
                </button>
              </td>
              <td>{p.domain}</td>
              <td className="mono">{p.tags.slice(0, 3).join(' · ')}</td>
              <td>
                <span className="flex items-center justify-between gap-3 mono">
                  {p.year}
                  <ArrowUpRight size={17} />
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {follows && (
        <motion.div className="archive-follower" aria-hidden style={{ x: left, y: top }}>
          <AnimatePresence>
            {active && (
              <motion.div
                key={active.id}
                className="thumb"
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.92 }}
                transition={{ duration: 0.18 }}
              >
                <p className="eyebrow">
                  {indexOfProject(active)} / {active.shortTitle}
                </p>
                <Diagram project={active} mini />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  )
}

export default function Projects() {
  const [view, setView] = useState(defaultView)
  return (
    <section
      className="shell section projects"
      id="projects"
      tabIndex={-1}
      aria-labelledby="projects-title"
    >
      <div className="section-head">
        <h2 id="projects-title">
          Selected projects<sup>06</sup>
        </h2>
        <div role="group" aria-label="Project view" className="segmented">
          {views.map((v) => (
            <button key={v.name} aria-pressed={v === view} onClick={() => setView(v)}>
              {v === view && (
                <motion.span layoutId="view-tab" className="segment-active" transition={spring} />
              )}
              <v.icon size={17} />
              <span>{v.name}</span>
            </button>
          ))}
        </div>
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={view.name}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25, ease }}
        >
          <view.component />
        </motion.div>
      </AnimatePresence>
    </section>
  )
}
