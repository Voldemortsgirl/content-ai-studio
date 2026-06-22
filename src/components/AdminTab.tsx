'use client'

import { useState } from 'react'

interface AdminItem {
  id: string
  name: string
  description: string
  stage?: string
  file: string
  details?: string
}

const SKILLS: AdminItem[] = [
  {
    id: 'skill-research',
    name: 'Research',
    description: 'Researches a customer company using web search and provided sources. Produces a structured research report with confirmed facts, assumptions, and gaps.',
    stage: 'Stage 1',
    file: 'src/lib/skills/stage1/research.ts',
  },
  {
    id: 'skill-analyse',
    name: 'Analyse',
    description: 'Analyses the research output. Separates confirmed facts from assumptions, maps relevant OVHcloud brand pillars, and produces a prioritised gap list.',
    stage: 'Stage 1',
    file: 'src/lib/skills/stage1/analyse.ts',
  },
  {
    id: 'skill-angle',
    name: 'Angle',
    description: 'Proposes 2–3 strategic narrative angles for the case study based on the analysis. Each angle maps to a brand pillar and lists required proof points.',
    stage: 'Stage 1',
    file: 'src/lib/skills/stage1/angle.ts',
  },
  {
    id: 'skill-questionnaire',
    name: 'Questionnaire',
    description: 'Builds a tailored interview questionnaire targeting the confirmed narrative angle and the gaps from the analysis. 15–25 questions max.',
    stage: 'Stage 1',
    file: 'src/lib/skills/stage1/questionnaire.ts',
  },
]

const SKILL_PACKAGES: AdminItem[] = [
  {
    id: 'skill-package-case-study',
    name: 'Case Study Workflow Skill',
    description: 'Imported Claude `.skill` package defining a five-stage OVHcloud case study workflow for research, questionnaire, brief, copywriting, and QA.',
    file: 'src/lib/skills/case-study-skill/SKILL.md',
    details: 'Contains workflow guidance and references for OVHcloud case study production.',
  },
]

const RECIPES: AdminItem[] = [
  {
    id: 'recipe-case-study',
    name: 'Case Study',
    description: 'Canonical OVHcloud case study format — mandatory structure (title, key figures, context, challenge, solution, diagram, results, 3 key benefits, quotes, internal links), editorial standards, tone rules, metadata requirements, and compliance checklist.',
    file: 'src/lib/knowledge/case-study.ts',
    details: 'Used in: Stage 2 Brief prompt, Stage 3 QA prompt',
  },
  {
    id: 'recipe-brand-pillars',
    name: 'Brand Pillars',
    description: 'OVHcloud brand pillar definitions (sovereignty, performance, sustainability, trust) injected into research and analysis prompts to ensure alignment.',
    file: 'src/lib/knowledge/brand-pillars.ts',
    details: 'Used in: Research prompt, Analyse skill, Stage 1 Researcher prompt',
  },
  {
    id: 'recipe-questionnaire-patterns',
    name: 'Questionnaire Patterns',
    description: 'Reusable question structures and patterns for interview preparation — challenge, solution, results, quote prompts, and metric validation templates.',
    file: 'src/lib/knowledge/questionnaire-patterns.ts',
    details: 'Used in: Questionnaire skill, Stage 1 Researcher prompt',
  },
  {
    id: 'recipe-seo-guidance',
    name: 'SEO Guidance',
    description: 'SEO best practices, character limits for page title / meta title / meta description / short description, and internal linking guidance for OVHcloud.',
    file: 'src/lib/knowledge/seo-guidance.ts',
    details: 'Used in: Stage 2 Brief prompt, Stage 3 QA prompt',
  },
  {
    id: 'recipe-taxonomy',
    name: 'Taxonomy',
    description: 'OCMS taxonomy structure (Universe, Use case, Business, Region, Technology, Program) for content classification and recommendation.',
    file: 'src/lib/knowledge/taxonomy.ts',
    details: 'Used in: Stage 2 Brief prompt, Stage 3 QA prompt',
  },
  {
    id: 'recipe-customer-impact-story',
    name: 'Customer Impact Story',
    description: 'Format and structure for the Customer Impact Story variant — a narrative-first, partnership-focused alternative to the standard case study.',
    file: 'src/lib/knowledge/customer-impact-story.ts',
    details: 'Used in: Stage 2 Brief prompt (CIS variant)',
  },
  {
    id: 'recipe-standards',
    name: 'Standards',
    description: 'Case study format standards, editorial guidelines, compliance checklist, and RACI governance. Defines mandatory structure, tone of voice, metadata limits, and output formats for all five stages.',
    file: 'src/lib/knowledge/standards.ts',
    details: 'Used in: Stage 2 Brief prompt, Stage 3 QA prompt',
  },
]

