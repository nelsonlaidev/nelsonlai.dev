import type { ProjectSummary } from './types'

export function projectCaption(project: ProjectSummary) {
  return {
    aliases: [
      project.slug,
      project.description,
      project.card,
      project.summary,
      project.icon,
      project.dateCreated.slice(0, 4),
      ...(project.tags ?? []),
      ...project.techstack,
      ...(project.programmingLanguages ?? []),
    ].join(' '),
    summary: project.summary ?? project.description,
    note: project.note,
    card: project.card ?? project.description,
    tags: (project.tags ?? project.techstack).join(' · '),
  }
}

export const pageWidth = 'mx-auto w-[min(84%,1180px)] max-[1101px]:w-[89%] max-[921px]:w-[91%] max-[561px]:w-[89.5%]'
export const displayCase =
  'relative isolate overflow-hidden rounded-[18px] border border-edge [--paper:color-mix(in_srgb,var(--card)_73%,var(--background))] bg-[radial-gradient(circle,var(--rim)_.85px,transparent_1px),linear-gradient(165deg,var(--paper),var(--card))] bg-size-[16px_16px,auto] [background-position:center_2px,0_0]'
export const stripe =
  'after:absolute after:top-[1.2rem] after:left-[1.3rem] after:h-1.5 after:w-10 after:bg-(image:--project-stripe)'
