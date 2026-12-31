import { motion, useReducedMotion } from 'framer-motion'
import { ArrowDown } from 'lucide-react'
import { CopyEmail, Magnetic, Socials } from './Primitives'
import { ease } from './motion'
import KaliTerminal from './KaliTerminal'

export function Availability() {
  return (
    <span className="status">
      <span className="status-copy">
        Available for PFE Internship
        <span className="status-window">
          <span>
            <span className="sr-only">Starting </span>
            <time dateTime="2027-02">Feb 2027</time>
          </span>
          <svg
            aria-hidden="true"
            viewBox="0 0 44 14"
            width="44"
            height="14"
            fill="none"
            stroke="currentColor"
          >
            <path d="M0 10.5h15l7-7h17" opacity=".65" />
            <circle cx="41" cy="3.5" r="2" />
          </svg>
          <span className="status-duration">
            <span className="sr-only"> for </span>4–6 months
          </span>
        </span>
      </span>
    </span>
  )
}

export default function Hero() {
  const reduced = useReducedMotion()
  const enter = {
    hidden: { y: 18, opacity: 0, filter: 'blur(6px)' },
    visible: { y: 0, opacity: 1, filter: 'blur(0px)', transition: { duration: 0.67, ease } },
  }
  return (
    <section id="about" tabIndex={-1} className="hero" aria-labelledby="hero-title">
      <div className="shell hero-inner">
        <motion.div
          className="hero-copy"
          initial={reduced ? false : 'hidden'}
          animate="visible"
          transition={{ staggerChildren: 0.085 }}
        >
          <motion.div variants={enter}>
            <Availability />
          </motion.div>
          <motion.h1 id="hero-title" variants={enter}>
            Abderrahmane
            <br /> <span>Messaoudi</span>
          </motion.h1>
          <motion.p className="hero-role" variants={enter}>
            Cybersecurity Engineering Student <span>|</span> SOC &amp; Network Security
          </motion.p>
          <motion.p className="hero-intro" variants={enter}>
            Final-year Cybersecurity &amp; Computer Engineering student in Agadir. I design SOC detection
            pipelines, hardened infrastructure, and hands-on security tools.
          </motion.p>
          <motion.div variants={enter} className="hero-actions flex items-center">
            <Magnetic>
              <a className="pill primary" href="#projects">
                View Projects <ArrowDown size={18} />
              </a>
            </Magnetic>
            <CopyEmail />
            <Socials />
          </motion.div>
        </motion.div>
        <div className="schematic">
          <KaliTerminal />
        </div>
      </div>
    </section>
  )
}
