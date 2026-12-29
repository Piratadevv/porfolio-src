import {
  BrainCircuit,
  Building2,
  Droplets,
  RadioTower,
  Server,
  ShieldCheck,
  type LucideIcon,
} from 'lucide-react'

export const domains = [
  'Blue Team & SOC',
  'Infrastructure & DevSecOps',
  'Hardware & Offensive',
  'AI & Research',
] as const
export type ProjectID = 'soc' | 'audit' | 'esp32' | 'hydro' | 'netfreex' | 'llm'
export type ProjectImage = { key: string; width: number; height: number; caption: string; alt: string }
export type Project = {
  id: ProjectID
  title: string
  shortTitle: string
  domain: (typeof domains)[number]
  icon: LucideIcon
  year: number
  mission: string
  summary: string
  tags: string[]
  problem: string
  approach: string
  architecture: string
  outcome: string
  // Source, processor, destination and a supporting service.
  nodes: [string, string, string, string]
  lab?: 'alerts' | 'bands' | 'routing'
  externalLink?: { label: string; href: string }
  images?: ProjectImage[]
}

export const projects: Project[] = [
  {
    id: 'soc',
    title: 'Autonomous SOC Lab & Malware Detection',
    shortTitle: 'Autonomous SOC Lab',
    domain: domains[0],
    year: 2026,
    icon: ShieldCheck,
    mission: 'Turn endpoint events into enriched malware alerts.',
    summary:
      'An end-to-end personal SOC combining Wazuh SIEM, OpenSearch, Sysmon, and automated VirusTotal API enrichment with custom MITRE ATT&CK detection rules and real-time dashboards.',
    tags: ['Wazuh', 'OpenSearch', 'Sysmon', 'VirusTotal API', 'MITRE ATT&CK'],
    problem:
      'Windows endpoints generate thousands of events. An analyst investigating a suspicious file needs to see its reputation and the activity around it together.',
    approach:
      'I collected Sysmon events in Wazuh and mapped custom detection rules to MITRE ATT&CK tactics. I automated VirusTotal lookups to bring file reputation into the same investigation.',
    architecture:
      'Wazuh processes endpoint telemetry and enriches matching alerts through the VirusTotal API. OpenSearch indexes the results for live dashboards.',
    outcome:
      'The lab brings endpoint activity, detection rules, and malware reputation together in one searchable timeline.',
    nodes: ['Sysmon', 'Wazuh', 'OpenSearch', 'VirusTotal'],
    lab: 'alerts',
    images: [
      {
        key: 'wazuh',
        width: 1400,
        height: 883,
        caption: 'Wazuh security events dashboard',
        alt: 'Wazuh charts of alerts by agent and MITRE ATT&CK tactic above a list of security events.',
      },
    ],
  },
  {
    id: 'audit',
    title: 'Enterprise Security Audit & DevSecOps Hardening (UNIMAGEC)',
    shortTitle: 'UNIMAGEC Security Audit',
    domain: domains[1],
    year: 2026,
    icon: Building2,
    mission: 'Harden enterprise networks and web applications.',
    summary:
      'A two-month cybersecurity internship auditing Active Directory and server topologies, deploying pfSense firewalls with VLAN segmentation, and hardening a Laravel/React web app against OWASP Top 10 threats.',
    tags: ['Active Directory', 'pfSense', 'VLAN', 'OWASP Top 10', 'Laravel / React'],
    problem:
      'The team needed a clear picture of how identity, network access, and web application security interacted across the enterprise.',
    approach:
      'During my internship at Holding UNIMAGEC, I audited Active Directory and the server topology, deployed pfSense with VLAN segmentation, and reviewed the Laravel/React application against the OWASP Top 10.',
    architecture:
      'pfSense mediates traffic between network segments. The audit covered the directory services and application servers behind those boundaries.',
    outcome:
      'The team gained an audited view of the infrastructure, segmented network access, and a hardened web application.',
    nodes: ['VLANs', 'pfSense', 'App servers', 'Active Directory'],
  },
  {
    id: 'esp32',
    title: 'ESP32 RF & Wireless Auditing Multi-Tool',
    shortTitle: 'ESP32 Wireless Tool',
    domain: domains[2],
    year: 2026,
    icon: RadioTower,
    mission: 'Unify three radio interfaces in one portable tool.',
    summary:
      'A portable, autonomous wireless auditing device built on ESP32 running Bruce firmware with CC1101 sub-GHz and nRF24L01 2.4 GHz transceivers and a custom SPI TFT interface.',
    tags: ['ESP32', 'CC1101', 'nRF24L01', 'Bruce Firmware', 'RF Auditing'],
    problem:
      'Comparing sub-GHz, 2.4 GHz, and Bluetooth Low Energy signals in a lab typically involves switching between separate interfaces.',
    approach:
      'I combined two external transceivers with the ESP32’s built-in Bluetooth functionality, Bruce firmware, and a custom TFT interface.',
    architecture:
      'The ESP32 coordinates the CC1101 and nRF24L01 modules and presents the selected radio interface on the SPI display.',
    outcome:
      'A standalone device brings the radio interfaces together for portable wireless assessments in authorized environments.',
    nodes: ['CC1101', 'ESP32', 'SPI TFT', 'nRF24L01'],
    lab: 'bands',
    images: [
      {
        key: 'esp32',
        width: 1024,
        height: 1024,
        caption: 'ESP32 wireless tool',
        alt: 'Dual-antenna ESP32 device with the Wi-Fi menu on its display, push buttons and three switches.',
      },
    ],
  },
  {
    id: 'hydro',
    title: 'HydroShield — AI/IoT Water-Leak Detection',
    shortTitle: 'HydroShield',
    domain: domains[2],
    year: 2026,
    icon: Droplets,
    mission: 'Detect water leaks from unusual sensor readings.',
    summary:
      'An intelligent IoT leak detection and monitoring system showcased at FEECRA Expo 2026, combining sensor telemetry with automated anomaly alerts.',
    tags: ['IoT', 'AI Anomaly Detection', 'Embedded Systems', 'FEECRA Expo'],
    problem:
      'A slow leak can go unnoticed between manual checks. Raw sensor readings alone give people little indication of when to investigate.',
    approach:
      'I connected embedded sensor telemetry to an anomaly detection system that watches for unusual patterns and triggers alerts.',
    architecture:
      'The monitoring system collects readings from embedded sensors. An AI component evaluates the telemetry and flags anomalies for notification.',
    outcome:
      'HydroShield demonstrated the path from sensor readings to automated water-leak alerts at FEECRA Expo 2026.',
    nodes: ['Sensors', 'Monitor', 'Alerts', 'Anomaly model'],
  },
  {
    id: 'netfreex',
    title: 'Zero-Expose Proxmox & Docker Homelab (“NetFreex”)',
    shortTitle: 'NetFreex Homelab',
    domain: domains[1],
    year: 2026,
    icon: Server,
    mission: 'Reach private services without public inbound ports.',
    summary:
      'A self-hosted media and services stack with Jellyfin, Spotizerr, and Redis, orchestrated inside Proxmox LXC and Docker containers with encrypted Tailscale mesh access and hardened DNS routing.',
    tags: ['Proxmox', 'Docker', 'Tailscale', 'Linux', 'Networking'],
    problem:
      'I wanted access to self-hosted services away from home while keeping their ports closed to the public internet.',
    approach:
      'I organized the services in Docker containers inside Proxmox LXC, hardened DNS routing, and used Tailscale to connect my devices over a private mesh.',
    architecture:
      'An authorized device uses private DNS and an encrypted Tailscale connection to reach the Proxmox host. Docker runs Jellyfin, Spotizerr, and Redis inside LXC.',
    outcome: 'I can reach the media stack remotely over the mesh with no public inbound service ports.',
    nodes: ['Device', 'Tailscale', 'Proxmox', 'Private DNS'],
    lab: 'routing',
    externalLink: { label: 'Open NetFreex', href: 'https://data-container.tailb91adf.ts.net/' },
    images: [
      {
        key: 'netfreex-home',
        width: 2401,
        height: 1203,
        caption: 'Home',
        alt: 'NetFreex home screen with media categories, upcoming episodes and recently added books.',
      },
      {
        key: 'netfreex-shows',
        width: 2401,
        height: 1203,
        caption: 'Shows',
        alt: 'NetFreex series library with poster art, ratings and episode counts.',
      },
      {
        key: 'netfreex-movies',
        width: 2401,
        height: 1203,
        caption: 'Movies',
        alt: 'NetFreex movie library showing film posters, release years and quality labels.',
      },
    ],
  },
  {
    id: 'llm',
    title: 'Local Cybersecurity LLM Auditing Lab',
    shortTitle: 'Security LLM Lab',
    domain: domains[3],
    year: 2026,
    icon: BrainCircuit,
    mission: 'Compare compact language models on lab workflows.',
    summary:
      'Benchmarking compact security-focused LLMs (1B–7B, including WhiteRabbitNeo-2.5-Qwen-2.5-Coder-7B) on TryHackMe web auditing workflows and cloud GPU fine-tuning environments.',
    tags: ['LLM Security', 'Python', 'Qwen-2.5-Coder', 'Web Auditing', 'Colab'],
    problem:
      'Small language models can run on local hardware, but their usefulness for interpreting security lab results varies across tasks.',
    approach:
      'I compared models from 1B to 7B parameters, including WhiteRabbitNeo-2.5-Qwen-2.5-Coder-7B, on consistent TryHackMe lab exercises and explored fine-tuning in cloud GPU environments.',
    architecture:
      'A local Python workflow presents the same lab material to each model and collects outputs for comparison. Colab provides a separate GPU environment.',
    outcome:
      'The lab provides a repeatable way to compare the responses of compact models on the same security exercises.',
    nodes: ['Lab tasks', 'Local LLM', 'Evaluation', 'Colab GPU'],
  },
]

export const indexOfProject = (project: Project) =>
  String(projects.indexOf(project) + 1).padStart(2, '0')
