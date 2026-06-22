'use client'

import { useEffect, useState } from 'react'
import { useParams, usePathname, useRouter } from 'next/navigation'
import Link from 'next/link'
import AppHeader from '@/components/AppHeader'
import StageNav from '@/components/StageNav'
import { getCaseStudy } from '@/lib/storage'
import type { CaseStudy } from '@/lib/types'

export default function CaseStudyLayout({ children }: { children: React.ReactNode }) {
  const params = useParams()
  const pathname = usePathname()
  const router = useRouter()
  const id = params.id as string
  const [caseStudy, setCaseStudy] = useState<CaseStudy | null>(null)

  const activeStage = pathname.includes('stage-5')
    ? 5
    : pathname.includes('stage-4')
    ? 4
    : pathname.includes('stage-3')
    ? 3
    : pathname.includes('stage-2')
    ? 2
    : 1

  useEffect(() => {
    const cs = getCaseStudy(id)
    if (!cs) { router.push('/'); return }
    setCaseStudy(cs)
  }, [id, router])

  if (!caseStudy) return null

  return (
    <div className="min-h-screen flex flex-col">
      <AppHeader />

      <div className="bg-white border-b border-[var(--ovh-border)] px-6 py-3">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm">
            <Link href="/" className="text-[var(--ovh-text-muted)] hover:text-[var(--ovh-text)] transition-colors">
              Case Studies
            </Link>
            <span className="text-[var(--ovh-border)]">/</span>
            <span className="font-medium text-[var(--ovh-text)]">{caseStudy.customerName}</span>
          </div>
          <StageNav
            caseStudyId={id}
            currentStage={caseStudy.currentStage}
            activeStage={activeStage}
          />
        </div>
      </div>

      <main className="flex-1 max-w-5xl w-full mx-auto px-6 py-8">
        {children}
      </main>
    </div>
  )
}
