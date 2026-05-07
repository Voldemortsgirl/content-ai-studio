'use client'

export default function Stage2Page() {
  return (
    <div className="flex flex-col gap-8">
      <div>
        <h2 className="text-xl font-bold text-[var(--ovh-text)]">Stage 2 · Interview → Copywriting Brief</h2>
        <p className="text-sm text-[var(--ovh-text-muted)] mt-1">
          Upload written answers or an interview transcript. The AI will produce a structured brief ready for the copywriter.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="border border-[var(--ovh-border)] rounded-xl p-5 flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <span className="text-xl">📋</span>
            <p className="text-sm font-semibold text-[var(--ovh-text)]">Copywriting Brief</p>
          </div>
          <p className="text-xs text-[var(--ovh-text-muted)] leading-relaxed">
            Overview, objective, recommended content structure (Context → Challenge → Solution → Diagram → Results), testimonial suggestions, SEO & publishing guidance, sources, and missing information.
          </p>
        </div>

        <div className="border border-[var(--ovh-border)] rounded-xl p-5 flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <span className="text-xl">🗺️</span>
            <p className="text-sm font-semibold text-[var(--ovh-text)]">Diagram Suggestion</p>
          </div>
          <p className="text-xs text-[var(--ovh-text-muted)] leading-relaxed">
            Text description of the recommended architecture diagram based on technical inputs, ready to pass to a designer or TAM for validation.
          </p>
        </div>

        <div className="border border-[var(--ovh-border)] rounded-xl p-5 flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <span className="text-xl">🏷️</span>
            <p className="text-sm font-semibold text-[var(--ovh-text)]">SEO Metadata</p>
          </div>
          <p className="text-xs text-[var(--ovh-text-muted)] leading-relaxed">
            Page title (≤60 chars), meta title (≤60 chars), meta description (≤160 chars), short description (≤200 chars), suggested URL, and 2–3 recommended internal links.
          </p>
        </div>

        <div className="border border-[var(--ovh-border)] rounded-xl p-5 flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <span className="text-xl">❓</span>
            <p className="text-sm font-semibold text-[var(--ovh-text)]">Follow-up Questions</p>
          </div>
          <p className="text-xs text-[var(--ovh-text-muted)] leading-relaxed">
            Auto-generated questions for gaps in the input — missing metrics, unclear architecture details, unconfirmed quotes, or decisions the copywriter will need answered.
          </p>
        </div>
      </div>

      <div className="bg-amber-50 border border-amber-200 rounded-xl p-5">
        <p className="text-xs font-semibold text-amber-700 uppercase tracking-wide mb-2">Inputs accepted</p>
        <div className="flex gap-6 text-sm text-amber-800">
          <span>• Written answers to questionnaire (.docx or .txt)</span>
          <span>• Interview transcript (.docx or .txt)</span>
        </div>
        <p className="text-xs text-amber-600 mt-2">Coming in M3 — file upload + AI brief generation.</p>
      </div>
    </div>
  )
}
