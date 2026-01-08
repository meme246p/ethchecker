import React, { useState, useRef, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserProfile, VerificationStatus, VerificationRecord, EducationEntry, EmploymentEntry, LanguageEntry, SocialMediaEntry, FinancialAuditEntry, HiringDataRequest } from '../../types';
import { 
  EDUCATION_LEVELS, STUDY_MODES, GRADUATION_STATUSES, NON_COMPLETION_REASONS, 
  COUNTRIES, EMPLOYMENT_TYPES, INDUSTRIES, LEAVING_REASONS, EMPLOYMENT_LEVELS, 
  PROFICIENCY_LEVELS
} from '../../constants';
import StatusBadge from '../../components/StatusBadge';

interface UserDashboardProps {
  user: UserProfile;
  onUpdate: (user: UserProfile) => void;
  globalVerifications: VerificationRecord[];
  onAddVerification: (record: VerificationRecord) => void;
  hiringRequests: HiringDataRequest[];
  onProcessHiringRequest: (requestId: string, status: 'APPROVED' | 'REJECTED', fields?: string[]) => void;
  onSendMessage: (requestId: string, text: string) => void;
  onMarkAsRead: (requestId: string) => void;
  allUsers: UserProfile[];
}

const GlassCard: React.FC<{ children: React.ReactNode; className?: string; glowColor?: 'emerald' | 'blue' | 'indigo' | 'amber' | 'cyan' | 'fuchsia' | 'red' }> = ({ children, className = "", glowColor = 'emerald' }) => {
  const glowStyles = {
    emerald: 'group-hover:bg-emerald-500/5',
    blue: 'group-hover:bg-blue-500/5',
    indigo: 'group-hover:bg-indigo-500/5',
    amber: 'group-hover:bg-amber-500/5',
    cyan: 'group-hover:bg-cyan-500/5',
    fuchsia: 'group-hover:bg-fuchsia-500/5',
    red: 'group-hover:bg-red-500/5'
  };

  return (
    <div className={`relative group transition-all duration-500 flex flex-col ${className}`}>
      <div className={`absolute inset-0 rounded-[2rem] blur-[30px] opacity-0 transition-opacity duration-700 ${glowStyles[glowColor] || glowStyles.emerald} -z-10`}></div>
      <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border border-slate-200 dark:border-white/10 rounded-[2rem] shadow-sm flex flex-col p-5 md:p-6 relative h-full">
        <div className="absolute inset-0 pointer-events-none opacity-[0.02] bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.1)_50%),linear-gradient(90deg,rgba(255,0,0,0.03),rgba(0,255,0,0.01),rgba(0,0,255,0.03))] bg-[length:100%_2px,3px_100%] rounded-[2rem]"></div>
        <div className="relative z-10 flex flex-col flex-grow">{children}</div>
      </div>
    </div>
  );
};

