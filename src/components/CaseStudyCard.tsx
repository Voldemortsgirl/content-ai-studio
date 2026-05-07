'use client'

import Link from 'next/link'
import type { CaseStudy } from '@/lib/types'

const STAGE_LABELS: Record<number, string> = {
  1: 'Research',
  2: 'Interview → Brief',
  3: 'Quality Check',
}

const STAGE_COLORS: Record<number, string> = {
  1: 'bg-blue-50 text-blue-700',
  2: 'bg-amber-50 text-amber-700',
  3: 'bg-emerald-50 text-emerald-700',
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

interface Props {
  caseStudy: CaseStudy
  onDelete: (id: string) => void
}

export default function CaseStudyCard({ caseStudy, onDelete }: Props) {
  const { id, customerName, customerUrl, updatedAt, currentStage } = caseStudy

  return (
    <div className="bg-white border border-[var(--ovh-border)] rounded-xl p-5 flex flex-col gap-3 hover:border-[var(--ovh-blue)] transition-colors">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="font-semibold text-[var(--ovh-text)]">{customerName}</h3>
          {customerUrl && (
            <p className="text-xs text-[var(--ovh-text-muted)] mt-0.5 truncate max-w-xs">
              {customerUrl}
            </p>
          )}
        </div>
        <span className={`text-xs font-medium px-2 py-1 rounded-full shrink-0 ${STAGE_COLORS[currentStage]}`}>
          Stage {currentStage} · {STAGE_LABELS[currentStage]}
        </span>
      </div>

      <div className="flex items-center gap-1">
        {[1, 2, 3].map((s) => (
          <div
            key={s}
            className={`h-1.5 flex-1 rounded-full ${s <= currentStage ? 'bg-[var(--ovh-blue)]' : 'bg-[var(--ovh-border)]'}`}
          />
        ))}
      </div>

      <div className="flex items-center justify-between">
        <span className="text-xs text-[var(--ovh-text-muted)]">Updated {formatDate(updatedAt)}</span>
        <div className="flex items-center gap-2">
          <button
            onClick={() => onDelete(id)}
            className="text-xs text-[var(--ovh-text-muted)] hover:text-red-500 transition-colors"
          >
            Delete
          </button>
          <Link
            href={`/case-studies/${id}`}
            className="text-xs font-medium text-[var(--ovh-blue)] hover:underline"
          >
            Open →
          </Link>
        </div>
      </div>
    </div>
  )
}
