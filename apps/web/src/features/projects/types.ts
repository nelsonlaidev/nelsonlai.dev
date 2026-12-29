import type { Project } from 'content-collections'
import type { listProjects } from './projects.server'

// Advancing within the dialog keeps the original entrance but clears the return target.
export type ProjectTransition = 1 | 2 | 3 | 'advanced' | false

export type ProjectArtwork = Pick<Project, 'icon' | 'model'>

export type ProjectSummary = ReturnType<typeof listProjects>[number]
