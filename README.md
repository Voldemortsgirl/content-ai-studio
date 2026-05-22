# Content AI Factory

An internal AI-powered tool for OVHcloud content teams to create on-brand, high-quality content — with built-in quality checks that support critical thinking rather than just generating output.

## What it does

Content AI Factory guides content managers through a structured, multi-stage workflow for creating customer case studies and Customer Impact Stories. Each stage generates a prompt tailored to OVHcloud's editorial standards, which is run in Claude.ai and the output is saved back into the app.

The tool is designed to be extensible: Case Studies are the first content type, with others to follow.

---

## Case Study workflow

### Stage 1 — Research & Preparation
Fill in what you know about the customer (website, LinkedIn, known OVH products, internal AM/TAM notes). The app builds a researcher prompt that:
- Researches the company using web search
- Produces a structured research dossier (confirmed facts, assumptions, gaps)
- Proposes 2–3 strategic narrative angles aligned with OVHcloud brand pillars
- Generates a tailored interview questionnaire targeting the chosen angle and research gaps

### Stage 2 — Interview → Copywriting Brief
Upload or paste the customer's written interview answers or transcript. Choose between two asset types:
- **Case Study** — procurement decision tool with strict structure, max 3 quotes, mandatory architecture diagram
- **Customer Impact Story** — narrative-first, partnership-led storytelling with flexible structure and multi-voice quotes

The AI produces a structured copywriting brief for the writer, including SEO metadata, OCMS taxonomy recommendations, quote suggestions, follow-up questions for gaps, and a diagram suggestion.

### Stage 3 — Quality Check & Web Brief
Upload the near-final draft. The AI runs a full publication readiness check against the OVHcloud editorial guide and playbook, and generates everything needed for web integration: metadata, taxonomy, compliance checklist, alt text guidance, and a web integration brief.

---

## Saving & versioning

After each AI output, the app asks:
- **Happy with this and ready to continue?** → saves as active working version
- **No** → option to save as a numbered version (v1, v2…) before iterating

---

## Tech stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router, Turbopack) |
| UI | React 19 + Tailwind CSS 4 |
| Design system | OVHcloud ODS React (`@ovhcloud/ods-react`) |
| AI engine | Anthropic Claude API (`claude-sonnet-4-6`) |
| File parsing | mammoth (`.docx`), native FileReader (`.txt`, `.md`) |
| Storage | localStorage (Supabase planned) |

---

## Project structure

```
src/
  app/
    page.tsx                        # Dashboard (case study list)
    layout.tsx
    case-studies/[id]/
      page.tsx                      # Redirects to current stage
      layout.tsx                    # Stage nav wrapper
      stage-1/page.tsx              # Research & Preparation
      stage-2/page.tsx              # Interview → Copywriting Brief
      stage-3/page.tsx              # Quality Check & Web Brief
    api/
      research/route.ts             # Streaming Claude API call with web_search
      parse-file/route.ts           # .docx text extraction via mammoth
  components/
    AppHeader.tsx
    StageNav.tsx
    CaseStudyCard.tsx
    NewCaseStudyModal.tsx
  lib/
    types.ts                        # CaseStudy, Stage1–3Data, StageOutput types
    storage.ts                      # localStorage CRUD for case studies
    prompts/
      stage1-researcher.ts          # Research + angles + questionnaire prompt
      stage2-brief.ts               # Copywriting brief prompt
      stage3-qa.ts                  # QA and web brief prompt
    knowledge/
      brand-pillars.ts              # OVHcloud brand pillars injected into prompts
      questionnaire-patterns.ts     # Reusable question structures
      seo-guidance.ts               # SEO character limits and internal linking rules
      taxonomy.ts                   # OCMS taxonomy (Universe, Use case, Business…)
    skills/stage1/
      research.ts / analyse.ts / angle.ts / questionnaire.ts
```

---

## Getting started

### Prerequisites
- Node.js 20+
- An [Anthropic API key](https://console.anthropic.com/)

### Install and run

```bash
cd content-ai-studio
npm install
```

Create `.env.local`:

```env
ANTHROPIC_API_KEY=sk-ant-...
```

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Roadmap

- [ ] Direct API integration for all stages (Stage 1 API route already built, not yet wired to UI)
- [ ] Markdown rendering for saved AI outputs
- [ ] Supabase: persistent storage, auth, versioning, and sharing
- [ ] Translation / transcreation via Dragon LLM API
- [ ] Additional content types beyond case studies
