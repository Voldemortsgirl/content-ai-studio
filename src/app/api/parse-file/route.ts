import mammoth from 'mammoth'

export async function POST(req: Request) {
  const formData = await req.formData()
  const file = formData.get('file') as File | null

  if (!file) {
    return Response.json({ error: 'No file provided' }, { status: 400 })
  }

  const ext = file.name.split('.').pop()?.toLowerCase()
  const arrayBuffer = await file.arrayBuffer()
  const buffer = Buffer.from(arrayBuffer)

  try {
    if (ext === 'docx') {
      const result = await mammoth.extractRawText({ buffer })
      return Response.json({ text: result.value, fileName: file.name })
    }

    if (ext === 'txt' || ext === 'md') {
      const text = new TextDecoder().decode(buffer)
      return Response.json({ text, fileName: file.name })
    }

    return Response.json({ error: `Unsupported file type: .${ext}` }, { status: 400 })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Parse error'
    return Response.json({ error: message }, { status: 500 })
  }
}
