# Case Study Assistant

An AI-powered workflow application for producing OVHcloud case studies and customer impact stories. This application guides users through a structured five-stage process: research, interview questionnaire generation, copywriting brief development, article writing, and integration QA.

The app uses Claude AI with injected knowledge modules (brand pillars, standards, SEO guidance, taxonomy) to produce publication-ready case study content.

---

## Skills

Skills are discrete AI operations called in sequence during Stage 1. Each skill is defined in `src/lib/skills/stage1/`.

| Skill | Stage | File | What it does |
|---|---|---|---|
| **Case Study Workflow Skill** | Stages 1–5 | `src/lib/skills/case-study-skill/SKILL.md` | Imported Claude skill package defining a full OVHcloud case study workflow: Research, Interview Questionnaire, Copywriting Brief, Copywriting Article, Integration QA. |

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
| **Standards** | `src/lib/knowledge/standards.ts` | Case study format standards, editorial guidelines, compliance checklist, and RACI governance. Defines mandatory structure, tone of voice, metadata limits, and output formats for all five stages. | Stage 2 Brief prompt, Stage 3 QA prompt |

---

## Prompts

Prompts are the full system/user prompt templates sent to Claude. Each prompt is defined in `src/lib/prompts/`.

| Prompt | Stage | File | What it does | Injects |
|---|---|---|---|---|
| **Stage 1 — Researcher** | Stage 1 | `src/lib/prompts/stage1-researcher.ts` | Researches a customer, builds a verified research dossier with sourced data, and proposes 2–3 strategic narrative angles aligned with OVHcloud brand pillars. | Brand Pillars, Questionnaire Patterns |
| **Stage 2 — Interview Questionnaire** | Stage 2 | `src/lib/prompts/stage2-questionnaire.ts` | Generates a tailored interview questionnaire based on chosen narrative angles, confirmed products, and TAM/KAM notes from Stage 1 research. | Brand Pillars, Questionnaire Patterns |
| **Stage 3 — Copywriting Brief** | Stage 3 | `src/lib/prompts/stage2-brief.ts` | Converts interview transcripts or written answers into a structured copywriting brief. Supports two asset types: case study and Customer Impact Story. | Brand Pillars, Customer Impact Story, Standards, SEO Guidance, Taxonomy |
| **Stage 4 — Copywriting Article** | Stage 4 | `src/lib/prompts/stage4-copywriting.ts` | Writes the full publication-ready article from the approved Stage 3 brief. Supports voice skill integration for brand tone and style. | Brand Pillars, Standards, Customer Impact Story (conditional) |
| **Stage 5 — Integration QA** | Stage 5 | `src/lib/prompts/stage5-integration-qa.ts` | Reviews near-final draft for publication readiness. Produces QA report, metadata, taxonomy recommendations, compliance checklist, and prioritised fix list. | Standards, Taxonomy, SEO Guidance |

---

## Quick Start

1. **Clone and install**:
   ```bash
   git clone https://github.com/yourusername/case-study-assistant.git
   cd case-study-assistant
   npm install
   ```

2. **Set environment variable**:
   ```bash
   echo "ANTHROPIC_API_KEY=your_key_here" > .env.local
   ```

3. **Run**:
   ```bash
   npm run dev
   ```

