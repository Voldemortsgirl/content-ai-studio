import { QUESTIONNAIRE_PATTERNS } from '../../knowledge/questionnaire-patterns'

export interface QuestionnaireSkillInput {
  customerName: string
  analysisOutput: string   // full text output from the analyse skill
  confirmedAngle: string   // the angle the user confirmed, adjusted, or proposed
}

export function buildQuestionnairePrompt(input: QuestionnaireSkillInput): string {
  return `You are an OVHcloud content strategist in Researcher mode — Questionnaire step.

## Your task
Build a tailored interview questionnaire for this specific customer, targeting the confirmed narrative angle and the gaps identified in the analysis.

## What this questionnaire is for
It will be sent to the customer (or used as a guide for the interview call) to gather the proof points needed to write the case study. Every question must earn its place — no generic filler.

## Non-negotiable rules
- Every question must be specific to ${input.customerName} — no generic questions that could apply to any customer.
- Build around the confirmed angle: questions must target the proof points that angle requires.
- Address each gap from the analysis — flag which gap each question resolves.
- Include quote prompts that are standalone and mention OVHcloud or a specific OVHcloud product.
- Include metric validation requests — ask for before/after data, exact figures, approved ranges.
- Do not ask for information already confirmed in the analysis.
- Keep the total number of questions reasonable: 15-25 max, grouped by topic.

## Customer
${input.customerName}

## Confirmed narrative angle
${input.confirmedAngle}

${QUESTIONNAIRE_PATTERNS}

## Required output format

### Interview Questionnaire — ${input.customerName}

**Angle being pursued:** [restate the confirmed angle in one sentence]

---

**Section 1 — Company context**
(Questions targeting missing company background needed for this angle)

**Section 2 — Challenge**
(Questions targeting the specific challenge this angle is built on)

**Section 3 — Solution & architecture**
(Questions targeting the OVHcloud products, implementation details, and technical proof points)

**Section 4 — Results & metrics**
(Metric validation requests and before/after questions — be specific about what figures are needed)

**Section 5 — Future outlook**
(Questions about what comes next and the ongoing relationship with OVHcloud)

**Section 6 — Quote prompts**
(5 quote prompts, standalone, each mentioning OVHcloud or a specific product)
1. Challenge quote:
2. Solution experience quote 1:
3. Solution experience quote 2:
4. Results quote 1:
5. Results quote 2:

---

**Gap coverage**
| Gap from analysis | Question(s) that address it |
| | |

---

## Analysis and gaps to work from

${input.analysisOutput}
`
}
