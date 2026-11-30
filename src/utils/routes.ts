import { ROUTE_WORK_SEGMENT } from '@/constants/site'

// Path of a project case-study page, relative to the site base.
export const workPath = (projectId: string): string => ROUTE_WORK_SEGMENT + '/' + projectId + '/'
