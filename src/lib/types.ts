export type CaseStudyStage = 1 | 2 | 3 | 4 | 5

export type SaveStatus = 'accepted' | 'versioned' | 'pending'

export interface StageOutput {
  content: string       // full markdown output from AI
  version: number
  savedAt: string
  saveStatus: SaveStatus
}

// Stage 1: Research & Preparation (Researcher mode)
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
  strategicAngles?: string[]        // 2-3 proposed narrative angles
}

// Stage 2: Interview Questionnaire (generated from Stage 1 research)
export interface Stage2Data {
  chosenAngles: string              // which angle(s) from Stage 1 are we pursuing
  ovhProducts: string               // which products/services confirmed in use
  tamNotes?: string                 // technical account manager notes
  kamNotes?: string                 // key account manager notes
  // AI output
  questionnaire?: StageOutput       // tailored interview questionnaire
}

// Stage 3: Copywriting Brief (generated from interview transcript/answers)
export interface Stage3Data {
  inputType: 'transcript' | 'written'
  assetType?: 'case-study' | 'customer-impact-story'
  textInput?: string
  fileName?: string
  fileContent?: string  // extracted text from uploaded file
  researchDossier?: string          // prior Stage 1 dossier for context
  // AI output
  copywritingBrief?: StageOutput    // full brief including structure, quotes, metrics, gaps
}

// Stage 4: Copywriting (write the full article)
export interface Stage4Data {
  approvedBrief: string             // the Stage 3 brief to base the article on
  language: 'en' | 'fr'
  assetType?: 'case-study' | 'customer-impact-story'
  voiceSkillContent?: string        // OVHcloud voice skill guidelines (if available)
  // AI output
  article?: StageOutput             // full publication-ready article
}

// Stage 5: Integration QA (publication readiness review)
export interface Stage5Data {
  fileName?: string
  fileContent?: string              // extracted text from near-final draft
  textInput?: string                // or direct text paste
  // AI output
  qaReport?: StageOutput            // full QA report: metadata, taxonomy, compliance, fix list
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
  stage4?: Stage4Data
  stage5?: Stage5Data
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
