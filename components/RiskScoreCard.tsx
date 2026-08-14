import { PlatformSummary, SeverityLevel } from '@/types/vulnerability'
import { ShieldIcon, AlertTriangleIcon, TrendingUpIcon, LayersIcon } from './icons'

interface RiskScoreCardProps {
  label: string
  value: number | string
  subtitle?: string
  variant: 'critical' | 'high' | 'moderate' | 'low' | 'info' | 'total'
}

const variantConfig = {
  critical: {
    icon: AlertTriangleIcon,
    gradient: 'from-red-600/30 to-red-900/10',
    border: 'border-red-500/30',
    iconColor: 'text-red-400',
    valueColor: 'text-red-300',
    glow: 'shadow-red-900/30',
  },
  high: {
    icon: AlertTriangleIcon,
    gradient: 'from-orange-600/30 to-orange-900/10',
    border: 'border-orange-500/30',
    iconColor: 'text-orange-400',
    valueColor: 'text-orange-300',
    glow: 'shadow-orange-900/30',
  },
  moderate: {
    icon: TrendingUpIcon,
    gradient: 'from-yellow-600/20 to-yellow-900/10',
    border: 'border-yellow-500/30',
    iconColor: 'text-yellow-400',
    valueColor: 'text-yellow-300',
    glow: 'shadow-yellow-900/20',
  },
  low: {
    icon: ShieldIcon,
    gradient: 'from-emerald-600/20 to-emerald-900/10',
    border: 'border-emerald-500/30',
    iconColor: 'text-emerald-400',
    valueColor: 'text-emerald-300',
    glow: 'shadow-emerald-900/20',
  },
  info: {
    icon: TrendingUpIcon,
    gradient: 'from-[#72e2a8]/20 to-[#72e2a8]/5',
    border: 'border-[#72e2a8]/30',
    iconColor: 'text-[#72e2a8]',
    valueColor: 'text-[#e8f0eb]',
    glow: 'shadow-[#72e2a8]/20',
  },
  total: {
    icon: LayersIcon,
    gradient: 'from-[#162a21]/50 to-[#0b1511]/50',
    border: 'border-[var(--border)]',
    iconColor: 'text-[var(--text-secondary)]',
    valueColor: 'text-[var(--text-primary)]',
    glow: 'shadow-[#111f18]/50',
  },
}

export default function RiskScoreCard({ label, value, subtitle, variant }: RiskScoreCardProps) {
  const cfg = variantConfig[variant]
  const Icon = cfg.icon

  return (
    <div
      className={`relative rounded-2xl border bg-gradient-to-br ${cfg.gradient} ${cfg.border} p-5 shadow-xl ${cfg.glow} overflow-hidden group hover:scale-[1.02] transition-transform duration-200`}
    >
      {/* Decorative glow orb */}
      <div className="absolute -top-6 -right-6 w-24 h-24 rounded-full bg-white/5 blur-2xl group-hover:bg-white/10 transition-all duration-500" />

      <div className="relative flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[var(--text-secondary)]">{label}</p>
          <p className={`text-4xl font-serif font-normal mt-1 ${cfg.valueColor}`}>{value}</p>
          {subtitle && <p className="text-xs text-[var(--text-muted)] mt-1">{subtitle}</p>}
        </div>
        <div className={`rounded-xl bg-white/5 p-2.5 ${cfg.iconColor}`}>
          <Icon className="w-6 h-6" />
        </div>
      </div>
    </div>
  )
}

interface SummaryCardsProps {
  summary: {
    total: number
    critical: number
    high: number
    moderate: number
    low: number
    avgAdjustedRisk: number
  }
}

export function SummaryCards({ summary }: SummaryCardsProps) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
      <RiskScoreCard label="Total Vulns" value={summary.total} subtitle="Across all platforms" variant="total" />
      <RiskScoreCard label="Critical" value={summary.critical} subtitle="Immediate action required" variant="critical" />
      <RiskScoreCard label="High" value={summary.high} subtitle="High priority remediation" variant="high" />
      <RiskScoreCard label="Moderate" value={summary.moderate} subtitle="Scheduled remediation" variant="moderate" />
      <RiskScoreCard label="Low" value={summary.low} subtitle="Monitor & review" variant="low" />
      <RiskScoreCard
        label="Avg Adj. Risk"
        value={summary.avgAdjustedRisk.toFixed(1)}
        subtitle="(L×I)÷Control"
        variant="info"
      />
    </div>
  )
}
