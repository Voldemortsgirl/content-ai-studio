# Architecture

## Overview

Case Study Assistant is a five-stage AI-powered workflow application built with Next.js and TypeScript. It guides users through producing publication-ready OVHcloud case studies and customer impact stories.

## Tech Stack

- **Framework**: Next.js 16 with App Router
- **Language**: TypeScript 5
- **Styling**: Tailwind CSS 4
- **UI Components**: OVHcloud Design System (ODS React)
- **AI Integration**: Anthropic Claude API
- **Storage**: Client-side localStorage (development)
- **File Parsing**: PDF (pdf-parse), Word (mammoth), plain text

## Project Structure

```
src/
├── app/                          # Next.js App Router pages
│   ├── layout.tsx               # Root layout
│   ├── page.tsx                 # Dashboard (case studies list)
│   ├── api/
│   │   ├── parse-file/          # File parsing endpoint
│   │   └── research/            # (Reserved for research API)
│   └── case-studies/
│       └── [id]/
│           ├── layout.tsx       # Case study layout with stage nav
│           ├── stage-1/         # Research & preparation
│           ├── stage-2/         # Interview questionnaire
│           ├── stage-3/         # Copywriting brief
│           ├── stage-4/         # Copywriting article
│           └── stage-5/         # Integration QA
│
├── components/                   # Reusable React components
│   ├── AdminTab.tsx             # Admin dashboard / skills catalog
│   ├── AppHeader.tsx            # App header
│   ├── CaseStudyCard.tsx        # Case study card in list
│   ├── NewCaseStudyModal.tsx    # Create case study modal
│   └── StageNav.tsx             # 5-stage navigation
│
├── lib/
│   ├── storage.ts               # localStorage persistence (dev)
│   ├── types.ts                 # TypeScript interfaces
│   │
│   ├── knowledge/               # Knowledge modules (injected into prompts)
│   │   ├── brand-pillars.ts
│   │   ├── case-study.ts
│   │   ├── customer-impact-story.ts
│   │   ├── questionnaire-patterns.ts
│   │   ├── seo-guidance.ts
│   │   ├── standards.ts
│   │   └── taxonomy.ts
│   │
│   ├── prompts/                 # Prompt builders for each stage
│   │   ├── stage1-researcher.ts
│   │   ├── stage2-questionnaire.ts
│   │   ├── stage2-brief.ts          (Stage 3 brief builder)
│   │   ├── stage4-copywriting.ts
│   │   └── stage5-integration-qa.ts
│   │
│   └── skills/
│       └── case-study-skill/    # Imported Claude .skill package
│           ├── SKILL.md
│           └── references/
│
└── public/                       # Static assets

mcp/                             # Model Context Protocol (optional)
```

## Data Model

### CaseStudy (Root)
```typescript
{
  id: string
  customerName: string
  customerUrl: string
  createdAt: string
  updatedAt: string
  currentStage: 1 | 2 | 3 | 4 | 5
  stage1?: Stage1Data
  stage2?: Stage2Data
  stage3?: Stage3Data
  stage4?: Stage4Data
  stage5?: Stage5Data
}
```

### Stage Data Structure
Each stage contains:
- **Input fields**: User-provided data (forms, file uploads)
- **AI outputs**: Saved results from Claude (content, version, timestamp, save status)

Example (Stage1Data):
```typescript
{
  // Inputs
  customerName: string
  customerUrl: string
  customerLinkedin?: string
  additionalSources?: string
  knownOvhProducts?: string
  internalNotes?: string
  targetMarket?: string
  
  // AI outputs
  researchDossier?: StageOutput
  strategicAngles?: string[]
}
```

## Workflow

### Stage 1: Research
- User provides: customer name, website, LinkedIn, optional sources
- AI produces: research dossier with verified facts, strategic angles
- Output: structured dossier with gap analysis

### Stage 2: Interview Questionnaire
- User selects: narrative angle(s), confirmed OVHcloud products, TAM/KAM notes
- AI produces: tailored interview questionnaire
- Output: customized interview guide

