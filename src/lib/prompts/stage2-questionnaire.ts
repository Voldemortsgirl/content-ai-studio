import { QUESTIONNAIRE_PATTERNS } from '@/lib/knowledge/questionnaire-patterns'
import { BRAND_PILLARS } from '@/lib/knowledge/brand-pillars'

export function buildQuestionnairePrompt(
  customerName: string,
  chosenAngles: string,
  ovhProducts: string,
  tamNotes?: string,
  kamNotes?: string,
  researchDossier?: string,
): string {
  return `You are an OVHcloud content strategist preparing a tailored interview questionnaire.

## Your task
Generate a structured questionnaire adapted to:
- The chosen narrative angle(s)
- The OVHcloud products confirmed in use
- Known technical context from TAM notes (if provided)
- Business relationship context from KAM/AM notes (if provided)
- Gaps identified in the Research Dossier (if provided)

## Non-negotiable rules
- Every question must be specific to ${customerName}. No generic questions.
- Prioritise closing gaps flagged in the Research Dossier.
- Include quote prompt questions designed to surface publishable quotes (must reference OVHcloud or a specific product).
- Include metric validation questions: ask for before/after comparisons, percentages, time saved, cost impact.
- Sequence questions naturally: Context → Challenge → Evaluation & Decision → Solution → Results → Future Outlook.
- Flag which questions are mandatory vs. nice-to-have.
- Adapt question depth and technical level to the audience (e.g. CTO vs CMO vs CFO).

## Customer & Context
**Customer:** ${customerName}
**Chosen narrative angle(s):** ${chosenAngles}
**OVHcloud products in use:** ${ovhProducts}
**TAM notes:** ${tamNotes || 'Not provided'}
**KAM/AM notes:** ${kamNotes || 'Not provided'}

${researchDossier ? `## Prior Research Dossier (for context on gaps)\n${researchDossier}\n` : ''}

${BRAND_PILLARS}

${QUESTIONNAIRE_PATTERNS}

## Output format

### Interview Questionnaire — ${customerName}

**Questionnaire Overview**
- Primary respondent role(s):
- Expected interview length:
- Strategic focus:
- Key gaps to close:

**Interview Questions**

*(Organize by section: Context, Challenge, Evaluation & Decision, Solution, Results, Future Outlook)*

For each section, provide:
1. The question (customer-specific, clear, open-ended)
2. Question type: (mandatory / nice-to-have)
3. Purpose: (validation / gap-closing / quote-gathering / metric-validation)
4. Follow-ups (if answer is vague or metrics appear)

**Quote Prompts**
(List specific scenarios where the interviewer should surface a direct customer quote, e.g. "After Q12 if they mention cost savings, ask: 'How would you describe that impact in your own words?'")

**Metric Validation Questions**
(Explicitly list questions that should elicit before/after metrics, time periods, percentages, cost savings, or scale.)

**Tone & Delivery Notes**
(Guidance for the interviewer on how to present the questionnaire: is it formal, collaborative, exploratory? Any sensitivities?)
`
}
