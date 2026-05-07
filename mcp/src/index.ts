import { Server } from '@modelcontextprotocol/sdk/server/index.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js'
import { buildResearchPrompt } from '../../src/lib/skills/stage1/research.js'
import { buildAnalysePrompt } from '../../src/lib/skills/stage1/analyse.js'
import { buildAnglePrompt } from '../../src/lib/skills/stage1/angle.js'
import { buildQuestionnairePrompt } from '../../src/lib/skills/stage1/questionnaire.js'
import type { ResearchSkillInput } from '../../src/lib/skills/stage1/research.js'
import type { AnalyseSkillInput } from '../../src/lib/skills/stage1/analyse.js'
import type { AngleSkillInput } from '../../src/lib/skills/stage1/angle.js'
import type { QuestionnaireSkillInput } from '../../src/lib/skills/stage1/questionnaire.js'

const server = new Server(
  { name: 'content-ai-studio', version: '0.1.0' },
  { capabilities: { tools: {} } }
)

server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: 'research_case_study',
      description:
        'STEP 1 of 4. Builds a research prompt for an OVHcloud case study. Assembles all customer context into a ready-to-use prompt to paste into claude.ai (with web search on) to produce a raw research report.',
      inputSchema: {
        type: 'object',
        properties: {
          customerName: {
            type: 'string',
            description: 'Company name as it should appear in the case study. Example: Acme Corp',
          },
          customerUrl: {
            type: 'string',
            description: 'Company homepage URL. Example: https://acmecorp.com',
          },
          customerLinkedin: {
            type: 'string',
            description:
              'LinkedIn company page URL — used for company size, industry, and recent announcements. Leave blank if unknown.',
          },
          additionalSources: {
            type: 'string',
            description:
              'Other relevant URLs (blog, newsroom, press releases) — one per line. Leave blank if none.',
          },
          knownOvhProducts: {
            type: 'string',
            description:
              'OVHcloud products already confirmed as used by this customer — list them one per line. Leave blank if not yet confirmed.',
          },
          targetMarket: {
            type: 'string',
            description:
              'Target region or market for this case study. Example: UK and North Europe',
          },
          internalNotes: {
            type: 'string',
            description:
              'Internal notes from the AM, TAM, or PMM — approved metrics, architecture context, sensitivities, approved quotes, legal status. Leave blank if none.',
          },
        },
        required: ['customerName', 'customerUrl'],
      },
    },
    {
      name: 'analyse_research',
      description:
        'STEP 2 of 4. Builds an analysis prompt from the research report produced in Step 1. Separates confirmed facts from assumptions, maps OVHcloud brand pillars, and produces a prioritised gap list. Paste the output of Step 1 as researchOutput.',
      inputSchema: {
        type: 'object',
        properties: {
          customerName: {
            type: 'string',
            description: 'Company name — same as used in Step 1.',
          },
          researchOutput: {
            type: 'string',
            description:
              'The full research report text produced by claude.ai in Step 1. Paste it here in full.',
          },
          internalNotes: {
            type: 'string',
            description:
              'Internal notes from the AM, TAM, or PMM. Include here if not already captured in Step 1.',
          },
        },
        required: ['customerName', 'researchOutput'],
      },
    },
    {
      name: 'propose_angles',
      description:
        'STEP 3 of 4. Builds a narrative angle proposal prompt from the analysis produced in Step 2. Proposes 2-3 strategic angles for the case study. You will need to confirm, adjust, or replace one of the angles before running Step 4. Paste the output of Step 2 as analysisOutput.',
      inputSchema: {
        type: 'object',
        properties: {
          customerName: {
            type: 'string',
            description: 'Company name — same as used in previous steps.',
          },
          analysisOutput: {
            type: 'string',
            description:
              'The full analysis text produced by claude.ai in Step 2. Paste it here in full.',
          },
        },
        required: ['customerName', 'analysisOutput'],
      },
    },
    {
      name: 'build_questionnaire',
      description:
        'STEP 4 of 4. Builds a tailored interview questionnaire prompt targeting the confirmed narrative angle and the gaps from the analysis. Requires the analysis output from Step 2 and the angle you confirmed (or wrote yourself) after Step 3.',
      inputSchema: {
        type: 'object',
        properties: {
          customerName: {
            type: 'string',
            description: 'Company name — same as used in previous steps.',
          },
          analysisOutput: {
            type: 'string',
            description:
              'The full analysis text produced by claude.ai in Step 2. Paste it here in full.',
          },
          confirmedAngle: {
            type: 'string',
            description:
              'The narrative angle you confirmed, adjusted, or wrote after reviewing Step 3. Describe it in 1-3 sentences — the questionnaire will be built around this.',
          },
        },
        required: ['customerName', 'analysisOutput', 'confirmedAngle'],
      },
    },
  ],
}))

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const args = request.params.arguments as unknown

  switch (request.params.name) {
    case 'research_case_study': {
      const input = args as ResearchSkillInput
      const prompt = buildResearchPrompt(input)
      return {
        content: [
          {
            type: 'text',
            text: `Here is your **Step 1 — Research** prompt for **${input.customerName}**.\n\nPaste it into claude.ai with web search enabled.\n\n---\n\n${prompt}`,
          },
        ],
      }
    }

    case 'analyse_research': {
      const input = args as AnalyseSkillInput
      const prompt = buildAnalysePrompt(input)
      return {
        content: [
          {
            type: 'text',
            text: `Here is your **Step 2 — Analysis** prompt for **${input.customerName}**.\n\nPaste it into claude.ai.\n\n---\n\n${prompt}`,
          },
        ],
      }
    }

    case 'propose_angles': {
      const input = args as AngleSkillInput
      const prompt = buildAnglePrompt(input)
      return {
        content: [
          {
            type: 'text',
            text: `Here is your **Step 3 — Narrative Angles** prompt for **${input.customerName}**.\n\nPaste it into claude.ai. Once you have the angle options, come back and confirm your choice before running Step 4.\n\n---\n\n${prompt}`,
          },
        ],
      }
    }

    case 'build_questionnaire': {
      const input = args as QuestionnaireSkillInput
      const prompt = buildQuestionnairePrompt(input)
      return {
        content: [
          {
            type: 'text',
            text: `Here is your **Step 4 — Questionnaire** prompt for **${input.customerName}**.\n\nPaste it into claude.ai.\n\n---\n\n${prompt}`,
          },
        ],
      }
    }

    default:
      return {
        content: [{ type: 'text', text: `Unknown tool: ${request.params.name}` }],
        isError: true,
      }
  }
})

const transport = new StdioServerTransport()
await server.connect(transport)
