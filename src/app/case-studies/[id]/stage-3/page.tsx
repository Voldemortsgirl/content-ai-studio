'use client'

import { useState, useEffect, useRef } from 'react'
import { useParams } from 'next/navigation'
import { getCaseStudy, saveCaseStudy } from '@/lib/storage'
import { buildQAPrompt } from '@/lib/prompts/stage3-qa'
import type { CaseStudy } from '@/lib/types'

type SaveFlow = 'asking' | 'version-confirm' | 'done'

export default function Stage3Page() {
  const params = useParams()
  const id = params.id as string

  const [caseStudy, setCaseStudy] = useState<CaseStudy | null>(null)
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
    if (cs.stage3) {
      setFileName(cs.stage3.fileName ?? '')
      setFileContent(cs.stage3.fileContent ?? '')
      if (cs.stage3.qaReport?.content) setSavedOutput(cs.stage3.qaReport.content)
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

  const canAct = fileContent.trim().length > 0

  async function handleCopyPrompt() {
    if (!caseStudy) return
    const prompt = buildQAPrompt(caseStudy.customerName, fileContent)
    await navigator.clipboard.writeText(prompt)
    const updated: CaseStudy = {
      ...caseStudy,
      stage3: {
        ...caseStudy.stage3,
        fileName,
        fileContent,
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
      currentStage: Math.max(caseStudy.currentStage, 3) as 1 | 2 | 3,
      stage3: {
        ...caseStudy.stage3,
        fileName,
        fileContent,
        qaReport: {
          content: pasteInput,
          version: (caseStudy.stage3?.qaReport?.version ?? 0) + 1,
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
      stage3: {
        ...caseStudy.stage3,
        fileName,
        fileContent,
        qaReport: {
          content: pasteInput,
          version: (caseStudy.stage3?.qaReport?.version ?? 0) + 1,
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
        <h2 className="text-xl font-bold text-[var(--ovh-text)]">Stage 3 · Quality Check & Web Brief</h2>
        <p className="text-sm text-[var(--ovh-text-muted)] mt-1">
          Upload the near-final draft. The AI will run a full publication readiness check and generate everything needed for web integration.
        </p>
      </div>

      <section className="flex flex-col gap-4">
        <p className="text-xs font-semibold text-[var(--ovh-text-muted)] uppercase tracking-wider">Draft case study</p>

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
          Copy the prompt, paste it into claude.ai, then come back and paste the QA report below.
        </p>
      )}

      {showPaste && !savedOutput && (
        <section className="flex flex-col gap-4 border-t border-[var(--ovh-border)] pt-6">
          <div>
            <h3 className="text-sm font-semibold text-[var(--ovh-text)]">Paste Claude output</h3>
            <p className="text-xs text-[var(--ovh-text-muted)] mt-1">
              Run the prompt in claude.ai, then paste the full QA report here.
            </p>
          </div>

          <textarea
            value={pasteInput}
            onChange={(e) => { setPasteInput(e.target.value); setSaveFlow(null) }}
            placeholder="Paste the QA report here…"
            rows={14}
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
              <p className="text-sm font-medium text-[var(--ovh-text)]">Happy with this QA report and ready to continue?</p>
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
            <h3 className="text-sm font-semibold text-[var(--ovh-text)]">Saved QA report</h3>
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
