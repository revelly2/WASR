import { describe, it, expect } from 'vitest'
import {
  calculateRiskScore,
  calculateAdjustedRisk,
  classifySeverity,
  enrichVulnerability,
} from '../lib/riskCalculations'
import { Vulnerability } from '../types/vulnerability'

// ─── calculateRiskScore ────────────────────────────────────────
describe('calculateRiskScore', () => {
  it('multiplies likelihood by impact correctly', () => {
    expect(calculateRiskScore(3, 4)).toBe(12)
    expect(calculateRiskScore(5, 5)).toBe(25)
    expect(calculateRiskScore(1, 1)).toBe(1)
  })

  it('handles boundary values (min = 1, max = 5)', () => {
    expect(calculateRiskScore(1, 5)).toBe(5)
    expect(calculateRiskScore(5, 1)).toBe(5)
    expect(calculateRiskScore(1, 1)).toBe(1)
    expect(calculateRiskScore(5, 5)).toBe(25)
  })

  it('throws RangeError when likelihood is out of 1-5 range', () => {
    expect(() => calculateRiskScore(0, 3)).toThrow(RangeError)
    expect(() => calculateRiskScore(6, 3)).toThrow(RangeError)
  })

  it('throws RangeError when impact is out of 1-5 range', () => {
    expect(() => calculateRiskScore(3, 0)).toThrow(RangeError)
    expect(() => calculateRiskScore(3, 6)).toThrow(RangeError)
  })

  it('throws RangeError for negative values', () => {
    expect(() => calculateRiskScore(-1, 3)).toThrow(RangeError)
    expect(() => calculateRiskScore(3, -1)).toThrow(RangeError)
  })
})

// ─── calculateAdjustedRisk ────────────────────────────────────
describe('calculateAdjustedRisk', () => {
  it('computes (likelihood × impact) ÷ control_effectiveness correctly', () => {
    // (4 × 5) ÷ 0.3 = 66.67
    expect(calculateAdjustedRisk(4, 5, 0.3)).toBeCloseTo(66.67, 1)
    // (3 × 4) ÷ 0.5 = 24
    expect(calculateAdjustedRisk(3, 4, 0.5)).toBeCloseTo(24, 1)
    // (2 × 2) ÷ 0.8 = 5
    expect(calculateAdjustedRisk(2, 2, 0.8)).toBeCloseTo(5, 1)
  })

  it('returns higher risk when control effectiveness is lower', () => {
    const lowControl = calculateAdjustedRisk(4, 4, 0.2)
    const highControl = calculateAdjustedRisk(4, 4, 0.8)
    expect(lowControl).toBeGreaterThan(highControl)
  })

  it('returns exact base risk score when control_effectiveness is 1.0', () => {
    expect(calculateAdjustedRisk(3, 4, 1.0)).toBe(12)
    expect(calculateAdjustedRisk(5, 5, 1.0)).toBe(25)
  })

  it('rounds to 2 decimal places', () => {
    const result = calculateAdjustedRisk(4, 3, 0.3)
    expect(Number.isFinite(result)).toBe(true)
    const decimalPart = result.toString().split('.')[1]
    expect(!decimalPart || decimalPart.length <= 2).toBe(true)
  })

  it('throws RangeError when control_effectiveness is 0 (division by zero)', () => {
    expect(() => calculateAdjustedRisk(3, 3, 0)).toThrow(RangeError)
  })

  it('throws RangeError when control_effectiveness exceeds 1.0', () => {
    expect(() => calculateAdjustedRisk(3, 3, 1.1)).toThrow(RangeError)
    expect(() => calculateAdjustedRisk(3, 3, 2.0)).toThrow(RangeError)
  })

  it('throws RangeError when likelihood is out of range', () => {
    expect(() => calculateAdjustedRisk(0, 3, 0.5)).toThrow(RangeError)
    expect(() => calculateAdjustedRisk(6, 3, 0.5)).toThrow(RangeError)
  })

  it('throws RangeError when impact is out of range', () => {
    expect(() => calculateAdjustedRisk(3, 0, 0.5)).toThrow(RangeError)
    expect(() => calculateAdjustedRisk(3, 6, 0.5)).toThrow(RangeError)
  })
})

// ─── classifySeverity ─────────────────────────────────────────
describe('classifySeverity', () => {
  it('classifies adjusted risk > 15 as Critical', () => {
    expect(classifySeverity(16)).toBe('Critical')
    expect(classifySeverity(25)).toBe('Critical')
    expect(classifySeverity(66.67)).toBe('Critical')
  })

  it('classifies adjusted risk > 10 and ≤ 15 as High', () => {
    expect(classifySeverity(11)).toBe('High')
    expect(classifySeverity(15)).toBe('High')
  })

  it('classifies adjusted risk > 5 and ≤ 10 as Moderate', () => {
    expect(classifySeverity(5.5)).toBe('Moderate')
    expect(classifySeverity(10)).toBe('Moderate')
  })

  it('classifies adjusted risk ≤ 5 as Low', () => {
    expect(classifySeverity(5)).toBe('Low')
    expect(classifySeverity(1)).toBe('Low')
    expect(classifySeverity(0)).toBe('Low')
  })
})

// ─── enrichVulnerability ──────────────────────────────────────
describe('enrichVulnerability', () => {
  const baseVuln: Vulnerability = {
    id: 'test-001',
    platform: 'WordPress',
    vulnerability: 'SQL Injection',
    likelihood: 4,
    impact: 5,
    control_effectiveness: 0.3,
    severity: 'Critical',
    mitigation: 'Use prepared statements.',
  }

  it('adds risk_score = likelihood × impact', () => {
    const enriched = enrichVulnerability(baseVuln)
    expect(enriched.risk_score).toBe(20) // 4 × 5
  })

  it('adds adjusted_risk = (likelihood × impact) ÷ control_effectiveness', () => {
    const enriched = enrichVulnerability(baseVuln)
    expect(enriched.adjusted_risk).toBeCloseTo(66.67, 1) // 20 ÷ 0.3
  })

  it('preserves all original vulnerability fields', () => {
    const enriched = enrichVulnerability(baseVuln)
    expect(enriched.id).toBe(baseVuln.id)
    expect(enriched.platform).toBe(baseVuln.platform)
    expect(enriched.vulnerability).toBe(baseVuln.vulnerability)
    expect(enriched.severity).toBe(baseVuln.severity)
    expect(enriched.mitigation).toBe(baseVuln.mitigation)
  })

  it('calculates correctly for Joomla RCE example from seed data', () => {
    const joomlaCritical: Vulnerability = {
      id: 'jm-001',
      platform: 'Joomla',
      vulnerability: 'Remote Code Execution via Deserialisation',
      likelihood: 5,
      impact: 5,
      control_effectiveness: 0.2,
      severity: 'Critical',
      mitigation: 'Apply patches immediately.',
    }
    const enriched = enrichVulnerability(joomlaCritical)
    expect(enriched.risk_score).toBe(25)           // 5 × 5
    expect(enriched.adjusted_risk).toBeCloseTo(125, 1) // 25 ÷ 0.2
  })
})
