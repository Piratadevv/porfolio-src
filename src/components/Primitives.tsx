import { type ReactNode, useEffect, useRef } from 'react'
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion'
import { Check, Copy, Github, Linkedin, type LucideIcon } from 'lucide-react'
import { links, type LinkName } from '../data/profile'
import { useCalmPointer } from '../hooks/useMedia'
import { ease, spring } from './motion'
import { useActions } from './context'
import TryHackMeLogo from './TryHackMeLogo'

export function Reveal({ children, className }: { children: ReactNode; className?: string }) {
  const reduced = useReducedMotion()
  return (
    <motion.div
      className={className}
      initial={reduced ? false : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.65, ease }}
    >
      {children}
    </motion.div>
  )
}

export function AmbientLight() {
  const follows = useCalmPointer()
  const x = useMotionValue(-1000)
  const y = useMotionValue(-1000)
  const left = useSpring(x, spring)
  const top = useSpring(y, spring)
  useEffect(() => {
    if (!follows) return
    function move(e: PointerEvent) {
      x.set(e.clientX)
      y.set(e.clientY)
    }
    window.addEventListener('pointermove', move)
    return () => window.removeEventListener('pointermove', move)
  }, [follows, x, y])
  return follows ? <motion.div aria-hidden className="ambient" style={{ x: left, y: top }} /> : null
}

export function Magnetic({ children }: { children: ReactNode }) {
  const follows = useCalmPointer()
  const x = useSpring(0, spring)
  const y = useSpring(0, spring)
  return (
    <motion.div
      className="inline-flex"
      style={{ x, y }}
      onPointerMove={(e) => {
        if (!follows) return
        const rect = e.currentTarget.getBoundingClientRect()
        x.set((e.clientX - rect.left - rect.width / 2) * 0.065)
        y.set((e.clientY - rect.top - rect.height / 2) * 0.14)
      }}
      onPointerLeave={() => {
        x.set(0)
        y.set(0)
      }}
    >
      {children}
    </motion.div>
  )
}

export function CopyEmail({ primary = false }: { primary?: boolean }) {
  const { copied, copyEmail } = useActions()
  return (
    <button
      type="button"
      className={`pill copy-button ${primary ? 'primary' : 'secondary'}`}
      onClick={copyEmail}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={String(copied)}
          className="inline-flex items-center gap-2.5"
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.12 }}
        >
          {copied ? <Check size={17} /> : <Copy size={17} />}
          {copied ? 'Copied!' : 'Copy Email'}
        </motion.span>
      </AnimatePresence>
    </button>
  )
}

export const socials: { name: Exclude<LinkName, 'Request CV'>; icon: LucideIcon }[] = [
  { name: 'GitHub', icon: Github },
  { name: 'LinkedIn', icon: Linkedin },
  { name: 'TryHackMe', icon: TryHackMeLogo },
]

export function ExternalLink({
  name,
  children,
  className,
  label,
}: {
  name: LinkName
  children: ReactNode
  className?: string
  label?: string
}) {
  const { openLink } = useActions()
  const href = links[name]
  const isPlaceholder = href === '#'
  return (
    <a
      className={className}
      href={href}
      aria-label={label ?? name}
      title={name}
      target={isPlaceholder ? undefined : '_blank'}
      rel={isPlaceholder ? undefined : 'noopener noreferrer'}
      onClick={(e) => {
        if (isPlaceholder) {
          e.preventDefault()
          openLink(name)
        }
      }}
    >
      {children}
    </a>
  )
}

export function Socials({ labels = false }: { labels?: boolean }) {
  return (
    <div className={`socials flex items-center ${labels ? 'with-labels' : ''}`}>
      {socials.map(({ name, icon: Icon }) => (
        <ExternalLink key={name} name={name}>
          <Icon size={21} />
          {labels && name}
        </ExternalLink>
      ))}
    </div>
  )
}

export function Dialog({
  label,
  onClose,
  children,
  kind,
}: {
  label: string
  onClose: () => void
  children: ReactNode
  kind: 'palette' | 'drawer' | 'viewer'
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = ref.current!
    const overflow = document.body.style.overflow
    const restoreTo = document.activeElement
    el.showModal()
    if (kind !== 'viewer') document.body.style.overflow = 'hidden'
    return () => {
      el.close()
      if (kind !== 'viewer') document.body.style.overflow = overflow
      if (restoreTo instanceof HTMLElement) restoreTo.focus({ preventScroll: true })
    }
  }, [kind])
  return (
    <motion.dialog
      ref={ref}
      className={`dialog-shell ${kind}-shell`}
      aria-label={label}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.22, ease }}
      onCancel={(e) => {
        e.preventDefault()
        e.stopPropagation()
        onClose()
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      {children}
    </motion.dialog>
  )
}
