import type { CaseStudy } from '@/domain/types'
import { crosstechedCase } from '@/data/case/crosstechedu-crm'
import { facefindCase } from '@/data/case/facefind'
import { tennisCase } from '@/data/case/tennis-analytics'
import { uniguideCase } from '@/data/case/uniguide-ai-v2'

// The four long case studies. Projects not listed here render the short layout.
export const caseStudies: CaseStudy[] = [uniguideCase, crosstechedCase, tennisCase, facefindCase]
