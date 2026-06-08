import OpenAI from 'openai'
import { callOmniaTool } from '../tools/omnia'
import type { AIProvider, AIMessage } from './types'

const TOOLS: OpenAI.Chat.ChatCompletionTool[] = [
  {
    type: 'function',
    function: {
      name: 'web_search',
      description: 'Search the web for current information about a company, product, or topic',
      parameters: {
        type: 'object',
        properties: {
          query: { type: 'string', description: 'The search query' },
        },
        required: ['query'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'web_crawl',
      description: 'Extract the full text content of a specific web page URL',
      parameters: {
        type: 'object',
        properties: {
          url: { type: 'string', description: 'The URL to crawl' },
        },
        required: ['url'],
      },
    },
  },
]

export class OVHcloudProvider implements AIProvider {
  private client: OpenAI

  constructor() {
    this.client = new OpenAI({
      baseURL: process.env.OVH_BASE_URL,
      apiKey: process.env.OVH_API_KEY,
    })
  }

  async stream({
    system,
    messages,
    onChunk,
  }: {
    system: string
    messages: AIMessage[]
    onChunk: (text: string) => void
  }): Promise<void> {
    const history: OpenAI.Chat.ChatCompletionMessageParam[] = messages.map((m) => ({
      role: m.role,
      content: m.content,
    }))

    // Tool-use loop: max 15 iterations to prevent runaway
    for (let iteration = 0; iteration < 15; iteration++) {
      const streamResponse = await this.client.chat.completions.create({
        model: process.env.OVH_MODEL!,
        messages: [{ role: 'system', content: system }, ...history],
        tools: TOOLS,
        tool_choice: 'auto',
        stream: true,
      })

      let textAccumulated = ''
      const toolCallMap = new Map<number, { id: string; name: string; arguments: string }>()

      for await (const chunk of streamResponse) {
        const choice = chunk.choices[0]
        if (!choice) continue
        const delta = choice.delta

        if (delta.content) {
          textAccumulated += delta.content
          onChunk(delta.content)
        }

        if (delta.tool_calls) {
          for (const tc of delta.tool_calls) {
            const existing = toolCallMap.get(tc.index)
            if (!existing) {
              toolCallMap.set(tc.index, {
                id: tc.id ?? '',
                name: tc.function?.name ?? '',
                arguments: tc.function?.arguments ?? '',
              })
            } else {
              if (tc.id) existing.id = tc.id
              if (tc.function?.name) existing.name += tc.function.name
              if (tc.function?.arguments) existing.arguments += tc.function.arguments
            }
          }
        }
      }

      if (toolCallMap.size === 0) break

      const toolCalls = Array.from(toolCallMap.values())

      history.push({
        role: 'assistant',
        content: textAccumulated || null,
        tool_calls: toolCalls.map((tc) => ({
          id: tc.id,
          type: 'function' as const,
          function: { name: tc.name, arguments: tc.arguments },
        })),
      })

      for (const tc of toolCalls) {
        let result: string
        try {
          const args = JSON.parse(tc.arguments) as Record<string, string>
          if (tc.name === 'web_search') {
            result = await callOmniaTool('web.search', args)
          } else if (tc.name === 'web_crawl') {
            result = await callOmniaTool('web.crawl', args)
          } else {
            result = `Unknown tool: ${tc.name}`
          }
        } catch (e) {
          result = `Tool error: ${e instanceof Error ? e.message : String(e)}`
        }

        history.push({
          role: 'tool',
          tool_call_id: tc.id,
          content: result,
        })
      }
    }
  }
}
