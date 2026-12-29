import { useState, type CSSProperties } from 'react'
import { ArrowUpRight, Network } from 'lucide-react'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { domains, projects, type Project, type ProjectID } from '../data/projects'
import { useMedia } from '../hooks/useMedia'
import { useActions } from './context'
import { Preview, ProjectGlyph } from './Diagram'
import { fade } from './motion'
import Signal, { type Point } from './Signal'

// Coordinates share the SVG's 1000 × 570 viewBox. Each branch begins at the hub.
const layout: Record<ProjectID, Point[]> = {
  soc: [
    [500, 285],
    [500, 197],
    [427, 124],
    [243, 124],
  ],
  audit: [
    [500, 285],
    [440, 285],
    [393, 332],
    [205, 332],
  ],
  netfreex: [
    [500, 285],
    [440, 285],
    [416, 309],
    [416, 410],
    [381, 445],
    [255, 445],
  ],
  esp32: [
    [500, 285],
    [560, 285],
    [584, 261],
    [584, 146],
    [619, 111],
    [745, 111],
  ],
  hydro: [
    [500, 285],
    [560, 285],
    [621, 224],
    [795, 224],
  ],
  llm: [
    [500, 285],
    [500, 366],
    [571, 437],
    [751, 437],
  ],
}

// Stop just inside each node so signals never cross a dimmed label.
const routes = projects.map(({ id }) => {
  const path = layout[id]
  const [x, y] = path.at(-1)!
  const endpoint: Point = [x + (x < 500 ? 148 : -148), y]
  return [...path.slice(0, -1), endpoint]
})

function SignalLines({ active }: { active: Project | null }) {
  const reduced = useReducedMotion()
  return (
    <>
      <svg className="map-lines" preserveAspectRatio="none" viewBox="0 0 1000 570" aria-hidden>
        {projects.map((p, i) => {
          const d = 'M' + routes[i].map((point) => point.join(' ')).join(' ')
          return (
            <g
              key={p.id}
              className={active?.id === p.id ? 'lit' : ''}
              opacity={active && active.domain !== p.domain ? 0.35 : 1}
            >
              <path
                fill="none"
                d={d}
                stroke="currentColor"
                vectorEffect="non-scaling-stroke"
                strokeWidth="1.5"
              />
            </g>
          )
        })}
        {[
          [416, 309],
          [584, 261],
          [500, 197],
          [500, 366],
          [440, 285],
          [560, 285],
        ].map(([cx, cy]) => (
          <circle
            key={`${cx},${cy}`}
            cx={cx}
            cy={cy}
            r="3.5"
            fill="var(--canvas)"
            stroke="currentColor"
          />
        ))}
      </svg>
      {!reduced && (
        <div aria-hidden className="signals">
          {projects.map((p, i) => (
            <Signal key={p.id} points={routes[i]} width={1000} height={570} delay={i * 1480} />
          ))}
        </div>
      )}
      <div className="hub" aria-hidden>
        <Network size={28} />
      </div>
    </>
  )
}

export default function TopologyMap() {
  const { openProject } = useActions()
  const [active, setActive] = useState<Project | null>(null)
  const [dismissed, setDismissed] = useState(false)
  const desktop = useMedia('(min-width: 901px)')
  const hover = useMedia('(hover: hover) and (pointer: fine)')
  function activate(project: Project) {
    setActive(project)
    setDismissed(false)
  }
  return (
    <div
      className="map"
      onKeyDown={(e) => {
        if (e.key === 'Escape') setDismissed(true)
      }}
    >
      {desktop && <SignalLines active={active} />}
      {domains.map((domain) => (
        <div key={domain} className="cluster" role="group" aria-label={domain}>
          {projects
            .filter((p) => p.domain === domain)
            .map((p, i) => {
              const [x, y] = layout[p.id].at(-1)!
              const selected = active === p
              const dimmed = active && active.domain !== p.domain
              return (
                <div
                  key={p.id}
                  className={`node-position ${selected ? 'selected' : ''} ${dimmed ? 'dim' : ''}`}
                  style={{ '--x': x / 10 + '%', '--y': y / 5.7 + '%' } as CSSProperties}
                >
                  {i === 0 && (
                    <div className="domain">
                      <span />
                      {domain}
                    </div>
                  )}
                  <button
                    type="button"
                    className="node"
                    aria-haspopup="dialog"
                    onFocus={(e) => {
                      if (e.currentTarget.matches(':focus-visible')) activate(p)
                    }}
                    onBlur={() => setActive(null)}
                    onPointerEnter={(e) => {
                      if (hover && e.pointerType !== 'touch') activate(p)
                    }}
                    onPointerLeave={() => setActive(null)}
                    onClick={() => {
                      setActive(null)
                      openProject(p)
                    }}
                  >
                    <ProjectGlyph project={p} />
                    <span className="node-text">
                      <strong>{p.shortTitle}</strong>
                      <span>{p.tags.slice(0, 2).join(' · ')}</span>
                    </span>
                    <ArrowUpRight size={17} />
                  </button>
                  <AnimatePresence>
                    {desktop && selected && !dismissed && (
                      <motion.div
                        className={`preview-float ${x > 500 ? 'left-preview' : ''}`}
                        initial={{
                          opacity: 0,
                          x: x > 500 ? 8 : -8,
                          y: y > 285 ? 'calc(-100% - 48px)' : '48px',
                        }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, transition: { duration: 0.1 } }}
                        transition={{ ...fade, delay: 0.075 }}
                      >
                        <Preview project={p} />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )
            })}
        </div>
      ))}
    </div>
  )
}
