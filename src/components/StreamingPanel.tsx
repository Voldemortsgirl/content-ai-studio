'use client'

import { Markdown } from '@ovhcloud/ods-react'
import { Button, BUTTON_COLOR, BUTTON_VARIANT } from '@ovhcloud/ods-react'
import { Spinner, SPINNER_SIZE } from '@ovhcloud/ods-react'

export type PanelState = 'idle' | 'generating' | 'complete' | 'saved'

interface StreamingPanelProps {
  label: string
  state: PanelState
  content: string
  onAccept: () => void
  onSaveVersion: () => void
  onReplace: () => void
}

export default function StreamingPanel({
  label,
  state,
  content,
  onAccept,
  onSaveVersion,
  onReplace,
}: StreamingPanelProps) {
  if (state === 'idle') return null

  return (
    <section className="flex flex-col gap-4 border-t border-[var(--ovh-border)] pt-6">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-[var(--ovh-text)]">{label}</h3>
        {state === 'saved' && (
          <Button variant={BUTTON_VARIANT.ghost} size="sm" onClick={onReplace}>
            Replace
          </Button>
        )}
      </div>

      {state === 'generating' && !content && (
        <div className="flex items-center justify-center gap-3 py-12">
          <Spinner size={SPINNER_SIZE.sm} />
          <span className="text-sm text-[var(--ovh-text-muted)]">Searching and generating…</span>
        </div>
      )}

      {content && (
        <div className="bg-gray-50 border border-[var(--ovh-border)] rounded-lg p-5 max-h-[36rem] overflow-y-auto">
          {state === 'generating' && (
            <div className="flex items-center gap-2 mb-4 pb-3 border-b border-[var(--ovh-border)]">
              <Spinner size={SPINNER_SIZE.xs} />
              <span className="text-xs text-[var(--ovh-text-muted)]">Generating…</span>
            </div>
          )}
          <Markdown content={content} />
        </div>
      )}

      {state === 'complete' && (
        <div className="flex items-center gap-3">
          <Button color={BUTTON_COLOR.primary} onClick={onAccept}>
            Accept & continue
          </Button>
          <Button variant={BUTTON_VARIANT.outline} onClick={onSaveVersion}>
            Save as version
          </Button>
        </div>
      )}
    </section>
  )
}
