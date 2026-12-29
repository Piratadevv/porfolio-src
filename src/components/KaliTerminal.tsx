import { useEffect, useRef, useState, type FormEvent } from 'react'
import { indexOfProject, projects, type Project } from '../data/projects'
import { useActions } from './context'
import '../styles/terminal.css'

type TerminalResult =
  | { kind: 'ls' }
  | { kind: 'text'; lines: string[]; tone?: 'error' }

type TerminalEntry = {
  id: number
  command: string
  result: TerminalResult
}

const helpLines = [
  'help               list available commands',
  'ls                 list projects',
  'open <name|index>  open a project dossier',
  'clear              clear the terminal',
]

function findProject(query: string) {
  const term = query
    .trim()
    .replace(/^["']+|["']+$/g, '')
    .replace(/\/+$/, '')
    .toLowerCase()
  if (!term) return undefined
  if (/^\d+$/.test(term)) return projects[Number(term) - 1]
  return (
    projects.find((project) => project.id.toLowerCase() === term) ??
    projects.find((project) => project.shortTitle.toLowerCase() === term) ??
    projects.find((project) => project.title.toLowerCase() === term) ??
    projects.find((project) => project.id.toLowerCase().includes(term)) ??
    projects.find((project) => project.shortTitle.toLowerCase().includes(term)) ??
    projects.find((project) => project.title.toLowerCase().includes(term))
  )
}

function PromptHead() {
  return (
    <>
      <span className="terminal-mint">┌──(</span>
      <span className="terminal-user">abderrahmane</span>
      <span className="terminal-mint">㉿</span>
      <span className="terminal-host">kali</span>
      <span className="terminal-mint">)-[</span>
      <span className="terminal-path">~/projects</span>
      <span className="terminal-mint">]</span>
    </>
  )
}

function PromptTail() {
  return (
    <>
      <span className="terminal-mint">└─</span>
      <span className="terminal-amber">$</span>
    </>
  )
}

function ProjectList({ onOpen }: { onOpen: (project: Project) => void }) {
  return (
    <div className="terminal-listing">
      <p className="terminal-total">total {projects.length}</p>
      <ul className="terminal-list">
        {projects.map((project) => (
          <li key={project.id}>
            <button
              type="button"
              className="terminal-row"
              onClick={() => onOpen(project)}
            >
              <span className="sr-only">Open dossier: </span>
              <span className="terminal-index">{indexOfProject(project)}</span>
              <span className="terminal-slug">{project.id}/</span>
              <span className="terminal-project">
                <span className="terminal-name">{project.shortTitle}</span>
                <span className="terminal-domain">{project.domain}</span>
              </span>
              <span className="terminal-arrow" aria-hidden="true">
                →
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default function KaliTerminal() {
  const { openProject } = useActions()
  const [entries, setEntries] = useState<TerminalEntry[]>(() => [
    { id: 0, command: 'ls -la', result: { kind: 'ls' } },
  ])
  const [value, setValue] = useState('')
  const nextId = useRef(1)
  const outputRef = useRef<HTMLDivElement>(null)
  const mounted = useRef(false)

  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true
      return
    }
    const output = outputRef.current
    if (output) output.scrollTop = output.scrollHeight
  }, [entries])

  function execute(raw: string) {
    const command = raw.trim()
    if (!command) return
    const [name, ...rest] = command.split(/\s+/)
    const verb = name.toLowerCase()
    const argument = rest.join(' ')
    const id = nextId.current++

    if (verb === 'clear') {
      setEntries([])
      return
    }
    if (verb === 'ls') {
      setEntries((current) => [...current, { id, command, result: { kind: 'ls' } }])
      return
    }
    if (verb === 'help') {
      setEntries((current) => [
        ...current,
        { id, command, result: { kind: 'text', lines: helpLines } },
      ])
      return
    }
    if (verb === 'open') {
      const project = findProject(argument)
      if (!project) {
        const lines = argument
          ? [`open: project not found: ${argument}`, 'Run ls or open <name|index>.']
          : ['usage: open <name|index>']
        setEntries((current) => [
          ...current,
          { id, command, result: { kind: 'text', lines, tone: 'error' } },
        ])
        return
      }
      setEntries((current) => [
        ...current,
        {
          id,
          command,
          result: { kind: 'text', lines: [`opening dossier: ${project.shortTitle}`] },
        },
      ])
      openProject(project)
      return
    }
    setEntries((current) => [
      ...current,
      {
        id,
        command,
        result: {
          kind: 'text',
          lines: [`${verb}: command not found. Type help for available commands.`],
          tone: 'error',
        },
      },
    ])
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const command = value.trim()
    if (!command) return
    execute(command)
    setValue('')
  }

  return (
    <div className="terminal" role="group" aria-label="Project terminal">
      <div className="terminal-bar">
        <span className="terminal-dots" aria-hidden="true">
          <span />
          <span />
          <span />
        </span>
        <span className="terminal-bar-title">abderrahmane@kali: ~/projects</span>
      </div>

      <div className="terminal-scroll" ref={outputRef} role="log" aria-label="Terminal output">
        {entries.map((entry) => (
          <div className="terminal-entry" key={entry.id}>
            <div className="terminal-echo">
              <div className="terminal-prompt" aria-hidden="true">
                <span className="terminal-prompt-line">
                  <PromptHead />
                </span>
                <span className="terminal-prompt-line">
                  <PromptTail />
                  <span className="terminal-command"> {entry.command}</span>
                </span>
              </div>
              <span className="sr-only">$ {entry.command}</span>
            </div>
            {entry.result.kind === 'ls' ? (
              <ProjectList onOpen={openProject} />
            ) : (
              <div
                className={
                  entry.result.tone === 'error'
                    ? 'terminal-result terminal-error'
                    : 'terminal-result'
                }
              >
                {entry.result.lines.map((line, index) => (
                  <p key={`${entry.id}-${index}`}>{line}</p>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      <form className="terminal-form" onSubmit={handleSubmit}>
        <div className="terminal-prompt terminal-prompt-input">
          <span className="terminal-prompt-line" aria-hidden="true">
            <PromptHead />
          </span>
          <div className="terminal-input-row">
            <span className="terminal-prompt-tail" aria-hidden="true">
              <PromptTail />
            </span>
            <label className="sr-only" htmlFor="hero-terminal-input">
              Terminal command
            </label>
            <input
              id="hero-terminal-input"
              className="terminal-input-field"
              type="text"
              value={value}
              onChange={(event) => setValue(event.target.value)}
              autoComplete="off"
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="send"
              placeholder="help, ls, open <name>"
            />
          </div>
        </div>
      </form>
    </div>
  )
}
