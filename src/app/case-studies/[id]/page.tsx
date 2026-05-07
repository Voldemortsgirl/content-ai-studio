'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import AppHeader from '@/components/AppHeader'
import StageNav from '@/components/StageNav'
import { getCaseStudy } from '@/lib/storage'
import type { CaseStudy } from '@/lib/types'

export default function CaseStudyPage() {
  const params = useParams()
  const router = useRouter()
  const id = params.id as string
  const [caseStudy, setCaseStudy] = useState<CaseStudy | null>(null)

  useEffect(() => {
    const cs = getCaseStudy(id)
    if (!cs) {
      router.push('/')
      return
    }
    setCaseStudy(cs)
    router.push(`/case-studies/${id}/stage-${cs.currentStage}`)
  }, [id, router])

  if (!caseStudy) return null

  return (
    <div className="min-h-screen flex flex-col">
      <AppHeader />
      <div className="flex items-center justify-center flex-1">
        <p className="text-sm text-[var(--ovh-text-muted)]">Redirecting…</p>
      </div>
    </div>
  )
}
