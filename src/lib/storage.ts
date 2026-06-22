import type { CaseStudy } from './types'

const STORAGE_KEY = 'content-ai-studio:case-studies'

export function getCaseStudies(): CaseStudy[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

export function saveCaseStudy(cs: CaseStudy): void {
  const all = getCaseStudies()
  const idx = all.findIndex((c) => c.id === cs.id)
  const updated = { ...cs, updatedAt: new Date().toISOString() }
  if (idx >= 0) {
    all[idx] = updated
  } else {
    all.unshift(updated)
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(all))
}

export function getCaseStudy(id: string): CaseStudy | null {
  return getCaseStudies().find((c) => c.id === id) ?? null
}

export function deleteCaseStudy(id: string): void {
  const all = getCaseStudies().filter((c) => c.id !== id)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(all))
}

export function createCaseStudy(customerName: string, customerUrl: string): CaseStudy {
  return {
    id: typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2) + Date.now().toString(36),
    customerName,
    customerUrl,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    currentStage: 1,
    stage1: { customerName, customerUrl },
  }
}
