import { SeverityLevel } from '@/types/vulnerability'

interface SeverityBadgeProps {
  severity: SeverityLevel
  size?: 'sm' | 'md' | 'lg'
}

const config: Record<SeverityLevel, { bg: string; text: string; ring: string; dot: string; label: string }> = {
  Critical: {
    bg: 'bg-red-500/15',
    text: 'text-red-400',
    ring: 'ring-red-500/40',
    dot: 'bg-red-400',
    label: 'CRITICAL',
  },
  High: {
    bg: 'bg-orange-500/15',
    text: 'text-orange-400',
    ring: 'ring-orange-500/40',
    dot: 'bg-orange-400',
    label: 'HIGH',
  },
  Moderate: {
    bg: 'bg-yellow-500/15',
    text: 'text-yellow-400',
    ring: 'ring-yellow-500/40',
    dot: 'bg-yellow-400',
    label: 'MODERATE',
  },
  Low: {
    bg: 'bg-emerald-500/15',
    text: 'text-emerald-400',
    ring: 'ring-emerald-500/40',
    dot: 'bg-emerald-400',
    label: 'LOW',
  },
}

const sizeClass = {
  sm: 'text-[10px] px-1.5 py-0.5 gap-1',
  md: 'text-xs px-2.5 py-1 gap-1.5',
  lg: 'text-sm px-3 py-1.5 gap-2',
}

export default function SeverityBadge({ severity, size = 'md' }: SeverityBadgeProps) {
  const c = config[severity]
  return (
    <span
      className={`inline-flex items-center font-semibold tracking-wider rounded-full ring-1 ${c.bg} ${c.text} ${c.ring} ${sizeClass[size]}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full shrink-0 animate-pulse ${c.dot}`} />
      {c.label}
    </span>
  )
}
