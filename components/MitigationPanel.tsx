'use client'

import { useState } from 'react'
import { EnrichedVulnerability } from '@/types/vulnerability'
import { ChevronDownIcon, AlertTriangleIcon } from './icons'

interface MitigationPanelProps {
  vulnerability: EnrichedVulnerability
}

export default function MitigationPanel({ vulnerability: v }: MitigationPanelProps) {
  const [open, setOpen] = useState(false)

  return (
    <div className="rounded-xl border border-white/10 bg-white/5 overflow-hidden transition-all duration-300">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-white/5 transition-colors group"
      >
        <div className="flex items-center gap-3">
          <AlertTriangleIcon className="w-5 h-5 text-red-500 shrink-0" />
          <span className="text-sm font-medium text-[var(--text-primary)] truncate">{v.vulnerability}</span>
        </div>
        <div className="flex items-center gap-4 shrink-0">
          {v.cve && (
            <span className="hidden sm:inline text-[10px] font-mono text-cyan-400/70 bg-cyan-400/10 px-1.5 py-0.5 rounded shrink-0">
              {v.cve}
            </span>
          )}
          <ChevronDownIcon
            className={`w-4 h-4 text-[var(--text-muted)] shrink-0 transition-transform duration-300 ${open ? 'rotate-180' : ''}`}
          />
        </div>
      </button>

      {open && (
        <div className="px-5 py-4 bg-[var(--bg-elevated)] text-sm space-y-4">
          <div className="bg-red-500/5 border border-red-500/10 rounded-lg p-4">
            <h4 className="text-xs font-semibold text-red-400 uppercase tracking-widest mb-2">Remediation Steps</h4>
            <p className="text-sm text-[var(--text-primary)] leading-relaxed">{v.mitigation}</p>
          </div>

          <div className="flex flex-wrap gap-4 pt-2">
            <div>
              <p className="text-[10px] text-[var(--text-muted)] uppercase tracking-wider">Likelihood</p>
              <p className="text-lg font-bold text-[var(--text-primary)] font-mono">{v.likelihood}/5</p>
            </div>
            <div>
              <p className="text-[10px] text-[var(--text-muted)] uppercase tracking-wider">Impact</p>
              <p className="text-lg font-bold text-[var(--text-primary)] font-mono">{v.impact}/5</p>
            </div>
            <div>
              <p className="text-[10px] text-[var(--text-muted)] uppercase tracking-wider">Control</p>
              <p className="text-lg font-bold text-[var(--text-primary)] font-mono">{v.control_effectiveness}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
