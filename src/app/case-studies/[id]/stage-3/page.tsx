'use client'

export default function Stage3Page() {
  return (
    <div className="flex flex-col gap-8">
      <div>
        <h2 className="text-xl font-bold text-[var(--ovh-text)]">Stage 3 · Quality Check & Web Brief</h2>
        <p className="text-sm text-[var(--ovh-text-muted)] mt-1">
          Upload the near-final draft. The AI will run a full publication readiness check and generate everything needed for web integration.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="border border-[var(--ovh-border)] rounded-xl p-5 flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <span className="text-xl">✅</span>
            <p className="text-sm font-semibold text-[var(--ovh-text)]">Structure Check</p>
          </div>
          <p className="text-xs text-[var(--ovh-text-muted)] leading-relaxed">
            Validates mandatory structure: Context, Challenge, Solution, Diagram, Results. Flags missing sections and required fixes.
          </p>
        </div>

        <div className="border border-[var(--ovh-border)] rounded-xl p-5 flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <span className="text-xl">💬</span>
            <p className="text-sm font-semibold text-[var(--ovh-text)]">Quote & Metrics Check</p>
          </div>
          <p className="text-xs text-[var(--ovh-text-muted)] leading-relaxed">
            Verifies max 3 standalone quotes, each naming OVHcloud or a specific product. Flags unvalidated metrics and unsupported claims.
          </p>
        </div>

        <div className="border border-[var(--ovh-border)] rounded-xl p-5 flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <span className="text-xl">🏷️</span>
            <p className="text-sm font-semibold text-[var(--ovh-text)]">SEO Metadata + Taxonomy</p>
          </div>
          <p className="text-xs text-[var(--ovh-text-muted)] leading-relaxed">
            Page title, meta title, meta description, short description, suggested URL, internal links, and full OCMS taxonomy (Universe, Use case, Business, Region, Technology).
          </p>
        </div>

        <div className="border border-[var(--ovh-border)] rounded-xl p-5 flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <span className="text-xl">📋</span>
            <p className="text-sm font-semibold text-[var(--ovh-text)]">Compliance Checklist</p>
          </div>
          <p className="text-xs text-[var(--ovh-text-muted)] leading-relaxed">
            Legal agreement, quote approvals, customer sign-off, metrics approval, logo, photos, diagram approval, brand/TOV review, TAM/SME review — all tracked in one place.
          </p>
        </div>
      </div>

      <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-5">
        <p className="text-xs font-semibold text-emerald-700 uppercase tracking-wide mb-2">Input needed</p>
        <p className="text-sm text-emerald-800">Near-final draft case study (.docx)</p>
        <p className="text-xs text-emerald-600 mt-2">Coming in M4 — file upload + AI QA report generation.</p>
      </div>
    </div>
  )
}
