export const email = 'contact.messaoudiabde@gmail.com'
export const cvRequestHref = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email)}&su=${encodeURIComponent('CV Request')}`
export const links = {
  GitHub: 'https://github.com/Piratadevv',
  LinkedIn: 'https://www.linkedin.com/in/abderrahmane-messaoudi/',
  TryHackMe: 'https://tryhackme.com/p/Piratazin',
  'Request CV': cvRequestHref,
}

export const sections = ['About', 'Projects', 'Skills', 'Journey', 'Contact'] as const
export type Section = (typeof sections)[number]
export type LinkName = keyof typeof links

export const journey = [
  {
    dates: 'Aug – Sep 2026',
    title: 'Cybersecurity & DevSecOps Intern',
    place: 'Holding UNIMAGEC, Aït Melloul',
    description:
      'Audited Active Directory and server infrastructure, segmented networks with pfSense and VLANs, and hardened a Laravel/React application against OWASP Top 10 risks.',
  },
  {
    dates: '2024 – 2027',
    title: 'Engineering Cycle in Cybersecurity & Computer Engineering',
    place: 'École Polytechnique d’Agadir (Universiapolis)',
  },
  {
    dates: '2022 – 2024',
    title: 'Preparatory Cycle',
    place: 'École Polytechnique d’Agadir',
  },
]
