import { createContext, useContext } from 'react'
import type { Project } from '../data/projects'
import type { LinkName, Section } from '../data/profile'

type Actions = {
  paper: boolean
  toggleTheme: () => void
  copied: boolean
  copyEmail: () => void
  openLink: (name: LinkName) => void
  openProject: (project: Project) => void
  openPalette: () => void
  goTo: (name: Section) => void
  close: () => void
}

export const ActionContext = createContext<Actions | null>(null)
export const useActions = () => useContext(ActionContext)!