const PROMPTS: AdminItem[] = [
  {
    id: 'prompt-stage1',
    name: 'Stage 1 — Researcher',
    description: 'Researches a customer, builds a verified research dossier with sourced data, and proposes 2–3 strategic narrative angles aligned with OVHcloud brand pillars.',
    stage: 'Stage 1',
    file: 'src/lib/prompts/stage1-researcher.ts',
    details: 'Injects: Brand Pillars, Questionnaire Patterns',
  },
  {
    id: 'prompt-stage2',
    name: 'Stage 2 — Interview Questionnaire',
    description: 'Generates a tailored interview questionnaire based on chosen narrative angles, confirmed products, and TAM/KAM notes from Stage 1 research.',
    stage: 'Stage 2',
    file: 'src/lib/prompts/stage2-questionnaire.ts',
    details: 'Injects: Brand Pillars, Questionnaire Patterns',
  },
  {
    id: 'prompt-stage3',
    name: 'Stage 3 — Copywriting Brief',
    description: 'Converts interview transcripts or written answers into a structured copywriting brief. Supports two asset types: case study and Customer Impact Story.',
    stage: 'Stage 3',
    file: 'src/lib/prompts/stage2-brief.ts',
    details: 'Injects: Brand Pillars, Customer Impact Story, Standards, SEO Guidance, Taxonomy',
  },
  {
    id: 'prompt-stage4',
    name: 'Stage 4 — Copywriting Article',
    description: 'Writes the full publication-ready article from the approved Stage 3 brief. Supports voice skill integration for brand tone and style.',
    stage: 'Stage 4',
    file: 'src/lib/prompts/stage4-copywriting.ts',
    details: 'Injects: Brand Pillars, Standards, Customer Impact Story (conditional)',
  },
  {
    id: 'prompt-stage5',
    name: 'Stage 5 — Integration QA',
    description: 'Reviews near-final draft for publication readiness. Produces QA report, metadata, taxonomy recommendations, compliance checklist, and prioritised fix list.',
    stage: 'Stage 5',
    file: 'src/lib/prompts/stage5-integration-qa.ts',
    details: 'Injects: Standards, Taxonomy, SEO Guidance',
  },
]

const STAGE_COLORS: Record<string, { bg: string; text: string }> = {
  'Stage 1': { bg: '#e8e9f8', text: '#000E9C' },
  'Stage 2': { bg: '#e8f4e8', text: '#1a6b1a' },
  'Stage 3': { bg: '#fef3cd', text: '#7a5200' },
  'Stage 4': { bg: '#fce7f3', text: '#831843' },
  'Stage 5': { bg: '#e0e7ff', text: '#312e81' },
}

function StageBadge({ stage }: { stage: string }) {
  const colors = STAGE_COLORS[stage] ?? { bg: '#f3f4f6', text: '#6b7280' }
  return (
    <span
      className="text-xs font-medium px-2 py-0.5 rounded-full"
      style={{ background: colors.bg, color: colors.text }}
    >
      {stage}
    </span>
  )
}

function ItemCard({ item }: { item: AdminItem }) {
  const [expanded, setExpanded] = useState(false)

  return (
    <div className="border border-[var(--ovh-border)] rounded-lg bg-white overflow-hidden">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full text-left px-4 py-3 flex items-start justify-between gap-4 hover:bg-[var(--ovh-bg)] transition-colors"
      >
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span className="font-medium text-[var(--ovh-text)] text-sm">{item.name}</span>
            {item.stage && <StageBadge stage={item.stage} />}
          </div>
          <p className="text-xs text-[var(--ovh-text-muted)] leading-relaxed">{item.description}</p>
        </div>
        <span className="text-[var(--ovh-text-muted)] text-xs mt-0.5 shrink-0">{expanded ? '▲' : '▼'}</span>
      </button>

      {expanded && (
        <div className="border-t border-[var(--ovh-border)] px-4 py-3 bg-[var(--ovh-bg)] space-y-2">
          {item.details && (
            <p className="text-xs text-[var(--ovh-text-muted)]">{item.details}</p>
          )}
          <p className="text-xs font-mono text-[var(--ovh-text-muted)] bg-white border border-[var(--ovh-border)] rounded px-2 py-1">
            {item.file}
          </p>
        </div>
      )}
    </div>
  )
}

function Section({ title, items, count }: { title: string; items: AdminItem[]; count: number }) {
  return (
    <div>
      <div className="flex items-center gap-2 mb-3">
        <h2 className="text-sm font-semibold text-[var(--ovh-text)]">{title}</h2>
        <span className="text-xs text-[var(--ovh-text-muted)] bg-[var(--ovh-border)] rounded-full px-2 py-0.5">
          {count}
        </span>
      </div>
      <div className="space-y-2">
        {items.map((item) => (
          <ItemCard key={item.id} item={item} />
        ))}
      </div>
    </div>
  )
}

export default function AdminTab() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-[var(--ovh-text)]">content-ai-studio-recipes-and-skills</h1>
        <p className="text-sm text-[var(--ovh-text-muted)] mt-1">
          Skills, knowledge recipes, and prompts powering the app.
        </p>
      </div>

      <Section title="Skills" items={SKILLS} count={SKILLS.length} />
      <Section title="Skill packages" items={SKILL_PACKAGES} count={SKILL_PACKAGES.length} />
      <Section title="Recipes" items={RECIPES} count={RECIPES.length} />
      <Section title="Prompts" items={PROMPTS} count={PROMPTS.length} />
    </div>
  )
}
