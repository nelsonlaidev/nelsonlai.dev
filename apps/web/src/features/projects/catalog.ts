import type { ProjectSummary } from './types'

import { css } from '@detent/ui/css'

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

export const pageWidth = css({
  width: '[min(84%, 1180px)]',
  marginInline: 'auto',
  _below1101: { width: '[89%]' },
  _below921: { width: '[91%]' },
  _below561: { width: '[89.5%]' },
})
export const displayCase = css({
  position: 'relative',
  backgroundPosition: 'center 2px, 0 0',
  backgroundImage:
    '[radial-gradient(circle, {colors.rim} .85px, transparent 1px), linear-gradient(165deg, var(--paper), {colors.card})]',
  backgroundSize: '16px 16px, auto',
  overflow: 'hidden',
  isolation: 'isolate',
  '--paper': 'color-mix(in srgb, {colors.card} 73%, {colors.background})',
  _lowSpecificity: { borderColor: 'edge', borderRadius: '[18px]', borderWidth: '1px' },
})
export const stripe = css({
  _after: {
    position: 'absolute',
    left: '[1.3rem]',
    top: '[1.2rem]',
    width: '10',
    height: '1.5',
    backgroundImage: 'var(--project-stripe)',
    content: '""',
  },
})
