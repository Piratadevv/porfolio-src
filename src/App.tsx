import { AnimatePresence, MotionConfig, motion } from 'framer-motion'
import { useCallback, useEffect, useRef, useState } from 'react'
import { email, links, type Section, type LinkName } from './data/profile'
import type { Project } from './data/projects'
import { ActionContext } from './components/context'
import Header from './components/Header'
import Hero from './components/Hero'
import { AmbientLight } from './components/Primitives'
import { spring } from './components/motion'
import Projects from './components/Projects'
import Profile from './components/Profile'
import ProjectDrawer from './components/ProjectDrawer'
import CommandPalette from './components/CommandPalette'

type Overlay = { type: 'palette' } | { type: 'project'; project: Project } | null

export default function App() {
  const [overlay, setOverlay] = useState<Overlay>(null)
  const [paper, setPaper] = useState(() => document.documentElement.dataset.theme === 'paper')
  const [toast, setToast] = useState('')
  const [copied, setCopied] = useState(false)
  const timer = useRef<number | undefined>(undefined)
  const destination = useRef<Section | null>(null)
  const close = useCallback(() => setOverlay(null), [])

  useEffect(() => {
    document.documentElement.dataset.theme = paper ? 'paper' : 'dark'
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', paper ? '#F4F1EA' : '#0C0D10')
    try {
      localStorage.setItem('am-theme', paper ? 'paper' : 'dark')
    } catch {
      /* Session-only theme */
    }
  }, [paper])
  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setOverlay((previous) => (previous?.type === 'palette' ? null : { type: 'palette' }))
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => {
      window.removeEventListener('keydown', handleKey)
      window.clearTimeout(timer.current)
    }
  }, [])

  function notify(message: string, success = false) {
    setToast(message)
    setCopied(success)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(
      () => {
        setToast('')
        setCopied(false)
      },
      success ? 2000 : 4500,
    )
  }

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(email)
      notify('Email copied to clipboard', true)
    } catch {
      const field = document.createElement('textarea')
      field.value = email
      field.style.cssText = 'position:fixed;top:0;opacity:0'
      const focused = document.activeElement
      ;(document.querySelector('dialog[open]') ?? document.body).append(field)
      field.select()
      let ok = false
      try {
        ok = document.execCommand('copy')
      } catch {
        /* Let the user select the address */
      }
      field.remove()
      if (focused instanceof HTMLElement) focused.focus({ preventScroll: true })
      notify(ok ? 'Email copied to clipboard' : email, ok)
    }
  }
  function openLink(name: LinkName) {
    if (links[name] === '#') {
      notify(
        name === 'Download CV'
          ? 'CV available on request. Please email me.'
          : `${name} link coming soon.`,
      )
    } else {
      window.open(links[name], '_blank', 'noopener,noreferrer')
    }
  }
  function goTo(section: Section) {
    destination.current = section
    close()
  }
  function jumpAfterClose() {
    const section = destination.current
    destination.current = null
    if (!section) return
    requestAnimationFrame(() => {
      const el = document.getElementById(section.toLowerCase())
      el?.focus({ preventScroll: true })
      el?.scrollIntoView()
      history.replaceState(null, '', `#${section.toLowerCase()}`)
    })
  }
  return (
    <MotionConfig reducedMotion="user" transition={spring}>
      <ActionContext.Provider
        value={{
          paper,
          toggleTheme: () => setPaper((p) => !p),
          copied,
          copyEmail,
          openLink,
          openProject: (project) => setOverlay({ type: 'project', project }),
          openPalette: () => setOverlay({ type: 'palette' }),
          goTo,
          close,
        }}
      >
        <a className="skip" href="#projects">
          Skip to projects
        </a>
        <Header />
        <main>
          <Hero />
          <Projects />
          <Profile />
        </main>
        <AmbientLight />
        <AnimatePresence mode="wait" onExitComplete={jumpAfterClose}>
          {overlay?.type === 'palette' && <CommandPalette key="palette" />}
          {overlay?.type === 'project' && <ProjectDrawer key="drawer" project={overlay.project} />}
        </AnimatePresence>
        <div role="status" aria-live="polite">
          <AnimatePresence>
            {toast && (
              <motion.div
                className="toast"
                initial={{ x: '-50%', y: 12, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 8, opacity: 0 }}
              >
                {toast}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </ActionContext.Provider>
    </MotionConfig>
  )
}
