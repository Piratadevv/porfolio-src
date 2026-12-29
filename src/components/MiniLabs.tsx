import { useState } from 'react'
import {
  Activity,
  ChevronRight,
  LockKeyhole,
  Monitor,
  Radio,
  Router,
  Search,
  Server,
  ShieldCheck,
} from 'lucide-react'
import { motion } from 'framer-motion'
import type { Project } from '../data/projects'
import { spring } from './motion'

type Lab = NonNullable<Project['lab']>
const alerts = [
  {
    time: '14:32:07',
    tactic: 'Execution',
    host: 'WIN-01',
    name: 'Unusual process launch',
    rule: '100201',
  },
  {
    time: '14:30:42',
    tactic: 'Persistence',
    host: 'WIN-02',
    name: 'Startup entry changed',
    rule: '100214',
  },
  {
    time: '14:29:18',
    tactic: 'Discovery',
    host: 'WIN-01',
    name: 'System information query',
    rule: '100225',
  },
  {
    time: '14:27:59',
    tactic: 'Execution',
    host: 'WIN-03',
    name: 'Script execution flagged',
    rule: '100202',
  },
]

function AlertStream() {
  const [query, setQuery] = useState('')
  const [tactic, setTactic] = useState('All')
  const shown = alerts.filter((event) =>
    Object.values(event).join(' ').toLowerCase().includes(query.toLowerCase().trim()),
  )
  const matches = shown.filter((event) => event.tactic === tactic)

  return (
    <>
      <label className="lab-search">
        <Search size={16} />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter by host, rule or alert…"
          aria-label="Filter alerts"
        />
      </label>
      <p className="label">MITRE ATT&amp;CK tactics</p>
      <div className="tactics" role="group" aria-label="Highlight matching rules">
        {['All', 'Execution', 'Persistence', 'Discovery'].map((name) => (
          <button
            type="button"
            key={name}
            aria-pressed={name === tactic}
            onClick={() => setTactic(name)}
          >
            {name}
          </button>
        ))}
      </div>
      <p className="lab-count mono" role="status">
        {tactic === 'All'
          ? `${shown.length} alerts`
          : `${matches.length} of ${shown.length} rules match`}
      </p>
      <ul className="stream">
        {shown.map((event) => (
          <li key={event.rule} className={event.tactic === tactic ? 'match' : ''}>
            <span className="mono">{event.time}</span>
            <span>
              {event.name}
              <small className="mono">
                {event.host} · {event.tactic}
              </small>
            </span>
            <span className="mono">#{event.rule}</span>
          </li>
        ))}
      </ul>
      {!shown.length && <p className="label">No matching events. Try a host like WIN-01.</p>}
    </>
  )
}

const bands = [
  { name: '433 MHz', radio: 'CC1101', range: '433.92 MHz', protocol: 'Sub-GHz RF', level: '−68 dBm' },
  {
    name: '2.4 GHz',
    radio: 'nRF24L01',
    range: '2.400–2.525 GHz',
    protocol: '2.4 GHz ISM',
    level: 'Carrier detected',
  },
  { name: 'BLE', radio: 'ESP32', range: '2.402–2.480 GHz', protocol: 'Bluetooth LE', level: '−74 dBm' },
]
function BandSelector() {
  const [band, setBand] = useState(0)
  const data = bands[band]
  return (
    <>
      <div className="segmented" role="group" aria-label="Frequency band">
        {bands.map(({ name }, i) => (
          <button key={name} aria-pressed={band === i} onClick={() => setBand(i)}>
            {band === i && (
              <motion.span className="segment-active" layoutId="band" transition={spring} />
            )}
            <span>{name}</span>
          </button>
        ))}
      </div>
      <div className="spectrum" aria-hidden>
        {Array.from({ length: 55 }, (_, i) => {
          const freq = [11, 28, 42][band]
          const intensity =
            0.07 + Math.abs(Math.sin(i * 8.4)) * 0.12 + Math.exp(-((i - freq) ** 2) / 10) * 0.79
          return (
            <motion.span key={i} initial={false} animate={{ scaleY: intensity }} transition={spring} />
          )
        })}
      </div>
      <dl className="readout" aria-live="polite">
        {Object.entries({
          Transceiver: data.radio,
          Frequency: data.range,
          Interface: data.protocol,
          Signal: data.level,
        }).map(([name, value]) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </>
  )
}

function RouteSwitch() {
  const [mesh, setMesh] = useState(true)
  return (
    <>
      <div className="route-toggle">
        <button role="switch" aria-checked={mesh} className="switch" onClick={() => setMesh(!mesh)}>
          <span>
            <motion.span initial={false} animate={{ x: mesh ? 18 : 0 }} transition={spring} />
          </span>{' '}
          Tailscale mesh
        </button>
        <span className="mono">{mesh ? 'Enabled' : 'Disabled'}</span>
      </div>
      <div className={`route ${mesh ? 'online' : ''}`}>
        <span>
          <Monitor />
          Device
        </span>
        <ChevronRight size={16} />
        <span>
          {mesh ? <LockKeyhole /> : <Router />}
          {mesh ? 'Tailscale' : 'Public WAN'}
        </span>
        <ChevronRight size={16} />
        <span>
          <Server />
          Proxmox
        </span>
      </div>
      <dl className="readout" aria-live="polite">
        <div>
          <dt>Route</dt>
          <dd>{mesh ? 'Encrypted' : 'Blocked'}</dd>
        </div>
        <div>
          <dt>Latency</dt>
          <dd>{mesh ? '24 ms' : 'Unreachable'}</dd>
        </div>
        <div>
          <dt>Public service ports</dt>
          <dd>0 open</dd>
        </div>
      </dl>
      <p className="lab-note">
        {mesh
          ? 'The device reaches NetFreex through a private, encrypted tunnel.'
          : 'With the mesh off, the service stays private. There’s no inbound route from the public internet.'}
      </p>
    </>
  )
}

const labs = {
  alerts: { title: 'SOC alert stream', component: AlertStream, icon: ShieldCheck },
  bands: { title: 'Radio spectrum', component: BandSelector, icon: Radio },
  routing: { title: 'Private routing', component: RouteSwitch, icon: Activity },
}
export default function MiniLab({ name }: { name: Lab }) {
  const { title, component: Demo, icon: Icon } = labs[name]
  return (
    <section className="lab" aria-label={title}>
      <div className="lab-title">
        <h3>
          <Icon size={19} />
          {title}
        </h3>
        <span className="eyebrow">Simulation</span>
      </div>
      <Demo />
    </section>
  )
}
