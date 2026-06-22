# Getting Started

## Prerequisites

- **Node.js** 18+ (includes npm)
- **Git**
- **Anthropic API key** (get one at [console.anthropic.com](https://console.anthropic.com))

## Local Setup

### 1. Clone the repository

```bash
git clone https://github.com/yourusername/case-study-assistant.git
cd case-study-assistant
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up environment variables

Create a `.env.local` file in the root directory:

```env
ANTHROPIC_API_KEY=your_api_key_here
```

Get your API key from [Anthropic Console](https://console.anthropic.com/api-keys).

### 4. Start the development server

```bash
npm run dev
```

The app will open at **http://localhost:3000**.

### 5. Open in browser

Navigate to [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure Overview

```
case-study-assistant/
├── src/
│   ├── app/                      # Next.js App Router pages
│   ├── components/               # React components
│   ├── lib/
│   │   ├── knowledge/           # Knowledge modules
│   │   ├── prompts/             # Prompt builders
│   │   └── skills/              # Imported Claude skills
│   └── public/                  # Static files
├── mcp/                         # Model Context Protocol (optional)
├── package.json
├── tsconfig.json
├── next.config.ts
└── README.md
```

See [ARCHITECTURE.md](ARCHITECTURE.md) for detailed structure.

## Available Scripts

```bash
# Development server (auto-reload)
npm run dev

# Build for production
npm run build

# Start production server
npm run start

# Run ESLint
npm run lint
```

## How to Use the App

### 1. Create a new case study

Click **+ New case study** and enter the customer name.

### 2. Stage 1: Research

Provide:
- Customer name, website, LinkedIn profile
- (Optional) Additional sources, known products, TAM/KAM notes

Click **Copy prompt** to get the prompt for Claude, run it in Claude, then paste the output back.

### 3. Stage 2: Interview Questionnaire

Select:
- Narrative angle(s) from Stage 1 results
- OVHcloud products in use

Click **Copy prompt**, run in Claude, paste output.

### 4. Stage 3: Copywriting Brief

Provide:
- Interview transcript OR written answers
- Asset type (Case Study or Customer Impact Story)

Click **Copy prompt**, run in Claude, paste output.

### 5. Stage 4: Copywriting Article

Select:
- Language (English or Français)
- Asset type

Click **Copy prompt**, run in Claude, paste output.

### 6. Stage 5: Integration QA

Provide:
- Near-final article draft

Click **Copy prompt**, run in Claude, get QA report with:
- Publication readiness assessment
- Required metadata
- Taxonomy recommendations
- Compliance checklist
- Fix list

## Workflow Tips

1. **Copy/Paste workflow**: The app generates prompts that you paste into Claude manually. This gives you full control and visibility into the AI process.

2. **Stage gating**: You can only unlock later stages after completing earlier ones. This ensures data integrity.

3. **Multiple versions**: At each stage, you can save multiple versions of the output.

4. **Admin tab**: Click the **Admin** tab to see all skills, recipes, and prompts in use. This is the reference for what the app knows about.

## Customization

### Editing Knowledge Modules

Knowledge modules live in `src/lib/knowledge/` and are injected into prompts. To customize:

1. Edit the relevant file (e.g., `brand-pillars.ts`)
2. The changes will be included in the next prompt generation
3. Reload the app

**Knowledge modules**:
- `brand-pillars.ts` - OVHcloud brand positioning
- `standards.ts` - Editorial standards and format rules
- `seo-guidance.ts` - SEO best practices
- `taxonomy.ts` - Content classification structure
- `questionnaire-patterns.ts` - Interview question templates
- `customer-impact-story.ts` - CIS format variant

### Editing Prompts

Prompts live in `src/lib/prompts/` and are built by functions. To customize:

1. Edit the relevant file (e.g., `stage1-researcher.ts`)
2. Update the prompt template or system instructions
3. Reload the app

**Prompt builders**:
- `stage1-researcher.ts` - Research dossier generation
- `stage2-questionnaire.ts` - Interview questionnaire
- `stage2-brief.ts` - Copywriting brief (Stage 3)
- `stage4-copywriting.ts` - Article writing
- `stage5-integration-qa.ts` - QA report generation

### Adding a New Knowledge Module

1. Create `src/lib/knowledge/my-module.ts`:
   ```typescript
   export const MY_MODULE = `
   [Your content here]
   `
   ```

2. Import and inject into relevant prompts:
   ```typescript
   import { MY_MODULE } from '@/lib/knowledge/my-module'
   
   export function buildMyPrompt(...) {
     return `
     [Prompt text]
     ${MY_MODULE}
     [More text]
     `
   }
   ```

3. Document in README.md under "Knowledge recipes"

## Troubleshooting

### API Key Error

If you get "API key not valid", check:
- `.env.local` file exists in root directory
- `ANTHROPIC_API_KEY=...` is set correctly
- No trailing spaces in the key

### Port 3000 Already in Use

Change the port:
```bash
npm run dev -- -p 3001
```

### Build Errors

Try clearing Next.js cache and reinstalling:
```bash
rm -rf .next node_modules
npm install
npm run dev
```

### localStorage Data Lost

If you clear browser data, all case studies are deleted (since we use client-side storage). In production, switch to a backend database.

## Backend Integration (Production)

For production, you'll want to replace localStorage with a real database:

1. Choose a database (Supabase, Firebase, PostgreSQL, etc.)
2. Replace `src/lib/storage.ts` with database calls
3. Create API routes for CRUD operations
4. Update components to call APIs instead of localStorage

See [ARCHITECTURE.md](ARCHITECTURE.md#storage) for more details.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

## License

MIT

## Support

For issues and questions, open a GitHub issue or contact the maintainer.

---

**Happy case study writing! 📝**
