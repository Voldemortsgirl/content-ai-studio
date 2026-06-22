'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import { getCaseStudy, saveCaseStudy } from '@/lib/storage'
import { buildCopywritingPrompt, AssetType } from '@/lib/prompts/stage4-copywriting'
import type { CaseStudy } from '@/lib/types'

type SaveFlow = 'asking' | 'done'

export default function Stage4Page() {
  const params = useParams()
  const id = params.id as string

  const [caseStudy, setCaseStudy] = useState<CaseStudy | null>(null)
  const [language, setLanguage] = useState<'en' | 'fr'>('en')
  const [assetType, setAssetType] = useState<AssetType>('case-study')
  const [copied, setCopied] = useState(false)
  const [showPaste, setShowPaste] = useState(false)
  const [pasteInput, setPasteInput] = useState('')
  const [saveFlow, setSaveFlow] = useState<SaveFlow | null>(null)
  const [savedOutput, setSavedOutput] = useState('')

  useEffect(() => {
    const cs = getCaseStudy(id)
    if (!cs) return
    setCaseStudy(cs)
    if (cs.stage4) {
      setLanguage(cs.stage4.language ?? 'en')
      if (cs.stage4.assetType) setAssetType(cs.stage4.assetType)
      if (cs.stage4.article?.content) setSavedOutput(cs.stage4.article.content)
    }
  }, [id])

  const hasBrief = caseStudy?.stage3?.copywritingBrief?.content
  const canAct = hasBrief

  async function handleCopyPrompt() {
    if (!caseStudy || !hasBrief) return
    const prompt = buildCopywritingPrompt(
      caseStudy.customerName,
      caseStudy.stage3?.copywritingBrief?.content || '',
      language,
      assetType,
    )
    await navigator.clipboard.writeText(prompt)
    const updated: CaseStudy = {
      ...caseStudy,
      stage4: {
        ...caseStudy.stage4,
        language,
        assetType,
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
      currentStage: Math.max(caseStudy.currentStage, 4) as 1 | 2 | 3 | 4 | 5,
      stage4: {
        ...caseStudy.stage4,
        language,
        assetType,
        article: {
          content: pasteInput,
          version: (caseStudy.stage4?.article?.version ?? 0) + 1,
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
      stage4: {
        ...caseStudy.stage4,
        language,
        assetType,
        article: {
          content: pasteInput,
          version: (caseStudy.stage4?.article?.version ?? 0) + 1,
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
        <h2 className="text-xl font-bold text-[var(--ovh-text)]">Stage 4 · Copywriting Article</h2>
        <p className="text-sm text-[var(--ovh-text-muted)] mt-1">
          Write the full publication-ready article from the approved Stage 3 brief.
        </p>
      </div>

      {!hasBrief && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 text-sm text-amber-900">
          <p className="font-medium">Stage 3 brief required</p>
          <p className="text-xs mt-1">Complete and approve the Stage 3 brief before proceeding to article copywriting.</p>
        </div>
      )}

      {hasBrief && (
        <>
          <section className="flex flex-col gap-3">
            <p className="text-xs font-semibold text-[var(--ovh-text-muted)] uppercase tracking-wider">Language</p>
            <div className="flex gap-3">
              {(['en', 'fr'] as const).map((lang) => (
                <button
                  key={lang}
                  onClick={() => setLanguage(lang)}
                  className={`px-4 py-2 text-sm font-medium rounded-lg border transition-colors ${
                    language === lang
                      ? 'bg-[var(--ovh-blue)] text-white border-[var(--ovh-blue)]'
                      : 'border-[var(--ovh-border)] text-[var(--ovh-text-muted)] hover:border-[var(--ovh-blue)] hover:text-[var(--ovh-blue)]'
                  }`}
                >
                  {lang === 'en' ? 'English' : 'Français'}
                </button>
              ))}
            </div>
          </section>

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
          </section>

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
                Copy the prompt to Claude or your preferred AI writing tool
              </p>
            </div>

            {showPaste && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex flex-col gap-3">
                <p className="text-sm font-medium text-blue-900">Paste the article output below</p>
                <textarea
                  value={pasteInput}
                  onChange={(e) => setPasteInput(e.target.value)}
                  placeholder="Paste the AI-generated article here..."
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

          {savedOutput && (
            <section className="border border-[var(--ovh-border)] rounded-lg p-4 bg-gray-50">
              <p className="text-xs font-semibold text-[var(--ovh-text-muted)] uppercase tracking-wider mb-3">
                Saved article
              </p>
              <div className="bg-white rounded p-3 text-sm text-[var(--ovh-text)] max-h-96 overflow-auto whitespace-pre-wrap font-mono text-xs">
                {savedOutput}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  )
}
