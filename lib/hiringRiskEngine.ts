
import { UserProfile, VerificationStatus } from '../types';

/**
 * Enhanced Hiring Risk Score Engine
 * Cross-references credibility, security flags, and financial stress signals.
 */

export const calculateHiringRisk = (user: UserProfile): UserProfile => {
  let riskScore = 20; // Default Low Risk floor
  const factors: UserProfile['hiring_risk_factors'] = [];

  // 1. Core Security Clearance
  if (user.criminalStatus === 'FLAGGED') {
    const danger = user.dangerRating || 50;
    const weight = 30 + (danger / 2);
    riskScore += weight;
    factors.push({ label: 'Federal criminal registry flag', type: 'risk', magnitude: Math.round(weight) });
  }

  // 2. Behavioral/Disciplinary Analysis
  const totalDiscipline = user.employment.reduce((acc, curr) => acc + (curr.disciplinaryRecords?.length || 0), 0);
  if (totalDiscipline > 0) {
    const penalty = totalDiscipline * 15;
    riskScore += penalty;
    factors.push({ label: 'Recurring workplace incident pattern', type: 'risk', magnitude: penalty });
  }

  // 3. Financial Stress Signals (Correlates to potential internal risk)
  if (user.financialRisk === 'HIGH') {
    riskScore += 20;
    factors.push({ label: 'Institutional financial exposure alert', type: 'risk', magnitude: 20 });
  }

  // 4. Employment Stability Index
  const tenureMonths = user.employment.reduce((acc, curr) => {
    const s = new Date(curr.startDate).getTime();
    const e = curr.isCurrent ? Date.now() : new Date(curr.endDate || curr.startDate).getTime();
    return acc + ((e - s) / (1000 * 60 * 60 * 24 * 30.44));
  }, 0);
  
  const avgTenure = user.employment.length > 0 ? tenureMonths / user.employment.length : 24;
  if (avgTenure < 8 && user.employment.length > 2) {
    riskScore += 15;
    factors.push({ label: 'High-frequency transition pattern', type: 'risk', magnitude: 15 });
  } else if (avgTenure > 24) {
    riskScore -= 10;
    factors.push({ label: 'High career retention stability', type: 'mitigation', magnitude: 10 });
  }

  // 5. Digital Integrity Signal
  const lowIntegritySocial = user.socialMedia.filter(s => (s.integrityRating || 10) < 5).length;
  if (lowIntegritySocial > 0) {
    riskScore += (lowIntegritySocial * 10);
    factors.push({ label: 'Digital sentiment anomaly', type: 'risk', magnitude: lowIntegritySocial * 10 });
  }

  // 6. Credibility Calibration
  const cred = user.credibility_score || 50;
  if (cred < 40) {
    riskScore += 15;
    factors.push({ label: 'Low data transparency risk', type: 'risk', magnitude: 15 });
  } else if (cred > 85) {
    riskScore -= 15;
    factors.push({ label: 'High verification confidence offset', type: 'mitigation', magnitude: 15 });
  }

  // Final Normalization
  const finalScore = Math.max(0, Math.min(100, riskScore));
  let level: UserProfile['hiring_risk_level'] = 'Medium';
  if (finalScore < 35) level = 'Low';
  else if (finalScore >= 70) level = 'High';

  return {
    ...user,
    hiring_risk_score: finalScore,
    hiring_risk_level: level,
    hiring_risk_factors: factors.sort((a, b) => b.magnitude - a.magnitude).slice(0, 5)
  };
};
