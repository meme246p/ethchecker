
import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Landing from './pages/Landing';
import Signup from './pages/Auth/Signup';
import Login from './pages/Auth/Login';
import ProfileSetup from './pages/Auth/ProfileSetup';
import UserDashboard from './pages/Dashboard/UserDashboard';
import EducationVerifier from './pages/Dashboard/EducationVerifier';
import EmploymentVerifier from './pages/Dashboard/EmploymentVerifier';
import SecurityVerifier from './pages/Dashboard/SecurityVerifier';
import FinancialVerifier from './pages/Dashboard/FinancialVerifier';
import AdminDashboard from './pages/Dashboard/AdminDashboard';
import GlobalUserLookup from './pages/Dashboard/GlobalUserLookup';
import { UserRole, UserProfile, VerificationStatus, VerificationRecord, HiringDataRequest, DataRequestMessage } from './types';
import { calculateCredibility } from './lib/credibilityEngine';
import { calculateHiringRisk } from './lib/hiringRiskEngine';
import { hashPassword, verifyPassword } from './lib/security';

export interface SystemLog {
  id: string;
  msg: string;
  time: string;
  timestamp: number;
  icon: string;
  color: 'blue' | 'emerald' | 'red' | 'slate' | 'amber';
}

const STORAGE_KEYS = {
  USERS: 'ETH_CHECKER_DB_USERS',
  VERIFICATIONS: 'ETH_CHECKER_DB_VERIFICATIONS',
  HIRING_REQUESTS: 'ETH_CHECKER_DB_HIRING_REQUESTS'
};

