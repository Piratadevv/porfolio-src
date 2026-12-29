import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useScroll } from 'framer-motion'
import { Command, Menu, Moon, Sun, X } from 'lucide-react'
import { sections, type Section } from '../data/profile'
import { useActions } from './context'
import { spring } from './motion'

function Logo() {
  return (
    <a href="#about" className="logo" aria-label="Abderrahmane Messaoudi, back to top">
      <svg viewBox="0 0 58 34" fill="currentColor" width="54" aria-hidden>
        <path d="M0 32 16 2h6l6 12-4 7-5-10L8 32z" />
        <path d="m13 32 8-15 4 7L37 2h6l13 30h-8l-9-21-11 21z" />
      </svg>
    </a>
  )
}

export default function Header() {
  const [section, setSection] = useState<Section>('About')
  const [small, setSmall] = useState(false)
  const [menu, setMenu] = useState(false)
  const menuButton = useRef<HTMLButtonElement>(null)
  const { scrollYProgress } = useScroll()
  const { paper, toggleTheme, openPalette } = useActions()

  useEffect(() => {
    const targets = sections.map((name) => document.getElementById(name.toLowerCase()))
    function update() {
      setSmall(window.scrollY > 48)
      const end = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4
      const current = targets.reduce(
        (active, el, i) =>
          el && el.getBoundingClientRect().top < window.innerHeight * 0.37 ? i : active,
        0,
      )
      setSection(end ? 'Contact' : sections[current])
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    const observer = new ResizeObserver(update)
    observer.observe(document.body)
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])
  useEffect(() => {
    if (!menu) return
    const dismiss = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenu(false)
        menuButton.current?.focus()
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') setMenu(false)
    }
    window.addEventListener('keydown', dismiss)
    return () => window.removeEventListener('keydown', dismiss)
  }, [menu])
  const navigation = sections.map((name) => (
    <a
      href={`#${name.toLowerCase()}`}
      aria-current={section === name ? 'location' : undefined}
      key={name}
      onClick={() => setMenu(false)}
    >
      {section === name && (
        <motion.span className="nav-active" transition={spring} layoutId="section-active" />
      )}
      <span className="relative">{name}</span>
    </a>
  ))

  return (
    <>
      <header
        className={`header ${small ? 'header-compact' : ''}`}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) setMenu(false)
        }}
      >
        <div className="shell header-content">
          <Logo />
          <nav className="navbar glass" aria-label="Main">
            {navigation}
          </nav>
          <div className="header-tools flex items-center">
            <button
              className="theme-button icon-button"
              title={paper ? 'Dark mode' : 'Paper mode'}
              onClick={toggleTheme}
              aria-label={paper ? 'Switch to dark mode' : 'Switch to paper mode'}
            >
              {paper ? <Moon size={20} /> : <Sun size={21} />}
            </button>
            <button
              className="command-key flex items-center justify-center"
              onClick={() => {
                setMenu(false)
                openPalette()
              }}
              aria-label="Open command palette"
              title="Command palette (Ctrl or ⌘ + K)"
              aria-keyshortcuts="Control+k Meta+k"
            >
              <Command size={16} />
              <span>K</span>
            </button>
            <button
              className="menu-button icon-button"
              aria-controls={menu ? 'mobile-nav' : undefined}
              aria-label={menu ? 'Close menu' : 'Open menu'}
              aria-expanded={menu}
              ref={menuButton}
              onClick={() => setMenu((m) => !m)}
            >
              {menu ? <X /> : <Menu />}
            </button>
          </div>
        </div>
        <AnimatePresence>
          {menu && (
            <motion.nav
              id="mobile-nav"
              className="mobile-nav glass"
              aria-label="Mobile"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
            >
              {navigation}
            </motion.nav>
          )}
        </AnimatePresence>
      </header>
      <div className="progress-rail" aria-hidden>
        <motion.div style={{ scaleY: scrollYProgress }} />
      </div>
    </>
  )
}
