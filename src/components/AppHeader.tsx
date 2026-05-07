'use client'

export default function AppHeader() {
  return (
    <header className="bg-white border-b border-[var(--ovh-border)] h-14 flex items-center px-6 shrink-0">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1">
          <div className="w-6 h-6 rounded-sm bg-[var(--ovh-blue)]" />
          <span className="font-semibold text-[var(--ovh-blue)] text-sm tracking-wide uppercase">
            OVHcloud
          </span>
        </div>
        <span className="text-[var(--ovh-border)]">|</span>
        <span className="text-sm font-medium text-[var(--ovh-text-muted)]">Content AI Studio</span>
      </div>
    </header>
  )
}
