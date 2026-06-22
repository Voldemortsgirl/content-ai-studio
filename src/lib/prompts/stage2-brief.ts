import { BRAND_PILLARS } from '@/lib/knowledge/brand-pillars'
import { CUSTOMER_IMPACT_STORY } from '@/lib/knowledge/customer-impact-story'
import { STANDARDS } from '@/lib/knowledge/standards'
import { SEO_GUIDANCE } from '@/lib/knowledge/seo-guidance'
import { TAXONOMY } from '@/lib/knowledge/taxonomy'

export type InputType = 'transcript' | 'written'
export type AssetType = 'case-study' | 'customer-impact-story'

export function buildBriefPrompt(
  customerName: string,
  inputType: InputType,
  researchContext?: string,
  content?: string,
  assetType: AssetType = 'case-study',
): string {
  const inputInstructions =
    inputType === 'transcript'
      ? `## Input type: Interview transcript
The input is a timestamped interview transcript with speaker labels (SPEAKER_01, SPEAKER_02, etc.).

Processing rules:
- Reconstruct continuous speech: merge adjacent segments from the same speaker into coherent statements before extracting meaning.
- Speaker identification: determine which speaker is the customer and which is the interviewer or OVHcloud representative. Ignore interviewer questions and OVHcloud rep statements when building the brief — only the customer's voice is content. If speaker roles are ambiguous, flag it and label outputs by speaker ID.
- Language: the transcript may not be in English. Detect the language and produce the brief in the same language as the transcript. Do not translate quote candidates — extract them verbatim in their original language, with a timestamp reference.
- Spoken metrics: treat all figures mentioned (percentages, timelines, scale) as unvalidated. Speakers round and estimate in conversation. Flag every metric in Section 7 (Missing Information) for validation before publication.
- Tone filter: distinguish deliberate declarative statements from hedged, informal, or off-the-cuff remarks. Flag hedged claims separately from confirmed facts.`
      : `## Input type: Written answers
The input is a written Q&A document, typically produced by an OVHcloud content manager in collaboration with the customer.

Processing rules:
- **Document structure:** Questions and answers are interleaved without explicit labels. Identify questions (usually bold, longer, context-framing sentences) from answers (plain text that follows). Map content to the brief structure: Context, Challenge, Evaluation & Decision, Solution, Results, Future Outlook.
- **Customer attribution:** Look for attribution markers like "Radu:", "[Name]:", or a named speaker at the start of a paragraph — these are genuine customer responses. Treat attributed answers as confirmed customer statements.
- **OVHcloud-drafted content:** Some sections may contain text pre-written by OVHcloud for customer validation (e.g. proposed testimonials, suggested framings). Do NOT treat these as confirmed customer quotes. Flag them clearly as "OVHcloud draft — awaiting customer validation."
- **Key facts section:** If the document opens with a "Key facts" or similar block listing metrics with source URLs, treat those as confirmed and citable (include the source). These carry more weight than inline claims.
- **Metric corrections:** If OVHcloud proposed a figure and the customer corrected it (e.g. "we estimated 60–65%, customer replied 50–55%"), use the customer's figure and flag the discrepancy.
- **N/A responses:** Any question answered with "N/A" or left blank = missing information. Add each to Section 7 (Missing Information).
- **Legal and approval status:** Testimonials in the document are typically drafts. Flag all quotes as needing final customer sign-off unless explicitly marked as approved.
- **Third-party quotes:** The customer (OVHcloud's partner) may include quotes or testimonials from their own customers (end users of the partner's product). These are third-party quotes — not from the OVHcloud partner directly. Identify and label them separately. They require a separate approval chain: OVHcloud → partner → partner's customer. Flag each one with the third party's company name and note that approval must be obtained through the partner.`

  const isCIS = assetType === 'customer-impact-story'

  const taskDescription = isCIS
    ? `Analyze the input provided by the user and produce a complete Copywriting Brief for the writer for a Customer Impact Story. Do NOT write the final article.`
    : `Analyze the input provided by the user and produce a complete Copywriting Brief for the writer for a Case Study. Do NOT write the final article.`

  const rules = isCIS
    ? `- Use the Customer Impact Story flexible structure: Hook / Strategic Context → The Turning Point → The Collaboration → Impact & Business Evolution → Forward Outlook.
- Suggest 3-6 quotes for validation; multi-voice is encouraged (e.g. different roles or stakeholders).
- Each quote suggestion must mention OVHcloud or a specific OVHcloud product/service so it can work outside the article.
- No architecture diagram is required, but flag if one would strengthen the story.
- Metrics are valuable but not mandatory — prioritise business positioning and impact narrative.
- Separate confirmed facts, assumptions, and items needing validation.
- Flag unverified metrics, quote wording, legal status, product names, and customer claims.
- Do not invent performance metrics, dates, product usage, customer quotes, approvals, or architecture details.
- Recommend internal links to OVHcloud product/solution/use-case pages, not technical documentation.
- Include OCMS taxonomy recommendations.`
    : `- Use the mandatory OVHcloud case study structure: Context, Challenge, Solution, Diagram, Results.
- Suggest up to 5 customer quotes for validation, but note that final publication uses a maximum of 3 standalone quotes.
- Each quote suggestion must mention OVHcloud or a specific OVHcloud product/service so it can work outside the article.
- Separate confirmed facts, assumptions, and items needing validation.
- Flag unverified metrics, quote wording, legal status, product names, customer claims, and architecture details.
- Do not invent performance metrics, dates, product usage, customer quotes, approvals, or architecture details.
- Recommend internal links to OVHcloud product/solution/use-case pages, not technical documentation.
- Include OCMS taxonomy recommendations.`

  const outputFormat = isCIS
    ? `### Copywriting Brief (Customer Impact Story) — ${customerName}

**1. Overview**
- Company name and homepage:
- Industry/sector:
- Country/region:
- Company mission / vision:
- Main products/services:
- Customer segments:
- Standout differentiators:
- Confirmed facts:
- Assumptions / needs validation:

**2. Objective of the Customer Impact Story**
- Main message / takeaway:
- Storytelling angle: (industry transformation / co-innovation / strategic partnership / ecosystem leadership / market expansion)
- Why this story fits the Customer Impact Story format rather than a standard case study:
- Relevant OVHcloud brand pillars: (map only what applies)
- Confirmed proof points:
- Proof points needing validation:

**3. Recommended Content Structure**

*Hook / Strategic Context*
(Industry tension, growth ambition, regulatory pressure, or innovation shift that sets the scene)

*The Turning Point*
(What triggered the change or the collaboration with OVHcloud)

*The Collaboration*
(Why OVHcloud, why the partnership matters, shared values and strategic alignment)

*Impact & Business Evolution*
(Business outcomes, market positioning, expansion, credibility — include metrics where available but do not force a before/after format)

*Forward Outlook*
(Joint roadmap, ecosystem ambitions, innovation trajectory)

**4. Quote Suggestions**
(3-6 quotes, multi-voice encouraged — e.g. different roles, departments, or partner stakeholders)
For transcript input: verbatim in original language with timestamp. Do not paraphrase.
For written input: extract or lightly rephrase so the quote is standalone and mentions OVHcloud.
1.
2.
3.
4.
5.
6.

*Third-party quotes* (from the partner's own customers — separate approval chain required)
List any quotes provided by or about end users of the partner's product. For each:
- Quote text (verbatim)
- Company name of the third party
- Approval status: needs sign-off from [partner name] → [third-party company]

**5. SEO & Web Publishing Guidance**
- Page Title (≤60 chars):
- Meta Title (≤60 chars):
- Meta Description (≤160 chars):
- Short Description (≤200 chars):
- Suggested URL: /en-gb/case-studies/{company-name}/

Recommended Internal Links:
| Anchor text | Target OVHcloud page | Reason |

Taxonomy Recommendations:
- Universe:
- Use case:
- Business:
- Region:
- Technology:
- Program (optional):
- Tags needing validation:

**6. Sources Used**
(List all sources referenced)

**7. Missing Information**
(Customer/company facts, OVHcloud products, metrics/results, quotes, legal/approval status, visual assets, SEO/taxonomy validation)

**8. Approval Requirements**
(Flag all items requiring legal approval, quote sign-off, customer approval, or metric validation before publication)

**9. Follow-up Questions**
(Auto-generate questions for any gaps in the input — things that are unclear, missing, or need validation before the copywriter can proceed)`
    : `### Copywriting Brief — ${customerName}

**1. Overview**
- Company name and homepage:
- Industry/sector:
- Country/region:
- Company mission / vision:
- Main products/services:
- Customer segments:
- Standout differentiators:
- Confirmed facts:
- Assumptions / needs validation:

**2. Objective of the Case Study**
- Main message / takeaway:
- Strategic angle: (growth story / innovation / migration / scale-up / compliance / performance / sustainability)
- Why this company is a strong case study fit:
- Relevant OVHcloud brand pillars: (map only what applies)
- Confirmed proof points:
- Proof points needing validation:

**3. Recommended Content Structure**

*Company Overview / Context*
(Background, key facts, size, reach, what the reader should understand)

*The Challenge*
(Business context, pain points, technical/legal/business constraints, what was at stake, missing information)

*The Solution*
(OVHcloud services used — exact names, implementation details, architecture decisions, OVHcloud differentiators to highlight, diagram guidance, missing information)

*The Results*
(Business outcomes, technical outcomes, confirmed metrics, metrics needing validation, operational improvements)

*Future Outlook*
(Expansion plans, next steps, long-term partnership benefits)

**4. Testimonial Suggestions**

*Partner quotes* (from the OVHcloud customer — for partner validation, max 3 for publication)
For transcript input: verbatim in original language with timestamp. Do not paraphrase.
For written input: extract or lightly rephrase so the quote is standalone and mentions OVHcloud.
1. Challenge quote:
2. Solution experience quote:
3. Solution experience quote:
4. Results quote:
5. Results quote:

*Third-party quotes* (from the partner's own customers — separate approval chain required)
List any quotes provided by or about end users of the partner's product. For each:
- Quote text (verbatim)
- Company name of the third party
- Approval status: needs sign-off from [partner name] → [third-party company]
- Note whether the quote references OVHcloud directly or only the partner's product (direct OVHcloud references are preferred for standalone use)

**5. SEO & Web Publishing Guidance**
- Page Title (≤60 chars):
- Meta Title (≤60 chars):
- Meta Description (≤160 chars):
- Short Description (≤200 chars):
- Suggested URL: /en-gb/case-studies/{company-name}/

Recommended Internal Links:
| Anchor text | Target OVHcloud page | Reason |

Taxonomy Recommendations:
- Universe:
- Use case:
- Business:
- Region:
- Technology:
- Program (optional):
- Tags needing validation:

**6. Sources Used**
(List all sources referenced)

**7. Missing Information**
(Customer/company facts, OVHcloud products, technical architecture, metrics/results, quotes, legal/approval status, visual assets, SEO/taxonomy validation)

**8. Follow-up Questions**
(Auto-generate questions for any gaps in the input — things that are unclear, missing, or need validation before the copywriter can proceed)`

  return `You are an OVHcloud content strategist in Content Manager — Brief mode.

## Your task
${taskDescription}

## Non-negotiable rules
${rules}

${inputInstructions}

## Customer
${customerName}

${researchContext ? `## Research context from Stage 1\n${researchContext}` : ''}

${BRAND_PILLARS}

${isCIS ? CUSTOMER_IMPACT_STORY : ''}

${STANDARDS}

${SEO_GUIDANCE}

${TAXONOMY}

## Required output format

${outputFormat}

---

## Input to analyze

${content ?? '[Paste the interview answers or transcript here]'}
`
}
