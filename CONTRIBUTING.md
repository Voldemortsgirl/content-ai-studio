# Contributing

Thanks for your interest in contributing to Case Study Assistant! This document provides guidelines and instructions.

## Code of Conduct

- Be respectful and professional
- Assume good intent
- Provide constructive feedback
- Focus on the code, not the person

## How to Contribute

### Reporting Issues

1. Check if the issue already exists
2. Provide a clear description
3. Include steps to reproduce (if applicable)
4. Mention your environment (Node version, OS, etc.)

### Suggesting Features

1. Open an issue with label `enhancement`
2. Describe the use case
3. Explain how it fits the project's scope

### Submitting Code

1. **Fork the repository**
   ```bash
   git clone https://github.com/yourusername/case-study-assistant.git
   cd case-study-assistant
   ```

2. **Create a feature branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```

3. **Make your changes**
   - Keep commits focused and atomic
   - Write clear commit messages
   - Follow the existing code style

4. **Run linting**
   ```bash
   npm run lint
   ```

5. **Test locally**
   ```bash
   npm run dev
   ```

6. **Push your branch**
   ```bash
   git push origin feature/your-feature-name
   ```

7. **Create a Pull Request**
   - Link to any related issues
   - Describe what your change does
   - Mention any breaking changes

## Coding Standards

### TypeScript

- Use strict typing (no `any` unless unavoidable)
- Export interfaces and types explicitly
- Document complex functions with JSDoc

Example:
```typescript
/**
 * Builds a research dossier prompt from customer data
 * @param customerName - The customer's legal name
 * @param customerUrl - Company website URL
 * @returns Complete prompt string for Claude
 */
export function buildResearcherPrompt(
  customerName: string,
  customerUrl: string,
): string {
  // ...
}
```

### React Components

- Use functional components with hooks
- Mark client components with `'use client'` if needed
- Keep components focused (single responsibility)
- Use proper TypeScript for props

Example:
```typescript
'use client'

import { useState } from 'react'

interface MyComponentProps {
  title: string
  onSave?: (content: string) => void
}

export default function MyComponent({ title, onSave }: MyComponentProps) {
  const [content, setContent] = useState('')
  
  return (
    <div>
      <h1>{title}</h1>
      {/* ... */}
    </div>
  )
}
```

### Styling

- Use Tailwind CSS classes
- Follow the existing color scheme (OVHcloud blue, etc.)
- Reference `src/app/globals.css` for custom variables
- Use responsive classes (mobile-first)

### File Organization

- Keep related files together
- Use descriptive names
- Organize by feature/stage

## Modifying Knowledge Modules

Knowledge modules in `src/lib/knowledge/` are critical because they're injected into prompts.

When updating:

1. **Update the TypeScript file**
   ```typescript
   export const BRAND_PILLARS = `
   [Updated content]
   `
   ```

2. **Update documentation**
   - Update README.md table
   - Update ARCHITECTURE.md if structure changed

3. **Test in a prompt**
   - Verify the module injects correctly
   - Check the output makes sense to Claude

4. **Version your changes**
   - Document what changed in the commit message
   - Note if this is breaking change

## Modifying Prompts

Prompts are in `src/lib/prompts/` and should be treated as part of the product.

When updating:

1. **Keep the function signature stable** (for backwards compatibility)
2. **Update the prompt template carefully** (can affect output quality)
3. **Test with real Claude calls** (not just locally)
4. **Document what changed** in the commit message

Example commit:
```
improve(stage1): refine researcher system prompt for better source attribution

- Add explicit instruction to cite sources in parentheses
- Clarify distinction between confirmed facts and assumptions
- Improve output formatting with clear section headers

Tested with: [customer name], [type of company]
Output quality: [assessment]
```

## Creating New Stages or Prompts

If adding a new stage:

1. **Create the prompt builder** (`src/lib/prompts/stageN-*.ts`)
2. **Define types** in `src/lib/types.ts` (StageNData interface)
3. **Create the UI page** (`src/app/case-studies/[id]/stage-N/page.tsx`)
4. **Update StageNav.tsx** to include the new stage
5. **Update layout.tsx** for routing
6. **Document in README.md and ARCHITECTURE.md**

## Testing

While we don't have automated tests yet, manually test:

1. **Form validation** - Can you submit invalid data?
2. **File uploads** - Do .pdf, .docx, .txt parse correctly?
3. **Stage gating** - Can you skip ahead without completing earlier stages?
4. **Prompt generation** - Do prompts generate correctly with different inputs?
5. **Data persistence** - Does localStorage save and load correctly?

To add automated tests:
- Set up Jest: `npm install --save-dev jest @testing-library/react`
- Create `__tests__/` directories
- Add test scripts to package.json

## Documentation

Update documentation when:

- Adding a new feature
- Changing architecture
- Modifying how to use the app
- Adding dependencies

Key files:
- `README.md` - Overview and feature table
- `SETUP.md` - Getting started guide
- `ARCHITECTURE.md` - Technical design
- Inline code comments for complex logic

## Commit Messages

Use clear, descriptive messages:

```
<type>(<scope>): <subject>

<body>

<footer>
```

Types:
- `feat` - New feature
- `fix` - Bug fix
- `docs` - Documentation
- `refactor` - Code reorganization
- `improve` - Improvement to existing feature
- `test` - Test additions
- `perf` - Performance improvement

Example:
```
feat(stage2): add language selection for questionnaire

- Add EN/FR radio buttons to Stage 2
- Pass language to prompt builder
- Update types to include language field

Closes #42
```

## Pull Request Process

1. Update README.md if adding/removing features
2. Update ARCHITECTURE.md if changing structure
3. Ensure `npm run lint` passes
4. Request review from maintainer
5. Address feedback
6. Maintainer merges when ready

## Project Structure for Contributions

Common contributions:

**Adding a new knowledge module**:
```
src/lib/knowledge/new-module.ts  ← Create file
↓
Update: src/lib/prompts/*.ts     ← Inject it
↓
Update: README.md                ← Document
```

**Fixing a stage's prompt**:
```
src/lib/prompts/stageN-*.ts      ← Edit
↓
Test locally                      ← npm run dev
↓
Create PR                         ← Link issue
```

**Adding a UI feature**:
```
src/components/NewComponent.tsx   ← Create
↓
src/app/case-studies/[id]/stage-*/page.tsx  ← Use it
↓
Update: ARCHITECTURE.md           ← Document
```

## Questions?

- Check [README.md](README.md) for overview
- Check [ARCHITECTURE.md](ARCHITECTURE.md) for technical details
- Check [SETUP.md](SETUP.md) for setup/running
- Open an issue for clarification

---

Thanks for contributing! 🎉
