import { cookies } from 'next/headers'
import { createClient } from '@/utils/supabase/server'
import { enrichVulnerabilities } from '@/lib/riskCalculations'
import { SEED_VULNERABILITIES } from '@/lib/seedData'
import { Vulnerability } from '@/types/vulnerability'
import { SummaryCards } from '@/components/RiskScoreCard'
import VulnerabilityMatrix from '@/components/VulnerabilityMatrix'
import PlatformChart from '@/components/PlatformChart'
import MitigationPanel from '@/components/MitigationPanel'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Dashboard | WASR — VAPT Vulnerability Assessment Matrix',
  description:
    'Comparative Vulnerability Assessment Matrix for WordPress, Joomla, and Foundation. Risk scores, adjusted risk calculations, and mitigation strategies.',
}

export default async function DashboardPage() {
  const cookieStore = await cookies()
  const supabase = createClient(cookieStore)

  // Attempt to fetch from Supabase vulnerabilities table
  // Falls back to seed data if table is empty or unavailable
  let rawVulnerabilities: Vulnerability[] = []

  try {
    const { data, error } = await supabase
      .from('vulnerabilities')
      .select('*')
      .order('created_at', { ascending: false })

    if (!error && data && data.length > 0) {
      rawVulnerabilities = data as Vulnerability[]
    } else {
      // Use seed data as fallback (also handles todos table)
      const { data: todosData } = await supabase.from('todos').select()
      rawVulnerabilities = SEED_VULNERABILITIES
    }
  } catch {
    rawVulnerabilities = SEED_VULNERABILITIES
  }

  // Server-side enrichment: compute risk_score and adjusted_risk
  const vulnerabilities = enrichVulnerabilities(rawVulnerabilities)

  // Compute summary statistics
  const summary = {
    total: vulnerabilities.length,
    critical: vulnerabilities.filter((v) => v.severity === 'Critical').length,
    high: vulnerabilities.filter((v) => v.severity === 'High').length,
    moderate: vulnerabilities.filter((v) => v.severity === 'Moderate').length,
    low: vulnerabilities.filter((v) => v.severity === 'Low').length,
    avgAdjustedRisk:
      vulnerabilities.length > 0
        ? vulnerabilities.reduce((sum, v) => sum + v.adjusted_risk, 0) / vulnerabilities.length
        : 0,
  }

  // Group critical vulnerabilities for quick-action panel
  const criticalVulns = vulnerabilities.filter((v) => v.severity === 'Critical')

  return (
    <div className="space-y-8 pb-12">
      {/* Page heading */}
      <div className="animate-fadeInUp">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-4xl sm:text-5xl font-serif text-[var(--text-primary)] font-normal tracking-tight">
              <span className="gradient-text pr-2">VAPT Lifecycle</span> Vulnerability Assessment
            </h1>
            <p className="text-[var(--text-secondary)] text-sm mt-3 max-w-xl leading-relaxed">
              Comparative security analysis across <strong className="text-[var(--text-primary)] font-medium">WordPress</strong>,{' '}
              <strong className="text-[var(--text-primary)] font-medium">Joomla</strong>, and{' '}
              <strong className="text-[var(--text-primary)] font-medium">Foundation</strong> — risk-scored using the CVSS 1–5 scale.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-[10px] font-mono text-slate-600 bg-white/5 border border-white/10 rounded-lg px-3 py-1.5">
              Formula: Adjusted Risk = (L × I) ÷ CE
            </span>
          </div>
        </div>

        {/* Methodology legend */}
        <div className="mt-4 flex flex-wrap gap-4 text-xs text-slate-600">
          <span><span className="text-slate-500 font-semibold">L</span> = Likelihood (1–5)</span>
          <span><span className="text-slate-500 font-semibold">I</span> = Impact (1–5)</span>
          <span><span className="text-slate-500 font-semibold">CE</span> = Control Effectiveness (0.1–1.0)</span>
          <span className="text-red-500/70">■</span><span>Critical: &gt;15</span>
          <span className="text-orange-500/70">■</span><span>High: &gt;10</span>
          <span className="text-yellow-500/70">■</span><span>Moderate: &gt;5</span>
          <span className="text-emerald-500/70">■</span><span>Low: ≤5</span>
        </div>
      </div>

      {/* KPI Summary Cards */}
      <div className="animate-fadeInUp stagger-1" id="summary-cards">
        <SummaryCards summary={summary} />
      </div>

      {/* Charts */}
      <div className="animate-fadeInUp stagger-2" id="platform-charts">
        <h2 className="text-xs font-semibold uppercase tracking-widest text-slate-500 mb-3">
          Platform Risk Analytics
        </h2>
        <PlatformChart vulnerabilities={vulnerabilities} />
      </div>

      {/* Vulnerability Matrix */}
      <div className="animate-fadeInUp stagger-3" id="vulnerability-matrix">
        <h2 className="text-xs font-semibold uppercase tracking-widest text-slate-500 mb-3">
          Vulnerability Assessment Matrix
        </h2>
        <VulnerabilityMatrix vulnerabilities={vulnerabilities} />
      </div>

      {/* Critical Mitigation Quick-Panel */}
      {criticalVulns.length > 0 && (
        <div className="animate-fadeInUp stagger-4" id="critical-mitigations">
          <h2 className="text-xs font-semibold uppercase tracking-widest text-slate-500 mb-3">
            Critical — Immediate Mitigation Required
          </h2>
          <div className="space-y-2">
            {criticalVulns.map((v) => (
              <MitigationPanel key={v.id} vulnerability={v} />
            ))}
          </div>
        </div>
      )}

      {/* Footer attribution */}
      <footer className="border-t border-white/10 pt-6 text-center">
        <p className="text-xs text-slate-700">
          WASR Dashboard · VAPT Lifecycle Integration · Data sourced via Supabase SSR ·{' '}
          <span className="font-mono">Adjusted Risk = (L × I) ÷ CE</span>
        </p>
      </footer>
    </div>
  )
}
