import { OVHcloudProvider } from './ovhcloud'
import type { AIProvider } from './types'

export function getProvider(): AIProvider {
  const name = process.env.AI_PROVIDER ?? 'ovhcloud'
  if (name === 'ovhcloud') return new OVHcloudProvider()
  throw new Error(`Unknown AI provider: "${name}". Set AI_PROVIDER=ovhcloud in .env.local.`)
}