const INITIAL_USERS: UserProfile[] = [
  {
    id: 'usr-admin',
    username: 'admin',
    passwordHash: hashPassword('pass'),
    email: 'admin@fayda.et',
    role: UserRole.ADMIN,
    fullNameEnglish: 'Network Administrator',
    fullNameAmharic: 'የኔትወርክ አስተዳዳሪ',
    dateOfBirthGregorian: '1985-01-01',
    dateOfBirthEthiopian: '23/04/1977',
    gender: 'Male',
    idExpiryDate: '2099-12-31',
    fanCode: 'FAN-ADMIN-001',
    finCode: 'FIN-ADMIN-001',
    snCode: 'SN-ADMIN-001',
    zone: 'Arada',
    region: 'Addis Ababa',
    phoneNumber: '+251 000 000000',
    nationality: 'Ethiopia',
    businessEmail: 'root@fayda.et',
    education: [],
    employment: [],
    languages: [],
    socialMedia: [],
    skills: ['System Architecture', 'Governance'],
    bio: 'Federal Network Administrator supervising the National Trust Architecture.',
    privacySettings: { showProfilePicture: true, showBio: true, showBusinessEmail: true }
  },
  {
    id: 'usr-user',
    username: 'user',
    passwordHash: hashPassword('pass'),
    email: 'abebe.demo@fayda.et',
    role: UserRole.INDIVIDUAL,
    fullNameEnglish: 'Abebe Balcha',
    fullNameAmharic: 'አበበ ባልቻ',
    dateOfBirthGregorian: '1992-05-12',
    dateOfBirthEthiopian: '04/09/1984',
    gender: 'Male',
    idExpiryDate: '2029-10-20',
    fanCode: 'FAN-77665544',
    finCode: 'FIN-889022',
    snCode: 'SN-009911',
    zone: 'Bole',
    region: 'Addis Ababa',
    phoneNumber: '+251 911 223344',
    nationality: 'Ethiopia',
    businessEmail: 'abebe.work@fayda.et', 
    education: [],
    employment: [],
    languages: [],
    socialMedia: [],
    skills: ['Data Analysis', 'Project Management'],
    bio: 'Senior Data Scientist interested in economic modeling.',
    privacySettings: { showProfilePicture: true, showBio: true, showBusinessEmail: true }
  },
  {
    id: 'usr-edu',
    username: 'edu',
    passwordHash: hashPassword('pass'),
    email: 'verifier.edu@moe.gov.et',
    role: UserRole.VERIFIER_EDUCATION,
    fullNameEnglish: 'Education Verifier',
    fullNameAmharic: 'የትምህርት አረጋጋጭ',
    dateOfBirthGregorian: '1980-01-01',
    dateOfBirthEthiopian: '23/04/1972',
    gender: 'Female',
    idExpiryDate: '2030-01-01',
    fanCode: 'FAN-EDU-001',
    finCode: 'FIN-EDU-001',
    snCode: 'SN-EDU-001',
    zone: 'Arada',
    region: 'Addis Ababa',
    phoneNumber: '+251 111 000000',
    nationality: 'Ethiopia',
    businessEmail: 'official.verify@moe.gov.et',
    education: [],
    employment: [],
    languages: [],
    socialMedia: [],
    skills: ['Audit', 'Compliance'],
    bio: 'Certified Educational Auditor for the Federal Republic.',
    privacySettings: { showProfilePicture: true, showBio: true, showBusinessEmail: true }
  },
  {
    id: 'usr-job',
    username: 'job',
    passwordHash: hashPassword('pass'),
    email: 'verifier.job@mols.gov.et',
    role: UserRole.VERIFIER_EMPLOYMENT,
    fullNameEnglish: 'Employment Verifier',
    fullNameAmharic: 'የስራ ስምሪት አረጋጋጭ',
    dateOfBirthGregorian: '1982-06-15',
    dateOfBirthEthiopian: '08/10/1974',
    gender: 'Male',
    idExpiryDate: '2031-01-01',
    fanCode: 'FAN-JOB-001',
    finCode: 'FIN-JOB-001',
    snCode: 'SN-JOB-001',
    zone: 'Kirkos',
    region: 'Addis Ababa',
    phoneNumber: '+251 222 000000',
    nationality: 'Ethiopia',
    businessEmail: 'verify@mols.gov.et',
    education: [],
    employment: [],
    languages: [],
    socialMedia: [],
    skills: ['HR Policy', 'Labor Law'],
    bio: 'Federal Employment Auditor specialized in industrial relations.',
    privacySettings: { showProfilePicture: true, showBio: true, showBusinessEmail: true }
  },
  {
    id: 'usr-sec',
    username: 'sec',
    passwordHash: hashPassword('pass'),
    email: 'verifier.sec@police.gov.et',
    role: UserRole.VERIFIER_SECURITY,
    fullNameEnglish: 'Security Verifier',
    fullNameAmharic: 'የደህንነት አረጋጋጭ',
    dateOfBirthGregorian: '1978-03-22',
    dateOfBirthEthiopian: '14/07/1970',
    gender: 'Male',
    idExpiryDate: '2032-01-01',
    fanCode: 'FAN-SEC-001',
    finCode: 'FIN-SEC-001',
    snCode: 'SN-SEC-001',
    zone: 'Lideta',
    region: 'Addis Ababa',
    phoneNumber: '+251 333 000000',
    nationality: 'Ethiopia',
    businessEmail: 'clearance@police.gov.et',
    education: [],
    employment: [],
    languages: [],
    socialMedia: [],
    skills: ['Criminology', 'Intelligence'],
    bio: 'National Security Registry Liaison for background verification.',
    privacySettings: { showProfilePicture: true, showBio: true, showBusinessEmail: true }
  },
  {
    id: 'usr-mon',
    username: 'mon',
    passwordHash: hashPassword('pass'),
    email: 'verifier.mon@nbe.gov.et',
    role: UserRole.VERIFIER_FINANCIAL,
    fullNameEnglish: 'Financial Verifier',
    fullNameAmharic: 'የፋይናንስ አረጋጋጭ',
    dateOfBirthGregorian: '1988-11-30',
    dateOfBirthEthiopian: '21/03/1981',
    gender: 'Female',
    idExpiryDate: '2033-01-01',
    fanCode: 'FAN-MON-001',
    finCode: 'FIN-MON-001',
    snCode: 'SN-MON-001',
    zone: 'Arada',
    region: 'Addis Ababa',
    phoneNumber: '+251 444 000000',
    nationality: 'Ethiopia',
    businessEmail: 'risk.audit@nbe.gov.et',
    education: [],
    employment: [],
    languages: [],
    socialMedia: [],
    skills: ['Risk Management', 'Finance'],
    bio: 'Central Bank Risk Analyst for the National Trust Layer.',
    privacySettings: { showProfilePicture: true, showBio: true, showBusinessEmail: true }
  }
];

