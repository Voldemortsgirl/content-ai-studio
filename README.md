# content-ai-studio-recipes-and-skills

This branch adds the **content-ai-studio-recipes-and-skills** tab to the Content AI Studio dashboard. It is the internal reference for the AI layer: every skill, knowledge recipe, and prompt used by the app is documented here — what each one does, which stage it belongs to, and which file it lives in.

---

## Skills

Skills are discrete AI operations called in sequence during Stage 1. Each skill is defined in `src/lib/skills/stage1/`.

| Skill | Stage | File | What it does |
|---|---|---|---|
| **Research** | Stage 1 | `src/lib/skills/stage1/research.ts` | Researches a customer company using web search and provided sources. Produces a structured research report with confirmed facts, assumptions, and gaps. |
| **Analyse** | Stage 1 | `src/lib/skills/stage1/analyse.ts` | Analyses the research output. Separates confirmed facts from assumptions, maps relevant OVHcloud brand pillars, and produces a prioritised gap list. |
| **Angle** | Stage 1 | `src/lib/skills/stage1/angle.ts` | Proposes 2–3 strategic narrative angles for the case study based on the analysis. Each angle maps to a brand pillar and lists required proof points. |
| **Questionnaire** | Stage 1 | `src/lib/skills/stage1/questionnaire.ts` | Builds a tailored interview questionnaire targeting the confirmed narrative angle and the gaps from the analysis. 15–25 questions max. |

---

## Knowledge recipes

Recipes are context modules injected into prompts. Each recipe is defined in `src/lib/knowledge/`.

| Recipe | File | What it does | Used in |
|---|---|---|---|
| **Case Study** | `src/lib/knowledge/case-study.ts` | Canonical OVHcloud case study format — mandatory structure (title, key figures, context, challenge, solution, diagram, results, 3 key benefits, quotes, internal links), editorial standards, tone rules, metadata requirements, and compliance checklist. | Stage 2 Brief prompt, Stage 3 QA prompt |
| **Brand Pillars** | `src/lib/knowledge/brand-pillars.ts` | OVHcloud brand pillar definitions (sovereignty, performance, sustainability, trust) injected into research and analysis prompts to ensure alignment. | Research prompt, Analyse skill, Stage 1 Researcher prompt |
| **Questionnaire Patterns** | `src/lib/knowledge/questionnaire-patterns.ts` | Reusable question structures and patterns for interview preparation — challenge, solution, results, quote prompts, and metric validation templates. | Questionnaire skill, Stage 1 Researcher prompt |
| **SEO Guidance** | `src/lib/knowledge/seo-guidance.ts` | SEO best practices, character limits for page title / meta title / meta description / short description, and internal linking guidance for OVHcloud. | Stage 2 Brief prompt, Stage 3 QA prompt |
| **Taxonomy** | `src/lib/knowledge/taxonomy.ts` | OCMS taxonomy structure (Universe, Use case, Business, Region, Technology, Program) for content classification and recommendation. | Stage 2 Brief prompt, Stage 3 QA prompt |
| **Customer Impact Story** | `src/lib/knowledge/customer-impact-story.ts` | Format and structure for the Customer Impact Story variant — a narrative-first, partnership-focused alternative to the standard case study. | Stage 2 Brief prompt (CIS variant) |

---

## Prompts

Prompts are the full system/user prompt templates sent to Claude. Each prompt is defined in `src/lib/prompts/`.

| Prompt | Stage | File | What it does | Injects |
|---|---|---|---|---|
| **Stage 1 — Researcher (legacy)** | Stage 1 | `src/lib/prompts/stage1-researcher.ts` | Single-call prompt that combines research, analysis, strategic angles, and questionnaire generation in one pass. Used in the original Stage 1 implementation. | Brand Pillars, Questionnaire Patterns |
| **Stage 2 — Copywriting Brief** | Stage 2 | `src/lib/prompts/stage2-brief.ts` | Converts interview transcripts or written answers into a structured copywriting brief. Supports two input types (transcript / written) and two asset types (case study / Customer Impact Story). | Brand Pillars, Customer Impact Story (CIS variant), SEO Guidance, Taxonomy |
| **Stage 3 — Integration QA** | Stage 3 | `src/lib/prompts/stage3-qa.ts` | Reviews a near-final draft case study for publication readiness. Produces a QA report, metadata, taxonomy recommendations, compliance checklist, and fix list. | SEO Guidance, Taxonomy |

---

## What this branch adds

Beyond the tab itself, this branch also includes:

- `src/lib/knowledge/case-study.ts` — knowledge recipe for the canonical case study format
- `src/lib/knowledge/customer-impact-story.ts` — knowledge recipe for the CIS variant
- `src/app/case-studies/[id]/stage-2/page.tsx` — asset type selector (Case Study vs Customer Impact Story)
- `src/lib/prompts/stage2-brief.ts` — extended to support both asset types with distinct prompt and output format
- `src/lib/types.ts` — `assetType` field added to `Stage2Data`

See the [main branch README](https://github.com/Voldemortsgirl/content-ai-studio/blob/main/README.md) for the full project documentation.
