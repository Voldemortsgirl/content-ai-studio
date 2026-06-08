import { getProvider } from '@/lib/ai/provider'
import { buildResearcherPrompt } from '@/lib/prompts/stage1-researcher'
import { buildBriefPrompt } from '@/lib/prompts/stage2-brief'
import { buildQAPrompt } from '@/lib/prompts/stage3-qa'
import type { CaseStudy } from '@/lib/types'

export async function POST(req: Request) {
  const { stage, caseStudy }: { stage: 1 | 2 | 3; caseStudy: CaseStudy } = await req.json()

  let system: string
  let userMessage: string

  if (stage === 1) {
    const s1 = caseStudy.stage1
    if (!s1?.customerName || !s1?.customerUrl) {
      return new Response('Missing customerName or customerUrl', { status: 400 })
    }
    system = buildResearcherPrompt(
      s1.customerName,
      s1.customerUrl,
      s1.customerLinkedin,
      s1.additionalSources,
      s1.knownOvhProducts,
      s1.internalNotes,
      s1.targetMarket,
    )
    userMessage = `Research ${s1.customerName} (${s1.customerUrl}) and produce the full research dossier, strategic angles, and tailored questionnaire as specified.`
  } else if (stage === 2) {
    const s2 = caseStudy.stage2
    const content = s2?.inputType === 'file' ? s2.fileContent : s2?.textInput
    if (!content?.trim()) return new Response('No interview content provided', { status: 400 })
    const inputType = s2?.inputType === 'file' ? 'transcript' : 'written'
    system = buildBriefPrompt(
      caseStudy.customerName,
      inputType,
      caseStudy.stage1?.researchDossier?.content,
      content,
      s2?.assetType ?? 'case-study',
    )
    userMessage = `Produce the complete copywriting brief for ${caseStudy.customerName}.`
  } else if (stage === 3) {
    const content = caseStudy.stage3?.fileContent
    if (!content?.trim()) return new Response('No draft content provided', { status: 400 })
    system = buildQAPrompt(caseStudy.customerName, content)
    userMessage = `Run the quality check on the draft for ${caseStudy.customerName} and produce the full QA report.`
  } else {
    return new Response('Invalid stage', { status: 400 })
  }

  const encoder = new TextEncoder()
  const stream = new ReadableStream({
    async start(controller) {
      try {
        const provider = getProvider()
        await provider.stream({
          system,
          messages: [{ role: 'user', content: userMessage }],
          onChunk: (text) => controller.enqueue(encoder.encode(text)),
        })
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
