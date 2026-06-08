'use client'

import { useState, useEffect, useRef } from 'react'
import { useParams } from 'next/navigation'
import { getCaseStudy, saveCaseStudy } from '@/lib/storage'
import { Button, BUTTON_COLOR, BUTTON_VARIANT } from '@ovhcloud/ods-react'
import StreamingPanel, { type PanelState } from '@/components/StreamingPanel'
import type { AssetType } from '@/lib/prompts/stage2-brief'
import type { CaseStudy } from '@/lib/types'

type InputType = 'written' | 'transcript'

export default function Stage2Page() {
  const params = useParams()
  const id = params.id as string

  const [caseStudy, setCaseStudy] = useState<CaseStudy | null>(null)
  const [assetType, setAssetType] = useState<AssetType>('case-study')
  const [inputType, setInputType] = useState<InputType>('written')
  const [inputMethod, setInputMethod] = useState<'text' | 'file'>('text')
  const [textInput, setTextInput] = useState('')
  const [fileName, setFileName] = useState('')
  const [fileContent, setFileContent] = useState('')
  const [fileParsing, setFileParsing] = useState(false)
  const [fileError, setFileError] = useState('')
  const [panelState, setPanelState] = useState<PanelState>('idle')
  const [streamingContent, setStreamingContent] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const cs = getCaseStudy(id)
    if (!cs) return
    setCaseStudy(cs)
    if (cs.stage2) {
      setInputMethod(cs.stage2.inputType === 'file' ? 'file' : 'text')
      if (cs.stage2.assetType) setAssetType(cs.stage2.assetType)
      setTextInput(cs.stage2.textInput ?? '')
      setFileName(cs.stage2.fileName ?? '')
      setFileContent(cs.stage2.fileContent ?? '')
      if (cs.stage2.copywritingBrief?.content) {
        setStreamingContent(cs.stage2.copywritingBrief.content)
        setPanelState('saved')
      }
    }
  }, [id])

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setFileName(file.name)
    setFileContent('')
    setFileError('')
    const ext = file.name.split('.').pop()?.toLowerCase()
    if (ext === 'txt' || ext === 'md') {
      const reader = new FileReader()
      reader.onload = (ev) => setFileContent(ev.target?.result as string)
      reader.readAsText(file)
    } else {
      setFileParsing(true)
      try {
        const form = new FormData()
        form.append('file', file)
        const res = await fetch('/api/parse-file', { method: 'POST', body: form })
        const data = await res.json()
        if (!res.ok) throw new Error(data.error ?? 'Parse failed')
        setFileContent(data.text)
      } catch (err) {
        setFileError(err instanceof Error ? err.message : 'Failed to parse file')
      } finally {
        setFileParsing(false)
      }
    }
  }

  const content = inputMethod === 'file' ? fileContent : textInput
  const canGenerate = content.trim().length > 0

  function buildUpdatedCaseStudy(cs: CaseStudy): CaseStudy {
    return {
      ...cs,
      stage2: {
        ...cs.stage2,
        inputType: inputMethod,
        assetType,
        textInput: inputMethod === 'text' ? textInput : undefined,
        fileName: inputMethod === 'file' ? fileName : undefined,
        fileContent: inputMethod === 'file' ? fileContent : undefined,
      },
    }
  }

  async function handleGenerate() {
    if (!caseStudy) return
    const updated = buildUpdatedCaseStudy(caseStudy)
    saveCaseStudy(updated)
    setCaseStudy(updated)

    setPanelState('generating')
    setStreamingContent('')

    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stage: 2, caseStudy: updated }),
      })
      if (!res.ok) throw new Error(await res.text())
      if (!res.body) throw new Error('No response body')

      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        setStreamingContent((prev) => prev + decoder.decode(value, { stream: true }))
      }
      setPanelState('complete')
    } catch (err) {
      setStreamingContent(`**Error:** ${err instanceof Error ? err.message : 'Generation failed'}`)
      setPanelState('complete')
    }
  }

  function handleAccept() {
    if (!caseStudy) return
    const updated: CaseStudy = {
      ...caseStudy,
      currentStage: Math.max(caseStudy.currentStage, 2) as 1 | 2 | 3,
      stage2: {
        inputType: inputMethod,
        assetType,
        textInput: inputMethod === 'text' ? textInput : undefined,
        fileName: inputMethod === 'file' ? fileName : undefined,
        fileContent: inputMethod === 'file' ? fileContent : undefined,
        ...caseStudy.stage2,
        copywritingBrief: {
          content: streamingContent,
          version: (caseStudy.stage2?.copywritingBrief?.version ?? 0) + 1,
          savedAt: new Date().toISOString(),
          saveStatus: 'accepted',
        },
      },
    }
    saveCaseStudy(updated)
    setCaseStudy(updated)
    setPanelState('saved')
  }

  function handleSaveVersion() {
    if (!caseStudy) return
    const updated: CaseStudy = {
      ...caseStudy,
      stage2: {
        inputType: inputMethod,
        assetType,
        textInput: inputMethod === 'text' ? textInput : undefined,
        fileName: inputMethod === 'file' ? fileName : undefined,
        fileContent: inputMethod === 'file' ? fileContent : undefined,
        ...caseStudy.stage2,
        copywritingBrief: {
          content: streamingContent,
          version: (caseStudy.stage2?.copywritingBrief?.version ?? 0) + 1,
          savedAt: new Date().toISOString(),
          saveStatus: 'versioned',
        },
      },
    }
    saveCaseStudy(updated)
    setCaseStudy(updated)
    setPanelState('saved')
  }

  function handleReplace() {
    setStreamingContent('')
    setPanelState('idle')
  }

  if (!caseStudy) return null

  return (
    <div className="flex flex-col gap-8 max-w-2xl">
      <div>
        <h2 className="text-xl font-bold text-[var(--ovh-text)]">Stage 2 · Interview → Copywriting Brief</h2>
        <p className="text-sm text-[var(--ovh-text-muted)] mt-1">
          Provide the interview answers or transcript. The AI will produce a structured brief ready for the copywriter.
        </p>
      </div>

      <section className="flex flex-col gap-3">
        <p className="text-xs font-semibold text-[var(--ovh-text-muted)] uppercase tracking-wider">Asset type</p>
        <div className="flex gap-3">
          {([
            { value: 'case-study', label: 'Case Study' },
            { value: 'customer-impact-story', label: 'Customer Impact Story' },
          ] as { value: AssetType; label: string }[]).map(({ value, label }) => (
            <Button
              key={value}
              variant={assetType === value ? BUTTON_VARIANT.default : BUTTON_VARIANT.outline}
              color={BUTTON_COLOR.primary}
              onClick={() => setAssetType(value)}
            >
              {label}
            </Button>
          ))}
        </div>
        <p className="text-xs text-[var(--ovh-text-muted)]">
          {assetType === 'case-study'
            ? 'Procurement decision tool. Strict structure, max 3 quotes, mandatory architecture diagram.'
            : 'PR and partner-led storytelling. Flexible structure, 3–6 multi-voice quotes, no mandatory diagram.'}
        </p>
      </section>

      <section className="flex flex-col gap-3">
        <p className="text-xs font-semibold text-[var(--ovh-text-muted)] uppercase tracking-wider">Input type</p>
        <div className="flex gap-3">
          {(['written', 'transcript'] as InputType[]).map((t) => (
            <Button
              key={t}
              variant={inputType === t ? BUTTON_VARIANT.default : BUTTON_VARIANT.outline}
              color={BUTTON_COLOR.primary}
              onClick={() => setInputType(t)}
            >
              {t === 'written' ? 'Written answers' : 'Interview transcript'}
            </Button>
          ))}
        </div>
        <p className="text-xs text-[var(--ovh-text-muted)]">
          {inputType === 'written'
            ? 'Q&A document with customer responses to the Stage 1 questionnaire.'
            : 'Timestamped transcript from a recording (e.g. Otter.ai, Teams, Zoom).'}
        </p>
      </section>

      <section className="flex flex-col gap-4">
        <div className="flex gap-2">
          {(['text', 'file'] as const).map((m) => (
            <Button
              key={m}
              size="sm"
              variant={inputMethod === m ? BUTTON_VARIANT.default : BUTTON_VARIANT.outline}
              color={BUTTON_COLOR.primary}
              onClick={() => setInputMethod(m)}
            >
              {m === 'text' ? 'Paste text' : 'Upload file'}
            </Button>
          ))}
        </div>

        {inputMethod === 'text' ? (
          <textarea
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            placeholder="Paste written answers or interview transcript here…"
            rows={14}
            className={inputClass}
          />
        ) : (
          <>
            <div
              onClick={() => !fileParsing && fileRef.current?.click()}
              className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors ${
                fileParsing
                  ? 'border-[var(--ovh-border)] bg-gray-50 cursor-wait'
                  : 'border-[var(--ovh-border)] cursor-pointer hover:border-[var(--ovh-blue)] hover:bg-blue-50'
              }`}
            >
              {fileParsing ? (
                <div className="flex flex-col items-center gap-2">
                  <p className="text-sm text-[var(--ovh-text-muted)]">Extracting text…</p>
                </div>
              ) : fileName && fileContent ? (
                <div className="flex flex-col items-center gap-1">
                  <p className="text-sm font-medium text-[var(--ovh-text)]">{fileName}</p>
                  <p className="text-xs text-[var(--ovh-text-muted)]">{fileContent.length.toLocaleString()} characters extracted</p>
                  <p className="text-xs text-[var(--ovh-blue)] mt-1">Click to replace</p>
                </div>
              ) : fileError ? (
                <div className="flex flex-col items-center gap-1">
                  <p className="text-sm font-medium text-red-600">{fileError}</p>
                  <p className="text-xs text-[var(--ovh-text-muted)] mt-1">Click to try a different file</p>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2">
                  <p className="text-sm font-medium text-[var(--ovh-text)]">Click to upload</p>
                  <p className="text-xs text-[var(--ovh-text-muted)]">.docx · .txt · .md</p>
                </div>
              )}
            </div>
            <input ref={fileRef} type="file" accept=".txt,.md,.docx" onChange={handleFile} className="hidden" />
          </>
        )}
      </section>

      <div className="flex items-center gap-3">
        <Button
          color={BUTTON_COLOR.primary}
          disabled={!canGenerate || panelState === 'generating'}
          loading={panelState === 'generating'}
          onClick={handleGenerate}
        >
          Generate brief
        </Button>
      </div>

      <StreamingPanel
        label="Copywriting brief"
        state={panelState}
        content={streamingContent}
        onAccept={handleAccept}
        onSaveVersion={handleSaveVersion}
        onReplace={handleReplace}
      />
    </div>
  )
}

const inputClass =
  'w-full border border-[var(--ovh-border)] rounded-lg px-3 py-2 text-sm text-[var(--ovh-text)] placeholder:text-gray-300 focus:outline-none focus:ring-2 focus:ring-[var(--ovh-blue)] focus:border-transparent resize-none'
