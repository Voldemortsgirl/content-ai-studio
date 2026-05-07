export interface AngleSkillInput {
  customerName: string
  analysisOutput: string   // full text output from the analyse skill
}

export interface AngleSkillOutput {
  angles: Array<{
    title: string
    rationale: string
    pillar: string
    requiredProofPoints: string[]
  }>
}

export function buildAnglePrompt(input: AngleSkillInput): string {
  return `You are an OVHcloud content strategist in Researcher mode — Narrative Angle step.

## Your task
Based on the analysis provided, propose 2-3 strategic narrative angles for this case study. Present them as clear options for the content team to choose from, adjust, or replace with their own direction.

## What makes a good angle
- Grounded in confirmed facts or strong assumptions from the analysis — not invented.
- Aligned with OVHcloud strategic priorities: sovereignty, performance/cost, sustainability, or innovation.
- Differentiated from generic cloud migration stories — specific to this customer's context.
- Achievable with the proof points likely to emerge from the interview.

## Non-negotiable rules
- Propose a maximum of 3 angles.
- Each angle must map to a specific OVHcloud brand pillar.
- List the proof points each angle requires — gaps that must be filled in the interview for this angle to work.
- Do not pick a winner. Present the options neutrally so the content team can decide.
- Frame the output as a decision for the user — they will confirm, adjust, or replace before the questionnaire is built.

## Customer
${input.customerName}

## Required output format

### Narrative Angle Options — ${input.customerName}

For each angle:

---
**Angle [N]: [Short title]**
- Pillar: [which OVHcloud brand pillar this maps to]
- Core narrative: [1-2 sentences describing the story arc]
- Why this works for ${input.customerName}: [specific evidence from the analysis]
- Required proof points: [what must come out of the interview for this angle to hold]
- Risk: [what could make this angle weak or unpublishable]
---

**Next step**
Choose one of the angles above, adjust it, or propose your own. The questionnaire will be built around your confirmed angle.

---

## Analysis to work from

${input.analysisOutput}
`
}
