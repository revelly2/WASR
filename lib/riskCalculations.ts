import { SeverityLevel, EnrichedVulnerability, Vulnerability } from '@/types/vulnerability'

/**
 * Calculate the base Risk Score using CVSS 1-5 scales.
 * Risk Score = Likelihood × Impact
 */
export function calculateRiskScore(likelihood: number, impact: number): number {
  if (likelihood < 1 || likelihood > 5 || impact < 1 || impact > 5) {
    throw new RangeError('Likelihood and Impact must be between 1 and 5 (CVSS scale)')
  }
  return likelihood * impact
}

/**
 * Calculate the Adjusted Risk using the VAPT formula.
 * Adjusted Risk = (Likelihood × Impact) ÷ Control Effectiveness
 * Control Effectiveness range: 0.1 – 1.0
 */
export function calculateAdjustedRisk(
  likelihood: number,
  impact: number,
  controlEffectiveness: number
): number {
  if (likelihood < 1 || likelihood > 5 || impact < 1 || impact > 5) {
    throw new RangeError('Likelihood and Impact must be between 1 and 5 (CVSS scale)')
  }
  if (controlEffectiveness <= 0 || controlEffectiveness > 1) {
    throw new RangeError('Control Effectiveness must be between 0.1 and 1.0')
  }
  return parseFloat(((likelihood * impact) / controlEffectiveness).toFixed(2))
}

/**
 * Classify severity level based on Adjusted Risk score thresholds.
 * Critical: > 15 | High: > 10 | Moderate: > 5 | Low: ≤ 5
 */
export function classifySeverity(adjustedRisk: number): SeverityLevel {
  if (adjustedRisk > 15) return 'Critical'
  if (adjustedRisk > 10) return 'High'
  if (adjustedRisk > 5) return 'Moderate'
  return 'Low'
}

/**
 * Enrich a raw vulnerability record with computed risk metrics.
 */
export function enrichVulnerability(v: Vulnerability): EnrichedVulnerability {
  const risk_score = calculateRiskScore(v.likelihood, v.impact)
  const adjusted_risk = calculateAdjustedRisk(v.likelihood, v.impact, v.control_effectiveness)
  return { ...v, risk_score, adjusted_risk }
}

/**
 * Enrich a list of raw vulnerability records.
 */
export function enrichVulnerabilities(vulnerabilities: Vulnerability[]): EnrichedVulnerability[] {
  return vulnerabilities.map(enrichVulnerability)
}
