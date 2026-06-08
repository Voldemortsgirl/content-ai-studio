'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import AppHeader from '@/components/AppHeader'
import CaseStudyCard from '@/components/CaseStudyCard'
import NewCaseStudyModal from '@/components/NewCaseStudyModal'
import AdminTab from '@/components/AdminTab'
import { getCaseStudies, deleteCaseStudy } from '@/lib/storage'
import { Tabs, TabList, Tab, TabContent } from '@ovhcloud/ods-react'
import { Button, BUTTON_COLOR } from '@ovhcloud/ods-react'
import type { CaseStudy } from '@/lib/types'

type TabId = 'workspace' | 'content-ai-studio-recipes-and-skills'

export default function Dashboard() {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState<TabId>('workspace')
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

      <div className="bg-white border-b border-[var(--ovh-border)]">
        <div className="max-w-5xl w-full mx-auto px-6">
          <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as unknown as TabId)}>
            <TabList>
              <Tab value="workspace">Case Studies</Tab>
              <Tab value="content-ai-studio-recipes-and-skills">Recipes & Skills</Tab>
            </TabList>

            <main className="flex-1 py-10">
              <TabContent value="workspace">
                <div className="flex items-center justify-between mb-8">
                  <div>
                    <h1 className="text-2xl font-bold text-[var(--ovh-text)]">Case Studies</h1>
                    <p className="text-sm text-[var(--ovh-text-muted)] mt-1">
                      {caseStudies.length === 0
                        ? 'No case studies yet. Start your first one.'
                        : `${caseStudies.length} active case stud${caseStudies.length === 1 ? 'y' : 'ies'}`}
                    </p>
                  </div>
                  <Button color={BUTTON_COLOR.primary} onClick={() => setShowModal(true)}>
                    + New case study
                  </Button>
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
                    <Button color={BUTTON_COLOR.primary} onClick={() => setShowModal(true)}>
                      New case study
                    </Button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {caseStudies.map((cs) => (
                      <CaseStudyCard key={cs.id} caseStudy={cs} onDelete={handleDelete} />
                    ))}
                  </div>
                )}
              </TabContent>

              <TabContent value="content-ai-studio-recipes-and-skills">
                <AdminTab />
              </TabContent>
            </main>
          </Tabs>
        </div>
      </div>

      {showModal && (
        <NewCaseStudyModal onClose={() => setShowModal(false)} onCreate={handleCreate} />
      )}
    </div>
  )
}
