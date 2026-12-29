import type { Outputs } from '@nelsonlaidev/api/routers'

export type AdminUser = Outputs['admin']['user']['list']['users'][number]
export type AdminComment = Outputs['admin']['comment']['list']['comments'][number]
export type DirectoryEntry = AdminUser | AdminComment

export type AdminRecentActivityOutput = Outputs['admin']['recentActivity']
export type AdminTrendsOutput = Outputs['admin']['trends']
