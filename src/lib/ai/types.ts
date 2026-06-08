export interface AIMessage {
  role: 'user' | 'assistant'
  content: string
}

export interface AIProvider {
  stream(options: {
    system: string
    messages: AIMessage[]
    onChunk: (text: string) => void
  }): Promise<void>
}
