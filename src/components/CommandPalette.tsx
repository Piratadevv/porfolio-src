import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import {
  ArrowUpRight,
  CornerDownLeft,
  Copy,
  Hash,
  Mail,
  Moon,
  Search,
  Sun,
  type LucideIcon,
} from 'lucide-react'
import { projects } from '../data/projects'
import { sections } from '../data/profile'
import { useActions } from './context'
import { Dialog, socials } from './Primitives'
import { spring } from './motion'

type CommandItem = { label: string; kind: string; icon: LucideIcon; keywords?: string; run: () => void }

export default function CommandPalette() {
  const { close, goTo, copyEmail, openLink, openProject, paper, toggleTheme } = useActions()
  const [query, setQuery] = useState('')
  const [highlight, setHighlight] = useState(0)
  const list = useRef<HTMLDivElement>(null)

  const commands: CommandItem[] = [
    ...sections.map((s) => ({ label: s, kind: 'Jump to', icon: Hash, run: () => goTo(s) })),
    {
      label: 'Copy Email',
      kind: 'Action',
      icon: Copy,
      run: () => {
        copyEmail()
        close()
      },
    },
    {
      label: paper ? 'Dark mode' : 'Paper mode',
      kind: 'Action',
      icon: paper ? Moon : Sun,
      keywords: 'theme light dark',
      run: () => {
        toggleTheme()
        close()
      },
    },
    ...projects.map((p) => ({
      label: p.title,
      kind: 'Project',
      icon: p.icon,
      keywords: [p.shortTitle, p.domain, ...p.tags].join(' '),
      run: () => openProject(p),
    })),
    ...socials.map((s) => ({
      label: s.name,
      kind: 'Link',
      icon: s.icon,
      run: () => {
        openLink(s.name)
        close()
      },
    })),
    {
      label: 'Request CV',
      icon: Mail,
      kind: 'Link',
      keywords: 'email resume',
      run: () => {
        openLink('Request CV')
        close()
      },
    },
  ]
  const results = commands.filter((item) =>
    query
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .every((word) => [item.label, item.keywords, item.kind].join(' ').toLowerCase().includes(word)),
  )
  useEffect(() => {
    list.current
      ?.querySelector('[aria-selected="true"]')
      ?.scrollIntoView({ block: 'nearest', behavior: 'instant' })
  }, [highlight, query])

  return (
    <Dialog label="Command palette" kind="palette" onClose={close}>
      <motion.div
        className="palette"
        initial={{ y: -10, scale: 0.98 }}
        animate={{ y: 0, scale: 1 }}
        exit={{ y: -6, scale: 0.99 }}
        transition={spring}
      >
        <div className="palette-field">
          <Search size={22} />
          <input
            aria-label="Search commands and projects"
            role="combobox"
            aria-autocomplete="list"
            aria-expanded="true"
            aria-controls="commands"
            aria-activedescendant={results.length ? `item-${highlight}` : undefined}
            placeholder="Search projects, pages, actions…"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value)
              setHighlight(0)
            }}
            onKeyDown={(e) => {
              if (!results.length || e.nativeEvent.isComposing) return
              if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                e.preventDefault()
                setHighlight(
                  (highlight + (e.key === 'ArrowDown' ? 1 : -1) + results.length) % results.length,
                )
              } else if (e.key === 'Enter') {
                e.preventDefault()
                results[highlight].run()
              }
            }}
          />
          <button onClick={close} aria-label="Esc — Close palette">
            <kbd>Esc</kbd>
          </button>
        </div>
        <div className="results" id="commands" role="listbox" aria-label="Results" ref={list}>
          {results.map(({ label, icon: Icon, kind, run }, index) => (
            <div
              key={label}
              id={`item-${index}`}
              role="option"
              aria-selected={index === highlight}
              onPointerMove={(event) => {
                if (event.movementX || event.movementY) setHighlight(index)
              }}
              onMouseDown={(e) => e.preventDefault()}
              onClick={run}
            >
              <Icon size={19} />
              <span>{label}</span>
              <small className="mono">{kind}</small>
              {kind === 'Link' ? <ArrowUpRight size={15} /> : <CornerDownLeft size={15} />}
            </div>
          ))}
        </div>
        {!results.length && <p role="status">No results for “{query}”. Try a tool like Wazuh.</p>}
        <div className="palette-foot">
          <span>
            <kbd>↑</kbd> <kbd>↓</kbd> Navigate
          </span>
          <span>
            <kbd>↵</kbd> Select
          </span>
        </div>
      </motion.div>
    </Dialog>
  )
}
