import Anthropic from '@anthropic-ai/sdk'
import { buildResearcherPrompt } from '@/lib/prompts/stage1-researcher'

const client = new Anthropic()

export async function POST(req: Request) {
  const body = await req.json()
  const { customerName, customerUrl, customerLinkedin, additionalSources, knownOvhProducts, internalNotes, targetMarket } = body

  if (!customerName || !customerUrl) {
    return new Response('Missing customerName or customerUrl', { status: 400 })
  }

  const systemPrompt = buildResearcherPrompt(customerName, customerUrl, customerLinkedin, additionalSources, knownOvhProducts, internalNotes, targetMarket)

  const encoder = new TextEncoder()

  const stream = new ReadableStream({
    async start(controller) {
      try {
        const response = await client.messages.create({
          model: 'claude-sonnet-4-6',
          max_tokens: 8000,
          tools: [{ type: 'web_search_20250305', name: 'web_search' }],
          system: systemPrompt,
          messages: [
            {
              role: 'user',
              content: `Research ${customerName} (${customerUrl}) and produce the full research dossier, strategic angles, and tailored questionnaire as specified.`,
            },
          ],
          stream: true,
        })

        for await (const event of response) {
          if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
            controller.enqueue(encoder.encode(event.delta.text))
          }
        }

        controller.close()
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Unknown error'
        controller.enqueue(encoder.encode(`\n\n**Error:** ${msg}`))
        controller.close()
      }
    },
  })

  return new Response(stream, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  })
}
