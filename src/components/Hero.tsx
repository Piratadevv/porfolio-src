import { useEffect, useRef } from 'react'
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion'
import { ArrowDown } from 'lucide-react'
import { useCalmPointer } from '../hooks/useMedia'
import { CopyEmail, Magnetic, Socials } from './Primitives'
import { ease, spring } from './motion'
import Signal, { type Point } from './Signal'

const traces = [
  'M400 424 269 358 185 400 67 341 -33 391',
  'M400 432 271 367 185 410 67 351 -22 396',
  'M410 420 210 320 210 260 140 225 40 275',
  'M379 393 235 321 235 230 126 175 126 136 60 103',
  'M390 444 240 519 116 457 58 486',
  'M417 442 240 531 116 469 26 514',
  'M409 471 328 512 328 560 215 617',
  'M403 195 245 116 245 69 130 12',
  'M433 210 328 158 328 108 435 55 435 -5',
  'M466 409 614 335 614 273 715 222 776 253 882 200',
  'M465 423 626 342 626 279 716 234 764 258 878 201',
  'M496 412 662 329 715 356 879 274',
  'M489 422 661 336 715 363 870 286',
  'M501 432 622 492 767 420 767 374 856 329',
  'M493 437 622 502 779 424 779 379 868 334',
  'M465 451 580 508 580 555 681 605',
  'M448 464 530 505 530 583 628 632',
  'M481 228 581 178 581 116 760 27',
  'M480 256 696 148 696 101 801 49',
]
const animatedTraces: Point[][] = [0, 4, 10, 13].map((i) => {
  const coords = traces[i].slice(1).split(' ').map(Number)
  return Array.from({ length: coords.length / 2 }, (_, j) => [coords[2 * j], coords[2 * j + 1]])
})
const ports = [
  [185, 400],
  [140, 225],
  [235, 230],
  [240, 519],
  [328, 560],
  [245, 116],
  [435, 55],
  [715, 222],
  [715, 356],
  [622, 492],
  [530, 505],
  [581, 116],
  [696, 148],
]
const crosses = [
  [95, 310],
  [190, 125],
  [339, 68],
  [513, 131],
  [610, 204],
  [760, 310],
  [687, 449],
  [400, 575],
  [283, 465],
  [149, 516],
  [576, 590],
]

function Schematic() {
  const reduced = useReducedMotion()
  const follows = useCalmPointer()
  const scene = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: scene, offset: ['start start', 'end start'] })
  const depth = useTransform(scrollYProgress, [0, 1], [0, 38])
  const x = useSpring(0, spring)
  const y = useSpring(0, spring)

  useEffect(() => {
    if (!follows) return
    function move(event: PointerEvent) {
      x.set(15 * (event.clientX / window.innerWidth - 0.5))
      y.set(15 * (event.clientY / window.innerHeight - 0.5))
    }
    window.addEventListener('pointermove', move)
    return () => window.removeEventListener('pointermove', move)
  }, [follows, x, y])

  return (
    <div aria-hidden className="schematic" ref={scene}>
      <motion.div className="blueprint" style={reduced ? {} : { y: depth }}>
        <motion.div className="mesh-layer" style={follows ? { x, y } : {}}>
          <svg viewBox="0 0 880 640" fill="none">
            <defs>
              <pattern id="isometric" width="80" height="40" patternUnits="userSpaceOnUse">
                <path d="M0 0 80 40M80 0 0 40" stroke="currentColor" strokeWidth=".65" opacity=".44" />
                <circle cx="40" cy="20" r="1.35" fill="currentColor" />
              </pattern>
              <radialGradient id="glow">
                <stop stopColor="currentColor" stopOpacity=".19" />
                <stop offset="1" stopColor="currentColor" stopOpacity="0" />
              </radialGradient>
            </defs>
            <path fill="url(#isometric)" opacity=".39" d="M0 0h880v640H0z" />
            <g stroke="currentColor" strokeWidth="1" strokeLinejoin="round">
              {traces.map((path, i) => (
                <g key={path}>
                  <path d={path} opacity={i % 3 === 0 ? 0.5 : 0.33} />
                </g>
              ))}
              <path
                opacity=".65"
                strokeDasharray="3 7"
                d="M245 116v388M581 116v439M715 222v211M140 225v258M435 55v540"
              />
              {crosses.map(([cx, cy]) => (
                <path key={cx} opacity=".8" d={`M${cx - 5} ${cy}h10m-5 -5v10`} />
              ))}
            </g>
            {ports.map(([cx, cy], i) => (
              <g
                key={i}
                transform={`translate(${cx} ${cy})`}
                className={i === 2 || i === 9 ? 'amber-port' : 'mint-port'}
              >
                <circle r="18" fill="url(#glow)" />
                <circle r="5" stroke="currentColor" opacity=".39" />
                <circle r="2.9" fill="currentColor" />
              </g>
            ))}
          </svg>
          {!reduced && (
            <div className="signals">
              {animatedTraces.map((line, i) => (
                <Signal key={i} points={line} width={880} height={640} delay={i * 1840} />
              ))}
            </div>
          )}
        </motion.div>
      </motion.div>
      <motion.div
        className="processor"
        initial={reduced ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ ease, duration: 0.85 }}
      >
        <img alt="" src="/security-core.webp" width="1254" height="1254" fetchPriority="high" />
      </motion.div>
    </div>
  )
}

export function Availability() {
  return (
    <span className="status">
      <span className="status-radar" aria-hidden="true">
        <svg viewBox="0 0 48 48" fill="none" stroke="currentColor">
          <circle cx="24" cy="24" r="19.5" strokeOpacity=".55" fill="currentColor" fillOpacity=".04" />
          <circle cx="24" cy="24" r="13" opacity=".35" />
          <circle cx="24" cy="24" r="6.5" opacity=".25" />
          <path d="M24 4.5v39M4.5 24h39" opacity=".24" />
          <path d="M24 1v6m0 34v6M1 24h6m34 0h6" />
          <path d="M8 8l2 2m28 28 2 2M8 40l2-2m28-28 2-2" opacity=".45" />
          <g stroke="none" fill="currentColor">
            <circle cx="24" cy="24" r="1.5" />
            <circle cx="15" cy="29" r="1.5" opacity=".55" />
            <circle className="status-echo" cx="33.2" cy="14.8" r="6" />
            <circle cx="33.2" cy="14.8" r="2.7" />
          </g>
        </svg>
      </span>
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
            Engineering calm,
            <br /> resilient systems
            <br /> <span>&amp; security.</span>
          </motion.h1>
          <motion.p variants={enter}>
            <strong>Abderrahmane Messaoudi</strong> — 5th-year Cybersecurity &amp; Computer Engineering
            student in Agadir. I design SOC detection pipelines, hardened infrastructure, and hands-on
            security tools.
          </motion.p>
          <motion.div variants={enter} className="hero-actions flex items-center">
            <Magnetic>
              <a className="pill primary" href="#projects">
                Explore Topology <ArrowDown size={18} />
              </a>
            </Magnetic>
            <CopyEmail />
            <Socials />
          </motion.div>
        </motion.div>
        <Schematic />
      </div>
    </section>
  )
}
