
export enum UserRole {
  INDIVIDUAL = 'INDIVIDUAL',
  VERIFIER_EDUCATION = 'VERIFIER_EDUCATION',
  VERIFIER_EMPLOYMENT = 'VERIFIER_EMPLOYMENT',
  VERIFIER_SECURITY = 'VERIFIER_SECURITY',
  VERIFIER_FINANCIAL = 'VERIFIER_FINANCIAL',
  ADMIN = 'ADMIN'
}

export enum VerificationStatus {
  PENDING = 'PENDING',
  VERIFIED = 'VERIFIED',
  REJECTED = 'REJECTED',
  CORRECTION_REQUIRED = 'CORRECTION_REQUIRED'
}

export interface EducationEntry {
  id: string;
  educationLevel: string;
  institution: string;
  idNumber: string; // Institutional / Student ID
  country: string;
  field: string;
  startDate: string;
  endDate?: string;
  isOngoing: boolean;
  graduationStatus: 'Graduated' | 'Ongoing' | 'Not completed';
  degreeName?: string;
  certificateFile?: string; // base64 encoded
  modeOfStudy: 'Full-time' | 'Part-time' | 'Online';
  gpa?: string;
  nonCompletionReason?: string;
  verificationStatus: VerificationStatus;
}

export interface EmploymentEntry {
  id: string;
  company: string;
  role: string;
  employmentType: 'Full-time' | 'Part-time' | 'Contract' | 'Freelance' | 'Internship';
  startDate: string;
  endDate?: string;
  isCurrent: boolean;
  location: string; // Country/City
  industry: string;
  leavingReason: 'Contract ended' | 'Resigned' | 'Laid off' | 'Terminated' | 'Company closed' | 'Still employed';
  noticeServed: 'Yes' | 'No' | 'Not applicable';
  gapsCovered: boolean;
  responsibilities: string;
  skillsUsed: string[];
  level: 'Entry' | 'Junior' | 'Mid' | 'Senior' | 'Lead';
  salaryRange: string;
  currency: string;
  compensationType: 'Fixed' | 'Commission' | 'Mixed';
  referenceName?: string;
  referenceContact?: string;
  contactInfo?: string; // Contact info for employer verification
  proofFile?: string; // base64
  verificationStatus: VerificationStatus;
  disciplinaryRecords?: string[];
  attendanceRating?: number; // 1-5 scale
}

export interface LanguageEntry {
  id: string;
  name: string;
  proficiency: 'Basic' | 'Conversational' | 'Professional Working' | 'Fluent' | 'Native';
  isPrimary: boolean;
  usageContext: string[];
  verificationStatus: VerificationStatus;
}

export interface SocialMediaEntry {
  id: string;
  platform: 'LinkedIn' | 'X' | 'Facebook' | 'Instagram' | 'Telegram' | 'TikTok' | 'GitHub';
  handle: string;
  credentialType: 'Username' | 'ID' | 'Phone';
  verificationStatus: VerificationStatus;
  integrityRating?: number; // 1-10 scale
}

export interface FinancialAuditEntry {
  bankName: string;
  balance?: string;
  hasDebt: boolean;
  debtAmount?: string;
  rating?: number; // 1-5 scale
}

export interface DataRequestMessage {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  timestamp: string;
  isRead: boolean;
}

export interface HiringDataRequest {
  id: string;
  requesterId: string;
  requesterName: string;
  targetUserId: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  requestedAt: string;
  approvedFields: string[]; // List of field names like 'full_education', 'full_employment', 'security_rating', etc.
  messages: DataRequestMessage[];
}

export interface UserProfile {
  id: string;
  email: string;
  username: string;
  passwordHash?: string; // Encrypted key for authentication
  role: UserRole;
  fullNameEnglish: string;
  fullNameAmharic: string;
  dateOfBirthGregorian: string;
  dateOfBirthEthiopian: string;
  gender: string;
  idExpiryDate: string;
  fanCode: string;
  finCode: string;
  zone: string;
  region: string;
  phoneNumber: string;
  nationality: string;
  snCode: string;
  addressCity?: string;
  businessEmail?: string;
  educationLevel?: string;
  fieldOfStudy?: string;
  criminalStatus?: 'CLEARED' | 'FLAGGED';
  dangerRating?: number; // 0-100 scale
  financialRisk?: 'LOW' | 'MEDIUM' | 'HIGH';
  financialAudits?: FinancialAuditEntry[];
  profilePicture?: string;
  education: EducationEntry[];
  employment: EmploymentEntry[];
  languages: LanguageEntry[];
  socialMedia: SocialMediaEntry[];
  skills: string[];
  // AI Credibility System
  credibility_score?: number; // 0-100
  credibility_level?: 'High' | 'Medium' | 'Low';
  credibility_factors?: { label: string; impact: 'positive' | 'negative'; magnitude: number }[];
  // AI Hiring Risk System
  hiring_risk_score?: number; // 0-100
  hiring_risk_level?: 'Low' | 'Medium' | 'High';
  hiring_risk_factors?: { label: string; type: 'risk' | 'mitigation'; magnitude: number }[];
  // Global Profile Additions
  bio?: string;
  privacySettings?: {
    showProfilePicture: boolean;
    showBio: boolean;
    showBusinessEmail: boolean;
  };
}

export interface VerificationRecord {
  id: string;
  userId: string;
  userName: string;
  type: 'EDUCATION' | 'EMPLOYMENT' | 'SECURITY' | 'FINANCIAL' | 'LANGUAGE' | 'SOCIAL';
  title: string;
  description: string;
  status: VerificationStatus;
  submittedAt: string;
  details: any;
}

export interface AuthContextType {
  user: UserProfile | null;
  login: (username: string, role: UserRole) => void;
  logout: () => void;
}
