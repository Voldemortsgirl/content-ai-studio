'use client'

import { useState, useEffect, useRef } from 'react'
import { useParams } from 'next/navigation'
import { getCaseStudy, saveCaseStudy } from '@/lib/storage'
import { buildBriefPrompt, InputType, AssetType } from '@/lib/prompts/stage2-brief'
import type { CaseStudy } from '@/lib/types'

type SaveFlow = 'asking' | 'version-confirm' | 'done'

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
  const [copied, setCopied] = useState(false)
  const [showPaste, setShowPaste] = useState(false)
  const [pasteInput, setPasteInput] = useState('')
  const [saveFlow, setSaveFlow] = useState<SaveFlow | null>(null)
  const [savedOutput, setSavedOutput] = useState('')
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
      if (cs.stage2.copywritingBrief?.content) setSavedOutput(cs.stage2.copywritingBrief.content)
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
  const canAct = content.trim().length > 0

  async function handleCopyPrompt() {
    if (!caseStudy) return
    const researchContext = caseStudy.stage1?.researchDossier?.content
    const prompt = buildBriefPrompt(caseStudy.customerName, inputType, researchContext, content, assetType)
    await navigator.clipboard.writeText(prompt)
    const updated: CaseStudy = {
      ...caseStudy,
      stage2: {
        ...caseStudy.stage2,
        inputType: inputMethod,
        assetType,
        textInput: inputMethod === 'text' ? textInput : undefined,
        fileName: inputMethod === 'file' ? fileName : undefined,
        fileContent: inputMethod === 'file' ? fileContent : undefined,
      },
    }
    saveCaseStudy(updated)
    setCaseStudy(updated)
    setCopied(true)
    setShowPaste(true)
    setTimeout(() => setCopied(false), 2500)
  }

  function acceptOutput() {
    if (!caseStudy) return
    const updated: CaseStudy = {
      ...caseStudy,
      currentStage: Math.max(caseStudy.currentStage, 2) as 1 | 2 | 3,
      stage2: {
        ...caseStudy.stage2,
        inputType: inputMethod,
        assetType,
        copywritingBrief: {
          content: pasteInput,
          version: (caseStudy.stage2?.copywritingBrief?.version ?? 0) + 1,
          savedAt: new Date().toISOString(),
          saveStatus: 'accepted',
        },
      },
    }
    saveCaseStudy(updated)
    setCaseStudy(updated)
    setSavedOutput(pasteInput)
    setSaveFlow('done')
  }

  function saveAsVersion() {
    if (!caseStudy) return
    const updated: CaseStudy = {
      ...caseStudy,
      stage2: {
        ...caseStudy.stage2,
        inputType: inputMethod,
        assetType,
        copywritingBrief: {
          content: pasteInput,
          version: (caseStudy.stage2?.copywritingBrief?.version ?? 0) + 1,
          savedAt: new Date().toISOString(),
          saveStatus: 'versioned',
        },
      },
    }
    saveCaseStudy(updated)
    setCaseStudy(updated)
    setSavedOutput(pasteInput)
    setSaveFlow('done')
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
            <button
              key={value}
              onClick={() => setAssetType(value)}
              className={`px-4 py-2 text-sm font-medium rounded-lg border transition-colors ${
                assetType === value
                  ? 'bg-[var(--ovh-blue)] text-white border-[var(--ovh-blue)]'
                  : 'border-[var(--ovh-border)] text-[var(--ovh-text-muted)] hover:border-[var(--ovh-blue)] hover:text-[var(--ovh-blue)]'
              }`}
            >
              {label}
            </button>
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
            <button
              key={t}
              onClick={() => setInputType(t)}
              className={`px-4 py-2 text-sm font-medium rounded-lg border transition-colors ${
                inputType === t
                  ? 'bg-[var(--ovh-blue)] text-white border-[var(--ovh-blue)]'
                  : 'border-[var(--ovh-border)] text-[var(--ovh-text-muted)] hover:border-[var(--ovh-blue)] hover:text-[var(--ovh-blue)]'
              }`}
            >
              {t === 'written' ? 'Written answers' : 'Interview transcript'}
            </button>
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
            <button
              key={m}
              onClick={() => setInputMethod(m)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors ${
                inputMethod === m
                  ? 'border-[var(--ovh-blue)] text-[var(--ovh-blue)] bg-blue-50'
                  : 'border-[var(--ovh-border)] text-[var(--ovh-text-muted)] hover:border-gray-400'
              }`}
            >
              {m === 'text' ? 'Paste text' : 'Upload file'}
            </button>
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
                  <span className="text-2xl animate-spin">⏳</span>
                  <p className="text-sm text-[var(--ovh-text-muted)]">Extracting text…</p>
                </div>
              ) : fileName && fileContent ? (
                <div className="flex flex-col items-center gap-1">
                  <span className="text-2xl">📄</span>
                  <p className="text-sm font-medium text-[var(--ovh-text)]">{fileName}</p>
                  <p className="text-xs text-[var(--ovh-text-muted)]">{fileContent.length.toLocaleString()} characters extracted</p>
                  <p className="text-xs text-[var(--ovh-blue)] mt-1">Click to replace</p>
                </div>
              ) : fileError ? (
                <div className="flex flex-col items-center gap-1">
                  <span className="text-2xl">⚠️</span>
                  <p className="text-sm font-medium text-red-600">{fileError}</p>
                  <p className="text-xs text-[var(--ovh-text-muted)] mt-1">Click to try a different file</p>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2">
                  <span className="text-3xl text-[var(--ovh-text-muted)]">↑</span>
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
        <button
          onClick={handleCopyPrompt}
          disabled={!canAct}
          className={`px-5 py-2.5 text-sm font-medium rounded-lg transition-opacity border ${
            canAct
              ? 'border-[var(--ovh-blue)] text-[var(--ovh-blue)] hover:bg-blue-50'
              : 'border-gray-200 text-gray-400 cursor-not-allowed'
          }`}
        >
          {copied ? 'Copied!' : 'Copy prompt ↗'}
        </button>
      </div>

      {canAct && !showPaste && !savedOutput && (
        <p className="text-xs text-[var(--ovh-text-muted)] -mt-4">
          Copy the prompt, paste it into claude.ai, then come back and paste the output below.
        </p>
      )}

      {showPaste && !savedOutput && (
        <section className="flex flex-col gap-4 border-t border-[var(--ovh-border)] pt-6">
          <div>
            <h3 className="text-sm font-semibold text-[var(--ovh-text)]">Paste Claude output</h3>
            <p className="text-xs text-[var(--ovh-text-muted)] mt-1">
              Run the prompt in claude.ai, then paste the full brief here.
            </p>
          </div>

          <textarea
            value={pasteInput}
            onChange={(e) => { setPasteInput(e.target.value); setSaveFlow(null) }}
            placeholder="Paste the copywriting brief here…"
            rows={12}
            className={inputClass}
          />

          <button
            onClick={() => pasteInput.trim() && setSaveFlow('asking')}
            disabled={!pasteInput.trim()}
            className={`self-start px-5 py-2.5 text-sm font-medium rounded-lg transition-opacity ${
              pasteInput.trim() ? 'bg-[var(--ovh-blue)] text-white hover:opacity-90' : 'bg-gray-100 text-gray-400 cursor-not-allowed'
            }`}
          >
            Review output
          </button>

          {saveFlow === 'asking' && (
            <div className="flex flex-col gap-3 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-sm font-medium text-[var(--ovh-text)]">Happy with this brief and ready to continue?</p>
              <div className="flex gap-3">
                <button onClick={acceptOutput} className="px-4 py-2 bg-[var(--ovh-blue)] text-white text-sm font-medium rounded-lg hover:opacity-90">Yes, save and continue</button>
                <button onClick={() => setSaveFlow('version-confirm')} className="px-4 py-2 border border-[var(--ovh-border)] text-sm font-medium rounded-lg hover:bg-gray-50">No, I want to adjust</button>
              </div>
            </div>
          )}

          {saveFlow === 'version-confirm' && (
            <div className="flex flex-col gap-3 p-4 bg-amber-50 border border-amber-200 rounded-lg">
              <p className="text-sm font-medium text-[var(--ovh-text)]">Save this as a version before iterating?</p>
              <div className="flex gap-3">
                <button onClick={saveAsVersion} className="px-4 py-2 bg-[var(--ovh-blue)] text-white text-sm font-medium rounded-lg hover:opacity-90">Yes, save as version</button>
                <button onClick={() => setSaveFlow(null)} className="px-4 py-2 border border-[var(--ovh-border)] text-sm font-medium rounded-lg hover:bg-gray-50">No, discard</button>
              </div>
            </div>
          )}

          {saveFlow === 'done' && <p className="text-sm text-emerald-600 font-medium">Output saved.</p>}
        </section>
      )}

      {savedOutput && (
        <section className="flex flex-col gap-3 border-t border-[var(--ovh-border)] pt-6">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[var(--ovh-text)]">Saved brief</h3>
            <button
              onClick={() => { setSavedOutput(''); setShowPaste(true); setPasteInput(''); setSaveFlow(null) }}
              className="text-xs text-[var(--ovh-text-muted)] hover:text-[var(--ovh-text)] underline"
            >
              Replace
            </button>
          </div>
          <div className="bg-gray-50 border border-[var(--ovh-border)] rounded-lg p-4 text-xs font-mono text-[var(--ovh-text)] whitespace-pre-wrap leading-relaxed max-h-96 overflow-y-auto">
            {savedOutput}
          </div>
        </section>
      )}
    </div>
  )
}

const inputClass =
  'w-full border border-[var(--ovh-border)] rounded-lg px-3 py-2 text-sm text-[var(--ovh-text)] placeholder:text-gray-300 focus:outline-none focus:ring-2 focus:ring-[var(--ovh-blue)] focus:border-transparent resize-none'
