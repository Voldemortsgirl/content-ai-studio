'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import { getCaseStudy, saveCaseStudy } from '@/lib/storage'
import { buildResearcherPrompt } from '@/lib/prompts/stage1-researcher'
import type { CaseStudy, Stage1Data } from '@/lib/types'

type SaveFlow = 'asking' | 'version-confirm' | 'done'

export default function Stage1Page() {
  const params = useParams()
  const id = params.id as string

  const [caseStudy, setCaseStudy] = useState<CaseStudy | null>(null)
  const [form, setForm] = useState<Omit<Stage1Data, 'researchDossier' | 'questionnaire' | 'strategicAngles'>>({
    customerName: '',
    customerUrl: '',
    customerLinkedin: '',
    additionalSources: '',
    knownOvhProducts: '',
    internalNotes: '',
    targetMarket: '',
  })
  const [saved, setSaved] = useState(false)
  const [copied, setCopied] = useState(false)

  const [showPaste, setShowPaste] = useState(false)
  const [pasteInput, setPasteInput] = useState('')
  const [saveFlow, setSaveFlow] = useState<SaveFlow | null>(null)
  const [savedOutput, setSavedOutput] = useState('')

  useEffect(() => {
    const cs = getCaseStudy(id)
    if (!cs) return
    setCaseStudy(cs)
    setForm({
      customerName: cs.stage1?.customerName ?? cs.customerName,
      customerUrl: cs.stage1?.customerUrl ?? cs.customerUrl,
      customerLinkedin: cs.stage1?.customerLinkedin ?? '',
      additionalSources: cs.stage1?.additionalSources ?? '',
      knownOvhProducts: cs.stage1?.knownOvhProducts ?? '',
      internalNotes: cs.stage1?.internalNotes ?? '',
      targetMarket: cs.stage1?.targetMarket ?? '',
    })
    if (cs.stage1?.researchDossier?.content) {
      setSavedOutput(cs.stage1.researchDossier.content)
    }
  }, [id])

  function handleChange(field: keyof typeof form, value: string) {
    setSaved(false)
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  function normalizeUrl(value: string): string {
    const trimmed = value.trim()
    if (!trimmed || /^https?:\/\//i.test(trimmed)) return trimmed
    return `https://${trimmed}`
  }

  function normalizeUrlLines(value: string): string {
    return value.split('\n').map(line => normalizeUrl(line) || line).join('\n')
  }

  function handleSave() {
    if (!caseStudy) return
    const updated: CaseStudy = {
      ...caseStudy,
      customerName: form.customerName,
      customerUrl: form.customerUrl,
      stage1: { ...caseStudy.stage1, ...form },
    }
    saveCaseStudy(updated)
    setCaseStudy(updated)
    setSaved(true)
    setTimeout(() => setSaved(false), 2500)
  }

  async function handleCopyPrompt() {
    const prompt = buildResearcherPrompt(
      form.customerName,
      form.customerUrl,
      form.customerLinkedin,
      form.additionalSources,
      form.knownOvhProducts,
      form.internalNotes,
      form.targetMarket,
    )
    await navigator.clipboard.writeText(prompt)
    setCopied(true)
    setShowPaste(true)
    setTimeout(() => setCopied(false), 2500)
  }

  function handlePasteSubmit() {
    if (!pasteInput.trim()) return
    setSaveFlow('asking')
  }

  function acceptOutput() {
    if (!caseStudy) return
    const updated: CaseStudy = {
      ...caseStudy,
      customerName: form.customerName,
      customerUrl: form.customerUrl,
      stage1: {
        ...caseStudy.stage1,
        ...form,
        researchDossier: {
          content: pasteInput,
          version: (caseStudy.stage1?.researchDossier?.version ?? 0) + 1,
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
      stage1: {
        ...caseStudy.stage1,
        ...form,
        researchDossier: {
          content: pasteInput,
          version: (caseStudy.stage1?.researchDossier?.version ?? 0) + 1,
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

  const canAct = form.customerName.trim().length > 0 && form.customerUrl.trim().length > 0

  if (!caseStudy) return null

  return (
    <div className="flex flex-col gap-8 max-w-2xl">
      <div>
        <h2 className="text-xl font-bold text-[var(--ovh-text)]">Stage 1 · Research & Preparation</h2>
        <p className="text-sm text-[var(--ovh-text-muted)] mt-1">
          Fill in what you know. The more context you provide, the more precise the research dossier and questionnaire will be.
        </p>
      </div>

      <section className="flex flex-col gap-5">
        <SectionHeading label="Customer" required />

        <Field label="Customer name" required hint="As it should appear in the case study">
          <input
            type="text"
            value={form.customerName}
            onChange={(e) => handleChange('customerName', e.target.value)}
            placeholder="e.g. Acme Corp"
            className={inputClass}
          />
        </Field>

        <Field label="Website URL" required hint="Company homepage">
          <input
            type="text"
            value={form.customerUrl}
            onChange={(e) => handleChange('customerUrl', e.target.value)}
            onBlur={(e) => handleChange('customerUrl', normalizeUrl(e.target.value))}
            placeholder="https://acmecorp.com"
            className={inputClass}
          />
        </Field>

        <Field label="LinkedIn company page" hint="Used for company size, industry, recent announcements">
          <input
            type="text"
            value={form.customerLinkedin}
            onChange={(e) => handleChange('customerLinkedin', e.target.value)}
            onBlur={(e) => handleChange('customerLinkedin', normalizeUrl(e.target.value))}
            placeholder="https://linkedin.com/company/acme-corp"
            className={inputClass}
          />
        </Field>

        <Field label="Additional sources" hint="Blog, newsroom, press releases — one URL per line">
          <textarea
            value={form.additionalSources}
            onChange={(e) => handleChange('additionalSources', e.target.value)}
            onBlur={(e) => handleChange('additionalSources', normalizeUrlLines(e.target.value))}
            placeholder={'https://acmecorp.com/blog\nhttps://acmecorp.com/press'}
            rows={3}
            className={inputClass}
          />
        </Field>
      </section>

      <section className="flex flex-col gap-5">
        <SectionHeading label="OVHcloud context" />

        <Field label="Known OVHcloud products / services" hint="List the products already confirmed as used by this customer">
          <textarea
            value={form.knownOvhProducts}
            onChange={(e) => handleChange('knownOvhProducts', e.target.value)}
            placeholder={'e.g. Bare Metal — Advance servers\nPublic Cloud — Object Storage'}
            rows={3}
            className={inputClass}
          />
        </Field>

        <Field label="Target market / region" hint="Where is this case study intended to resonate?">
          <input
            type="text"
            value={form.targetMarket}
            onChange={(e) => handleChange('targetMarket', e.target.value)}
            placeholder="e.g. UK and North Europe"
            className={inputClass}
          />
        </Field>
      </section>

      <section className="flex flex-col gap-5">
        <SectionHeading label="Internal notes" />

        <Field label="AM / TAM / PMM notes" hint="Approved metrics, architecture context, sensitivities, approved quotes, legal status">
          <textarea
            value={form.internalNotes}
            onChange={(e) => handleChange('internalNotes', e.target.value)}
            placeholder="e.g. Customer has approved a 40% cost reduction metric. Architecture uses Nutanix on HPC."
            rows={5}
            className={inputClass}
          />
        </Field>
      </section>

      <div className="flex items-center gap-3 pt-2 flex-wrap">
        <button
          onClick={handleSave}
          className="px-5 py-2.5 bg-[var(--ovh-blue)] text-white text-sm font-medium rounded-lg hover:opacity-90 transition-opacity"
        >
          Save
        </button>
        {saved && <span className="text-sm text-emerald-600 font-medium">Saved</span>}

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
          Copy the prompt, paste it into claude.ai (with web search on), then come back and paste the output below.
        </p>
      )}

      {showPaste && !savedOutput && (
        <section className="flex flex-col gap-4 border-t border-[var(--ovh-border)] pt-6">
          <div>
            <h3 className="text-sm font-semibold text-[var(--ovh-text)]">Paste Claude output</h3>
            <p className="text-xs text-[var(--ovh-text-muted)] mt-1">
              Run the prompt in claude.ai, then paste the full response here.
            </p>
          </div>

          <textarea
            value={pasteInput}
            onChange={(e) => { setPasteInput(e.target.value); setSaveFlow(null) }}
            placeholder="Paste the research dossier output here…"
            rows={12}
            className={inputClass}
          />

          <button
            onClick={handlePasteSubmit}
            disabled={!pasteInput.trim()}
            className={`self-start px-5 py-2.5 text-sm font-medium rounded-lg transition-opacity ${
              pasteInput.trim()
                ? 'bg-[var(--ovh-blue)] text-white hover:opacity-90'
                : 'bg-gray-100 text-gray-400 cursor-not-allowed'
            }`}
          >
            Review output
          </button>

          {saveFlow === 'asking' && (
            <div className="flex flex-col gap-3 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-sm font-medium text-[var(--ovh-text)]">
                Happy with this output and ready to continue?
              </p>
              <div className="flex gap-3">
                <button
                  onClick={acceptOutput}
                  className="px-4 py-2 bg-[var(--ovh-blue)] text-white text-sm font-medium rounded-lg hover:opacity-90"
                >
                  Yes, save and continue
                </button>
                <button
                  onClick={() => setSaveFlow('version-confirm')}
                  className="px-4 py-2 border border-[var(--ovh-border)] text-sm font-medium rounded-lg hover:bg-gray-50"
                >
                  No, I want to adjust
                </button>
              </div>
            </div>
          )}

          {saveFlow === 'version-confirm' && (
            <div className="flex flex-col gap-3 p-4 bg-amber-50 border border-amber-200 rounded-lg">
              <p className="text-sm font-medium text-[var(--ovh-text)]">
                Save this as a version before iterating?
              </p>
              <div className="flex gap-3">
                <button
                  onClick={saveAsVersion}
                  className="px-4 py-2 bg-[var(--ovh-blue)] text-white text-sm font-medium rounded-lg hover:opacity-90"
                >
                  Yes, save as version
                </button>
                <button
                  onClick={() => setSaveFlow(null)}
                  className="px-4 py-2 border border-[var(--ovh-border)] text-sm font-medium rounded-lg hover:bg-gray-50"
                >
                  No, discard
                </button>
              </div>
            </div>
          )}

          {saveFlow === 'done' && (
            <p className="text-sm text-emerald-600 font-medium">Output saved.</p>
          )}
        </section>
      )}

      {savedOutput && (
        <section className="flex flex-col gap-3 border-t border-[var(--ovh-border)] pt-6">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[var(--ovh-text)]">Saved research output</h3>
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

function SectionHeading({ label, required }: { label: string; required?: boolean }) {
  return (
    <div className="flex items-center gap-2 pb-1 border-b border-[var(--ovh-border)]">
      <h3 className="text-xs font-semibold text-[var(--ovh-text-muted)] uppercase tracking-wider">{label}</h3>
      {required && <span className="text-xs text-red-400">required</span>}
    </div>
  )
}

function Field({
  label,
  hint,
  required,
  children,
}: {
  label: string
  hint?: string
  required?: boolean
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-medium text-[var(--ovh-text)]">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>
      {hint && <p className="text-xs text-[var(--ovh-text-muted)]">{hint}</p>}
      {children}
    </div>
  )
}
