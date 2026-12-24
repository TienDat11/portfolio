import type { CaseStudy } from '@/domain/types'
import { crosstechedCase } from '@/data/case/crosstechedu-crm'
import { facefindCase } from '@/data/case/facefind'
import { tennisCase } from '@/data/case/tennis-analytics'
import { uniguideCase } from '@/data/case/uniguide-ai-v2'
import { roomRentalCase } from '@/data/case/room-rental'
import { kintaiCase } from '@/data/case/kintai'
import { bstoriesCase } from '@/data/case/bstories'
import { atlasHrmCase } from '@/data/case/atlas-hrm'
import { conjobMvpCase } from '@/data/case/conjob-mvp'
import { happycoCase } from '@/data/case/happyco'
import { huecItChatbotCase } from '@/data/case/huec-it-chatbot'
import { realestateLegalRagCase } from '@/data/case/realestate-legal-rag'
import { ompHarnessCase } from '@/data/case/omp-harness'
import { channelpilotCase } from '@/data/case/channelpilot'
import { orderpilotCase } from '@/data/case/orderpilot'
import { docqueueCase } from '@/data/case/docqueue'
import { maestroCase } from '@/data/case/maestro'
import { familyHealthCase } from '@/data/case/family-health'
import { connectCarBookingCase } from '@/data/case/connect-car-booking'
import { famhubCase } from '@/data/case/famhub'
import { gplx600Case } from '@/data/case/gplx-600'
import { mailInfrastructureCase } from '@/data/case/mail-infrastructure'
import { thailandFintechCase } from '@/data/case/thailand-fintech-app'

// One case study per project in portfolio.ts. Each renders the long layout.
export const caseStudies: CaseStudy[] = [
  crosstechedCase,
  facefindCase,
  tennisCase,
  uniguideCase,
  roomRentalCase,
  kintaiCase,
  bstoriesCase,
  atlasHrmCase,
  conjobMvpCase,
  happycoCase,
  huecItChatbotCase,
  realestateLegalRagCase,
  ompHarnessCase,
  channelpilotCase,
  orderpilotCase,
  docqueueCase,
  maestroCase,
  familyHealthCase,
  connectCarBookingCase,
  famhubCase,
  gplx600Case,
  mailInfrastructureCase,
  thailandFintechCase,
]
