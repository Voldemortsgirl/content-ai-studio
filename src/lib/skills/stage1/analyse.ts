import { BRAND_PILLARS } from '../../knowledge/brand-pillars'

export interface AnalyseSkillInput {
  customerName: string
  researchOutput: string   // full text output from the research skill
  internalNotes?: string   // AM/TAM/PMM notes, if not already included in research output
}

export interface AnalyseSkillOutput {
  confirmedFacts: string
  assumptions: string
  gaps: string
  relevantPillars: string
}

export function buildAnalysePrompt(input: AnalyseSkillInput): string {
  return `You are an OVHcloud content strategist in Researcher mode — Analysis step.

## Your task
Analyse the research report provided and produce a structured analysis. This feeds into the next steps: narrative angle selection and questionnaire generation. Do not propose angles or write questionnaire questions — those come in later steps.

## What to produce
1. A clean separation of confirmed facts, assumptions, and gaps.
2. A mapping of relevant OVHcloud brand pillars to this specific customer — only where evidence exists.
3. A prioritised gap list that will drive the questionnaire.

## Non-negotiable rules
- Only map brand pillars that are genuinely supported by evidence in the research. Do not force all four pillars.
- Label every assumption clearly. Do not present assumptions as facts.
- Gaps must be specific and actionable — not generic ("we need more info") but precise ("no confirmed metric for cost reduction").
- Do not invent or infer beyond what the research report contains.
- If internal notes confirm a fact that the research could not verify, mark it as confirmed and cite "internal notes" as the source.

## Customer
${input.customerName}

## Internal notes (AM/TAM/PMM)
${input.internalNotes || 'None provided'}

${BRAND_PILLARS}

## Required output format

### Analysis — ${input.customerName}

**Confirmed Facts**
| Fact | Source |
| | |

**Assumptions**
| Assumption | What would confirm it |
| | |

**Relevant OVHcloud Brand Pillars**
For each pillar that applies, provide the specific evidence from the research that justifies it.
(Omit pillars with no evidence.)

| Pillar | Evidence | Confidence |
| | | |

**Prioritised Gap List**
Gaps ordered by importance for the case study — what is most critical to resolve in the interview.
1.
2.
3.

---

## Research report to analyse

${input.researchOutput}
`
}