4. **Open** [http://localhost:3000](http://localhost:3000)

For detailed setup instructions, see [SETUP.md](SETUP.md).

---

## Workflow Overview

The app guides you through five stages:

| Stage | Input | Output |
|-------|-------|--------|
| **1. Research** | Customer name + website + LinkedIn | Research dossier + strategic angles |
| **2. Interview Questionnaire** | Chosen angle + products + notes | Tailored interview guide |
| **3. Copywriting Brief** | Interview transcript/answers | Comprehensive brief with gaps |
| **4. Copywriting Article** | Approved brief + language | Publication-ready article |
| **5. Integration QA** | Near-final draft | QA report + metadata + compliance |

All stages use Claude AI with injected knowledge modules for consistency.

---

## Features

✅ **Five-stage guided workflow** — Research → Questionnaire → Brief → Article → QA  
✅ **AI-powered** — Uses Claude for all content generation  
✅ **Knowledge injection** — Brand pillars, standards, SEO guidance built-in  
✅ **Flexible asset types** — Case Study or Customer Impact Story  
✅ **Multi-language** — English and French support  
✅ **File parsing** — Upload PDFs, Word docs, plain text  
✅ **Copy/paste workflow** — Full control and visibility  
✅ **Stage gating** — Ensure data integrity through workflow  
✅ **Admin dashboard** — Catalog of all skills, recipes, and prompts  

---

## Documentation

- **[SETUP.md](SETUP.md)** — Installation and running instructions
- **[ARCHITECTURE.md](ARCHITECTURE.md)** — Technical design and structure
- **[CONTRIBUTING.md](CONTRIBUTING.md)** — How to contribute
- **[CLAUDE.md](CLAUDE.md)** — Claude skill reference

---

## Technology Stack

- **Frontend**: Next.js 16, TypeScript, React 19, Tailwind CSS 4
- **UI Components**: OVHcloud Design System (ODS React)
- **AI**: Anthropic Claude API
- **File Parsing**: pdf-parse, mammoth
- **Storage**: Client-side localStorage (development)

---

## Repository Structure

```
case-study-assistant/
├── src/
│   ├── app/                    # Next.js pages and API routes
│   ├── components/             # Reusable React components
│   └── lib/
│       ├── knowledge/         # Knowledge modules (injected)
│       ├── prompts/           # Stage prompts
│       ├── skills/            # Claude skills
│       └── storage.ts         # Data persistence
├── SETUP.md                    # Getting started
├── ARCHITECTURE.md             # Technical design
├── CONTRIBUTING.md             # Contribution guidelines
└── package.json
```

See [ARCHITECTURE.md](ARCHITECTURE.md) for detailed structure.

---

## How It Works

1. **User fills in forms** at each stage
2. **App generates a prompt** tailored to the inputs
3. **User copies prompt to Claude** (or API integration)
4. **User pastes Claude's output** back into the app
5. **App saves the output** and unlocks the next stage

This "copy/paste" workflow ensures full transparency and control.

---

## Knowledge Modules Reference

Each knowledge module is a TypeScript constant injected into prompts:

| Module | Purpose | Stages |
|--------|---------|--------|
| **Brand Pillars** | OVHcloud strategic positioning | 1, 3, 4 |
| **Standards** | Editorial rules, format, compliance | 3, 4, 5 |
| **SEO Guidance** | Meta tags, character limits, linking | 3, 5 |
| **Taxonomy** | OCMS content classification | 3, 5 |
| **Questionnaire Patterns** | Interview templates | 1, 2 |
| **Customer Impact Story** | CIS format variant | 3 |

All modules live in `src/lib/knowledge/` and are documented in the Admin tab.

---

## Configuration

### Environment Variables

**Required**:
- `ANTHROPIC_API_KEY` — Claude API key

Set in `.env.local` (not committed to git).

### Customization

- **Knowledge modules**: Edit `src/lib/knowledge/*.ts`
- **Prompts**: Edit `src/lib/prompts/*.ts`
- **Components**: Edit `src/components/*.tsx` and `src/app/*/page.tsx`

Changes reload automatically in development.

---

## Contributing

Contributions welcome! See [CONTRIBUTING.md](CONTRIBUTING.md) for:
- How to report issues
- Code style guidelines
- Pull request process
- Development workflow

---

## License

MIT

---

## Support

- **Documentation**: [SETUP.md](SETUP.md), [ARCHITECTURE.md](ARCHITECTURE.md)
- **Issues**: [GitHub Issues](https://github.com/yourusername/case-study-assistant/issues)
- **Discussions**: [GitHub Discussions](https://github.com/yourusername/case-study-assistant/discussions)

---

**Built for OVHcloud case study production. Powered by Claude AI. 🚀**