const App: React.FC = () => {
  const [registeredUsers, setRegisteredUsers] = useState<UserProfile[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.USERS);
    // Merge INITIAL_USERS into existing storage to ensure requested accounts always exist
    const parsedSaved = saved ? JSON.parse(saved) : [];
    const merged = [...INITIAL_USERS];
    
    // Add saved users that aren't in the initial seed list
    parsedSaved.forEach((savedUser: UserProfile) => {
      if (!merged.find(u => u.id === savedUser.id || u.username === savedUser.username)) {
        merged.push(savedUser);
      }
    });
    return merged;
  });

  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  
  const [allVerifications, setAllVerifications] = useState<VerificationRecord[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.VERIFICATIONS);
    return saved ? JSON.parse(saved) : [];
  });

  const [hiringRequests, setHiringRequests] = useState<HiringDataRequest[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.HIRING_REQUESTS);
    return saved ? JSON.parse(saved) : [];
  });

  const [systemLogs, setSystemLogs] = useState<SystemLog[]>([
    { id: '1', msg: 'System: Shard persistence active', time: 'Just now', timestamp: Date.now(), icon: 'DB', color: 'emerald' },
    { id: '2', msg: 'Network: Federal bridge stable', time: '1m ago', timestamp: Date.now() - 60000, icon: 'NET', color: 'emerald' }
  ]);

  // Persist to "Database" (localStorage) whenever states change
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(registeredUsers));
  }, [registeredUsers]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.VERIFICATIONS, JSON.stringify(allVerifications));
  }, [allVerifications]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.HIRING_REQUESTS, JSON.stringify(hiringRequests));
  }, [hiringRequests]);
  
  const addLog = (msg: string, icon: string, color: SystemLog['color']) => {
    const newLog: SystemLog = {
      id: Math.random().toString(36).substr(2, 9),
      msg,
      time: 'Just now',
      timestamp: Date.now(),
      icon,
      color
    };
    setSystemLogs(prev => [newLog, ...prev].slice(0, 50));
  };

  const handleCreateHiringRequest = (targetUserId: string) => {
    if (!currentUser) return;
    const existing = hiringRequests.find(r => r.requesterId === currentUser.id && r.targetUserId === targetUserId && r.status === 'PENDING');
    if (existing) return;

    const newRequest: HiringDataRequest = {
      id: `REQ-${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
      requesterId: currentUser.id,
      requesterName: currentUser.fullNameEnglish,
      targetUserId,
      status: 'PENDING',
      requestedAt: new Date().toLocaleString(),
      approvedFields: [],
      messages: []
    };
    setHiringRequests(prev => [...prev, newRequest]);
    addLog(`Access Request: ${currentUser.fullNameEnglish} requested data node sharing`, 'AUTH', 'amber');
  };

  const handleProcessHiringRequest = (requestId: string, status: 'APPROVED' | 'REJECTED', fields: string[] = []) => {
    setHiringRequests(prev => prev.map(r => 
      r.id === requestId ? { ...r, status, approvedFields: fields } : r
    ));
    addLog(`Access Protocol: Request ${requestId} set to ${status}`, 'SYNC', status === 'APPROVED' ? 'emerald' : 'red');
  };

  const handleSendMessage = (requestId: string, text: string) => {
    if (!currentUser) return;
    const message: DataRequestMessage = {
      id: Date.now().toString(),
      senderId: currentUser.id,
      senderName: currentUser.fullNameEnglish,
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isRead: false
    };
    setHiringRequests(prev => prev.map(r => 
      r.id === requestId ? { ...r, messages: [...r.messages, message] } : r
    ));
  };

  const handleMarkAsRead = (requestId: string) => {
    if (!currentUser) return;
    setHiringRequests(prev => prev.map(r => {
      if (r.id === requestId) {
        return {
          ...r,
          messages: r.messages.map(m => 
            m.senderId !== currentUser.id ? { ...m, isRead: true } : m
          )
        };
      }
      return r;
    }));
  };

  const handleUpdateUser = (updatedUser: UserProfile) => {
    const credibilityResult = calculateCredibility(updatedUser);
    const finalCalculatedUser = calculateHiringRisk(credibilityResult);
    
    setRegisteredUsers(prev => prev.map(u => u.id === finalCalculatedUser.id ? finalCalculatedUser : u));
    if (currentUser?.id === finalCalculatedUser.id) {
      setCurrentUser(finalCalculatedUser);
    }
    addLog(`Identity sync: ${finalCalculatedUser.fullNameEnglish} data updated`, 'SYNC', 'emerald');
  };

  const handleAddVerification = (record: VerificationRecord) => {
    setAllVerifications(prev => [record, ...prev]);
    addLog(`New Verification: ${record.type} requested by ${record.userName}`, 'AUTH', 'blue');
  };

  const handleProcessVerification = (recordId: string, status: VerificationStatus, updatedDetails?: any) => {
    const record = allVerifications.find(r => r.id === recordId);
    if (!record) return;

    const updatedRecords = allVerifications.map(r => 
      r.id === recordId ? { ...r, status, details: updatedDetails || r.details } : r
    );
    setAllVerifications(updatedRecords);

    const targetUser = registeredUsers.find(u => u.id === record.userId);
    if (targetUser) {
      const updatedUser = { ...targetUser };
      
      if (record.type === 'EDUCATION') {
        updatedUser.education = targetUser.education.map(e => 
          e.id === record.details.id ? { ...e, ...(updatedDetails || {}), verificationStatus: status } : e
        );
      } else if (record.type === 'EMPLOYMENT') {
        updatedUser.employment = targetUser.employment.map(emp => 
          emp.id === record.details.id ? { ...emp, ...(updatedDetails || {}), verificationStatus: status } : emp
        );
      } else if (record.type === 'SOCIAL') {
        updatedUser.socialMedia = (targetUser.socialMedia || []).map(s => 
          s.id === record.details.id ? { ...s, ...(updatedDetails || {}), verificationStatus: status } : s
        );
      } else if (record.type === 'SECURITY') {
        updatedUser.criminalStatus = status === VerificationStatus.VERIFIED ? 'CLEARED' : 'FLAGGED';
        if (updatedDetails?.dangerRating !== undefined) {
           updatedUser.dangerRating = updatedDetails.dangerRating;
        }
      } else if (record.type === 'FINANCIAL') {
        if (status === VerificationStatus.VERIFIED) {
          updatedUser.financialRisk = updatedDetails?.riskLevel || 'LOW';
          const auditEntries = updatedDetails?.auditEntries || [];
          updatedUser.financialAudits = [...(targetUser.financialAudits || []), ...auditEntries];
        }
      }

      handleUpdateUser(updatedUser);
      addLog(`Audit Logged: ${record.type} for ${targetUser.fullNameEnglish} set to ${status}`, 'AUDIT', status === VerificationStatus.VERIFIED ? 'emerald' : 'red');
    }
  };

  const handleSignup = (userData: Partial<UserProfile>) => {
    const passwordRaw = (userData as any).password || 'pass';
    
    const newUser: UserProfile = {
      ...userData,
      id: 'usr-' + Math.floor(Math.random() * 1000000),
      passwordHash: hashPassword(passwordRaw),
      businessEmail: undefined,
      education: [],
      employment: [],
      languages: [],
      socialMedia: [],
      skills: [],
      privacySettings: { showProfilePicture: true, showBio: true, showBusinessEmail: true }
    } as UserProfile;
    
    const credibilityResult = calculateCredibility(newUser);
    const finalCalculatedUser = calculateHiringRisk(credibilityResult);
    setRegisteredUsers(prev => [...prev, finalCalculatedUser]);
    addLog(`New Enrollment: Citizen ${finalCalculatedUser.username} entered shard`, 'USER', 'blue');
  };

  const handleLogin = (username: string, passwordRaw: string, role: UserRole): { success: boolean, message?: string } => {
    const user = registeredUsers.find(u => u.username === username && u.role === role);
    
    if (!user) {
      addLog(`Security Alert: Failed login for non-existent ${role} handle: ${username}`, 'AUTH', 'amber');
      return { success: false, message: "Identity record not found for this role." };
    }

    // Verify Password against hash
    if (user.passwordHash && !verifyPassword(passwordRaw, user.passwordHash)) {
      addLog(`Security Alert: Invalid key attempt for ${username}`, 'AUTH', 'red');
      return { success: false, message: "Invalid Vault Key. Access Denied." };
    }

    setCurrentUser(user);
    addLog(`Login: ${user.fullNameEnglish} session initialized as ${role}`, 'AUTH', 'emerald');
    return { success: true };
  };

  const handleLogout = () => {
    if (currentUser) {
      addLog(`Logout: ${currentUser.fullNameEnglish} terminated session`, 'AUTH', 'slate');
    }
    setCurrentUser(null);
  };

  const handleSetupComplete = (businessEmail: string, bio?: string) => {
    if (currentUser) {
      const updatedUser = { ...currentUser, businessEmail, bio };
      handleUpdateUser(updatedUser);
    }
  };

  const renderDashboard = () => {
    if (!currentUser) return <Navigate to="/login" />;

    if (!currentUser.businessEmail || !currentUser.bio) {
      return <ProfileSetup user={currentUser} onComplete={handleSetupComplete} />;
    }

    switch (currentUser.role) {
      case UserRole.INDIVIDUAL:
        return (
          <UserDashboard 
            user={currentUser} 
            onUpdate={handleUpdateUser} 
            globalVerifications={allVerifications.filter(v => v.userId === currentUser.id)}
            onAddVerification={handleAddVerification}
            hiringRequests={hiringRequests}
            onProcessHiringRequest={handleProcessHiringRequest}
            onSendMessage={handleSendMessage}
            onMarkAsRead={handleMarkAsRead}
            allUsers={registeredUsers}
          />
        );
      case UserRole.VERIFIER_EDUCATION:
        return (
          <EducationVerifier 
            verifications={allVerifications.filter(v => v.type === 'EDUCATION')} 
            onProcess={handleProcessVerification}
            users={registeredUsers}
          />
        );
      case UserRole.VERIFIER_EMPLOYMENT:
        return (
          <EmploymentVerifier 
            verifications={allVerifications.filter(v => v.type === 'EMPLOYMENT')} 
            onProcess={handleProcessVerification}
            users={registeredUsers}
          />
        );
      case UserRole.VERIFIER_SECURITY:
        return (
          <SecurityVerifier 
             verifications={allVerifications.filter(v => v.type === 'SECURITY' || v.type === 'SOCIAL')}
             onProcess={handleProcessVerification}
             users={registeredUsers}
          />
        );
      case UserRole.VERIFIER_FINANCIAL:
        return (
          <FinancialVerifier 
            verifications={allVerifications.filter(v => v.type === 'FINANCIAL')}
            onProcess={handleProcessVerification}
            users={registeredUsers}
          />
        );
      case UserRole.ADMIN:
        return (
          <AdminDashboard 
            users={registeredUsers} 
            onUpdateUser={handleUpdateUser}
            onAddUser={(u) => setRegisteredUsers(prev => [...prev, u])}
            logs={systemLogs}
          />
        );
      default:
        return <Navigate to="/" />;
    }
  };

  return (
    <HashRouter>
      <Layout userRole={currentUser?.role} onLogout={handleLogout}>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/signup" element={<Signup onSignup={handleSignup} />} />
          <Route path="/login" element={<Login onLogin={handleLogin} />} />
          <Route path="/directory" element={
            <GlobalUserLookup 
              users={registeredUsers} 
              hiringRequests={hiringRequests}
              onRequestData={handleCreateHiringRequest}
              onMarkAsRead={handleMarkAsRead}
              currentUser={currentUser}
            />
          } />
          <Route path="/dashboard" element={renderDashboard()} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </Layout>
    </HashRouter>
  );
};

export default App;
