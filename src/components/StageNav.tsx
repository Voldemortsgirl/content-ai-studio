'use client'

import Link from 'next/link'

interface Stage {
  number: number
  label: string
  sublabel: string
}

const STAGES: Stage[] = [
  { number: 1, label: 'Research', sublabel: 'Preparation' },
  { number: 2, label: 'Interview', sublabel: 'Brief' },
  { number: 3, label: 'Quality', sublabel: 'Web Brief' },
]

interface Props {
  caseStudyId: string
  currentStage: number
  activeStage: number
}

export default function StageNav({ caseStudyId, currentStage, activeStage }: Props) {
  return (
    <nav className="flex items-center gap-0">
      {STAGES.map((stage, i) => {
        const isCompleted = stage.number < currentStage
        const isActive = stage.number === activeStage
        const isLocked = stage.number > currentStage

        return (
          <div key={stage.number} className="flex items-center">
            {i > 0 && (
              <div className={`w-8 h-px ${isCompleted || stage.number <= currentStage ? 'bg-[var(--ovh-blue)]' : 'bg-[var(--ovh-border)]'}`} />
            )}
            <Link
              href={isLocked ? '#' : `/case-studies/${caseStudyId}/stage-${stage.number}`}
              className={`flex flex-col items-center px-4 py-2 rounded-lg transition-colors ${
                isActive
                  ? 'bg-[var(--ovh-blue)] text-white'
                  : isCompleted
                  ? 'text-[var(--ovh-blue)] hover:bg-[var(--ovh-blue-light)]'
                  : isLocked
                  ? 'text-[var(--ovh-text-muted)] cursor-not-allowed'
                  : 'text-[var(--ovh-text)] hover:bg-gray-100'
              }`}
              onClick={(e) => isLocked && e.preventDefault()}
            >
              <div className="flex items-center gap-1.5">
                <span className={`w-5 h-5 rounded-full text-xs font-bold flex items-center justify-center ${
                  isActive
                    ? 'bg-white text-[var(--ovh-blue)]'
                    : isCompleted
                    ? 'bg-[var(--ovh-blue)] text-white'
                    : 'bg-[var(--ovh-border)] text-[var(--ovh-text-muted)]'
                }`}>
                  {isCompleted ? '✓' : stage.number}
                </span>
                <span className="text-sm font-medium">{stage.label}</span>
              </div>
              <span className="text-xs opacity-70">{stage.sublabel}</span>
            </Link>
          </div>
        )
      })}
    </nav>
  )
}
