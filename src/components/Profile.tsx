import { useEffect, useState } from 'react'
import { ArrowUp, ArrowDownToLine, BriefcaseBusiness, GraduationCap, MapPin } from 'lucide-react'
import { email, journey } from '../data/profile'
import BentoSkills from './BentoSkills'
import { CopyEmail, ExternalLink, Magnetic, Reveal, Socials } from './Primitives'

const agadir = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Africa/Casablanca',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
})
function Clock() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000)
    return () => window.clearInterval(timer)
  }, [])
  return (
    <span className="clock mono">
      <MapPin size={15} /> Agadir, Morocco <time dateTime={now.toISOString()}>{agadir.format(now)}</time>
    </span>
  )
}

export default function Profile() {
  return (
    <>
      <BentoSkills />
      <section id="journey" className="shell section" tabIndex={-1} aria-labelledby="journey-title">
        <div className="section-head">
          <h2 id="journey-title">Journey</h2>
        </div>
        <ol className="timeline">
          {journey.map((entry, i) => {
            const Icon = i === 0 ? BriefcaseBusiness : GraduationCap
            return (
              <li key={entry.dates}>
                <Reveal className="milestone">
                  <span className="mono">{entry.dates}</span>
                  <span className="milestone-icon">
                    <Icon size={19} />
                  </span>
                  <div>
                    <h3>{entry.title}</h3>
                    <p>{entry.place}</p>
                    {entry.description && <p>{entry.description}</p>}
                  </div>
                </Reveal>
              </li>
            )
          })}
        </ol>
      </section>
      <section
        id="contact"
        className="shell section contact"
        tabIndex={-1}
        aria-labelledby="contact-title"
      >
        <Reveal>
          <h2 id="contact-title">
            Looking for a sharp, hands-on security intern for <span>February 2027?</span>
          </h2>
          <p>
            I’m looking for a 4–6 month PFE graduation internship in cybersecurity and networking in
            Morocco or France.
          </p>
          <a className="mail" href={`mailto:${email}`}>
            {email}
          </a>
          <div className="flex gap-3 justify-center flex-wrap">
            <Magnetic>
              <CopyEmail primary />
            </Magnetic>
            <ExternalLink name="Download CV" className="pill secondary">
              <ArrowDownToLine size={17} />
              Download CV
            </ExternalLink>
          </div>
          <Socials labels />
        </Reveal>
      </section>
      <footer className="shell">
        <Clock />
        <span>Built with calm precision</span>
        <a href="#about">
          Back to top <ArrowUp size={16} />
        </a>
      </footer>
    </>
  )
}
