
import React, { useState, useMemo } from 'react';
import { VerificationRecord, VerificationStatus, EmploymentEntry, UserProfile } from '../../types';
import StatusBadge from '../../components/StatusBadge';

interface EmploymentVerifierProps {
  verifications: VerificationRecord[];
  onProcess: (recordId: string, status: VerificationStatus, updatedDetails?: any) => void;
  users: UserProfile[];
}

const EmploymentVerifier: React.FC<EmploymentVerifierProps> = ({ verifications, onProcess, users }) => {
  const [selectedRecord, setSelectedRecord] = useState<VerificationRecord | null>(null);
  const [filter, setFilter] = useState<'ALL' | VerificationStatus>('ALL');
  
  // States for the Approval Audit Modal
  const [showApproveModal, setShowApproveModal] = useState(false);
  const [attendanceRating, setAttendanceRating] = useState(5);
  const [disciplinaryPoint, setDisciplinaryPoint] = useState('');
  const [disciplinaryRecords, setDisciplinaryRecords] = useState<string[]>([]);

  const filteredQueue = useMemo(() => {
    if (filter === 'ALL') return verifications;
    return verifications.filter(r => r.status === filter);
  }, [verifications, filter]);

  const stats = useMemo(() => ({
    pending: verifications.filter(r => r.status === VerificationStatus.PENDING).length,
    verified: verifications.filter(r => r.status === VerificationStatus.VERIFIED).length,
    rejected: verifications.filter(r => r.status === VerificationStatus.REJECTED).length,
  }), [verifications]);

  const handleStartApproval = () => {
    setAttendanceRating(5);
    setDisciplinaryRecords([]);
    setDisciplinaryPoint('');
    setShowApproveModal(true);
  };

  const commitApproval = () => {
    if (!selectedRecord) return;
    const currentDetails = selectedRecord.details as EmploymentEntry;
    const updatedDetails = {
      ...currentDetails,
      attendanceRating,
      disciplinaryRecords: disciplinaryRecords.length > 0 ? disciplinaryRecords : undefined,
      verificationStatus: VerificationStatus.VERIFIED
    };
    onProcess(selectedRecord.id, VerificationStatus.VERIFIED, updatedDetails);
    setSelectedRecord(null);
    setShowApproveModal(false);
  };

  const handleReject = () => {
    if (!selectedRecord) return;
    onProcess(selectedRecord.id, VerificationStatus.REJECTED);
    setSelectedRecord(null);
  };

  const updateStatus = (id: string, newStatus: VerificationStatus) => {
    if (newStatus === VerificationStatus.PENDING) {
      onProcess(id, newStatus);
      setSelectedRecord(null);
    }
  };

  const addDisciplinaryPoint = () => {
    if (disciplinaryPoint.trim()) {
      setDisciplinaryRecords([...disciplinaryRecords, disciplinaryPoint.trim()]);
      setDisciplinaryPoint('');
    }
  };

  const empDetails = selectedRecord?.details as EmploymentEntry | undefined;
  const targetUser = useMemo(() => {
    if (!selectedRecord) return null;
    return users.find(u => u.id === selectedRecord.userId);
  }, [selectedRecord, users]);

  const downloadFile = (base64Data: string, fileName: string) => {
    const link = document.createElement('a');
    link.href = base64Data;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const isPdf = (data?: string) => data?.startsWith('data:application/pdf');

  const labelClass = "text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1";
  const valueClass = "text-xs font-bold dark:text-white uppercase truncate";

  return (
    <div className="space-y-8 animate-in fade-in duration-700 max-w-[1600px] mx-auto">
      {/* Verifier Dashboard Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-6 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
             <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-blue-600/20">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg>
             </div>
             <div>
                <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tighter uppercase italic leading-none">Employment Verifier</h1>
                <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest mt-1">Ministry of Labor & Skills • Professional Trust Node</p>
             </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 w-full lg:w-auto">
          <div className="bg-white dark:bg-slate-900 px-6 py-4 rounded-[1.5rem] border border-slate-100 dark:border-white/5 shadow-sm text-center">
             <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">Queue Size</p>
             <p className="text-2xl font-black text-slate-900 dark:text-white leading-none">{stats.pending}</p>
          </div>
          <div className="bg-white dark:bg-slate-900 px-6 py-4 rounded-[1.5rem] border border-slate-100 dark:border-white/5 shadow-sm text-center">
             <p className="text-[8px] font-black text-emerald-500 uppercase tracking-widest mb-1">Authenticated</p>
             <p className="text-2xl font-black text-emerald-600 leading-none">{stats.verified}</p>
          </div>
          <div className="bg-white dark:bg-slate-900 px-6 py-4 rounded-[1.5rem] border border-slate-100 dark:border-white/5 shadow-sm text-center">
             <p className="text-[8px] font-black text-red-500 uppercase tracking-widest mb-1">Flagged</p>
             <p className="text-2xl font-black text-red-600 leading-none">{stats.rejected}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
        {/* Work Queue */}
        <div className="xl:col-span-5 space-y-6">
          <div className="flex items-center justify-between px-2">
            <div className="flex bg-slate-200/50 dark:bg-slate-800/50 p-1 rounded-xl w-auto">
              {(['ALL', VerificationStatus.PENDING, VerificationStatus.VERIFIED, VerificationStatus.REJECTED] as const).map(f => (
                <button 
                  key={f} 
                  onClick={() => setFilter(f)}
                  className={`px-4 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${filter === f ? 'bg-white dark:bg-blue-600 text-blue-600 dark:text-white shadow-sm' : 'text-slate-500 hover:text-slate-900'}`}
                >
                  {f === 'ALL' ? 'Everything' : f.charAt(0) + f.slice(1).toLowerCase()}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-100 dark:border-white/5 shadow-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-950 text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest border-b border-slate-100 dark:border-white/5">
                    <th className="px-8 py-5">Applicant Node</th>
                    <th className="px-8 py-5">Corporate Payload</th>
                    <th className="px-8 py-5 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 dark:divide-white/5">
                  {filteredQueue.map(record => (
                    <tr 
                      key={record.id} 
                      onClick={() => setSelectedRecord(record)}
                      className={`group cursor-pointer transition-colors ${selectedRecord?.id === record.id ? 'bg-blue-50/50 dark:bg-blue-500/5' : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'}`}
                    >
                      <td className="px-8 py-5">
                        <div className="flex items-center space-x-4">
                          <div className="w-11 h-11 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-black text-slate-900 dark:text-white group-hover:bg-blue-600 group-hover:text-white transition-all text-sm italic overflow-hidden">
                            {users.find(u => u.id === record.userId)?.profilePicture ? (
                              <img src={users.find(u => u.id === record.userId)?.profilePicture} className="w-full h-full object-cover" alt="Avatar" />
                            ) : record.userName.charAt(0)}
                          </div>
                          <div>
                            <div className="text-xs font-black dark:text-white uppercase tracking-tight">{record.userName}</div>
                            <div className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">SENT: {record.submittedAt}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-8 py-5">
                        <div className="text-xs font-black dark:text-white uppercase tracking-tight italic">{record.title}</div>
                        <div className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">{record.description}</div>
                      </td>
                      <td className="px-8 py-5 text-right">
                        <StatusBadge status={record.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {filteredQueue.length === 0 && (
               <div className="py-24 text-center opacity-30">
                  <p className="text-[10px] font-black uppercase tracking-[0.3em] italic">No Records found</p>
               </div>
            )}
          </div>
        </div>

        {/* Deep Inspection Panel */}
        <div className="xl:col-span-7 sticky top-24">
          {selectedRecord && empDetails && targetUser ? (
            <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-100 dark:border-white/5 shadow-2xl p-8 space-y-8 animate-in slide-in-from-right-4 duration-500 overflow-hidden relative max-h-[85vh] overflow-y-auto custom-scrollbar">
              <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 blur-3xl -z-10"></div>
              
              {/* Applicant Biometric Hub */}
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 pb-6 border-b border-slate-100 dark:border-white/5">
                <div className="relative group shrink-0">
                  <div className="w-24 h-24 rounded-3xl bg-slate-100 dark:bg-slate-800 p-0.5 shadow-md overflow-hidden flex items-center justify-center border border-slate-200 dark:border-white/10">
                    {targetUser.profilePicture ? (
                      <img src={targetUser.profilePicture} className="w-full h-full object-cover" alt="Identity" />
                    ) : (
                      <span className="text-2xl font-black text-slate-400">{targetUser.fullNameEnglish.charAt(0)}</span>
                    )}
                  </div>
                  {targetUser.profilePicture && (
                    <button 
                      onClick={() => downloadFile(targetUser.profilePicture!, `Biometric_${targetUser.id}.png`)}
                      className="absolute -bottom-2 -right-2 w-8 h-8 bg-blue-600 text-white rounded-xl flex items-center justify-center shadow-lg hover:scale-110 transition-transform"
                      title="Download Profile Snapshot"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
                    </button>
                  )}
                </div>
                <div className="flex-grow text-center sm:text-left min-w-0">
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mb-1">
                    <span className="text-[9px] font-black text-blue-500 bg-blue-500/10 px-2 py-0.5 rounded uppercase tracking-widest border border-blue-500/20">Fayda Citizen Node</span>
                    <span className="text-[9px] font-mono text-slate-400 uppercase tracking-tighter">{targetUser.finCode}</span>
                  </div>
                  <h3 className="text-2xl font-black dark:text-white uppercase tracking-tighter italic">{targetUser.fullNameEnglish}</h3>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6">
                    <div><p className={labelClass}>Nationality</p><p className={valueClass}>{targetUser.nationality}</p></div>
                    <div><p className={labelClass}>Jurisdiction</p><p className={valueClass}>{targetUser.region}</p></div>
                    <div><p className={labelClass}>Mobile Node</p><p className={valueClass}>{targetUser.phoneNumber}</p></div>
                    <div><p className={labelClass}>Auth Level</p><p className={valueClass}>L4 Verified</p></div>
                  </div>
                </div>
              </div>

              {/* Corporate Node Details */}
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h4 className="text-[10px] font-black text-slate-900 dark:text-white uppercase tracking-widest italic">Corporate Identity Hub</h4>
                  <StatusBadge status={selectedRecord.status} />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                   <div className="p-4 bg-slate-50 dark:bg-slate-950/60 rounded-2xl border border-slate-100 dark:border-white/5">
                      <p className={labelClass}>Organization</p>
                      <p className={valueClass}>{empDetails.company}</p>
                   </div>
                   <div className="p-4 bg-slate-50 dark:bg-slate-950/60 rounded-2xl border border-slate-100 dark:border-white/5">
                      <p className={labelClass}>Functional Role</p>
                      <p className={valueClass}>{empDetails.role}</p>
                   </div>
                   <div className="p-4 bg-slate-50 dark:bg-slate-950/60 rounded-2xl border border-slate-100 dark:border-white/5">
                      <p className={labelClass}>Engagement Type</p>
                      <p className={valueClass}>{empDetails.employmentType}</p>
                   </div>
                   <div className="p-4 bg-slate-50 dark:bg-slate-950/60 rounded-2xl border border-slate-100 dark:border-white/5">
                      <p className={labelClass}>Sector Hub</p>
                      <p className={valueClass}>{empDetails.industry}</p>
                   </div>
                   <div className="p-4 bg-slate-50 dark:bg-slate-950/60 rounded-2xl border border-slate-100 dark:border-white/5">
                      <p className={labelClass}>Duration Node</p>
                      <p className={valueClass}>{empDetails.startDate} — {empDetails.isCurrent ? 'ACTIVE' : empDetails.endDate}</p>
                   </div>
                   <div className="p-4 bg-slate-50 dark:bg-slate-950/60 rounded-2xl border border-slate-100 dark:border-white/5">
                      <p className={labelClass}>Exit Reason Payload</p>
                      <p className={valueClass}>{empDetails.leavingReason}</p>
                   </div>
                   <div className="md:col-span-2 p-4 bg-slate-50 dark:bg-slate-950/60 rounded-2xl border border-slate-100 dark:border-white/5">
                      <p className={labelClass}>Core Deliverables & Responsibilities</p>
                      <p className="text-xs font-bold dark:text-slate-300 leading-relaxed mt-1">{empDetails.responsibilities || 'No descriptive payload provided.'}</p>
                   </div>
                </div>
              </div>

              {/* Contact Hub Section */}
              <div className="space-y-4">
                 <h4 className="text-[10px] font-black text-slate-900 dark:text-white uppercase tracking-widest italic">Verification Contact Hub</h4>
                 <div className="p-5 bg-blue-500/5 rounded-2xl border border-blue-500/10 flex items-start gap-4">
                    <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white shrink-0 shadow-lg">
                       <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"></path></svg>
                    </div>
                    <div className="min-w-0 flex-grow">
                       <p className={labelClass}>Employer Registry Contact</p>
                       <p className="text-xs font-bold dark:text-white leading-relaxed italic break-words">
                          {empDetails.contactInfo || 'Contact data not provided by applicant. Direct lookup required.'}
                       </p>
                       {empDetails.contactInfo && (
                         <div className="mt-3 flex gap-2">
                            <button className="px-3 py-1 bg-white dark:bg-slate-800 text-[8px] font-black uppercase tracking-widest rounded-lg border border-slate-100 dark:border-white/5 hover:bg-blue-600 hover:text-white transition-all">Copy Registry Data</button>
                            <button className="px-3 py-1 bg-white dark:bg-slate-800 text-[8px] font-black uppercase tracking-widest rounded-lg border border-slate-100 dark:border-white/5 hover:bg-blue-600 hover:text-white transition-all">Open Channel</button>
                         </div>
                       )}
                    </div>
                 </div>
              </div>

              {/* Documentary Proof Architecture */}
              <div className="space-y-4">
                 <div className="flex items-center justify-between">
                    <h4 className={labelClass}>Corporate Documentary Signature</h4>
                    {empDetails.proofFile && (
                      <button 
                        onClick={() => downloadFile(empDetails.proofFile!, `EmploymentProof_${targetUser.id}.pdf`)}
                        className="px-3 py-1 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-lg text-[8px] font-black uppercase tracking-widest hover:bg-blue-600 hover:text-white transition-all shadow-sm"
                      >
                        Download Full Payload
                      </button>
                    )}
                 </div>

                 {empDetails.proofFile ? (
                   <div className="relative group overflow-hidden rounded-[2.5rem] border-2 border-slate-100 dark:border-white/5 bg-slate-950 h-80 flex items-center justify-center">
                      {isPdf(empDetails.proofFile) ? (
                        <embed src={empDetails.proofFile} type="application/pdf" className="w-full h-full rounded-[2.5rem]" />
                      ) : (
                        <img src={empDetails.proofFile} alt="Proof" className="max-w-full max-h-full object-contain opacity-90 group-hover:scale-105 transition-transform duration-700" />
                      )}
                      <div className="absolute top-4 right-4 bg-slate-900/80 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/10 flex items-center gap-2 pointer-events-none">
                         <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-pulse"></div>
                         <span className="text-[8px] font-black text-white uppercase tracking-widest">{isPdf(empDetails.proofFile) ? 'PDF Encapsulation' : 'Image Matrix'}</span>
                      </div>
                   </div>
                 ) : (
                   <div className="h-48 bg-slate-100 dark:bg-slate-950 rounded-[2.5rem] border-2 border-dashed border-slate-200 dark:border-white/5 flex flex-col items-center justify-center text-slate-400">
                      <svg className="w-10 h-10 mb-2 opacity-20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
                      <p className="text-[9px] font-black uppercase tracking-widest opacity-40 italic">No Documentary Signature found</p>
                   </div>
                 )}
              </div>

              {/* Execution Controls */}
              {selectedRecord.status === VerificationStatus.PENDING ? (
                <div className="grid grid-cols-2 gap-4 pt-4">
                  <button 
                    onClick={handleStartApproval}
                    className="flex flex-col items-center justify-center p-6 bg-blue-600 hover:bg-blue-500 text-white rounded-[2rem] shadow-xl shadow-blue-600/20 transition-all hover:-translate-y-1 active:scale-95 group"
                  >
                    <svg className="w-7 h-7 mb-2 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg>
                    <span className="text-[10px] font-black uppercase tracking-[0.2em]">Verify Engagement</span>
                  </button>
                  <button 
                    onClick={handleReject}
                    className="flex flex-col items-center justify-center p-6 bg-slate-50 dark:bg-slate-800 hover:bg-red-500/10 text-slate-400 hover:text-red-500 rounded-[2rem] border border-slate-100 dark:border-white/5 transition-all hover:-translate-y-1 active:scale-95 group"
                  >
                    <svg className="w-7 h-7 mb-2 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12"></path></svg>
                    <span className="text-[10px] font-black uppercase tracking-[0.2em]">Flag Anomaly</span>
                  </button>
                </div>
              ) : (
                <div className="p-8 bg-slate-50 dark:bg-slate-950 rounded-[2.5rem] border border-slate-100 dark:border-white/5 flex flex-col items-center justify-center text-center">
                   <div className="w-12 h-12 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 flex items-center justify-center mb-4">
                      {selectedRecord.status === VerificationStatus.VERIFIED ? 
                         <svg className="w-6 h-6 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg> :
                         <svg className="w-6 h-6 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12"></path></svg>
                      }
                   </div>
                   <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-6 italic">Audit Result Committed to Federal Chain</p>
                   <button onClick={() => updateStatus(selectedRecord.id, VerificationStatus.PENDING)} className="px-8 py-2.5 bg-slate-200 dark:bg-slate-800 text-slate-500 text-[8px] font-black uppercase tracking-[0.2em] rounded-xl hover:bg-slate-300 transition-all">Revoke Decision</button>
                </div>
              )}
            </div>
          ) : (
            <div className="h-[600px] bg-slate-50 dark:bg-slate-900/40 rounded-[3rem] border-2 border-dashed border-slate-200 dark:border-white/5 flex flex-col items-center justify-center text-center px-10 opacity-40">
               <div className="w-20 h-20 bg-slate-200 dark:bg-slate-800 rounded-[2rem] flex items-center justify-center mb-8">
                 <svg className="w-10 h-10 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 21h4m1.5-12.5a5.5 5.5 0 11-11 0 5.5 5.5 0 0111 0zM12 21V12"></path></svg>
               </div>
               <h3 className="text-base font-black dark:text-white uppercase tracking-[0.2em] mb-3 italic">Deep Packet Inspection</h3>
               <p className="text-[11px] font-bold text-slate-500 leading-relaxed uppercase max-w-xs">Select a corporate handshake from the queue to initiate identity audit and background synchronization.</p>
            </div>
          )}
        </div>
      </div>

      {/* Verification Details Modal (Commit Verification) */}
      {showApproveModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-300">
           <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] w-full max-w-lg shadow-2xl border border-white/10 p-10 animate-in zoom-in-95 duration-300 relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1.5 bg-blue-600"></div>
              <div className="mb-8">
                  <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tighter uppercase italic leading-none">Commit Audit Payload</h2>
                  <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-2">Append professional trust telemetry to the citizen node.</p>
              </div>

              <div className="space-y-8">
                  {/* Attendance Rating */}
                  <div>
                    <div className="flex justify-between items-center mb-4">
                       <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Attendance Reliability</label>
                       <span className="px-3 py-1 bg-blue-500 text-white rounded-lg text-xs font-black italic">{attendanceRating}/5</span>
                    </div>
                    <div className="flex gap-2">
                       {[1, 2, 3, 4, 5].map(star => (
                         <button 
                           key={star} 
                           onClick={() => setAttendanceRating(star)}
                           className={`flex-1 h-12 rounded-xl border-2 transition-all flex items-center justify-center ${attendanceRating >= star ? 'bg-blue-600 border-blue-600 text-white shadow-lg' : 'bg-slate-50 dark:bg-slate-950 border-slate-100 dark:border-white/5 text-slate-400'}`}
                         >
                           <svg className="w-5 h-5" fill={attendanceRating >= star ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.921-.755 1.688-1.54 1.118l-3.976-2.888a1 1 0 00-1.175 0l-3.976 2.888c-.784.57-1.838-.197-1.539-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.382-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"></path></svg>
                         </button>
                       ))}
                    </div>
                  </div>

                  {/* Disciplinary Points */}
                  <div>
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-4 block">Disciplinary History (Optional)</label>
                    <div className="flex gap-2 mb-4">
                       <input 
                         type="text" 
                         className="flex-grow bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-white/5 rounded-xl px-4 py-3 text-xs font-bold dark:text-white outline-none focus:ring-2 focus:ring-blue-600 transition-all"
                         placeholder="Add record point..."
                         value={disciplinaryPoint}
                         onChange={(e) => setDisciplinaryPoint(e.target.value)}
                         onKeyDown={(e) => e.key === 'Enter' && addDisciplinaryPoint()}
                       />
                       <button 
                         onClick={addDisciplinaryPoint}
                         className="px-4 bg-slate-900 text-white rounded-xl hover:bg-blue-600 transition-colors"
                       >
                         <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4"></path></svg>
                       </button>
                    </div>
                    <div className="space-y-2 max-h-32 overflow-y-auto pr-2 custom-scrollbar">
                       {disciplinaryRecords.map((rec, i) => (
                         <div key={i} className="flex items-center justify-between p-3 bg-red-50 dark:bg-red-950/20 border border-red-100 dark:border-red-900/50 rounded-xl">
                            <span className="text-[10px] font-bold text-red-600 dark:text-red-400 uppercase tracking-tight">{rec}</span>
                            <button onClick={() => setDisciplinaryRecords(disciplinaryRecords.filter((_, idx) => idx !== i))} className="text-red-300 hover:text-red-600"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12"></path></svg></button>
                         </div>
                       ))}
                       {disciplinaryRecords.length === 0 && <p className="text-center text-[9px] font-black text-slate-400 uppercase tracking-widest py-4 italic">No anomalies logged.</p>}
                    </div>
                  </div>
              </div>

              <div className="mt-12 flex gap-4">
                  <button onClick={() => setShowApproveModal(false)} className="flex-1 py-4 text-[10px] font-black uppercase tracking-widest text-slate-400 border border-slate-100 dark:border-white/5 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-all">Abort Audit</button>
                  <button onClick={commitApproval} className="flex-1 py-4 bg-blue-600 text-white text-[10px] font-black uppercase tracking-[0.2em] rounded-2xl shadow-xl shadow-blue-600/30 hover:bg-blue-500 transition-all">Broadcast Commit</button>
              </div>
           </div>
        </div>
      )}

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #2563eb; border-radius: 20px; }
      `}</style>
    </div>
  );
};

export default EmploymentVerifier;
