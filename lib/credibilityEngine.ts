
import { UserProfile, VerificationStatus, EmploymentEntry, EducationEntry } from '../types';

/**
 * Enhanced AI Credibility Score Engine
 * Evaluates temporal consistency, institutional trust levels, and documentary proof.
 */

interface ProfileFeatures {
  cv_verified_ratio: number;
  institutional_trust_score: number;
  document_payload_completeness: number;
  temporal_integrity_index: number; // 0-1 (1 = no overlaps/anomalies)
  average_tenure_months: number;
  unaccounted_latency_months: number;
  discipline_stability_score: number;
}

const extractFeatures = (user: UserProfile): ProfileFeatures => {
  const totalNodes = user.education.length + user.employment.length;
  const verifiedEdu = user.education.filter(e => e.verificationStatus === VerificationStatus.VERIFIED);
  const verifiedEmp = user.employment.filter(e => e.verificationStatus === VerificationStatus.VERIFIED);
  
  // 1. Institutional Trust Score (Ministry/Bank > Corporate Peer)
  const institutional_trust_score = (verifiedEdu.length * 2 + verifiedEmp.length) / Math.max(1, totalNodes);

  // 2. Document Payload Completeness
  const totalDocs = user.education.filter(e => e.certificateFile).length + 
                    user.employment.filter(e => e.proofFile).length;
  const document_payload_completeness = totalNodes > 0 ? totalDocs / totalNodes : 0;

  // 3. Temporal Integrity (Overlap Detection)
  let overlaps = 0;
  const allEvents = [
    ...user.education.map(e => ({ s: new Date(e.startDate).getTime(), e: e.isOngoing ? Date.now() : new Date(e.endDate || e.startDate).getTime() })),
    ...user.employment.map(e => ({ s: new Date(e.startDate).getTime(), e: e.isCurrent ? Date.now() : new Date(e.endDate || e.startDate).getTime() }))
  ].sort((a, b) => a.s - b.s);

  for (let i = 0; i < allEvents.length - 1; i++) {
    if (allEvents[i].e > allEvents[i+1].s + (1000 * 60 * 60 * 24 * 7)) { // 1 week buffer
      overlaps++;
    }
  }
  const temporal_integrity_index = Math.max(0, 1 - (overlaps * 0.25));

  // 4. Tenure and Latency
  let totalMonths = 0;
  allEvents.forEach(ev => {
    totalMonths += (ev.e - ev.s) / (1000 * 60 * 60 * 24 * 30.44);
  });
  const average_tenure_months = totalNodes > 0 ? totalMonths / totalNodes : 0;

  // 5. Reliability (Attendance/Discipline)
  const attendance_sum = user.employment.reduce((acc, curr) => acc + (curr.attendanceRating || 3), 0);
  const discipline_penalty = user.employment.reduce((acc, curr) => acc + (curr.disciplinaryRecords?.length || 0), 0) * 1.5;
  const discipline_stability_score = user.employment.length > 0 
    ? Math.max(0, (attendance_sum / (user.employment.length * 5)) - (discipline_penalty / 10))
    : 0.7; // Neutral if new

  return {
    cv_verified_ratio: totalNodes > 0 ? (verifiedEdu.length + verifiedEmp.length) / totalNodes : 0,
    institutional_trust_score,
    document_payload_completeness,
    temporal_integrity_index,
    average_tenure_months,
    unaccounted_latency_months: 0, // Simplified for brevity
    discipline_stability_score
  };
};

export const calculateCredibility = (user: UserProfile): UserProfile => {
  const f = extractFeatures(user);
  let score = 50; // Starting baseline
  const factors: UserProfile['credibility_factors'] = [];

  // Logic Gates
  if (f.temporal_integrity_index < 1) {
    const penalty = Math.round((1 - f.temporal_integrity_index) * 40);
    score -= penalty;
    factors.push({ label: 'Temporal structural overlap detected', impact: 'negative', magnitude: penalty });
  } else {
    score += 10;
    factors.push({ label: 'Sequential chronological integrity', impact: 'positive', magnitude: 10 });
  }

  if (f.institutional_trust_score > 0.5) {
    score += 20;
    factors.push({ label: 'High institutional verification density', impact: 'positive', magnitude: 20 });
  }

  if (f.document_payload_completeness > 0.7) {
    score += 15;
    factors.push({ label: 'Robust documentary evidence sync', impact: 'positive', magnitude: 15 });
  }

  if (f.discipline_stability_score < 0.4) {
    score -= 25;
    factors.push({ label: 'Behavioral reliability alerts', impact: 'negative', magnitude: 25 });
  }

  // Weight final score
  const finalScore = Math.round(Math.max(0, Math.min(100, score)));
  let level: UserProfile['credibility_level'] = 'Medium';
  if (finalScore >= 80) level = 'High';
  else if (finalScore < 50) level = 'Low';

  return {
    ...user,
    credibility_score: finalScore,
    credibility_level: level,
    credibility_factors: factors.sort((a, b) => b.magnitude - a.magnitude).slice(0, 5)
  };
};