### Stage 3: Copywriting Brief
- User provides: interview transcript or written answers
- AI produces: comprehensive copywriting brief
- Output: brief with structure, quotes, metrics, data gaps

### Stage 4: Copywriting Article
- Prerequisite: Stage 3 brief completed
- User selects: language (EN/FR), asset type
- AI produces: full publication-ready article
- Output: complete article text

### Stage 5: Integration QA
- User provides: near-final draft
- AI produces: QA report, metadata, taxonomy, compliance checklist
- Output: publication readiness assessment + fix list

## Prompt Architecture

Prompts are built using a **knowledge injection pattern**:

1. **Prompt builder function** (e.g., `buildBriefPrompt()`) receives:
   - Customer/content context
   - Optional prior stage outputs
   - User selections (asset type, input type, etc.)

2. **Function injects knowledge modules** as template strings:
   ```typescript
   const prompt = `
   [System instructions]
   
   ${BRAND_PILLARS}
   ${STANDARDS}
   ${TAXONOMY}
   
   [User content]
   ${userInput}
   `
   ```

3. **Output**: Complete prompt sent to Claude

This pattern allows:
- **Versioning**: Update knowledge modules independently
- **Composition**: Different stages use different combinations
- **Testability**: Prompt builders are pure functions
- **Maintainability**: Knowledge stored in `src/lib/knowledge/`

## Knowledge Modules

Located in `src/lib/knowledge/`, each module exports a constant string:

| Module | Purpose | Injected in |
|--------|---------|------------|
| BRAND_PILLARS | OVHcloud strategic pillars (4) | Stage 1, 3, 4 |
| STANDARDS | Format, compliance, editorial rules | Stage 3, 4, 5 |
| SEO_GUIDANCE | Meta, character limits, linking | Stage 3, 5 |
| TAXONOMY | OCMS classification structure | Stage 3, 5 |
| QUESTIONNAIRE_PATTERNS | Interview question templates | Stage 1, 2 |
| CUSTOMER_IMPACT_STORY | CIS format variant | Stage 3 |

## API Routes

### `/api/parse-file` (POST)
Parses uploaded files and extracts text.

**Input**: FormData with file
**Output**: `{ text: string }`
**Supported**: .txt, .md, .pdf, .docx

### `/api/research` (Reserved)
Future endpoint for direct research via API.

## Storage

**Development**: Client-side localStorage via `src/lib/storage.ts`

Functions:
- `getCaseStudy(id)` - Retrieve by ID
- `getAllCaseStudies()` - List all
- `saveCaseStudy(caseStudy)` - Create or update
- `deleteCaseStudy(id)` - Delete

**Production**: Would require a backend database (Supabase, Firebase, PostgreSQL, etc.)

## Component Hierarchy

```
<App>
  <AppHeader />
  <Route: Dashboard>
    <CaseStudyCard> (x N)
    <NewCaseStudyModal />
  <Route: CaseStudy>
    <StageNav />
    <Stage1Page />     (or Stage2Page, etc.)
      <CopyPrompt />
      <PasteOutput />
      <SaveFlow />
```

## Development Workflow

1. **Prompt iteration**: Edit `src/lib/prompts/*.ts`, test output in Claude
2. **Knowledge updates**: Edit `src/lib/knowledge/*.ts`, inject into relevant prompts
3. **UI changes**: Update components in `src/components/` or stage pages
4. **Type safety**: Update `src/lib/types.ts` for new data structures

## Next.js Features Used

- **App Router** (not Pages Router)
- **Dynamic routes** with `[id]` params
- **API routes** in `app/api/`
- **Client components** (marked with `'use client'`)
- **Turbopack** (Next.js 16 default bundler)
- **Tailwind CSS** with ODS React components

## Environment Variables

**Required**:
- `ANTHROPIC_API_KEY` - Claude API key

**Optional**:
- Database connection strings (for production)

See `.env.local` (not committed).
