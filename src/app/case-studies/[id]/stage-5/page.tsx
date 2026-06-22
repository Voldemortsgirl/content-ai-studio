'use client'

import { useState, useEffect, useRef } from 'react'
import { useParams } from 'next/navigation'
import { getCaseStudy, saveCaseStudy } from '@/lib/storage'
import { buildIntegrationQAPrompt } from '@/lib/prompts/stage5-integration-qa'
import type { CaseStudy } from '@/lib/types'

type SaveFlow = 'asking' | 'done'

export default function Stage5Page() {
  const params = useParams()
  const id = params.id as string

  const [caseStudy, setCaseStudy] = useState<CaseStudy | null>(null)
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
    if (cs.stage5) {
      setInputMethod(cs.stage5.fileName ? 'file' : 'text')
      setTextInput(cs.stage5.textInput ?? '')
      setFileName(cs.stage5.fileName ?? '')
      setFileContent(cs.stage5.fileContent ?? '')
      if (cs.stage5.qaReport?.content) setSavedOutput(cs.stage5.qaReport.content)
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
    const prompt = buildIntegrationQAPrompt(caseStudy.customerName, content)
    await navigator.clipboard.writeText(prompt)
    const updated: CaseStudy = {
      ...caseStudy,
      stage5: {
        ...caseStudy.stage5,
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
      currentStage: Math.max(caseStudy.currentStage, 5) as 1 | 2 | 3 | 4 | 5,
      stage5: {
        ...caseStudy.stage5,
        textInput: inputMethod === 'text' ? textInput : undefined,
        fileName: inputMethod === 'file' ? fileName : undefined,
        fileContent: inputMethod === 'file' ? fileContent : undefined,
        qaReport: {
          content: pasteInput,
          version: (caseStudy.stage5?.qaReport?.version ?? 0) + 1,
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
      stage5: {
        ...caseStudy.stage5,
        textInput: inputMethod === 'text' ? textInput : undefined,
        fileName: inputMethod === 'file' ? fileName : undefined,
        fileContent: inputMethod === 'file' ? fileContent : undefined,
        qaReport: {
          content: pasteInput,
          version: (caseStudy.stage5?.qaReport?.version ?? 0) + 1,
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
        <h2 className="text-xl font-bold text-[var(--ovh-text)]">Stage 5 · Integration QA</h2>
        <p className="text-sm text-[var(--ovh-text-muted)] mt-1">
          Review the near-final draft and generate a publication readiness report with metadata, taxonomy, compliance checklist, and fix list.
        </p>
      </div>

      <section className="flex flex-col gap-3">
        <p className="text-xs font-semibold text-[var(--ovh-text-muted)] uppercase tracking-wider">Input method</p>
        <div className="flex gap-3">
          {(['text', 'file'] as const).map((method) => (
            <button
              key={method}
              onClick={() => setInputMethod(method)}
              className={`px-4 py-2 text-sm font-medium rounded-lg border transition-colors ${
                inputMethod === method
                  ? 'bg-[var(--ovh-blue)] text-white border-[var(--ovh-blue)]'
                  : 'border-[var(--ovh-border)] text-[var(--ovh-text-muted)] hover:border-[var(--ovh-blue)] hover:text-[var(--ovh-blue)]'
              }`}
            >
              {method === 'text' ? 'Paste text' : 'Upload file'}
            </button>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-3">
        {inputMethod === 'text' ? (
          <>
            <label className="text-xs font-semibold text-[var(--ovh-text-muted)] uppercase tracking-wider">Article draft</label>
            <textarea
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              placeholder="Paste the article draft here..."
              className="border border-[var(--ovh-border)] rounded-lg p-3 font-mono text-xs min-h-48"
            />
          </>
        ) : (
          <>
            <label className="text-xs font-semibold text-[var(--ovh-text-muted)] uppercase tracking-wider">Upload draft file</label>
            <div className="border-2 border-dashed border-[var(--ovh-border)] rounded-lg p-6 text-center">
              <button
                onClick={() => fileRef.current?.click()}
                className="text-[var(--ovh-blue)] text-sm font-medium hover:underline"
              >
                Choose file
              </button>
              <p className="text-xs text-[var(--ovh-text-muted)] mt-2">or drag and drop</p>
              <p className="text-xs text-[var(--ovh-text-muted)] mt-1">.txt, .md, .pdf, .docx</p>
              <input
                ref={fileRef}
                type="file"
                onChange={handleFile}
                className="hidden"
              />
              {fileParsing && <p className="text-xs text-[var(--ovh-text-muted)] mt-3">Parsing file...</p>}
              {fileError && <p className="text-xs text-red-600 mt-3">{fileError}</p>}
              {fileName && !fileParsing && <p className="text-xs text-green-600 mt-3">✓ {fileName} loaded</p>}
            </div>
          </>
        )}
      </section>

      {content && (
        <section className="flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={handleCopyPrompt}
              disabled={!canAct}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                canAct
                  ? 'bg-[var(--ovh-blue)] text-white hover:opacity-90'
                  : 'bg-[var(--ovh-border)] text-[var(--ovh-text-muted)] cursor-not-allowed'
              }`}
            >
              {copied ? '✓ Prompt copied' : 'Copy prompt'}
            </button>
            <p className="text-xs text-[var(--ovh-text-muted)]">
              Copy the prompt to Claude or your preferred AI tool
            </p>
          </div>

          {showPaste && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex flex-col gap-3">
              <p className="text-sm font-medium text-blue-900">Paste the QA report below</p>
              <textarea
                value={pasteInput}
                onChange={(e) => setPasteInput(e.target.value)}
                placeholder="Paste the AI-generated QA report here..."
                className="border border-[var(--ovh-border)] rounded-lg p-3 font-mono text-xs min-h-64"
              />
              {pasteInput.trim() && (
                <div className="flex gap-2">
                  <button
                    onClick={acceptOutput}
                    className="flex-1 px-4 py-2 bg-green-600 text-white text-sm font-medium rounded-lg hover:bg-green-700 transition-colors"
                  >
                    Accept this version
                  </button>
                  <button
                    onClick={saveAsVersion}
                    className="flex-1 px-4 py-2 bg-gray-600 text-white text-sm font-medium rounded-lg hover:bg-gray-700 transition-colors"
                  >
                    Save as version
                  </button>
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {savedOutput && (
        <section className="border border-[var(--ovh-border)] rounded-lg p-4 bg-gray-50">
          <p className="text-xs font-semibold text-[var(--ovh-text-muted)] uppercase tracking-wider mb-3">
            Saved QA report
          </p>
          <div className="bg-white rounded p-3 text-sm text-[var(--ovh-text)] max-h-96 overflow-auto whitespace-pre-wrap font-mono text-xs">
            {savedOutput}
          </div>
        </section>
      )}
    </div>
  )
}
