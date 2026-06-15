export type CaseStudyStage = 1 | 2 | 3

export type SaveStatus = 'accepted' | 'versioned' | 'pending'

export interface StageOutput {
  content: string       // full markdown output from AI
  version: number
  savedAt: string
  saveStatus: SaveStatus
}

// Stage 1: Research & Preparation (Researcher + Interviewer modes)
export interface Stage1Data {
  customerName: string
  customerUrl: string
  customerLinkedin?: string
  additionalSources?: string        // comma-separated or newline-separated URLs
  knownOvhProducts?: string         // free text: which OVHcloud products are used
  internalNotes?: string            // AM/TAM/PMM notes
  targetMarket?: string             // target region/market context
  // AI outputs
  researchDossier?: StageOutput     // structured research dossier
  questionnaire?: StageOutput       // tailored questionnaire
  strategicAngles?: string[]        // 2-3 proposed narrative angles
}

// Stage 2: Interview → Copywriting Brief (Content Manager — Brief mode)
export interface Stage2Data {
  inputType: 'text' | 'file'
  assetType?: 'case-study' | 'customer-impact-story'
  textInput?: string
  fileName?: string
  fileContent?: string  // extracted text from uploaded file
  // AI output
  copywritingBrief?: StageOutput  // full brief including SEO, taxonomy, follow-up questions
}

// Stage 3: Quality Check & Web Brief (Content Manager — Integration QA mode)
export interface Stage3Data {
  fileName?: string
  fileContent?: string  // extracted text from uploaded draft
  // AI output
  qaReport?: StageOutput  // full QA report including metadata, taxonomy, compliance checklist
}

export interface CaseStudy {
  id: string
  customerName: string
  customerUrl: string
  createdAt: string
  updatedAt: string
  currentStage: CaseStudyStage
  stage1?: Stage1Data
  stage2?: Stage2Data
  stage3?: Stage3Data
}

// Operating modes from the skill
export type OperatingMode =
  | 'researcher'
  | 'interviewer'
  | 'content-manager-brief'
  | 'content-manager-qa'

// Taxonomy shape for Stage 3 output
export interface TaxonomyRecommendation {
  universe: string
  useCase: string[]
  business: string
  region: string
  technology: string[]
  program?: string
  needsValidation: string[]
}

// SEO metadata shape for Stage 2 & 3
export interface SeoMetadata {
  pageTitle: string
  metaTitle: string
  metaDescription: string
  shortDescription: string
  suggestedUrl: string
  internalLinks: Array<{ anchorText: string; targetPage: string; reason: string }>
}
