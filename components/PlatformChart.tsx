'use client'

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
} from 'recharts'
import { EnrichedVulnerability, PlatformType } from '@/types/vulnerability'

interface PlatformChartProps {
  vulnerabilities: EnrichedVulnerability[]
}

const PLATFORM_COLORS: Record<PlatformType, string> = {
  WordPress: '#fbbf24', // Amber
  Joomla: '#72e2a8',    // Sage Green
  Foundation: '#34d399', // Emerald
}

const SEVERITY_COLORS = {
  Critical: '#ef4444',
  High: '#f97316',
  Moderate: '#eab308',
  Low: '#22c55e',
}

export default function PlatformChart({ vulnerabilities }: PlatformChartProps) {
  // Build per-platform severity breakdown data
  const platforms: PlatformType[] = ['WordPress', 'Joomla', 'Foundation']

  const barData = platforms.map((platform) => {
    const pvs = vulnerabilities.filter((v) => v.platform === platform)
    return {
      platform,
      Critical: pvs.filter((v) => v.severity === 'Critical').length,
      High: pvs.filter((v) => v.severity === 'High').length,
      Moderate: pvs.filter((v) => v.severity === 'Moderate').length,
      Low: pvs.filter((v) => v.severity === 'Low').length,
      avgRisk: pvs.length
        ? parseFloat((pvs.reduce((s, v) => s + v.adjusted_risk, 0) / pvs.length).toFixed(1))
        : 0,
    }
  })

  const radarData = [
    { metric: 'Avg Risk', ...Object.fromEntries(platforms.map((p) => [p, barData.find((d) => d.platform === p)?.avgRisk ?? 0])) },
    { metric: 'Critical', ...Object.fromEntries(platforms.map((p) => [p, barData.find((d) => d.platform === p)?.Critical ?? 0])) },
    { metric: 'High', ...Object.fromEntries(platforms.map((p) => [p, barData.find((d) => d.platform === p)?.High ?? 0])) },
    { metric: 'Moderate', ...Object.fromEntries(platforms.map((p) => [p, barData.find((d) => d.platform === p)?.Moderate ?? 0])) },
    { metric: 'Total', ...Object.fromEntries(platforms.map((p) => [p, vulnerabilities.filter((v) => v.platform === p).length])) },
  ]

  const customTooltipStyle = {
    backgroundColor: '#111f18',
    border: '1px solid rgba(160,210,180,0.1)',
    borderRadius: '12px',
    color: '#e8f0eb',
    fontSize: '12px',
  }

  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
      {/* Stacked Bar Chart */}
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-5 shadow-lg">
        <h3 className="text-sm font-serif text-[1.1rem] text-[var(--text-primary)] mb-1">Vulnerability Distribution by Platform</h3>
        <p className="text-xs text-[var(--text-muted)] mb-4">Severity count per CMS / Framework</p>
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={barData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis dataKey="platform" tick={{ fill: '#8ba99a', fontSize: 12 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: '#4a6858', fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
            <Tooltip contentStyle={customTooltipStyle} cursor={{ fill: 'rgba(160,210,180,0.03)' }} />
            <Legend
              wrapperStyle={{ fontSize: '11px', color: '#8ba99a', paddingTop: '8px' }}
            />
            <Bar dataKey="Critical" stackId="a" fill={SEVERITY_COLORS.Critical} radius={[0, 0, 0, 0]} />
            <Bar dataKey="High" stackId="a" fill={SEVERITY_COLORS.High} />
            <Bar dataKey="Moderate" stackId="a" fill={SEVERITY_COLORS.Moderate} />
            <Bar dataKey="Low" stackId="a" fill={SEVERITY_COLORS.Low} radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Radar Chart */}
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-5 shadow-lg">
        <h3 className="text-sm font-serif text-[1.1rem] text-[var(--text-primary)] mb-1">Platform Risk Comparison Radar</h3>
        <p className="text-xs text-[var(--text-muted)] mb-4">Multi-metric risk profile across platforms</p>
        <ResponsiveContainer width="100%" height={260}>
          <RadarChart data={radarData}>
            <PolarGrid stroke="rgba(160,210,180,0.08)" />
            <PolarAngleAxis dataKey="metric" tick={{ fill: '#8ba99a', fontSize: 11 }} />
            <PolarRadiusAxis tick={{ fill: '#4a6858', fontSize: 9 }} />
            {platforms.map((platform) => (
              <Radar
                key={platform}
                name={platform}
                dataKey={platform}
                stroke={PLATFORM_COLORS[platform]}
                fill={PLATFORM_COLORS[platform]}
                fillOpacity={0.15}
                strokeWidth={2}
              />
            ))}
            <Legend wrapperStyle={{ fontSize: '11px', color: '#8ba99a', paddingTop: '8px' }} />
            <Tooltip contentStyle={customTooltipStyle} />
          </RadarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
