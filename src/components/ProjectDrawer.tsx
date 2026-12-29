import { useRef } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, ArrowUpRight, X } from 'lucide-react'
import { indexOfProject, projects, type Project } from '../data/projects'
import { useActions } from './context'
import { Diagram, ProjectGlyph, Tags } from './Diagram'
import MiniLab from './MiniLabs'
import ProjectGallery from './ProjectGallery'
import { Dialog } from './Primitives'
import { spring } from './motion'

export default function ProjectDrawer({ project }: { project: Project }) {
  const { close, openProject } = useActions()
  const panel = useRef<HTMLElement>(null)
  const next = projects[(projects.indexOf(project) + 1) % projects.length]
  return (
    <Dialog label="Project dossier" onClose={close} kind="drawer">
      <motion.article
        className="drawer"
        ref={panel}
        layoutScroll
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={spring}
      >
        <header className="drawer-head">
          <span className="mono">
            Project dossier <span>{indexOfProject(project)} / 06</span>
          </span>
          <button className="icon-button" aria-label="Close dossier" onClick={close}>
            <X size={21} />
          </button>
        </header>
        <motion.div
          className="drawer-body"
          key={project.id}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <div className="flex gap-4 items-center">
            <ProjectGlyph project={project} />
            <span className="eyebrow">
              {project.domain} · {project.year}
            </span>
          </div>
          <h2>{project.title}</h2>
          <Tags tags={project.tags} />
          {project.externalLink && (
            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
              <a
                className="open-link hover:underline"
                href={project.externalLink.href}
                target="_blank"
                rel="noopener noreferrer"
              >
                {project.externalLink.label} <ArrowUpRight size={17} />
              </a>
              <span className="text-xs text-(--secondary)">Tailscale access may be required.</span>
            </div>
          )}
          {project.images && <ProjectGallery images={project.images} />}
          <section>
            <h3>Problem</h3>
            <p>{project.problem}</p>
          </section>
          <section>
            <h3>Approach</h3>
            <p>{project.approach}</p>
          </section>
          <section>
            <h3>Architecture</h3>
            <p>{project.architecture}</p>
            <div className="architecture">
              <Diagram project={project} />
            </div>
          </section>
          {project.lab && <MiniLab name={project.lab} />}
          <section>
            <h3>Outcome</h3>
            <p>{project.outcome}</p>
          </section>
          <button
            className="next-project"
            onClick={() => {
              panel.current?.scrollTo({ top: 0, behavior: 'instant' })
              panel.current?.querySelector('button')?.focus({ preventScroll: true })
              openProject(next)
            }}
          >
            <span>
              <span className="eyebrow">Next project</span>
              {next.shortTitle}
            </span>
            <ArrowRight size={20} />
          </button>
        </motion.div>
      </motion.article>
    </Dialog>
  )
}
