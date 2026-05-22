export const CASE_STUDY = `
# OVHcloud Case Study — Format, Editorial Standards, and Compliance

## Purpose
A case study is a procurement decision tool. Its job is to help a prospective customer recognise their own situation in someone else's story and gain enough confidence to take the next step with OVHcloud.

It is not a press release, a product brochure, or a brand statement. Every element must serve the reader's evaluation, not OVHcloud's self-image.

---

## Mandatory structure (in order)

### 1. Title
Format: [Outcome verb] [specific business result] for [customer type or product category]

Rules:
- The verb must reflect a proven outcome, not an aspiration. Use "achieving", "scaling", "cutting", "migrating", "securing" — not "transforming", "revolutionising", "unleashing".
- Avoid vendor buzzwords: no "unprecedented", "cutting-edge", "best-in-class", "game-changing".
- Must be accurate before customer approval. If the metric is not confirmed, use a qualitative outcome instead.
- Optimised for SEO: primary keyword near the front, ≤60 characters where possible.

Good: "Cutting infrastructure costs by 40% for a European SaaS platform"
Bad: "Transforming the cloud journey for innovative digital-first businesses"

### 2. Key figures
Three validated stats at the top of the page, each paired with an icon.

Rules:
- All three must be confirmed and approved by the customer in writing before publication.
- Show before/after or absolute values — not vague ranges ("up to X%").
- If fewer than three validated metrics exist, do not invent or approximate. Flag in the brief.
- Format: figure first, then one-line label. Example: "40% — reduction in infrastructure costs"

### 3. Context
Who the company is and what they do. Written for a reader who has never heard of them.

Cover: industry/sector, geography, business model, what they sell or operate, scale (employees, users, transactions — only if confirmed), and why their infrastructure needs are distinctive.

Tone: factual, neutral, no marketing language for the customer's product. You are describing them, not promoting them.

### 4. Challenge
What was at stake and why the status quo was no longer acceptable.

Cover: the business or technical pressure that drove the change, the constraints (regulatory, cost, performance, scale, vendor lock-in), and what failure would have meant for their business.

Rules:
- Must be specific to this company. Generic challenges ("they needed a reliable cloud partner") are not acceptable.
- Do not frame the challenge as a failure or embarrassment for the customer. Frame it as a legitimate growth or compliance pressure.
- Do not mention competitor names unless the customer explicitly approved this.

### 5. Solution
What OVHcloud products and services were deployed, how, and why they fit.

Cover: exact OVHcloud product names (no abbreviations or informal names), what was deployed, key architecture decisions, why OVHcloud over alternatives, and any migration or implementation details worth noting.

Rules:
- Use official OVHcloud product names. Validate with TAM or product team if uncertain.
- Include the architecture diagram guidance here (brief the design team on what to illustrate).
- Do not claim features or capabilities not confirmed by the TAM or product team.
- Include one customer quote in this section (the strongest quote about the solution experience).

### 6. Architecture diagram
A visual of the technical solution — mandatory for all case studies.

Requirements:
- Show which OVHcloud services are used and how they connect.
- Must be validated by a TAM or SME before publication.
- Do not publish a diagram based on assumptions alone.
- In the brief: write a plain-text description of what the diagram should show, sufficient for a designer to produce it. Flag if architecture details are still unconfirmed.

### 7. Results
Quantified and qualified outcomes. Structured as before/after where possible.

Cover: business outcomes (cost, time, scale, revenue impact), technical outcomes (performance, reliability, latency), and operational improvements (team effort, deployment speed, incident reduction).

Rules:
- Every metric must be customer-approved in writing before publication.
- If a metric is approximate ("around 30%", "roughly half"), flag it and ask for a confirmed range or value.
- Do not imply causation beyond what the customer has confirmed.
- End with the 3 key benefits table (see below).

### 8. Three key benefits table
A structured summary at the bottom of the Results section.

Format: three rows, each with a benefit label and a one-line description.
Purpose: scannable summary for readers who skip the body.

Rules:
- Map directly to outcomes proven in the results section — do not introduce new claims here.
- Keep labels short (3-5 words). Keep descriptions to one sentence.

Example:
| Benefit | Description |
| Cost predictability | Fixed monthly pricing replaced unpredictable hyperscaler billing. |
| Sovereign data control | All workloads hosted in EU datacentres under French law. |
| Zero-downtime migration | Live migration completed in under 72 hours with no service interruption. |

### 9. Standalone quotes (maximum 3)
Up to three customer quotes, each formatted as a standalone asset.

Rules:
- Maximum 3 quotes in the final published article.
- Each quote must name OVHcloud or a specific OVHcloud product/service by name, so it functions as a social media or PR asset without the surrounding article.
- Quote must be attributed: first name, last name, job title, company name.
- For transcript input: extract verbatim in the original language. Do not paraphrase.
- For written input: lightly rephrase only if necessary to make the quote standalone, and flag the change for customer approval.
- Third-party quotes (from the customer's own customers) require a separate approval chain: OVHcloud → partner → third-party company. Flag each one explicitly.
- All quotes require written customer sign-off before publication.

Suggested distribution:
- 1 quote in the Solution section (solution experience or decision rationale)
- 1 quote in the Results section (outcome or impact)
- 1 quote as a standalone pull-quote (strongest overall statement)

### 10. Internal links
2-3 links to OVHcloud product or solution pages.

Rules:
- No links to technical documentation, API references, or support articles.
- Anchor text must name the product or use case clearly.
- Map to the product families actually used in the solution.
- If a product page does not exist yet, flag it rather than linking to a workaround.

---

## Metadata (all required before publication)

Page Title         ≤60 characters — primary keyword near the front
Meta Title         ≤60 characters — can differ from page title if needed for SEO
Meta Description   ≤160 characters — describes the outcome and the customer type; no clickbait
Short Description  ≤200 characters — used in hub listings and cards
URL slug           /en-gb/case-studies/{company-name}/

---

## Tone and editorial standards

Approved: human, direct, specific, confident, technically credible
Avoid: hyperbole, buzzwords, vague superlatives, first-person OVHcloud voice in body copy

Specific over generic: name the product, name the metric, name the sector.
Customer voice in quotes, OVHcloud voice in captions and headings only.
Past tense for completed actions. Present tense for ongoing capabilities or partnerships.
Do not describe OVHcloud as "a leader", "the best", or "unique" without a verifiable, approved basis.

---

## Compliance and approval checklist

All items must be resolved before publication:
- Legal agreement with customer (content use rights)
- Customer final approval of full article text
- Written approval for each published quote
- Written approval for each published metric
- Logo received in approved format
- Photos received (if used)
- Architecture diagram approved by TAM or SME
- Brand and tone-of-voice review complete
- OVHcloud product names validated with product team
`
