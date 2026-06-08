'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import { getCaseStudy, saveCaseStudy } from '@/lib/storage'
import { Button, BUTTON_COLOR, BUTTON_VARIANT } from '@ovhcloud/ods-react'
import StreamingPanel, { type PanelState } from '@/components/StreamingPanel'
import type { CaseStudy, Stage1Data } from '@/lib/types'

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
  const [panelState, setPanelState] = useState<PanelState>('idle')
  const [streamingContent, setStreamingContent] = useState('')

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
      setStreamingContent(cs.stage1.researchDossier.content)
      setPanelState('saved')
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
    return value.split('\n').map((line) => normalizeUrl(line) || line).join('\n')
  }

  function saveForm(cs: CaseStudy): CaseStudy {
    const updated: CaseStudy = {
      ...cs,
      customerName: form.customerName,
      customerUrl: form.customerUrl,
      stage1: { ...cs.stage1, ...form },
    }
    saveCaseStudy(updated)
    return updated
  }

  function handleSave() {
    if (!caseStudy) return
    const updated = saveForm(caseStudy)
    setCaseStudy(updated)
    setSaved(true)
    setTimeout(() => setSaved(false), 2500)
  }

  async function handleGenerate() {
    if (!caseStudy) return
    const updated = saveForm(caseStudy)
    setCaseStudy(updated)

    setPanelState('generating')
    setStreamingContent('')

    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stage: 1, caseStudy: updated }),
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

  function buildStage1WithOutput(saveStatus: 'accepted' | 'versioned') {
    return {
      ...form,
      ...caseStudy!.stage1,
      customerName: form.customerName,
      customerUrl: form.customerUrl,
      researchDossier: {
        content: streamingContent,
        version: (caseStudy!.stage1?.researchDossier?.version ?? 0) + 1,
        savedAt: new Date().toISOString(),
        saveStatus,
      },
    }
  }

  function handleAccept() {
    if (!caseStudy) return
    const updated: CaseStudy = { ...caseStudy, stage1: buildStage1WithOutput('accepted') }
    saveCaseStudy(updated)
    setCaseStudy(updated)
    setPanelState('saved')
  }

  function handleSaveVersion() {
    if (!caseStudy) return
    const updated: CaseStudy = { ...caseStudy, stage1: buildStage1WithOutput('versioned') }
    saveCaseStudy(updated)
    setCaseStudy(updated)
    setPanelState('saved')
  }

  function handleReplace() {
    setStreamingContent('')
    setPanelState('idle')
  }

  const canGenerate = form.customerName.trim().length > 0 && form.customerUrl.trim().length > 0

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
        <Button variant={BUTTON_VARIANT.outline} onClick={handleSave}>
          Save
        </Button>
        {saved && <span className="text-sm text-emerald-600 font-medium">Saved</span>}

        <Button
          color={BUTTON_COLOR.primary}
          disabled={!canGenerate || panelState === 'generating'}
          loading={panelState === 'generating'}
          onClick={handleGenerate}
        >
          Generate research
        </Button>
      </div>

      <StreamingPanel
        label="Research output"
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