const CareerContinuityAnalytics: React.FC<{ employment: EmploymentEntry[] }> = ({ employment }) => {
  const analytics = useMemo(() => {
    if (!employment || employment.length < 1) return null;
    const sorted = [...employment]
      .filter(e => e.startDate)
      .sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime());

    if (sorted.length === 0) return null;

    const periods: { type: 'WORK' | 'GAP'; start: Date; end: Date; label: string }[] = [];
    let totalGapMs = 0;
    for (let i = 0; i < sorted.length; i++) {
      const current = sorted[i];
      const start = new Date(current.startDate);
      const end = current.isCurrent ? new Date() : new Date(current.endDate || current.startDate);
      if (i > 0) {
        const prevEnd = periods[periods.length - 1].end;
        if (start.getTime() > prevEnd.getTime() + (24 * 60 * 60 * 1000)) {
          periods.push({ type: 'GAP', start: prevEnd, end: start, label: 'Unaccounted Gap' });
          totalGapMs += (start.getTime() - prevEnd.getTime());
        }
      }
      periods.push({ type: 'WORK', start, end, label: current.company });
    }

    if (periods.length === 0) return null;

    const firstDate = periods[0].start.getTime();
    const lastDate = periods[periods.length - 1].end.getTime();
    const totalSpan = lastDate - firstDate || 1;
    const formatDuration = (ms: number) => {
      const totalMonths = Math.floor(ms / (1000 * 60 * 60 * 24 * 30.44));
      const years = Math.floor(totalMonths / 12);
      const months = totalMonths % 12;
      return { years, months };
    };
    const gapDuration = formatDuration(totalGapMs);
    return { periods, totalSpan, firstDate, gapDuration };
  }, [employment]);

  if (!analytics || analytics.periods.length === 0) return null;

  return (
    <div className="p-6 bg-slate-50 dark:bg-slate-950/40 rounded-[2rem] border border-slate-100 dark:border-white/5">
      <div className="flex justify-between items-end mb-6">
        <div>
          <h4 className="text-[10px] font-black text-blue-500 uppercase tracking-[0.2em] mb-1">Continuity Analytics</h4>
          <p className="text-xs font-black dark:text-white uppercase italic">Career Sequence Map</p>
        </div>
        <div className="text-right">
          <p className="text-[18px] font-black text-amber-500 leading-none">
            {analytics.gapDuration.years}Y {analytics.gapDuration.months}M
          </p>
          <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mt-1">Total Gap Latency</p>
        </div>
      </div>
      <div className="h-10 w-full flex rounded-2xl overflow-hidden bg-slate-200 dark:bg-slate-800/50 p-1">
        {analytics.periods.map((p, i) => {
          const width = ((p.end.getTime() - p.start.getTime()) / analytics.totalSpan) * 100;
          return (
            <div key={i} className={`h-full relative group transition-all cursor-help ${p.type === 'WORK' ? 'bg-emerald-500' : 'bg-amber-500/40'}`} style={{ width: `${width}%`, minWidth: '2px' }}>
              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50">
                <div className="bg-slate-900 text-white px-3 py-2 rounded-xl text-[8px] font-black uppercase tracking-widest whitespace-nowrap shadow-2xl border border-white/10">
                  {p.label}
                  <div className="text-white/50 mt-1">{p.start.toLocaleDateString()} — {p.end.toLocaleDateString()}</div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const UserDashboard: React.FC<UserDashboardProps> = ({ user, onUpdate, globalVerifications, onAddVerification, hiringRequests, onProcessHiringRequest, onSendMessage, onMarkAsRead, allUsers }) => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'ID' | 'VAULT' | 'SYNC' | 'PRIVACY' | 'COMMS' | 'SETTINGS'>('ID');
  const [showModal, setShowModal] = useState<'EDU' | 'EMP' | 'SKILL' | 'PIC' | 'LANG' | 'SOCIAL' | 'BIO' | 'APPROVE_DATA' | null>(null);
  const [editingLangId, setEditingLangId] = useState<string | null>(null);
  const [editingEduId, setEditingEduId] = useState<string | null>(null);
  const [editingEmpId, setEditingEmpId] = useState<string | null>(null);
  const [editingSocialId, setEditingSocialId] = useState<string | null>(null);

  // Form states for Settings tab
  const [settingsForm, setSettingsForm] = useState({
    businessEmail: user.businessEmail || '',
    bio: user.bio || '',
    phoneNumber: user.phoneNumber || ''
  });

  // Listen for tab switching from main sidebar
  useEffect(() => {
    const handleSwitchTab = (e: any) => {
      setActiveTab(e.detail);
    };
    window.addEventListener('switch-tab', handleSwitchTab);
    return () => window.removeEventListener('switch-tab', handleSwitchTab);
  }, []);

  // Update internal states when user changes externally
  useEffect(() => {
    setSettingsForm({
      businessEmail: user.businessEmail || '',
      bio: user.bio || '',
      phoneNumber: user.phoneNumber || ''
    });
  }, [user]);

  // Hiring Request Processing States
  const [processingRequestId, setProcessingRequestId] = useState<string | null>(null);
  const [approvedFields, setApprovedFields] = useState<string[]>(['full_education', 'full_employment']);
  const [chatInput, setChatInput] = useState<Record<string, string>>({});

  const fileInputRef = useRef<HTMLInputElement>(null);
  const certInputRef = useRef<HTMLInputElement>(null);
  const empProofRef = useRef<HTMLInputElement>(null);

  const [eduForm, setEduForm] = useState<Partial<EducationEntry>>({
    educationLevel: 'Bachelor’s', institution: '', idNumber: '', country: 'Ethiopia', field: '', startDate: '', endDate: '', isOngoing: false,
    graduationStatus: 'Graduated', degreeName: '', modeOfStudy: 'Full-time', gpa: '', nonCompletionReason: 'Other', certificateFile: undefined
  });

  const [empForm, setEmpForm] = useState<Partial<EmploymentEntry>>({
    company: '', role: '', employmentType: 'Full-time', startDate: '', endDate: '', isCurrent: false, location: 'Addis Ababa, Ethiopia',
    industry: 'Technology', leavingReason: 'Still employed', noticeServed: 'Yes', gapsCovered: true, responsibilities: '',
    skillsUsed: [], level: 'Mid', salaryRange: '', currency: 'ETB', compensationType: 'Fixed', referenceName: '', referenceContact: '', 
    contactInfo: '', proofFile: undefined
  });

  const [langForm, setLangForm] = useState<Partial<LanguageEntry>>({ name: '', proficiency: 'Conversational', isPrimary: false, usageContext: [] });
  const [socialForm, setSocialForm] = useState<Partial<SocialMediaEntry>>({ platform: 'LinkedIn', handle: '', credentialType: 'Username' });
  const [skillInput, setSkillInput] = useState('');
  const [bioInput, setBioInput] = useState(user.bio || '');

  const activeSecurityRequest = useMemo(() => globalVerifications.find(v => v.type === 'SECURITY' && v.status === VerificationStatus.PENDING), [globalVerifications]);
  const activeFinancialRequest = useMemo(() => globalVerifications.find(v => v.type === 'FINANCIAL' && v.status === VerificationStatus.PENDING), [globalVerifications]);
  const activeSocialRiskRequest = useMemo(() => globalVerifications.find(v => v.type === 'SOCIAL' && v.status === VerificationStatus.PENDING), [globalVerifications]);

  const incomingRequests = useMemo(() => hiringRequests.filter(r => r.targetUserId === user.id), [hiringRequests, user.id]);
  const outgoingRequests = useMemo(() => hiringRequests.filter(r => r.requesterId === user.id), [hiringRequests, user.id]);

  // Mark messages as read only when switching to or already on the COMMS tab.
  useEffect(() => {
    if (activeTab === 'COMMS') {
       hiringRequests.forEach(r => {
         if (r.targetUserId === user.id || r.requesterId === user.id) {
           const hasUnread = r.messages.some(m => m.senderId !== user.id && !m.isRead);
           if (hasUnread) onMarkAsRead(r.id);
         }
       });
    }
  }, [activeTab]);

  const handleCertUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setEduForm({ ...eduForm, certificateFile: ev.target?.result as string });
    reader.readAsDataURL(file);
  };

  const handleEmpProofUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setEmpForm({ ...empForm, proofFile: ev.target?.result as string });
    reader.readAsDataURL(file);
  };

  const openSocialModal = (social?: SocialMediaEntry) => {
    if (social) { setSocialForm({ ...social }); setEditingSocialId(social.id); }
    else { setSocialForm({ platform: 'LinkedIn', handle: '', credentialType: 'Username' }); setEditingSocialId(null); }
    setShowModal('SOCIAL');
  };

  const openEduModal = (edu?: EducationEntry) => {
    if (edu) { setEduForm({ ...edu }); setEditingEduId(edu.id); }
    else { setEduForm({ educationLevel: 'Bachelor’s', institution: '', idNumber: '', country: 'Ethiopia', field: '', startDate: '', endDate: '', isOngoing: false, graduationStatus: 'Graduated', degreeName: '', modeOfStudy: 'Full-time', gpa: '', nonCompletionReason: 'Other', certificateFile: undefined }); setEditingEduId(null); }
    setShowModal('EDU');
  };

  const openEmpModal = (emp?: EmploymentEntry) => {
    if (emp) { setEmpForm({ ...emp }); setEditingEmpId(emp.id); }
    else { setEmpForm({ company: '', role: '', employmentType: 'Full-time', startDate: '', endDate: '', isCurrent: false, location: 'Addis Ababa, Ethiopia', industry: 'Technology', leavingReason: 'Still employed', noticeServed: 'Yes', gapsCovered: true, responsibilities: '', skillsUsed: [], level: 'Mid', salaryRange: '', currency: 'ETB', compensationType: 'Fixed', referenceName: '', referenceContact: '', contactInfo: '', proofFile: undefined }); setEditingEmpId(null); }
    setShowModal('EMP');
  };

  const openLangModal = (lang?: LanguageEntry) => {
    if (lang) { setLangForm({ name: lang.name, proficiency: lang.proficiency, isPrimary: lang.isPrimary, usageContext: lang.usageContext }); setEditingLangId(lang.id); }
    else { setLangForm({ name: '', proficiency: 'Conversational', isPrimary: false, usageContext: [] }); setEditingLangId(null); }
    setShowModal('LANG');
  };

  const handleAddSocial = () => {
    if (!socialForm.handle) return;
    if (editingSocialId) {
      const updated = (user.socialMedia || []).map(s => s.id === editingSocialId ? { ...s, ...socialForm } : s);
      onUpdate({ ...user, socialMedia: updated as SocialMediaEntry[] });
    } else {
      const entry: SocialMediaEntry = { id: Date.now().toString(), ...socialForm, verificationStatus: VerificationStatus.PENDING } as SocialMediaEntry;
      onUpdate({ ...user, socialMedia: [...(user.socialMedia || []), entry] });
    }
    setShowModal(null);
    setEditingSocialId(null);
  };

  const handleAddEdu = () => {
    if (!eduForm.idNumber) { alert("Please provide your Institutional/Student ID number for verification."); return; }
    if (editingEduId) {
      const updatedEdu = user.education.map(e => e.id === editingEduId ? { ...e, ...eduForm } : e);
      onUpdate({ ...user, education: updatedEdu as EducationEntry[] });
    } else {
      const entry: EducationEntry = { id: Date.now().toString(), ...eduForm, verificationStatus: VerificationStatus.PENDING } as EducationEntry;
      onUpdate({ ...user, education: [...user.education, entry] });
      onAddVerification({ id: `AUTH-${Math.random().toString(36).substr(2, 6).toUpperCase()}`, userId: user.id, userName: user.fullNameEnglish, type: 'EDUCATION', title: `${entry.educationLevel} in ${entry.field}`, description: `${entry.institution}`, status: VerificationStatus.PENDING, submittedAt: new Date().toLocaleDateString(), details: entry });
    }
    setShowModal(null);
    setEditingEduId(null);
  };

  const handleAddEmp = () => {
    if (!empForm.company || !empForm.role) return;
    if (editingEmpId) {
      const updatedEmp = user.employment.map(e => e.id === editingEmpId ? { ...e, ...empForm } : e);
      onUpdate({ ...user, employment: updatedEmp as EmploymentEntry[] });
    } else {
      const entry: EmploymentEntry = { id: Date.now().toString(), ...empForm, verificationStatus: VerificationStatus.PENDING } as EmploymentEntry;
      onUpdate({ ...user, employment: [...user.employment, entry] });
      onAddVerification({ id: `EMP-${Math.random().toString(36).substr(2, 6).toUpperCase()}`, userId: user.id, userName: user.fullNameEnglish, type: 'EMPLOYMENT', title: entry.role, description: `Corporate handshake at ${entry.company}`, status: VerificationStatus.PENDING, submittedAt: new Date().toLocaleDateString(), details: entry });
    }
    setShowModal(null);
    setEditingEmpId(null);
  };

  const handleAddLang = () => {
    if (!langForm.name) return;
    if (editingLangId) {
      const updatedLangs = (user.languages || []).map(l => l.id === editingLangId ? { ...l, ...langForm } : l);
      onUpdate({ ...user, languages: updatedLangs });
    } else {
      const entry: LanguageEntry = { id: Date.now().toString(), ...langForm, verificationStatus: VerificationStatus.PENDING } as LanguageEntry;
      onUpdate({ ...user, languages: [...(user.languages || []), entry] });
    }
    setShowModal(null);
    setEditingLangId(null);
  };

  const handleAddSkill = () => {
    if (skillInput.trim()) {
      onUpdate({ ...user, skills: [...user.skills, skillInput.trim()] });
      setSkillInput('');
      setShowModal(null);
    }
  };

  const handleUpdateBio = () => {
    if (bioInput.trim().length >= 20) {
      onUpdate({ ...user, bio: bioInput.trim() });
      setShowModal(null);
    } else {
      alert("Bio must be at least 20 characters.");
    }
  };

  const togglePrivacy = (key: keyof NonNullable<UserProfile['privacySettings']>) => {
    const currentSettings = user.privacySettings || { showProfilePicture: true, showBio: true, showBusinessEmail: true };
    onUpdate({
      ...user,
      privacySettings: { ...currentSettings, [key]: !currentSettings[key] }
    });
  };

  const handleRequestSecurityCheck = () => {
    if (activeSecurityRequest) return;
    onAddVerification({ id: `SEC-${Math.random().toString(36).substr(2, 6).toUpperCase()}`, userId: user.id, userName: user.fullNameEnglish, type: 'SECURITY', title: 'Criminal Background Clearance', description: 'Federal Police Audit', status: VerificationStatus.PENDING, submittedAt: new Date().toLocaleDateString(), details: { requestedBy: 'Citizen-Initiated' } });
    setActiveTab('SYNC');
  };

  const handleRequestFinancialCheck = () => {
    if (activeFinancialRequest) return;
    onAddVerification({ id: `FIN-${Math.random().toString(36).substr(2, 6).toUpperCase()}`, userId: user.id, userName: user.fullNameEnglish, type: 'FINANCIAL', title: 'Financial Reliability Audit', description: 'National Bank Registry Sync', status: VerificationStatus.PENDING, submittedAt: new Date().toLocaleDateString(), details: { requestedBy: 'Citizen-Initiated' } });
    setActiveTab('SYNC');
  };

  const handleRequestSocialRiskCheck = () => {
    const pendingSocials = (user.socialMedia || []).filter(s => {
      return !globalVerifications.some(v => v.type === 'SOCIAL' && v.details.id === s.id && v.status === VerificationStatus.PENDING);
    });

    if (pendingSocials.length === 0) {
      alert("No new social media nodes found to audit. Please add them in the Vault first.");
      return;
    }

    pendingSocials.forEach(s => {
      onAddVerification({ 
        id: `SOC-${Math.random().toString(36).substr(2, 6).toUpperCase()}`, 
        userId: user.id, 
        userName: user.fullNameEnglish, 
        type: 'SOCIAL', 
        title: `${s.platform} Node`, 
        description: `${s.handle}`, 
        status: VerificationStatus.PENDING, 
        submittedAt: new Date().toLocaleDateString(), 
        details: s 
      });
    });
    
    setActiveTab('SYNC');
  };

  const handleProfilePictureUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => onUpdate({ ...user, profilePicture: ev.target?.result as string });
    reader.readAsDataURL(file);
  };

  const removeProfilePicture = () => onUpdate({ ...user, profilePicture: undefined });

  const startDataApproval = (id: string) => {
    setProcessingRequestId(id);
    setShowModal('APPROVE_DATA');
  };

  const toggleFieldApproval = (field: string) => {
    setApprovedFields(prev => 
      prev.includes(field) ? prev.filter(f => f !== field) : [...prev, field]
    );
  };

  const commitDataApproval = () => {
    if (processingRequestId) {
      onProcessHiringRequest(processingRequestId, 'APPROVED', approvedFields);
      setShowModal(null);
      setProcessingRequestId(null);
    }
  };

  const handleSendChatMessage = (reqId: string) => {
    const text = chatInput[reqId];
    if (text?.trim()) {
      onSendMessage(reqId, text);
      setChatInput({ ...chatInput, [reqId]: '' });
    }
  };

  const handleSettingsSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!settingsForm.businessEmail.includes('@')) {
      alert("Invalid email format.");
      return;
    }
    if (settingsForm.bio.length < 20) {
      alert("Bio must be at least 20 characters.");
      return;
    }
    onUpdate({
      ...user,
      businessEmail: settingsForm.businessEmail,
      bio: settingsForm.bio,
      phoneNumber: settingsForm.phoneNumber
    });
    alert("Profile nodes updated and committed to federated ledger.");
  };

  const inputClass = "w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-white/5 rounded-xl py-2 px-4 text-xs font-bold dark:text-white outline-none focus:ring-2 focus:ring-emerald-500 transition-all";
  const labelClass = "text-[9px] font-black uppercase tracking-[0.2em] text-slate-500 mb-1.5 block ml-1";

  const getProficiencyBars = (level: string) => {
    const levels = ['Basic', 'Conversational', 'Professional Working', 'Fluent', 'Native'];
    const count = levels.indexOf(level) + 1;
    return (
      <div className="flex gap-0.5">
        {[1, 2, 3, 4, 5].map(i => <div key={i} className={`w-1 h-3 rounded-full ${i <= count ? 'bg-amber-500' : 'bg-slate-200 dark:bg-slate-800'}`}></div>)}
      </div>
    );
  };

  const credibilityColor = useMemo(() => {
    if (user.credibility_level === 'High') return 'text-emerald-500';
    if (user.credibility_level === 'Medium') return 'text-amber-500';
    return 'text-red-500';
  }, [user.credibility_level]);

  const credibilityBg = useMemo(() => {
    if (user.credibility_level === 'High') return 'bg-emerald-500/10 border-emerald-500/20';
    if (user.credibility_level === 'Medium') return 'bg-amber-500/10 border-amber-500/20';
    return 'bg-red-500/10 border-red-500/20';
  }, [user.credibility_level]);

  const riskColor = useMemo(() => {
    if (user.hiring_risk_level === 'Low') return 'text-emerald-500';
    if (user.hiring_risk_level === 'Medium') return 'text-amber-500';
    return 'text-red-500';
  }, [user.hiring_risk_level]);

  const riskBg = useMemo(() => {
    if (user.hiring_risk_level === 'Low') return 'bg-emerald-500/10 border-emerald-500/20';
    if (user.hiring_risk_level === 'Medium') return 'bg-amber-500/10 border-amber-500/20';
    return 'bg-red-500/10 border-red-500/20';
  }, [user.hiring_risk_level]);

  return (
    <div className="w-full max-w-[1400px] mx-auto space-y-6 md:space-y-8 animate-in fade-in duration-700">
      <header className="flex flex-col lg:flex-row items-center justify-between gap-6 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div className="flex flex-col sm:flex-row items-center sm:items-end gap-5 text-center sm:text-left flex-grow">
          <div className="relative group shrink-0">
            <div className="w-20 h-20 md:w-24 md:h-24 rounded-3xl bg-gradient-to-tr from-emerald-50 to-blue-600 p-0.5 shadow-lg transition-transform">
              <div className="w-full h-full bg-slate-900 rounded-[1.4rem] overflow-hidden flex items-center justify-center relative">
                {user.profilePicture ? <img src={user.profilePicture} className="w-full h-full object-cover" alt="Biometric" /> : <span className="text-2xl md:text-3xl font-black text-emerald-500 italic uppercase">{user.fullNameEnglish.charAt(0)}</span>}
              </div>
            </div>
            <div className="absolute -bottom-1 -right-1 w-7 h-7 bg-white dark:bg-slate-800 rounded-lg shadow-lg border border-slate-100 dark:border-white/10 flex items-center justify-center text-emerald-500">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"></path></svg>
            </div>
          </div>
          <div className="flex flex-col gap-1 min-w-0">
            <div className="flex items-center justify-center sm:justify-start gap-2">
              <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-600 rounded-md text-[8px] font-black uppercase tracking-widest border border-emerald-500/20 whitespace-nowrap">Citizen Verified</span>
              <span className="text-[9px] font-mono font-bold text-slate-400 uppercase tracking-tighter truncate">{user.finCode}</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white tracking-tighter uppercase italic truncate">{user.fullNameEnglish}</h1>
            <p className="text-slate-500 text-[9px] font-black uppercase tracking-widest">{user.region} Cluster • Federal Registry Node</p>
          </div>

          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 sm:ml-6">
            {user.credibility_score !== undefined && (
              <div className={`flex items-center gap-3 px-4 py-2 rounded-2xl border ${credibilityBg} transition-all hover:scale-[1.02] shadow-sm`}>
                <div className="relative w-8 h-8 flex items-center justify-center shrink-0">
                    <svg className="w-full h-full -rotate-90 transform" viewBox="0 0 36 36">
                      <circle cx="18" cy="18" r="16" fill="none" className="stroke-slate-200 dark:stroke-slate-800" strokeWidth="3" />
                      <circle cx="18" cy="18" r="16" fill="none" className={user.credibility_level === 'High' ? 'stroke-emerald-500' : user.credibility_level === 'Medium' ? 'stroke-amber-500' : 'stroke-red-500'} strokeWidth="3" strokeDasharray={`${user.credibility_score}, 100`} strokeLinecap="round" />
                    </svg>
                    <span className={`absolute text-[10px] font-black italic tracking-tighter ${credibilityColor}`}>{user.credibility_score}</span>
                </div>
                <div className="min-w-0">
                    <p className="text-[7px] font-black text-slate-400 uppercase tracking-[0.1em]">Credibility</p>
                    <p className={`text-[10px] font-black uppercase italic leading-none ${credibilityColor}`}>{user.credibility_level}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="min-h-0">
        {activeTab === 'ID' && (
          <div className="flex flex-col lg:grid lg:grid-cols-12 gap-6 md:gap-8 animate-in fade-in slide-in-from-bottom-2 duration-500">
            <div className="lg:col-span-4 min-w-0 flex flex-col gap-6">
              <div className="perspective-1000 h-auto">
                <div className="relative min-h-[340px] bg-slate-950 rounded-[2.5rem] p-6 md:p-8 text-white flex flex-col justify-between overflow-hidden shadow-2xl border border-white/10 group transform-gpu hover:rotate-y-3 transition-all duration-700">
                  <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'radial-gradient(#10b981 1px, transparent 1px)', backgroundSize: '24px 24px' }}></div>
                  <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-600 via-blue-500 to-indigo-600"></div>
                  
                  <div className="flex justify-between items-start z-10">
                    <div className="flex flex-col">
                      <span className="text-[8px] font-black tracking-[0.4em] text-emerald-500 uppercase mb-1">National Protocol</span>
                      <span className="text-xl font-black italic tracking-tighter">ETH-FAYDA</span>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center backdrop-blur-sm">
                      <svg className="w-6 h-6 text-white/40" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z"/><circle cx="12" cy="12" r="5" opacity=".2"/></svg>
                    </div>
                  </div>

                  <div className="space-y-4 md:space-y-6 z-10 mt-6">
                    <div className="space-y-1">
                      <div className="text-[8px] font-black text-white/20 uppercase tracking-[0.4em]">Fayda Key Mapping</div>
                      <div className="text-2xl md:text-3xl font-black font-mono tracking-widest text-emerald-400 truncate">{user.finCode.split('-')[1] || user.finCode}</div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <div className="text-[7px] font-black text-white/20 uppercase tracking-widest mb-1">Birth Record</div>
                        <div className="text-[10px] font-black uppercase tracking-tight">{user.dateOfBirthEthiopian}</div>
                      </div>
                      <div>
                        <div className="text-[7px] font-black text-white/20 uppercase tracking-widest mb-1">Shard Node</div>
                        <div className="text-[10px] font-black uppercase tracking-tight">{user.snCode}</div>
                      </div>
                    </div>
                  </div>

                  <div className="pt-8 border-t border-white/5 mt-auto z-10 flex items-end justify-between">
                    <div>
                      <div className="text-[7px] font-black text-white/20 uppercase tracking-[0.3em] mb-1">Biometric Hash</div>
                      <div className="text-[8px] font-mono opacity-40 uppercase truncate max-w-[120px]">0x77ae...99f2</div>
                    </div>
                    <div className="text-right">
                      <div className="text-[7px] font-black text-white/20 uppercase tracking-[0.3em] mb-1">Registry Expiry</div>
                      <div className="text-[10px] font-black italic">{user.idExpiryDate}</div>
                    </div>
                  </div>
                </div>
              </div>

              <GlassCard glowColor="amber" className="mt-2">
                 <div className="flex items-center justify-between mb-6">
                   <h3 className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em]">Contact Node</h3>
                   <div className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></div>
                 </div>
                 <div className="space-y-4">
                    <div className="p-3 bg-slate-50 dark:bg-slate-950/60 rounded-xl border border-slate-100 dark:border-white/5 flex items-center gap-4">
                       <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-600 flex items-center justify-center shrink-0"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg></div>
                       <div className="min-w-0"><p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Business Email</p><p className="text-[11px] font-bold dark:text-white truncate">{user.businessEmail}</p></div>
                    </div>
                    <div className="p-3 bg-slate-50 dark:bg-slate-950/60 rounded-xl border border-slate-100 dark:border-white/5 flex items-center gap-4">
                       <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-600 flex items-center justify-center shrink-0"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"></path></svg></div>
                       <div className="min-w-0"><p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Global Mobile</p><p className="text-[11px] font-bold dark:text-white truncate">{user.phoneNumber}</p></div>
                    </div>
                 </div>
              </GlassCard>
            </div>

            <div className="lg:col-span-8 flex flex-col gap-6 md:gap-8 min-w-0">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 flex-grow">
                <GlassCard glowColor={activeSecurityRequest ? 'amber' : (user.criminalStatus === 'FLAGGED' ? 'red' : 'emerald')}>
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="text-[8px] md:text-[9px] font-black text-slate-400 uppercase tracking-widest">Police Check</h4>
                    <div className="w-8 h-8 rounded-lg bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-slate-400"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"></path></svg></div>
                  </div>
                  {activeSecurityRequest ? (
                    <div className="p-3 md:p-4 bg-amber-500/5 rounded-2xl border border-amber-500/10 flex items-center justify-between gap-2">
                       <div className="flex flex-col"><span className="text-[10px] font-black dark:text-white uppercase tracking-tight">Active Audit</span><span className="text-[7px] font-bold text-slate-400 uppercase tracking-widest">Federal Police Hub</span></div>
                       <span className="text-[7px] font-black text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded-md uppercase border border-amber-500/20 shrink-0">Pending</span>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className={`p-3 md:p-4 rounded-2xl border flex flex-col gap-1 ${user.criminalStatus === 'FLAGGED' ? 'bg-red-500/5 border-red-500/10' : 'bg-emerald-500/5 border-emerald-500/10'}`}>
                         <span className="text-[7px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">Registry Status</span>
                         <span className={`text-[10px] font-black uppercase italic tracking-tight ${user.criminalStatus === 'FLAGGED' ? 'text-red-500' : 'text-emerald-500'}`}>{user.criminalStatus || 'CLEARED'}</span>
                         {user.criminalStatus === 'FLAGGED' && <span className="text-[8px] font-bold text-red-400 uppercase mt-1">Index: {user.dangerRating || 0}/100</span>}
                      </div>
                      <button onClick={handleRequestSecurityCheck} className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-[8px] font-black uppercase tracking-widest shadow-lg shadow-emerald-600/10 transition-all active:scale-95">Refresh Clearance</button>
                    </div>
                  )}
                </GlassCard>

                <GlassCard glowColor={activeFinancialRequest ? 'amber' : (user.financialRisk === 'HIGH' ? 'red' : 'indigo')}>
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="text-[8px] md:text-[9px] font-black text-slate-400 uppercase tracking-widest">Financial Risk</h4>
                    <div className="w-8 h-8 rounded-lg bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-slate-400"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"></path></svg></div>
                  </div>
                  {activeFinancialRequest ? (
                    <div className="p-3 md:p-4 bg-amber-500/5 rounded-2xl border border-amber-500/10 flex items-center justify-between gap-2">
                       <div className="flex flex-col"><span className="text-[10px] font-black dark:text-white uppercase tracking-tight">Ledger Sync</span><span className="text-[7px] font-bold text-slate-400 uppercase tracking-widest">National Bank Node</span></div>
                       <span className="text-[7px] font-black text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded-md uppercase border border-amber-500/20 shrink-0">Pending</span>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className={`p-3 md:p-4 rounded-2xl border flex flex-col gap-1 ${user.financialRisk === 'HIGH' ? 'bg-red-500/5 border-red-500/10' : 'bg-indigo-500/5 border-indigo-500/10'}`}>
                         <span className="text-[7px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">Exposure Profile</span>
                         <span className={`text-[10px] font-black uppercase italic tracking-tight ${user.financialRisk === 'HIGH' ? 'text-red-500' : 'text-indigo-500'}`}>{user.financialRisk || 'LOW RISK'}</span>
                      </div>
                      <button onClick={handleRequestFinancialCheck} className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-[8px] font-black uppercase tracking-widest shadow-lg shadow-indigo-600/10 transition-all active:scale-95">Re-Sync Assets</button>
                    </div>
                  )}
                </GlassCard>

                <GlassCard glowColor={activeSocialRiskRequest ? 'amber' : 'cyan'}>
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="text-[8px] md:text-[9px] font-black text-slate-400 uppercase tracking-widest">Integrity Index</h4>
                    <div className="w-8 h-8 rounded-lg bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-slate-400"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg></div>
                  </div>
                  {activeSocialRiskRequest ? (
                    <div className="p-3 md:p-4 bg-amber-500/5 rounded-2xl border border-amber-500/10 flex items-center justify-between gap-2">
                       <div className="flex flex-col"><span className="text-[10px] font-black dark:text-white uppercase tracking-tight">Social Audit</span><span className="text-[7px] font-bold text-slate-400 uppercase tracking-widest">Digital Footprint</span></div>
                       <span className="text-[7px] font-black text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded-md uppercase border border-amber-500/20 shrink-0">Pending</span>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="p-3 md:p-4 bg-cyan-500/5 rounded-2xl border border-cyan-500/10 flex flex-col gap-1">
                         <span className="text-[7px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">Sentiment Score</span>
                         <span className="text-[10px] font-black uppercase italic tracking-tight text-cyan-600">
                           {user.socialMedia.length > 0 ? (Math.round(user.socialMedia.reduce((acc, curr) => acc + (curr.integrityRating || 10), 0) / user.socialMedia.length)) + '/10 Integrity' : 'UNAUDITED'}
                         </span>
                      </div>
                      <button onClick={handleRequestSocialRiskCheck} className="w-full py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white rounded-xl text-[8px] font-black uppercase tracking-widest shadow-lg shadow-cyan-600/10 transition-all active:scale-95">Verify Sentiment</button>
                    </div>
                  )}
                </GlassCard>
              </div>

              {/* Professional Bio Section */}
              <GlassCard glowColor="emerald">
                <div className="flex justify-between items-center mb-6">
                   <h4 className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Professional Bio</h4>
                </div>
                <div className="p-6 bg-slate-50 dark:bg-slate-950/60 rounded-[2rem] border border-slate-100 dark:border-white/5">
                   <p className="text-sm font-bold dark:text-slate-300 leading-relaxed italic">
                     {user.bio || 'Please initialize your professional bio node.'}
                   </p>
                </div>
              </GlassCard>

              {/* Hiring Risk AI Analytics Card */}
              <GlassCard glowColor={riskColor === 'text-emerald-500' ? 'emerald' : riskColor === 'text-amber-500' ? 'amber' : 'red'}>
                 <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 mb-8 pb-6 border-b border-slate-100 dark:border-white/5">
                    <div>
                       <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-tighter uppercase italic leading-none">Hiring Risk Matrix</h3>
                       <p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.3em] mt-2">AI-Driven Professional Behavioral Modeling</p>
                    </div>
                    <div className={`px-6 py-3 rounded-2xl border-2 ${riskBg} flex flex-col items-center min-w-[140px]`}>
                       <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">Aggregate Risk Level</span>
                       <span className={`text-2xl font-black italic tracking-tighter uppercase ${riskColor}`}>{user.hiring_risk_level || 'ANALYZING...'}</span>
                    </div>
                 </div>

                 <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
                    <div className="md:col-span-4 flex flex-col items-center justify-center p-8 bg-slate-50 dark:bg-slate-950/60 rounded-[2.5rem] border border-slate-100 dark:border-white/5 text-center">
                       <div className="relative w-28 h-28 mb-4">
                          <svg className="w-full h-full -rotate-90 transform" viewBox="0 0 36 36">
                            <circle cx="18" cy="18" r="16" fill="none" className="stroke-slate-200 dark:stroke-slate-900" strokeWidth="4" />
                            <circle cx="18" cy="18" r="16" fill="none" className={riskColor.replace('text-', 'stroke-')} strokeWidth="4" strokeDasharray={`${user.hiring_risk_score || 0}, 100`} strokeLinecap="round" />
                          </svg>
                          <div className="absolute inset-0 flex flex-col items-center justify-center">
                             <span className={`text-3xl font-black italic tracking-tighter ${riskColor}`}>{user.hiring_risk_score || '--'}</span>
                             <span className="text-[7px] font-black text-slate-400 uppercase tracking-widest leading-none">Index</span>
                          </div>
                       </div>
                       <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest px-4 leading-relaxed italic">Confidence interval mapping based on federal shard telemetries.</p>
                    </div>

                    <div className="md:col-span-8 flex flex-col gap-4">
                       <h4 className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-2">
                          <div className="w-1 h-1 rounded-full bg-slate-400"></div> Critical Risk Factors
                       </h4>
                       <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {user.hiring_risk_factors?.map((factor, idx) => (
                             <div key={idx} className={`p-4 rounded-2xl border flex items-start gap-3 transition-all hover:scale-[1.02] ${factor.type === 'risk' ? 'bg-red-500/5 border-red-500/10' : 'bg-emerald-500/5 border-emerald-500/10'}`}>
                                <div className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${factor.type === 'risk' ? 'bg-red-500/10 text-red-600' : 'bg-emerald-500/10 text-emerald-600'}`}>
                                   <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d={factor.type === 'risk' ? 'M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z' : 'M5 13l4 4L19 7'}></path></svg>
                                </div>
                                <div className="min-w-0">
                                   <p className="text-[10px] font-black dark:text-white uppercase leading-tight">{factor.label}</p>
                                   <div className="mt-2 flex items-center gap-1.5">
                                      <div className="h-1 flex-grow bg-slate-100 dark:bg-slate-900 rounded-full overflow-hidden">
                                         <div className={`h-full ${factor.type === 'risk' ? 'bg-red-500' : 'bg-emerald-500'}`} style={{ width: `${factor.magnitude}%` }}></div>
                                      </div>
                                      <span className="text-[8px] font-black text-slate-400 italic">MAG: {factor.magnitude}</span>
                                   </div>
                                </div>
                             </div>
                          ))}
                          {(!user.hiring_risk_factors || user.hiring_risk_factors.length === 0) && (
                             <div className="col-span-full py-10 flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-950/40 rounded-[2rem] border-2 border-dashed border-slate-100 dark:border-white/5 opacity-40">
                                <svg className="w-8 h-8 text-slate-400 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"></path></svg>
                                <p className="text-[9px] font-black uppercase tracking-widest italic">No Critical Signals Found</p>
                             </div>
                          )}
                       </div>
                    </div>
                 </div>
              </GlassCard>

              {/* Career Consistency Section */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                <GlassCard glowColor="blue">
                  <div className="flex items-center justify-between mb-6">
                    <h4 className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Job Tenure Analytics</h4>
                    <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-600 flex items-center justify-center shrink-0 shadow-sm"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg></div>
                  </div>
                  <div className="flex flex-col items-center justify-center flex-grow py-4 text-center">
                    <p className="text-4xl font-black text-slate-900 dark:text-white tracking-tighter italic">
                      {user.employment.length > 0 ? (user.employment.reduce((acc, curr) => acc + (curr.startDate ? (new Date().getFullYear() - new Date(curr.startDate).getFullYear()) : 0), 0) / user.employment.length).toFixed(1) : '0.0'}
                    </p>
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mt-1">Average Years / Role</p>
                    <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-950 rounded-full mt-6 overflow-hidden">
                       <div className="h-full bg-blue-600 w-3/4 rounded-full"></div>
                    </div>
                  </div>
                </GlassCard>
                <GlassCard glowColor="indigo">
                  <div className="flex items-center justify-between mb-6">
                    <h4 className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Skill Convergence</h4>
                    <div className="w-8 h-8 rounded-lg bg-indigo-500/10 text-indigo-600 flex items-center justify-center shrink-0 shadow-sm"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path></svg></div>
                  </div>
                  <div className="flex flex-col flex-grow">
                    <div className="flex flex-wrap gap-2 mb-4">
                      {user.skills.slice(0, 5).map(s => <span key={s} className="px-3 py-1 bg-indigo-500/5 text-indigo-600 dark:text-indigo-400 rounded-lg text-[9px] font-black uppercase border border-indigo-500/10">{s}</span>)}
                      {user.skills.length > 5 && <span className="text-[8px] font-black text-slate-400 self-center">+{user.skills.length - 5} More</span>}
                      {user.skills.length === 0 && <span className="text-[9px] font-black text-slate-300 uppercase italic">No Skills Synced</span>}
                    </div>
                    <div className="mt-auto pt-4 border-t border-slate-50 dark:border-white/5 flex justify-between items-center">
                       <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Mapping Density</span>
                       <span className="text-[10px] font-black text-indigo-600 italic">{user.skills.length * 12}%</span>
                    </div>
                  </div>
                </GlassCard>
              </div>

              <CareerContinuityAnalytics employment={user.employment} />
            </div>
          </div>
        )}

        {activeTab === 'VAULT' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 items-start animate-in fade-in slide-in-from-bottom-2 duration-500">
            {/* Education Shards */}
            <div className="space-y-6 md:space-y-8">
              <GlassCard glowColor="emerald">
                <div className="flex justify-between items-center mb-6">
                  <div>
                    <h3 className="text-xs md:text-sm font-black text-slate-900 dark:text-white uppercase italic">Academic Registry</h3>
                    <p className="text-[8px] font-bold text-slate-400 uppercase mt-1">Institutional Degree Nodes</p>
                  </div>
                  <button onClick={() => openEduModal()} className="w-9 h-9 bg-emerald-600 text-white rounded-xl flex items-center justify-center hover:bg-emerald-500 transition-all shadow-md shrink-0"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 4v16m8-8H4"></path></svg></button>
                </div>
                <div className="space-y-3 flex-grow overflow-y-auto max-h-[350px] pr-2 custom-scrollbar min-h-[100px]">
                  {user.education.map(edu => (
                    <div key={edu.id} className="group/item p-4 bg-slate-50 dark:bg-slate-950/60 rounded-2xl border border-slate-100 dark:border-white/5 hover:border-emerald-500/30 transition-all">
                      <div className="flex justify-between items-start mb-2 gap-2">
                        <div className="text-[10px] font-black text-slate-900 dark:text-white uppercase tracking-tight truncate min-w-0">{edu.field} ({edu.educationLevel})</div>
                        <StatusBadge status={edu.verificationStatus} />
                      </div>
                      <div className="flex justify-between items-end">
                         <div className="text-[9px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest truncate min-w-0">{edu.institution}</div>
                         <button onClick={() => openEduModal(edu)} className="text-[8px] font-black text-emerald-600 uppercase opacity-0 group-hover/item:opacity-100 transition-opacity whitespace-nowrap ml-2">Edit Shard</button>
                      </div>
                    </div>
                  ))}
                  {user.education.length === 0 && (
                    <div className="flex flex-col items-center justify-center py-10 opacity-30 text-center">
                       <svg className="w-8 h-8 text-slate-400 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 14l9-5-9-5-9 5 9 5z"></path></svg>
                       <p className="text-[9px] font-black uppercase tracking-widest">Zero Nodes Found</p>
                    </div>
                  )}
                </div>
              </GlassCard>

              {/* Language Shards */}
              <GlassCard glowColor="amber">
                 <div className="flex justify-between items-center mb-6">
                    <h3 className="text-xs md:text-sm font-black text-slate-900 dark:text-white uppercase italic">Linguistic Shards</h3>
                    <button onClick={() => openLangModal()} className="w-9 h-9 bg-amber-500 text-white rounded-xl flex items-center justify-center hover:bg-amber-400 transition-all shadow-md shrink-0"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 4v16m8-8H4"></path></svg></button>
                 </div>
                 <div className="space-y-3 flex-grow overflow-y-auto max-h-[250px] pr-2 custom-scrollbar min-h-[100px]">
                    {user.languages.map(l => (
                      <div key={l.id} className="p-3 bg-slate-50 dark:bg-slate-950/60 rounded-xl border border-slate-100 dark:border-white/5 group/lang relative">
                        <div className="flex justify-between items-start mb-2">
                           <div className="flex flex-col gap-0.5">
                              <span className="text-[10px] font-black dark:text-white uppercase">{l.name}</span>
                              {l.isPrimary && <span className="text-[7px] font-black text-emerald-500 uppercase tracking-widest">Primary Node</span>}
                           </div>
                           {getProficiencyBars(l.proficiency)}
                        </div>
                        <div className="flex items-center justify-between">
                           <p className="text-[8px] font-bold text-slate-400 uppercase">{l.proficiency}</p>
                           <button onClick={() => openLangModal(l)} className="text-[7px] font-black text-amber-600 uppercase opacity-0 group-hover/lang:opacity-100 transition-opacity">Adjust</button>
                        </div>
                      </div>
                    ))}
                 </div>
              </GlassCard>
            </div>

            {/* Employment Shards */}
            <div className="space-y-6 md:space-y-8">
              <GlassCard glowColor="blue">
                <div className="flex justify-between items-center mb-6">
                  <div>
                    <h3 className="text-xs md:text-sm font-black text-slate-900 dark:text-white uppercase italic">Career Shards</h3>
                    <p className="text-[8px] font-bold text-slate-400 uppercase mt-1">Corporate Handshake Ledger</p>
                  </div>
                  <button onClick={() => openEmpModal()} className="w-9 h-9 bg-blue-600 text-white rounded-xl flex items-center justify-center hover:bg-blue-500 transition-all shadow-md shrink-0"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 4v16m8-8H4"></path></svg></button>
                </div>
                <div className="space-y-3 flex-grow overflow-y-auto max-h-[350px] pr-2 custom-scrollbar min-h-[100px]">
                  {user.employment.map(emp => (
                    <div key={emp.id} className="group/item p-4 bg-slate-50 dark:bg-slate-950/60 rounded-2xl border border-slate-100 dark:border-white/5 hover:border-blue-500/30 transition-all">
                      <div className="flex justify-between items-start mb-2 gap-2">
                        <div className="text-[10px] font-black text-slate-900 dark:text-white uppercase tracking-tight truncate min-w-0">{emp.role}</div>
                        <StatusBadge status={emp.verificationStatus} />
                      </div>
                      <div className="flex justify-between items-end">
                         <div className="text-[9px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest truncate min-w-0">{emp.company}</div>
                         <button onClick={() => openEmpModal(emp)} className="text-[8px] font-black text-blue-600 uppercase opacity-0 group-hover/item:opacity-100 transition-opacity whitespace-nowrap ml-2">Edit Payload</button>
                      </div>
                      <div className="mt-2 flex items-center gap-1">
                         <span className="text-[7px] font-black text-slate-300 uppercase tracking-widest">{emp.startDate} — {emp.isCurrent ? 'ACTIVE' : (emp.endDate || 'N/A')}</span>
                      </div>
                    </div>
                  ))}
                  {user.employment.length === 0 && (
                    <div className="flex flex-col items-center justify-center py-10 opacity-30 text-center">
                       <svg className="w-8 h-8 text-slate-400 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg>
                       <p className="text-[9px] font-black uppercase tracking-widest">No Professional Nodes</p>
                    </div>
                  )}
                </div>
              </GlassCard>

              {/* Skills Shards */}
              <GlassCard glowColor="indigo">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-xs md:text-sm font-black text-slate-900 dark:text-white uppercase italic">Functional Shards</h3>
                  <button onClick={() => setShowModal('SKILL')} className="w-9 h-9 bg-indigo-600 text-white rounded-xl flex items-center justify-center hover:bg-indigo-500 transition-all shadow-md shrink-0"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 4v16m8-8H4"></path></svg></button>
                </div>
                <div className="flex flex-wrap gap-2 flex-grow overflow-y-auto max-h-[250px] min-h-[100px]">
                  {user.skills.map((s, i) => (
                    <div key={i} className="group/skill px-4 py-2 bg-slate-50 dark:bg-slate-950/60 rounded-xl border border-slate-100 dark:border-white/5 flex items-center gap-2 hover:border-indigo-500/30 transition-all">
                      <span className="text-[10px] font-black text-slate-900 dark:text-white uppercase tracking-tight">{s}</span>
                      <button onClick={() => onUpdate({ ...user, skills: user.skills.filter((_, idx) => idx !== i) })} className="text-slate-300 hover:text-red-500 opacity-0 group-hover/skill:opacity-100 transition-all"><svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12"></path></svg></button>
                    </div>
                  ))}
                  {user.skills.length === 0 && (
                    <div className="flex flex-col items-center justify-center py-6 w-full opacity-30">
                       <p className="text-[9px] font-black uppercase tracking-widest">Skill Mapping Incomplete</p>
                    </div>
                  )}
                </div>
              </GlassCard>
            </div>

            {/* Social & Digital Footprint */}
            <div className="space-y-6 md:space-y-8">
              <GlassCard glowColor="cyan">
                 <div className="flex justify-between items-center mb-6">
                    <div>
                       <h3 className="text-xs md:text-sm font-black text-slate-900 dark:text-white uppercase italic">Digital Presence</h3>
                       <p className="text-[8px] font-bold text-slate-400 uppercase mt-1">Cross-Platform Identity Shards</p>
                    </div>
                    <button onClick={() => openSocialModal()} className="w-9 h-9 bg-cyan-600 text-white rounded-xl flex items-center justify-center hover:bg-cyan-500 transition-all shadow-md shrink-0"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 4v16m8-8H4"></path></svg></button>
                 </div>
                 <div className="space-y-3 flex-grow overflow-y-auto max-h-[350px] pr-2 custom-scrollbar min-h-[100px]">
                    {user.socialMedia.map(s => (
                      <div key={s.id} className="p-4 bg-slate-50 dark:bg-slate-950/60 rounded-2xl border border-slate-100 dark:border-white/5 hover:border-cyan-500/30 transition-all group/soc relative">
                        <div className="flex justify-between items-start mb-2 gap-2">
                           <div className="flex items-center gap-2">
                              <span className="text-[10px] font-black dark:text-white uppercase">{s.platform}</span>
                           </div>
                           <StatusBadge status={s.verificationStatus} />
                        </div>
                        <div className="flex justify-between items-end">
                           <p className="text-[9px] font-bold text-slate-400 italic">@{s.handle}</p>
                           <div className="flex gap-2 opacity-0 group-hover/soc:opacity-100 transition-opacity">
                              <button onClick={() => openSocialModal(s)} className="text-[8px] font-black text-cyan-600 uppercase">Tune</button>
                              <button onClick={() => onUpdate({ ...user, socialMedia: user.socialMedia.filter(sm => sm.id !== s.id) })} className="text-[8px] font-black text-red-500 uppercase">Purge</button>
                           </div>
                        </div>
                      </div>
                    ))}
                 </div>
              </GlassCard>

              {/* Data Shard Health Analytics */}
              <GlassCard glowColor="fuchsia">
                 <h4 className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-6">Registry Synchronization</h4>
                 <div className="space-y-5">
                    {[
                      { l: 'Verification Strength', v: Math.round(((user.education.filter(e => e.verificationStatus === VerificationStatus.VERIFIED).length + user.employment.filter(e => e.verificationStatus === VerificationStatus.VERIFIED).length) / Math.max(1, (user.education.length + user.employment.length))) * 100), c: 'emerald' },
                      { l: 'Identity Integrity', v: 88, c: 'blue' },
                      { l: 'Asset Mapping', v: user.financialAudits?.length ? 100 : 0, c: 'amber' }
                    ].map(stat => (
                      <div key={stat.l} className="space-y-1.5">
                         <div className="flex justify-between items-center text-[9px] font-black uppercase tracking-tight">
                            <span className="text-slate-500">{stat.l}</span>
                            <span className={`text-${stat.c}-600`}>{stat.v}%</span>
                         </div>
                         <div className="h-1 bg-slate-100 dark:bg-slate-950 rounded-full overflow-hidden">
                            <div className={`h-full bg-${stat.c}-500 rounded-full transition-all duration-1000`} style={{ width: `${stat.v}%` }}></div>
                         </div>
                      </div>
                    ))}
                 </div>
                 <div className="mt-8 pt-6 border-t border-slate-50 dark:border-white/5 flex flex-col items-center">
                    <div className="px-5 py-2 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-100 dark:border-white/5 flex items-center gap-3">
                       <div className="w-1.5 h-1.5 rounded-full bg-fuchsia-500 animate-pulse"></div>
                       <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Federal Delta Sync Live</span>
                    </div>
                 </div>
              </GlassCard>
            </div>
          </div>
        )}

        {activeTab === 'SYNC' && (
          <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-500">
             <div className="text-center mb-12">
                <h3 className="text-4xl font-black text-slate-900 dark:text-white tracking-tighter uppercase italic leading-none">Telemetry Shard</h3>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mt-3">Active Verifications & Audit History</p>
             </div>

             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {globalVerifications.length > 0 ? globalVerifications.map(v => (
                  <div key={v.id} className="bg-white dark:bg-slate-900 p-6 rounded-[2.5rem] border border-slate-100 dark:border-white/5 shadow-xl hover:-translate-y-1 transition-all group">
                     <div className="flex justify-between items-start mb-6">
                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform ${v.type === 'EDUCATION' ? 'bg-emerald-500/10 text-emerald-600' : v.type === 'EMPLOYMENT' ? 'bg-blue-500/10 text-blue-600' : v.type === 'SECURITY' ? 'bg-red-500/10 text-red-600' : 'bg-indigo-500/10 text-indigo-600'}`}>
                           <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                             {v.type === 'EDUCATION' ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 14l9-5-9-5-9 5 9 5z"></path> : 
                              v.type === 'EMPLOYMENT' ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path> :
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"></path>}
                           </svg>
                        </div>
                        <StatusBadge status={v.status} />
                     </div>
                     <div className="space-y-1 mb-6">
                        <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{v.type} REQUEST</h5>
                        <p className="text-base font-black dark:text-white uppercase tracking-tight truncate">{v.title}</p>
                        <p className="text-[9px] font-bold text-slate-500 uppercase truncate italic">{v.description}</p>
                     </div>
                     <div className="pt-6 border-t border-slate-50 dark:border-white/5 flex justify-between items-center">
                        <div className="flex flex-col">
                           <span className="text-[7px] font-black text-slate-400 uppercase tracking-widest">Protocol ID</span>
                           <span className="text-[10px] font-black dark:text-white font-mono">{v.id}</span>
                        </div>
                        <div className="text-right">
                           <span className="text-[7px] font-black text-slate-400 uppercase tracking-widest">Submitted</span>
                           <span className="text-[10px] font-black dark:text-white block">{v.submittedAt}</span>
                        </div>
                     </div>
                  </div>
                )) : (
                  <div className="col-span-full py-32 bg-slate-50 dark:bg-slate-900/40 rounded-[4rem] border-2 border-dashed border-slate-100 dark:border-white/5 flex flex-col items-center justify-center text-center opacity-30">
                     <div className="w-20 h-20 bg-slate-200 dark:bg-slate-800 rounded-[2.5rem] flex items-center justify-center mb-8">
                       <svg className="w-10 h-10 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path></svg>
                     </div>
                     <h4 className="text-base font-black dark:text-white uppercase tracking-[0.2em] mb-2 italic">Queue Empty</h4>
                     <p className="text-[10px] font-bold text-slate-500 uppercase max-w-xs leading-relaxed">No telemetry payloads found in the active shard. Your verifications will appear here once requested.</p>
                  </div>
                )}
             </div>
          </div>
        )}

        {activeTab === 'PRIVACY' && (
          <div className="max-w-2xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-500">
             <div className="text-center mb-12">
                <h3 className="text-4xl font-black text-slate-900 dark:text-white tracking-tighter uppercase italic leading-none">Privacy Control</h3>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mt-3">Identity Exposure Management</p>
             </div>
             
             <div className="bg-white dark:bg-slate-900 p-8 rounded-[3rem] border border-slate-100 dark:border-white/5 shadow-xl space-y-6">
                {[
                  { key: 'showProfilePicture', label: 'Public Profile Picture', sub: 'Enable biometric visibility in the global directory.' },
                  { key: 'showBio', label: 'Public Professional Bio', sub: 'Allow others to view your professional summary.' },
                  { key: 'showBusinessEmail', label: 'Public Work Email', sub: 'Allow digital touchpoint visibility for networking.' }
                ].map(item => (
                  <div key={item.key} className="flex items-center justify-between p-6 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-white/5 rounded-2xl">
                     <div>
                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-900 dark:text-white">{item.label}</p>
                        <p className="text-[8px] font-bold text-slate-400 uppercase mt-0.5">{item.sub}</p>
                     </div>
                     <button 
                        onClick={() => togglePrivacy(item.key as any)}
                        className={`w-14 h-7 rounded-full transition-all relative ${user.privacySettings?.[item.key as keyof NonNullable<UserProfile['privacySettings']>] ? 'bg-emerald-600' : 'bg-slate-300 dark:bg-slate-800'}`}
                     >
                        <div className={`absolute top-1 w-5 h-5 rounded-full bg-white transition-all shadow-md ${user.privacySettings?.[item.key as keyof NonNullable<UserProfile['privacySettings']>] ? 'left-8' : 'left-1'}`}></div>
                     </button>
                  </div>
                ))}
             </div>
             
             <div className="p-6 bg-emerald-500/5 border border-emerald-500/10 rounded-[2rem] text-center">
                <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">Global Lookup State</p>
                <p className="text-[9px] font-bold text-slate-400 mt-2">These settings only affect the Global Identity Lookup module.</p>
             </div>
          </div>
        )}

        {activeTab === 'COMMS' && (
          <div className="max-w-5xl mx-auto space-y-10 animate-in fade-in slide-in-from-bottom-2 duration-500">
             <div className="text-center mb-12">
                <h3 className="text-4xl font-black text-slate-900 dark:text-white tracking-tighter uppercase italic leading-none">Access Communications</h3>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mt-3">Identity Sharing & Negotiation Threads</p>
             </div>

             <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Incoming Requests */}
                <div className="space-y-6">
                   <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">Incoming Data Requests</h4>
                   {incomingRequests.length > 0 ? incomingRequests.map(req => {
                     const unreadCount = req.messages.filter(m => m.senderId !== user.id && !m.isRead).length;
                     return (
                       <GlassCard key={req.id} glowColor={req.status === 'PENDING' ? 'amber' : 'emerald'}>
                          <div className="flex justify-between items-start mb-6">
                             <div>
                                <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Requester</p>
                                <p className="text-sm font-black dark:text-white uppercase flex items-center gap-2">
                                  {req.requesterName}
                                  {unreadCount > 0 && <span className="bg-emerald-500 text-white text-[7px] px-1.5 py-0.5 rounded-full">{unreadCount}</span>}
                                </p>
                             </div>
                             <span className={`text-[8px] font-black uppercase px-3 py-1 rounded-lg border ${req.status === 'PENDING' ? 'bg-amber-500/10 text-amber-500 border-amber-500/20' : 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'}`}>
                               {req.status}
                             </span>
                          </div>
                          
                          <div className="bg-slate-50 dark:bg-slate-950/60 p-4 rounded-2xl mb-6 border border-slate-100 dark:border-white/5">
                             <p className="text-[9px] font-bold text-slate-500 leading-relaxed italic">
                               System message: User is requesting granular access to your academic and career nodes for hiring evaluation.
                             </p>
                          </div>

                          {/* Thread View */}
                          <div className="space-y-3 mb-6 max-h-60 overflow-y-auto custom-scrollbar pr-2 flex flex-col">
                             {req.messages.map(msg => (
                               <div key={msg.id} className={`flex flex-col ${msg.senderId === user.id ? 'items-end' : 'items-start'}`}>
                                  <div className={`px-4 py-2 rounded-2xl text-[10px] font-bold max-w-[80%] ${msg.senderId === user.id ? 'bg-emerald-600 text-white' : 'bg-slate-100 dark:bg-slate-800 dark:text-white'}`}>
                                     {msg.text}
                                  </div>
                                  <div className="flex items-center gap-2 mt-1">
                                    <span className="text-[7px] font-black text-slate-400 uppercase tracking-widest">{msg.senderName} • {msg.timestamp}</span>
                                    {msg.senderId === user.id && (
                                       <span className={`text-[6px] font-black uppercase ${msg.isRead ? 'text-emerald-500' : 'text-slate-300'}`}>
                                          {msg.isRead ? 'Seen' : 'Delivered'}
                                       </span>
                                    )}
                                  </div>
                               </div>
                             ))}
                             {req.messages.length === 0 && <p className="text-[8px] text-slate-400 italic text-center py-4">No communication history</p>}
                          </div>

                          <div className="flex gap-2 mb-6">
                             <input 
                                type="text" 
                                placeholder="Type context message..." 
                                className="flex-grow bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-white/5 rounded-xl px-4 py-2 text-[10px] font-bold dark:text-white"
                                value={chatInput[req.id] || ''}
                                onChange={e => setChatInput({...chatInput, [req.id]: e.target.value})}
                                onKeyDown={e => e.key === 'Enter' && handleSendChatMessage(req.id)}
                             />
                             <button onClick={() => handleSendChatMessage(req.id)} className="w-10 h-10 bg-slate-900 text-white rounded-xl flex items-center justify-center hover:bg-emerald-600 transition-all">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"></path></svg>
                             </button>
                          </div>

                          {req.status === 'PENDING' && (
                            <div className="flex gap-3">
                               <button onClick={() => startDataApproval(req.id)} className="flex-1 py-3 bg-emerald-600 text-white rounded-xl text-[9px] font-black uppercase tracking-widest shadow-lg shadow-emerald-600/20">Review & Approve</button>
                               <button onClick={() => onProcessHiringRequest(req.id, 'REJECTED')} className="flex-1 py-3 bg-slate-50 dark:bg-slate-800 text-slate-400 rounded-xl text-[9px] font-black uppercase tracking-widest hover:text-red-500">Decline</button>
                            </div>
                          )}
                       </GlassCard>
                     );
                   }) : (
                     <div className="py-20 bg-slate-50 dark:bg-slate-900/40 rounded-[2.5rem] border border-dashed border-slate-200 dark:border-white/5 text-center opacity-30">
                        <p className="text-[10px] font-black uppercase tracking-widest">No Incoming Shards</p>
                     </div>
                   )}
                </div>

                {/* Outgoing Requests */}
                <div className="space-y-6">
                   <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">My Data Requests</h4>
                   {outgoingRequests.length > 0 ? outgoingRequests.map(req => {
                     const target = allUsers.find(u => u.id === req.targetUserId);
                     const unreadCount = req.messages.filter(m => m.senderId !== user.id && !m.isRead).length;
                     return (
                       <GlassCard key={req.id} glowColor="blue">
                          <div className="flex justify-between items-start mb-6">
                             <div>
                                <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Target Identity</p>
                                <p className="text-sm font-black dark:text-white uppercase flex items-center gap-2">
                                  {target?.fullNameEnglish || 'Unknown'}
                                  {unreadCount > 0 && <span className="bg-blue-500 text-white text-[7px] px-1.5 py-0.5 rounded-full">{unreadCount}</span>}
                                </p>
                             </div>
                             <span className={`text-[8px] font-black uppercase px-3 py-1 rounded-lg border ${req.status === 'PENDING' ? 'bg-amber-500/10 text-amber-500 border-amber-500/20' : req.status === 'APPROVED' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' : 'bg-red-500/10 text-red-500 border-red-500/20'}`}>
                                {req.status}
                             </span>
                          </div>

                          <div className="space-y-3 mb-6 max-h-60 overflow-y-auto custom-scrollbar pr-2 flex flex-col">
                             {req.messages.map(msg => (
                               <div key={msg.id} className={`flex flex-col ${msg.senderId === user.id ? 'items-end' : 'items-start'}`}>
                                  <div className={`px-4 py-2 rounded-2xl text-[10px] font-bold max-w-[80%] ${msg.senderId === user.id ? 'bg-blue-600 text-white' : 'bg-slate-100 dark:bg-slate-800 dark:text-white'}`}>
                                     {msg.text}
                                  </div>
                                  <div className="flex items-center gap-2 mt-1">
                                    <span className="text-[7px] font-black text-slate-400 uppercase tracking-widest">{msg.senderName} • {msg.timestamp}</span>
                                    {msg.senderId === user.id && (
                                       <span className={`text-[6px] font-black uppercase ${msg.isRead ? 'text-emerald-500' : 'text-slate-300'}`}>
                                          {msg.isRead ? 'Seen' : 'Delivered'}
                                       </span>
                                    )}
                                  </div>
                               </div>
                             ))}
                             {req.messages.length === 0 && <p className="text-[8px] text-slate-400 italic text-center py-4">No communication history</p>}
                          </div>

                          <div className="flex gap-2">
                             <input 
                                type="text" 
                                placeholder="Send negotiation message..." 
                                className="flex-grow bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-white/5 rounded-xl px-4 py-2 text-[10px] font-bold dark:text-white"
                                value={chatInput[req.id] || ''}
                                onChange={e => setChatInput({...chatInput, [req.id]: e.target.value})}
                                onKeyDown={e => e.key === 'Enter' && handleSendChatMessage(req.id)}
                             />
                             <button onClick={() => handleSendChatMessage(req.id)} className="w-10 h-10 bg-slate-900 text-white rounded-xl flex items-center justify-center hover:bg-blue-600 transition-all">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"></path></svg>
                             </button>
                          </div>
                       </GlassCard>
                     );
                   }) : (
                     <div className="py-20 bg-slate-50 dark:bg-slate-900/40 rounded-[2.5rem] border border-dashed border-slate-200 dark:border-white/5 text-center opacity-30">
                        <p className="text-[10px] font-black uppercase tracking-widest">No Sent Requests</p>
                     </div>
                   )}
                </div>
             </div>
          </div>
        )}

        {activeTab === 'SETTINGS' && (
          <div className="max-w-3xl mx-auto space-y-10 animate-in fade-in slide-in-from-bottom-2 duration-500">
             <div className="text-center mb-12">
                <h3 className="text-4xl font-black text-slate-900 dark:text-white tracking-tighter uppercase italic leading-none">Citizen Settings</h3>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mt-3">Node Maintenance & Identity Refinement</p>
             </div>

             <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                <div className="lg:col-span-4 space-y-6">
                   <GlassCard glowColor="emerald">
                      <div className="flex flex-col items-center p-6 text-center">
                         <div className="relative group mb-6">
                            <div className="w-32 h-32 rounded-[2.5rem] bg-slate-900 border-4 border-emerald-500/20 shadow-2xl overflow-hidden flex items-center justify-center">
                               {user.profilePicture ? <img src={user.profilePicture} className="w-full h-full object-cover" /> : <span className="text-4xl font-black text-emerald-500 italic">{user.fullNameEnglish.charAt(0)}</span>}
                            </div>
                            <button 
                              onClick={() => fileInputRef.current?.click()}
                              className="absolute -bottom-2 -right-2 w-10 h-10 bg-emerald-600 text-white rounded-xl flex items-center justify-center shadow-lg hover:bg-emerald-500 transition-all border-4 border-white dark:border-slate-900"
                            >
                               <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"></path></svg>
                            </button>
                            <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleProfilePictureUpload} />
                         </div>
                         <h4 className="text-sm font-black dark:text-white uppercase truncate px-2">{user.fullNameEnglish}</h4>
                         <p className="text-[9px] font-mono text-slate-400 mt-1">{user.finCode}</p>
                         {user.profilePicture && (
                           <button onClick={removeProfilePicture} className="mt-6 text-[8px] font-black text-red-500 uppercase tracking-widest hover:underline">Purge Biometric Node</button>
                         )}
                      </div>
                   </GlassCard>

                   <div className="p-6 bg-amber-500/5 rounded-[2rem] border border-amber-500/10">
                      <p className="text-[9px] font-black text-amber-600 uppercase tracking-widest flex items-center gap-2 mb-2">
                         <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
                         Network Sync Notice
                      </p>
                      <p className="text-[8px] font-bold text-slate-500 leading-relaxed">Changes to your professional bio or work email are logged as federal metadata updates. Frequent changes may trigger a credibility re-audit.</p>
                   </div>
                </div>

                <div className="lg:col-span-8">
                   <GlassCard glowColor="blue">
                      <form onSubmit={handleSettingsSave} className="p-6 space-y-8">
                         <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                               <label className={labelClass}>Verified Business Email</label>
                               <input 
                                 className={inputClass} 
                                 type="email" 
                                 value={settingsForm.businessEmail} 
                                 onChange={e => setSettingsForm({...settingsForm, businessEmail: e.target.value})} 
                                 placeholder="e.g. name@corporate.et"
                               />
                            </div>
                            <div>
                               <label className={labelClass}>Active Mobile Number</label>
                               <input 
                                 className={inputClass} 
                                 type="tel" 
                                 value={settingsForm.phoneNumber} 
                                 onChange={e => setSettingsForm({...settingsForm, phoneNumber: e.target.value})} 
                                 placeholder="e.5. +251 9..."
                               />
                            </div>
                         </div>

                         <div>
                            <label className={labelClass}>Professional Specialized Bio</label>
                            <textarea 
                               className={`${inputClass} min-h-[180px] leading-relaxed`}
                               value={settingsForm.bio}
                               onChange={e => setSettingsForm({...settingsForm, bio: e.target.value})}
                               placeholder="Describe your current node specialization and career trajectory..."
                            />
                            <div className="mt-2 flex justify-between">
                               <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Integrity Level: {settingsForm.bio.length >= 100 ? 'ROBUST' : 'THIN'}</p>
                               <p className="text-[8px] font-mono text-slate-400">{settingsForm.bio.length} / 500</p>
                            </div>
                         </div>

                         <div className="pt-6 border-t border-slate-50 dark:border-white/5 flex justify-end">
                            <button 
                              type="submit"
                              className="px-10 py-4 bg-emerald-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] shadow-xl shadow-emerald-600/20 hover:bg-emerald-500 transition-all active:scale-95"
                            >
                               Commit Identity Updates
                            </button>
                         </div>
                      </form>
                   </GlassCard>
                </div>
             </div>
          </div>
        )}
      </main>

      {/* PIC MODAL (OBSOLETE IN SETTINGS TAB BUT KEPT FOR COMPAT) */}
      {showModal === 'PIC' && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-white dark:bg-slate-900 rounded-[3rem] w-full max-w-md shadow-2xl border border-white/10 p-10 animate-in zoom-in-95 duration-300 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-emerald-600 via-emerald-400 to-blue-500"></div>
            <div className="text-center mb-8"><h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tighter uppercase italic leading-none">Biometric Identity</h2></div>
            <div className="flex flex-col items-center">
              <div className="relative group"><div className="w-32 h-32 bg-slate-950 rounded-[2.5rem] border-4 border-emerald-500/20 shadow-2xl overflow-hidden flex items-center justify-center">{user.profilePicture ? <img src={user.profilePicture} className="w-full h-full object-cover" alt="Profile" /> : <svg className="w-12 h-12 text-emerald-500/40" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path></svg>}</div></div>
              <div className="mt-8 w-full space-y-3">
                <button onClick={() => fileInputRef.current?.click()} className="w-full py-4 bg-emerald-600 text-white rounded-[1.5rem] text-[10px] font-black uppercase tracking-[0.2em] shadow-xl shadow-emerald-600/30 hover:bg-emerald-500 transition-all flex items-center justify-center gap-3"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"></path></svg>{user.profilePicture ? 'Update Identity Image' : 'Initialize Biometric Image'}</button>
                {user.profilePicture && <button onClick={removeProfilePicture} className="w-full py-4 bg-slate-50 dark:bg-slate-800 text-red-500 border border-slate-100 dark:border-white/5 rounded-[1.5rem] text-[10px] font-black uppercase tracking-[0.2em] hover:bg-red-500/10 transition-all flex items-center justify-center gap-3"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>Remove Current Node</button>}
              </div>
              <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleProfilePictureUpload} />
              <button onClick={() => setShowModal(null)} className="mt-8 text-[9px] font-black uppercase tracking-widest text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors">Close Shard</button>
            </div>
          </div>
        </div>
      )}

      {/* DATA APPROVAL MODAL */}
      {showModal === 'APPROVE_DATA' && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-300">
           <div className="bg-white dark:bg-slate-900 rounded-[3rem] w-full max-w-lg shadow-2xl border border-white/10 p-10 animate-in zoom-in-95 duration-300">
              <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tighter uppercase italic leading-none mb-4">Granular Data Approval</h2>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-10">Select exactly which nodes to share with the requester.</p>

              <div className="space-y-3 mb-10">
                 {[
                   { key: 'full_education', label: 'Full Academic Registry', sub: 'Verified degrees, institutions, and results.' },
                   { key: 'full_employment', label: 'Full Career Ledger', sub: 'Roles, companies, and performance analytics.' },
                   { key: 'full_bio', label: 'Full Professional Bio', sub: 'Detailed professional specialization node.' },
                   { key: 'work_email', label: 'Work Contact Touchpoint', sub: 'Official business email mapping.' },
                   { key: 'security_rating', label: 'Security Clearance Index', sub: 'National police registry aggregate score.' }
                 ].map(f => (
                   <button 
                      key={f.key}
                      onClick={() => toggleFieldApproval(f.key)}
                      className={`w-full flex items-center justify-between p-4 rounded-2xl border-2 transition-all ${approvedFields.includes(f.key) ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-600' : 'bg-slate-50 dark:bg-slate-950 border-slate-100 dark:border-white/5 text-slate-400'}`}
                   >
                      <div className="text-left">
                         <p className="text-[10px] font-black uppercase tracking-widest">{f.label}</p>
                         <p className="text-[8px] font-bold opacity-60 mt-0.5">{f.sub}</p>
                      </div>
                      <div className={`w-5 h-5 rounded-full flex items-center justify-center ${approvedFields.includes(f.key) ? 'bg-emerald-600 text-white' : 'bg-slate-200 dark:bg-slate-800'}`}>
                         {approvedFields.includes(f.key) && <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg>}
                      </div>
                   </button>
                 ))}
              </div>

              <div className="flex gap-4">
                 <button onClick={() => setShowModal(null)} className="flex-1 py-4 text-[10px] font-black uppercase tracking-widest text-slate-400">Cancel</button>
                 <button onClick={commitDataApproval} className="flex-1 py-4 bg-emerald-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] shadow-xl shadow-emerald-600/20">Authorize Selected</button>
              </div>
           </div>
        </div>
      )}

      {/* BIO MODAL (OBSOLETE IN SETTINGS TAB) */}
      {showModal === 'BIO' && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] w-full max-w-md shadow-2xl border border-white/10 p-10 animate-in zoom-in-95 duration-300">
            <h2 className="text-xl font-black dark:text-white uppercase italic tracking-tighter mb-8">Refine Professional Bio</h2>
            <textarea 
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-white/5 rounded-xl py-4 px-6 text-sm font-bold dark:text-white outline-none focus:ring-2 focus:ring-emerald-500 transition-all min-h-[160px]"
              value={bioInput}
              onChange={e => setBioInput(e.target.value)}
              placeholder="Describe your node specialization..."
              autoFocus 
            />
            <div className="mt-10 flex justify-end gap-4">
              <button onClick={() => setShowModal(null)} className="px-6 py-2 text-[9px] font-black uppercase tracking-widest text-slate-400">Cancel</button>
              <button onClick={handleUpdateBio} className="px-10 py-3 bg-emerald-600 text-white rounded-[1.5rem] text-[10px] font-black uppercase tracking-[0.2em] shadow-lg shadow-emerald-600/20">Commit Changes</button>
            </div>
          </div>
        </div>
      )}

      {/* EDU MODAL */}
      {showModal === 'EDU' && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] w-full max-w-2xl shadow-2xl border border-white/10 p-6 md:p-10 relative overflow-hidden animate-in zoom-in-95 duration-300">
            <div className="absolute top-0 left-0 w-full h-1 bg-emerald-500"></div>
            <div className="flex justify-between items-center mb-6"><h2 className="text-lg font-black text-slate-900 dark:text-white tracking-tighter uppercase italic">{editingEduId ? 'Update Academic Registry' : 'Academic Registry Enrollment'}</h2><button onClick={() => setShowModal(null)} className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-slate-400"><svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12"></path></svg></button></div>
            <div className="space-y-6 max-h-[70vh] overflow-y-auto pr-2 custom-scrollbar">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div><label className={labelClass}>Education Level</label><select className={inputClass} value={eduForm.educationLevel} onChange={e => setEduForm({...eduForm, educationLevel: e.target.value})}>{EDUCATION_LEVELS.map(l => <option key={l} value={l}>{l}</option>)}</select></div>
                <div><label className={labelClass}>Institution Name</label><input className={inputClass} placeholder="Addis Ababa University" value={eduForm.institution} onChange={e => setEduForm({...eduForm, institution: e.target.value})} /></div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div><label className={labelClass}>Institutional / Student ID</label><input className={inputClass} placeholder="e.g. AAU/1234/15" value={eduForm.idNumber} onChange={e => setEduForm({...eduForm, idNumber: e.target.value})} /></div>
                <div><label className={labelClass}>Field / Major</label><input className={inputClass} placeholder="Software Engineering" value={eduForm.field} onChange={e => setEduForm({...eduForm, field: e.target.value})} /></div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div><label className={labelClass}>Country of Study</label><select className={inputClass} value={eduForm.country} onChange={e => setEduForm({...eduForm, country: e.target.value})}>{COUNTRIES.map(c => <option key={c.code} value={c.name}>{c.flag} {c.name}</option>)}</select></div>
                <div><label className={labelClass}>Mode of Study</label><select className={inputClass} value={eduForm.modeOfStudy} onChange={e => setEduForm({...eduForm, modeOfStudy: e.target.value as any})}>{STUDY_MODES.map(m => <option key={m} value={m}>{m}</option>)}</select></div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
                <div className="md:col-span-4"><label className={labelClass}>Start Date</label><input type="date" className={inputClass} value={eduForm.startDate} onChange={e => setEduForm({...eduForm, startDate: e.target.value})} /></div>
                <div className="md:col-span-4"><label className={labelClass}>End Date</label><input type="date" className={`${inputClass} ${eduForm.isOngoing ? 'opacity-30 pointer-events-none' : ''}`} value={eduForm.endDate} onChange={e => setEduForm({...eduForm, endDate: e.target.value})} disabled={eduForm.isOngoing} /></div>
                <div className="md:col-span-4 pb-1"><button onClick={() => setEduForm({...eduForm, isOngoing: !eduForm.isOngoing, graduationStatus: !eduForm.isOngoing ? 'Ongoing' : 'Graduated'})} className={`w-full py-2.5 rounded-xl text-[8px] font-black uppercase tracking-widest border transition-all flex items-center justify-center space-x-2 ${eduForm.isOngoing ? 'bg-emerald-600 border-emerald-600 text-white' : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-white/5 text-slate-400'}`}><div className={`w-1.5 h-1.5 rounded-full ${eduForm.isOngoing ? 'bg-white' : 'bg-slate-400'} animate-pulse`}></div><span>{eduForm.isOngoing ? 'Currently Ongoing' : 'Set as Ongoing'}</span></button></div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div><label className={labelClass}>Graduation Status</label><div className="flex bg-slate-100 dark:bg-slate-950 p-1 rounded-xl border border-slate-200 dark:border-white/5">{GRADUATION_STATUSES.map(status => (<button key={status} onClick={() => setEduForm({...eduForm, graduationStatus: status as any, isOngoing: status === 'Ongoing'})} className={`flex-1 py-2 rounded-lg text-[8px] font-black uppercase tracking-widest transition-all ${eduForm.graduationStatus === status ? 'bg-white dark:bg-slate-800 text-emerald-600 shadow-sm' : 'text-slate-400'}`}>{status}</button>))}</div></div>
                <div><label className={labelClass}>GPA / Final Result</label><input className={inputClass} placeholder="e.g. 3.8 / 4.0" value={eduForm.gpa} onChange={e => setEduForm({...eduForm, gpa: e.target.value})} /></div>
              </div>
              <div className="p-6 bg-slate-50 dark:bg-slate-950 rounded-[2rem] border border-slate-100 dark:border-white/5"><label className={labelClass}>Degree / Certificate Snapshot</label><input type="file" ref={certInputRef} className="hidden" accept="image/*,application/pdf" onChange={handleCertUpload} /><button onClick={() => certInputRef.current?.click()} className="w-full aspect-[4/1.5] border-2 border-dashed border-slate-200 dark:border-white/10 rounded-2xl flex flex-col items-center justify-center text-slate-400 hover:border-emerald-500 transition-all">{eduForm.certificateFile ? <div className="text-[10px] font-black text-emerald-600 uppercase flex items-center gap-2"><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg>Snapshot Uploaded</div> : <><svg className="w-8 h-8 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"></path></svg><span className="text-[8px] font-black uppercase tracking-widest italic">Sync Document Payload</span></>}</button></div>
            </div>
            <div className="mt-10 flex justify-end items-center space-x-6"><button onClick={() => { setShowModal(null); setEditingEduId(null); }} className="text-[9px] font-black uppercase tracking-widest text-slate-400">Discard Entry</button><button onClick={handleAddEdu} className="px-10 py-3 bg-emerald-600 text-white rounded-[1.5rem] text-[10px] font-black uppercase tracking-[0.2em] shadow-xl shadow-emerald-600/20 hover:bg-emerald-500 transition-all">{editingEduId ? 'Update Registry' : 'Broadcast to Registry'}</button></div>
          </div>
        </div>
      )}

      {/* EMP MODAL */}
      {showModal === 'EMP' && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] w-full max-w-2xl shadow-2xl border border-white/10 p-6 md:p-10 relative overflow-hidden animate-in zoom-in-95 duration-300">
            <div className="absolute top-0 left-0 w-full h-1 bg-blue-600"></div>
            <div className="flex justify-between items-center mb-6"><h2 className="text-lg font-black text-slate-900 dark:text-white tracking-tighter uppercase italic">{editingEmpId ? 'Update Career Node' : 'Register Corporate Handshake'}</h2><button onClick={() => setShowModal(null)} className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-slate-400"><svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12"></path></svg></button></div>
            <div className="space-y-6 max-h-[70vh] overflow-y-auto pr-2 custom-scrollbar">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div><label className={labelClass}>Company Name</label><input className={inputClass} placeholder="e.g. Safaricom Ethiopia" value={empForm.company} onChange={e => setEmpForm({...empForm, company: e.target.value})} /></div>
                <div><label className={labelClass}>Role / Title</label><input className={inputClass} placeholder="e.g. Systems Architect" value={empForm.role} onChange={e => setEmpForm({...empForm, role: e.target.value})} /></div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div><label className={labelClass}>Employment Type</label><select className={inputClass} value={empForm.employmentType} onChange={e => setEmpForm({...empForm, employmentType: e.target.value as any})}>{EMPLOYMENT_TYPES.map(t => <option key={t} value={t}>{t}</option>)}</select></div>
                <div><label className={labelClass}>Industry</label><select className={inputClass} value={empForm.industry} onChange={e => setEmpForm({...empForm, industry: e.target.value})}>{INDUSTRIES.map(i => <option key={i} value={i}>{i}</option>)}</select></div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
                <div className="md:col-span-4"><label className={labelClass}>Start Date</label><input type="date" className={inputClass} value={empForm.startDate} onChange={e => setEduForm({...eduForm, startDate: e.target.value})} /></div>
                <div className="md:col-span-4"><label className={labelClass}>End Date</label><input type="date" className={`${inputClass} ${empForm.isCurrent ? 'opacity-30 pointer-events-none' : ''}`} value={empForm.endDate} onChange={e => setEmpForm({...empForm, endDate: e.target.value})} disabled={empForm.isCurrent} /></div>
                <div className="md:col-span-4 pb-1"><button onClick={() => setEmpForm({...empForm, isCurrent: !empForm.isCurrent, leavingReason: !empForm.isCurrent ? 'Still employed' : 'Resigned'})} className={`w-full py-2.5 rounded-xl text-[8px] font-black uppercase tracking-widest border transition-all flex items-center justify-center space-x-2 ${empForm.isCurrent ? 'bg-blue-600 border-blue-600 text-white' : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-white/5 text-slate-400'}`}><div className={`w-1.5 h-1.5 rounded-full ${empForm.isCurrent ? 'bg-white' : 'bg-slate-400'} animate-pulse`}></div><span>{empForm.isCurrent ? 'Current Active Node' : 'Set as Current'}</span></button></div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 <div><label className={labelClass}>Leaving Reason</label><select className={inputClass} value={empForm.leavingReason} onChange={e => setEmpForm({...empForm, leavingReason: e.target.value as any})}>{LEAVING_REASONS.map(r => <option key={r} value={r}>{r}</option>)}</select></div>
                 <div><label className={labelClass}>Seniority Level</label><select className={inputClass} value={empForm.level} onChange={e => setEmpForm({...empForm, level: e.target.value as any})}>{EMPLOYMENT_LEVELS.map(l => <option key={l} value={l}>{l}</option>)}</select></div>
              </div>
              <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-100 dark:border-white/5"><label className={labelClass}>Responsibilities Payload</label><textarea className={`${inputClass} min-h-[100px] py-3`} placeholder="Core deliverables..." value={empForm.responsibilities} onChange={e => setEmpForm({...empForm, responsibilities: e.target.value})} /></div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 <div><label className={labelClass}>Direct Reference (Name)</label><input className={inputClass} placeholder="Manager Full Name" value={empForm.referenceName} onChange={e => setEmpForm({...empForm, referenceName: e.target.value})} /></div>
                 <div><label className={labelClass}>Reference Contact Node</label><input className={inputClass} placeholder="Email / Phone" value={empForm.referenceContact} onChange={e => setEmpForm({...empForm, referenceContact: e.target.value})} /></div>
              </div>
              <div className="p-6 bg-slate-50 dark:bg-slate-950 rounded-[2rem] border border-slate-100 dark:border-white/5"><label className={labelClass}>Experience Proof / ID / Contract</label><input type="file" ref={empProofRef} className="hidden" accept="image/*,application/pdf" onChange={handleEmpProofUpload} /><button onClick={() => empProofRef.current?.click()} className="w-full aspect-[4/1.5] border-2 border-dashed border-slate-200 dark:border-white/10 rounded-2xl flex flex-col items-center justify-center text-slate-400 hover:border-blue-500 transition-all">{empForm.proofFile ? <div className="text-[10px] font-black text-blue-600 uppercase flex items-center gap-2"><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg>Proof Attached</div> : <><svg className="w-8 h-8 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg><span className="text-[8px] font-black uppercase tracking-widest italic">Commit Proof Shard</span></>}</button></div>
            </div>
            <div className="mt-10 flex justify-end items-center space-x-6"><button onClick={() => { setShowModal(null); setEditingEduId(null); }} className="text-[9px] font-black uppercase tracking-widest text-slate-400">Cancel</button><button onClick={handleAddEmp} className="px-10 py-3 bg-blue-600 text-white rounded-[1.5rem] text-[10px] font-black uppercase tracking-[0.2em] shadow-xl shadow-blue-600/20 hover:bg-blue-500 transition-all">{editingEmpId ? 'Update History' : 'Commit to Career Vault'}</button></div>
          </div>
        </div>
      )}

      {/* SKILL MODAL */}
      {showModal === 'SKILL' && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] w-full max-w-md shadow-2xl border border-white/10 p-10 animate-in zoom-in-95 duration-300">
            <h2 className="text-xl font-black dark:text-white uppercase italic tracking-tighter mb-8">Add Functional Shard</h2>
            <input className={inputClass} placeholder="Skill name..." value={skillInput} onChange={e => setSkillInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleAddSkill()} autoFocus />
            <div className="mt-10 flex justify-end gap-4"><button onClick={() => setShowModal(null)} className="px-6 py-2 text-[9px] font-black uppercase tracking-widest text-slate-400">Cancel</button><button onClick={handleAddSkill} className="px-10 py-3 bg-indigo-600 text-white rounded-[1.5rem] text-[10px] font-black uppercase tracking-[0.2em] shadow-lg shadow-indigo-600/20">Add Shard</button></div>
          </div>
        </div>
      )}

      {/* LANG MODAL */}
      {showModal === 'LANG' && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] w-full max-w-md shadow-2xl border border-white/10 p-10 animate-in zoom-in-95 duration-300">
            <h2 className="text-xl font-black dark:text-white uppercase italic tracking-tighter mb-8">{editingLangId ? 'Refine Shard' : 'Enroll Language'}</h2>
            <div className="space-y-6">
               <div><label className={labelClass}>Language Node</label><input className={inputClass} placeholder="e.g. Amharic, Oromo, English..." value={langForm.name} onChange={e => setLangForm({...langForm, name: e.target.value})} /></div>
               <div><label className={labelClass}>Proficiency Index</label><select className={inputClass} value={langForm.proficiency} onChange={e => setLangForm({...langForm, proficiency: e.target.value as any})}>{PROFICIENCY_LEVELS.map(p => <option key={p} value={p}>{p}</option>)}</select></div>
               <div className="flex items-center gap-4 p-4 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-white/5 rounded-2xl">
                  <div className="flex-grow"><p className="text-[10px] font-black dark:text-white uppercase tracking-tight">Set as Primary</p><p className="text-[8px] font-bold text-slate-400 uppercase mt-0.5">Core linguistic node</p></div>
                  <button onClick={() => setLangForm({...langForm, isPrimary: !langForm.isPrimary})} className={`w-12 h-6 rounded-full transition-all relative ${langForm.isPrimary ? 'bg-emerald-600' : 'bg-slate-200 dark:bg-slate-800'}`}><div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all shadow-md ${langForm.isPrimary ? 'left-7' : 'left-1'}`}></div></button>
               </div>
            </div>
            <div className="mt-10 flex justify-end gap-4"><button onClick={() => setShowModal(null)} className="px-6 py-2 text-[9px] font-black uppercase tracking-widest text-slate-400">Discard</button><button onClick={handleAddLang} className="px-10 py-3 bg-amber-500 text-white rounded-[1.5rem] text-[10px] font-black uppercase tracking-[0.2em] shadow-lg shadow-amber-500/20">{editingLangId ? 'Update' : 'Enroll'}</button></div>
          </div>
        </div>
      )}

      {/* SOCIAL MODAL */}
      {showModal === 'SOCIAL' && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] w-full max-w-md shadow-2xl border border-white/10 p-10 animate-in zoom-in-95 duration-300">
            <h2 className="text-xl font-black dark:text-white uppercase italic tracking-tighter mb-8">{editingSocialId ? 'Update Identity' : 'Bind Platform Node'}</h2>
            <div className="space-y-6">
               <div><label className={labelClass}>Platform</label><select className={inputClass} value={socialForm.platform} onChange={e => setSocialForm({...socialForm, platform: e.target.value as any})}><option value="LinkedIn">LinkedIn</option><option value="GitHub">GitHub</option><option value="Telegram">Telegram</option><option value="X">X (Twitter)</option><option value="Facebook">Facebook</option></select></div>
               <div><label className={labelClass}>Platform Handle</label><div className="relative"><span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">@</span><input className={`${inputClass} pl-8`} placeholder="username" value={socialForm.handle} onChange={e => setSocialForm({...socialForm, handle: e.target.value})} /></div></div>
            </div>
            <div className="mt-10 flex justify-end gap-4"><button onClick={() => setShowModal(null)} className="px-6 py-2 text-[9px] font-black uppercase tracking-widest text-slate-400">Cancel</button><button onClick={handleAddSocial} className="px-10 py-3 bg-cyan-600 text-white rounded-[1.5rem] text-[10px] font-black uppercase tracking-[0.2em] shadow-lg shadow-cyan-600/20">{editingSocialId ? 'Commit Changes' : 'Initialize Binding'}</button></div>
          </div>
        </div>
      )}

      <style>{`
        .perspective-1000 { perspective: 1000px; }
        .rotate-y-3 { transform: rotateY(3deg); }
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #10b981; border-radius: 20px; }
      `}</style>
    </div>
  );
};

export default UserDashboard;