'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import AppHeader from '@/components/AppHeader'
import CaseStudyCard from '@/components/CaseStudyCard'
import NewCaseStudyModal from '@/components/NewCaseStudyModal'
import AdminTab from '@/components/AdminTab'
import { getCaseStudies, deleteCaseStudy } from '@/lib/storage'
import type { CaseStudy } from '@/lib/types'

type Tab = 'workspace' | 'content-ai-studio-recipes-and-skills'

export default function Dashboard() {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState<Tab>('workspace')
  const [caseStudies, setCaseStudies] = useState<CaseStudy[]>([])
  const [showModal, setShowModal] = useState(false)

  useEffect(() => {
    setCaseStudies(getCaseStudies())
  }, [])

  function handleCreate(cs: CaseStudy) {
    setShowModal(false)
    router.push(`/case-studies/${cs.id}`)
  }

  function handleDelete(id: string) {
    deleteCaseStudy(id)
    setCaseStudies(getCaseStudies())
  }

  return (
    <div className="min-h-screen flex flex-col">
      <AppHeader />

      <div className="border-b border-[var(--ovh-border)] bg-white">
        <div className="max-w-5xl w-full mx-auto px-6">
          <nav className="flex gap-1" role="tablist">
            {([
              { id: 'workspace', label: 'Case Studies' },
              { id: 'content-ai-studio-recipes-and-skills', label: 'content-ai-studio-recipes-and-skills' },
            ] as { id: Tab; label: string }[]).map((tab) => (
              <button
                key={tab.id}
                role="tab"
                aria-selected={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={[
                  'px-4 py-3 text-sm font-medium border-b-2 -mb-px transition-colors',
                  activeTab === tab.id
                    ? 'border-[var(--ovh-blue)] text-[var(--ovh-blue)]'
                    : 'border-transparent text-[var(--ovh-text-muted)] hover:text-[var(--ovh-text)]',
                ].join(' ')}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
      </div>

      <main className="flex-1 max-w-5xl w-full mx-auto px-6 py-10">
        {activeTab === 'workspace' && (
          <>
            <div className="flex items-center justify-between mb-8">
              <div>
                <h1 className="text-2xl font-bold text-[var(--ovh-text)]">Case Studies</h1>
                <p className="text-sm text-[var(--ovh-text-muted)] mt-1">
                  {caseStudies.length === 0
                    ? 'No case studies yet. Start your first one.'
                    : `${caseStudies.length} active case stud${caseStudies.length === 1 ? 'y' : 'ies'}`}
                </p>
              </div>
              <button
                onClick={() => setShowModal(true)}
                className="flex items-center gap-2 px-4 py-2 bg-[var(--ovh-blue)] text-white text-sm font-medium rounded-lg hover:opacity-90 transition-opacity"
              >
                <span>+</span> New case study
              </button>
            </div>

            {caseStudies.length === 0 ? (
              <div className="border-2 border-dashed border-[var(--ovh-border)] rounded-xl p-16 flex flex-col items-center justify-center text-center">
                <div className="w-12 h-12 rounded-full bg-[var(--ovh-blue-light)] flex items-center justify-center mb-4">
                  <span className="text-[var(--ovh-blue)] text-xl font-bold">+</span>
                </div>
                <h2 className="font-semibold text-[var(--ovh-text)] mb-1">Start your first case study</h2>
                <p className="text-sm text-[var(--ovh-text-muted)] mb-5 max-w-xs">
                  The AI will guide you through research, interview brief, and quality check.
                </p>
                <button
                  onClick={() => setShowModal(true)}
                  className="px-4 py-2 bg-[var(--ovh-blue)] text-white text-sm font-medium rounded-lg hover:opacity-90 transition-opacity"
                >
                  New case study
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {caseStudies.map((cs) => (
                  <CaseStudyCard key={cs.id} caseStudy={cs} onDelete={handleDelete} />
                ))}
              </div>
            )}
          </>
        )}

        {activeTab === 'content-ai-studio-recipes-and-skills' && <AdminTab />}
      </main>

      {showModal && (
        <NewCaseStudyModal onClose={() => setShowModal(false)} onCreate={handleCreate} />
      )}
    </div>
  )
}
