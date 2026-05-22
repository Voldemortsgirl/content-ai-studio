'use client'

import { useState } from 'react'
import { createCaseStudy, saveCaseStudy } from '@/lib/storage'
import type { CaseStudy } from '@/lib/types'

interface Props {
  onClose: () => void
  onCreate: (cs: CaseStudy) => void
}

export default function NewCaseStudyModal({ onClose, onCreate }: Props) {
  const [customerName, setCustomerName] = useState('')
  const [customerUrl, setCustomerUrl] = useState('')
  const [error, setError] = useState('')

  function normalizeUrl(value: string): string {
    const trimmed = value.trim()
    if (!trimmed || /^https?:\/\//i.test(trimmed)) return trimmed
    return `https://${trimmed}`
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!customerName.trim()) {
      setError('Customer name is required.')
      return
    }
    const cs = createCaseStudy(customerName.trim(), customerUrl.trim())
    saveCaseStudy(cs)
    onCreate(cs)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative bg-white rounded-xl shadow-xl w-full max-w-md mx-4 p-6">
        <h2 className="text-lg font-semibold text-[var(--ovh-text)] mb-1">New case study</h2>
        <p className="text-sm text-[var(--ovh-text-muted)] mb-5">
          Start by entering the customer details. You can add more in Stage 1.
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-[var(--ovh-text)]" htmlFor="customerName">
              Customer name <span className="text-red-500">*</span>
            </label>
            <input
              id="customerName"
              type="text"
              value={customerName}
              onChange={(e) => { setCustomerName(e.target.value); setError('') }}
              placeholder="e.g. Acme Corp"
              className="border border-[var(--ovh-border)] rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--ovh-blue)] focus:border-transparent"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-[var(--ovh-text)]" htmlFor="customerUrl">
              Website URL
            </label>
            <input
              id="customerUrl"
              type="text"
              value={customerUrl}
              onChange={(e) => setCustomerUrl(e.target.value)}
              onBlur={(e) => setCustomerUrl(normalizeUrl(e.target.value))}
              placeholder="https://acmecorp.com"
              className="border border-[var(--ovh-border)] rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--ovh-blue)] focus:border-transparent"
            />
          </div>

          {error && <p className="text-sm text-red-500">{error}</p>}

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-[var(--ovh-text-muted)] hover:text-[var(--ovh-text)] transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium text-white bg-[var(--ovh-blue)] rounded-lg hover:opacity-90 transition-opacity"
            >
              Create
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
