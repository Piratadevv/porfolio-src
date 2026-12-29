import { BadgeCheck, CodeXml, Cpu, Network, ShieldHalf, ArrowUpRight } from 'lucide-react'
import { ExternalLink, Reveal } from './Primitives'
import TryHackMeLogo from './TryHackMeLogo'

const skills = [
  {
    name: 'Defensive & SOC',
    icon: ShieldHalf,
    items: [
      'Wazuh SIEM',
      'OpenSearch',
      'Sysmon',
      'MITRE ATT&CK',
      'Digital Forensics (Volatility, FTK Imager, Autopsy)',
      'VirusTotal API',
    ],
  },
  {
    name: 'Networking & Infrastructure',
    icon: Network,
    items: [
      'pfSense',
      'VLAN Segmentation',
      'Tailscale Mesh',
      'Proxmox',
      'Docker',
      'Docker Swarm',
      'Oracle 12c',
      'Linux (Fedora / Kali / Arch)',
    ],
  },
  {
    name: 'Offensive & Hardware',
    icon: Cpu,
    items: [
      'Web App Hardening (OWASP Top 10)',
      'ICS/SCADA Testing (Nmap NSE, Metasploit/Modbus)',
      'ESP32 RF Tooling',
      'Applied Cryptography (OpenPGP, OpenSSL)',
    ],
  },
  {
    name: 'Code & AI',
    icon: CodeXml,
    items: ['Python', 'Bash', 'SQL / PL-SQL', 'TypeScript', 'Laravel/React', 'Small Security LLMs'],
  },
]

export default function BentoSkills() {
  return (
    <section className="shell section" id="skills" tabIndex={-1} aria-labelledby="skills-title">
      <div className="section-head">
        <h2 id="skills-title">Skills &amp; toolkit</h2>
      </div>
      <div className="bento">
        {skills.map(({ name, items, icon: Icon }) => (
          <Reveal key={name} className="tile">
            <Icon size={26} />
            <h3>{name}</h3>
            <ul>
              {items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </Reveal>
        ))}
        <Reveal className="tile achievement">
          <div className="flex justify-between items-center gap-2">
            <TryHackMeLogo size={34} />
            <ExternalLink name="TryHackMe" label="@Piratazin on TryHackMe" className="open-link mono">
              @Piratazin <ArrowUpRight size={16} />
            </ExternalLink>
          </div>
          <h3>
            <span>Top 5%</span> TryHackMe
          </h3>
          <p>100+ CTFs solved · SOC Level 1 Path</p>
        </Reveal>
        <Reveal className="tile credentials">
          <BadgeCheck size={26} />
          <h3>Cisco CCNA 1 &amp; 2</h3>
          <p>
            <strong>Languages</strong>
            <br />
            English · French · Arabic / Darija
          </p>
        </Reveal>
      </div>
    </section>
  )
}
