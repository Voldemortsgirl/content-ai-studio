import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js'

const MCP_URL = 'https://mcp-omnia.trg-indus.eu-ext.k8s.core.ovh.net/mcp'

type OmniaToolName = 'web.search' | 'web.crawl'

export async function callOmniaTool(
  name: OmniaToolName,
  args: Record<string, string>
): Promise<string> {
  const token = process.env.OMNIA_TOKEN
  if (!token) throw new Error('OMNIA_TOKEN is not set')

  const client = new Client({ name: 'content-ai-studio', version: '1.0.0' })
  const transport = new StreamableHTTPClientTransport(new URL(MCP_URL), {
    requestInit: {
      headers: { 'X-Omnia-Token': token },
    },
  })

  await client.connect(transport)

  try {
    const result = await client.callTool({ name, arguments: args })
    const content = result.content as Array<{ type: string; text?: string; markdown?: string }>
    return content
      .map((c) => c.text ?? c.markdown ?? '')
      .filter(Boolean)
      .join('\n')
  } finally {
    await client.close()
  }
}
