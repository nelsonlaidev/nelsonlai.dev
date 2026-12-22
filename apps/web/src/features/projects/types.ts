import type { Project } from 'content-collections'

// Advancing within the dialog keeps the original entrance but clears the return target.
export type ProjectTransition = number | 'advanced' | false

export type ProjectArtwork = Pick<Project, 'icon' | 'model'>

export type ProjectSummary = Pick<
  Project,
  | 'slug'
  | 'github'
  | 'homepage'
  | 'programmingLanguages'
  | 'featured'
  | 'summary'
  | 'note'
  | 'card'
  | 'tags'
  | 'icon'
  | 'model'
  | 'ogVersion'
  | 'title'
  | 'description'
  | 'techstack'
  | 'schemaType'
  | 'dateCreated'
>
