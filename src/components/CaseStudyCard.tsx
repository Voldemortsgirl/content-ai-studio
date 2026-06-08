'use client'

import Link from 'next/link'
import { Card, CARD_COLOR } from '@ovhcloud/ods-react'
import { Button, BUTTON_COLOR, BUTTON_VARIANT } from '@ovhcloud/ods-react'
import type { CaseStudy } from '@/lib/types'

const STAGE_LABELS: Record<number, string> = {
  1: 'Research',
  2: 'Interview → Brief',
  3: 'Quality Check',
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
    <Card color={CARD_COLOR.neutral} className="flex flex-col gap-3 p-5">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-semibold text-[var(--ovh-text)]">{customerName}</p>
          {customerUrl && (
            <p className="text-xs text-[var(--ovh-text-muted)] mt-0.5 truncate max-w-xs">
              {customerUrl}
            </p>
          )}
        </div>
        <span className="text-xs font-medium px-2 py-1 rounded-full shrink-0 bg-blue-50 text-blue-700">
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
          <Button
            size="sm"
            variant={BUTTON_VARIANT.ghost}
            color={BUTTON_COLOR.critical}
            onClick={() => onDelete(id)}
          >
            Delete
          </Button>
          <Link href={`/case-studies/${id}`}>
            <Button size="sm" color={BUTTON_COLOR.primary} variant={BUTTON_VARIANT.ghost}>
              Open →
            </Button>
          </Link>
        </div>
      </div>
    </Card>
  )
}
