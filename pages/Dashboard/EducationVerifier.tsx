
import React, { useState, useMemo } from 'react';
import { VerificationRecord, VerificationStatus, EducationEntry, UserProfile } from '../../types';
import StatusBadge from '../../components/StatusBadge';

interface EducationVerifierProps {
  verifications: VerificationRecord[];
  onProcess: (recordId: string, status: VerificationStatus) => void;
  users: UserProfile[];
}

const EducationVerifier: React.FC<EducationVerifierProps> = ({ verifications, onProcess, users }) => {
  const [selectedRecord, setSelectedRecord] = useState<VerificationRecord | null>(null);
  const [filter, setFilter] = useState<'ALL' | VerificationStatus>('ALL');

  const filteredQueue = useMemo(() => {
    if (filter === 'ALL') return verifications;
    return verifications.filter(r => r.status === filter);
  }, [verifications, filter]);

  const stats = useMemo(() => ({
    pending: verifications.filter(r => r.status === VerificationStatus.PENDING).length,
    verified: verifications.filter(r => r.status === VerificationStatus.VERIFIED).length,
    rejected: verifications.filter(r => r.status === VerificationStatus.REJECTED).length,
  }), [verifications]);

  const updateStatus = (id: string, newStatus: VerificationStatus) => {
    onProcess(id, newStatus);
    setSelectedRecord(null);
  };

  const eduDetails = selectedRecord?.details as EducationEntry | undefined;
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
             <div className="w-12 h-12 bg-emerald-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-emerald-600/20">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 14l9-5-9-5-9 5 9 5z"></path></svg>
             </div>
             <div>
                <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tighter uppercase italic leading-none">Education Verifier</h1>
                <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest mt-1">Ministry of Education • National Registry Node</p>
             </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 w-full lg:w-auto">
          <div className="bg-white dark:bg-slate-900 px-6 py-4 rounded-[1.5rem] border border-slate-100 dark:border-white/5 shadow-sm text-center">
             <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">Pending Audit</p>
             <p className="text-2xl font-black text-slate-900 dark:text-white leading-none">{stats.pending}</p>
          </div>
          <div className="bg-white dark:bg-slate-900 px-6 py-4 rounded-[1.5rem] border border-slate-100 dark:border-white/5 shadow-sm text-center">
             <p className="text-[8px] font-black text-emerald-500 uppercase tracking-widest mb-1">Approved</p>
             <p className="text-2xl font-black text-emerald-600 leading-none">{stats.verified}</p>
          </div>
          <div className="bg-white dark:bg-slate-900 px-6 py-4 rounded-[1.5rem] border border-slate-100 dark:border-white/5 shadow-sm text-center">
             <p className="text-[8px] font-black text-red-500 uppercase tracking-widest mb-1">Flagged</p>
             <p className="text-2xl font-black text-red-600 leading-none">{stats.rejected}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
        {/* Main Worklist */}
        <div className="xl:col-span-6 space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex bg-slate-200/50 dark:bg-slate-800/50 p-1 rounded-xl w-auto">
              {(['ALL', VerificationStatus.PENDING, VerificationStatus.VERIFIED, VerificationStatus.REJECTED] as const).map(f => (
                <button 
                  key={f} 
                  onClick={() => setFilter(f)}
                  className={`px-4 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${filter === f ? 'bg-white dark:bg-emerald-600 text-emerald-600 dark:text-white shadow-sm' : 'text-slate-500 hover:text-slate-900'}`}
                >
                  {f === 'ALL' ? 'Queue' : f.charAt(0) + f.slice(1).toLowerCase()}
                </button>
              ))}
            </div>
            <div className="text-[9px] font-bold text-slate-400 uppercase tracking-widest italic">Live Delta Sync Active</div>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-100 dark:border-white/5 shadow-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-950 text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest border-b border-slate-100 dark:border-white/5">
                    <th className="px-8 py-5">Citizen</th>
                    <th className="px-8 py-5">Degree Node</th>
                    <th className="px-8 py-5 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 dark:divide-white/5">
                  {filteredQueue.map(record => (
                    <tr 
                      key={record.id} 
                      onClick={() => setSelectedRecord(record)}
                      className={`group cursor-pointer transition-colors ${selectedRecord?.id === record.id ? 'bg-emerald-50/50 dark:bg-emerald-500/5' : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'}`}
                    >
                      <td className="px-8 py-5">
                        <div className="flex items-center space-x-4">
                          <div className="w-11 h-11 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-black text-slate-900 dark:text-white group-hover:bg-emerald-600 group-hover:text-white transition-all text-sm italic overflow-hidden">
                            {targetUser?.profilePicture ? <img src={targetUser.profilePicture} className="w-full h-full object-cover" alt="Avatar" /> : record.userName.charAt(0)}
                          </div>
                          <div>
                            <div className="text-xs font-black dark:text-white uppercase tracking-tight">{record.userName}</div>
                            <div className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">SUB: {record.submittedAt}</div>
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
                  <p className="text-[10px] font-black uppercase tracking-[0.3em] italic">Queue Empty</p>
               </div>
            )}
          </div>
        </div>

        {/* Inspection Panel */}
        <div className="xl:col-span-6 sticky top-24">
          {selectedRecord && eduDetails && targetUser ? (
            <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-100 dark:border-white/5 shadow-2xl p-8 space-y-8 animate-in slide-in-from-right-4 duration-500 overflow-hidden relative max-h-[85vh] overflow-y-auto custom-scrollbar">
              <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 blur-3xl -z-10"></div>
              
              {/* Profile Bio Section */}
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 pb-6 border-b border-slate-100 dark:border-white/5">
                <div className="relative group shrink-0">
                  <div className="w-24 h-24 rounded-3xl bg-slate-100 dark:bg-slate-800 p-0.5 shadow-md overflow-hidden flex items-center justify-center">
                    {targetUser.profilePicture ? (
                      <img src={targetUser.profilePicture} className="w-full h-full object-cover" alt="Biometric" />
                    ) : (
                      <span className="text-2xl font-black text-slate-400">{targetUser.fullNameEnglish.charAt(0)}</span>
                    )}
                  </div>
                  {targetUser.profilePicture && (
                    <button 
                      onClick={() => downloadFile(targetUser.profilePicture!, `Biometric_${targetUser.id}.png`)}
                      className="absolute -bottom-2 -right-2 w-8 h-8 bg-emerald-600 text-white rounded-xl flex items-center justify-center shadow-lg hover:scale-110 transition-transform"
                      title="Download Biometric Picture"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
                    </button>
                  )}
                </div>
                <div className="flex-grow text-center sm:text-left min-w-0">
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mb-1">
                    <span className="text-[9px] font-black text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded uppercase tracking-widest border border-emerald-500/20">Fayda Verified</span>
                    <span className="text-[9px] font-mono text-slate-400 uppercase tracking-tighter">{targetUser.finCode}</span>
                  </div>
                  <h3 className="text-xl font-black dark:text-white uppercase tracking-tighter italic">{targetUser.fullNameEnglish}</h3>
                  <div className="grid grid-cols-2 gap-4 mt-4">
                    <div><p className={labelClass}>Nationality</p><p className={valueClass}>{targetUser.nationality}</p></div>
                    <div><p className={labelClass}>Location</p><p className={valueClass}>{targetUser.region}, {targetUser.zone}</p></div>
                    <div><p className={labelClass}>Phone</p><p className={valueClass}>{targetUser.phoneNumber}</p></div>
                    <div><p className={labelClass}>Auth Node</p><p className={valueClass}>{targetUser.snCode}</p></div>
                  </div>
                </div>
              </div>

              {/* Data Grid for Education Details */}
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h4 className="text-[10px] font-black text-slate-900 dark:text-white uppercase tracking-widest italic">Academic Node Detail</h4>
                  <StatusBadge status={selectedRecord.status} />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                   <div className="p-4 bg-slate-50 dark:bg-slate-950/60 rounded-2xl border border-slate-100 dark:border-white/5">
                      <p className={labelClass}>Credential Level</p>
                      <p className={valueClass}>{eduDetails.educationLevel}</p>
                   </div>
                   <div className="p-4 bg-slate-50 dark:bg-slate-950/60 rounded-2xl border border-slate-100 dark:border-white/5">
                      <p className={labelClass}>Institutional ID</p>
                      <p className={`${valueClass} text-emerald-600 dark:text-emerald-400 font-mono tracking-wider`}>{eduDetails.idNumber || 'NOT PROVIDED'}</p>
                   </div>
                   <div className="md:col-span-2 p-4 bg-slate-50 dark:bg-slate-950/60 rounded-2xl border border-slate-100 dark:border-white/5">
                      <p className={labelClass}>Institution & Field</p>
                      <p className={valueClass}>{eduDetails.institution} • {eduDetails.field} ({eduDetails.country})</p>
                   </div>
                   <div className="p-4 bg-slate-50 dark:bg-slate-950/60 rounded-2xl border border-slate-100 dark:border-white/5">
                      <p className={labelClass}>Result / GPA</p>
                      <p className={valueClass}>{eduDetails.gpa || 'N/A'}</p>
                   </div>
                   <div className="p-4 bg-slate-50 dark:bg-slate-950/60 rounded-2xl border border-slate-100 dark:border-white/5">
                      <p className={labelClass}>Audit State</p>
                      <p className={valueClass}>{eduDetails.graduationStatus}</p>
                   </div>
                </div>
              </div>

              {/* Certificate Capture with Preview & Download */}
              <div className="space-y-4">
                 <div className="flex items-center justify-between">
                    <h4 className={labelClass}>Documentary Signature / Certificate</h4>
                    {eduDetails.certificateFile && (
                      <button 
                        onClick={() => downloadFile(eduDetails.certificateFile!, `Certificate_${eduDetails.idNumber || targetUser.id}.pdf`)}
                        className="px-3 py-1 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-lg text-[8px] font-black uppercase tracking-widest hover:bg-emerald-600 hover:text-white transition-all shadow-sm"
                      >
                        Download Full Document
                      </button>
                    )}
                 </div>

                 {eduDetails.certificateFile ? (
                   <div className="relative group overflow-hidden rounded-[2.5rem] border-2 border-slate-100 dark:border-white/5 bg-slate-950 h-80 flex items-center justify-center">
                      {isPdf(eduDetails.certificateFile) ? (
                        <embed src={eduDetails.certificateFile} type="application/pdf" className="w-full h-full rounded-[2.5rem]" />
                      ) : (
                        <img src={eduDetails.certificateFile} alt="Certificate" className="max-w-full max-h-full object-contain opacity-90 group-hover:scale-105 transition-transform duration-700" />
                      )}
                      <div className="absolute top-4 right-4 bg-slate-900/80 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/10 flex items-center gap-2 pointer-events-none">
                         <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></div>
                         <span className="text-[8px] font-black text-white uppercase tracking-widest">{isPdf(eduDetails.certificateFile) ? 'PDF Encapsulation' : 'Image Matrix'}</span>
                      </div>
                   </div>
                 ) : (
                   <div className="h-48 bg-slate-100 dark:bg-slate-950 rounded-[2.5rem] border-2 border-dashed border-slate-200 dark:border-white/5 flex flex-col items-center justify-center text-slate-400">
                      <svg className="w-10 h-10 mb-2 opacity-20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
                      <p className="text-[9px] font-black uppercase tracking-widest opacity-40 italic">No Documentary Signature Payload</p>
                   </div>
                 )}
              </div>

              {/* Controls */}
              {selectedRecord.status === VerificationStatus.PENDING ? (
                <div className="grid grid-cols-2 gap-4 pt-4">
                  <button 
                    onClick={() => updateStatus(selectedRecord.id, VerificationStatus.VERIFIED)}
                    className="flex flex-col items-center justify-center p-6 bg-emerald-600 hover:bg-emerald-500 text-white rounded-[2rem] shadow-xl shadow-emerald-600/20 transition-all hover:-translate-y-1 active:scale-95 group"
                  >
                    <svg className="w-7 h-7 mb-2 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg>
                    <span className="text-[10px] font-black uppercase tracking-[0.2em]">Authorize Node</span>
                  </button>
                  <button 
                    onClick={() => updateStatus(selectedRecord.id, VerificationStatus.REJECTED)}
                    className="flex flex-col items-center justify-center p-6 bg-slate-50 dark:bg-slate-800 hover:bg-red-500/10 text-slate-400 hover:text-red-500 rounded-[2rem] border border-slate-100 dark:border-white/5 transition-all hover:-translate-y-1 active:scale-95 group"
                  >
                    <svg className="w-7 h-7 mb-2 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
                    <span className="text-[10px] font-black uppercase tracking-[0.2em]">Flag Node</span>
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
                   <button onClick={() => updateStatus(selectedRecord.id, VerificationStatus.PENDING)} className="px-8 py-2.5 bg-slate-200 dark:bg-slate-800 text-slate-500 text-[8px] font-black uppercase tracking-[0.2em] rounded-xl hover:bg-slate-300 transition-all">Revoke & Re-Audit</button>
                </div>
              )}
            </div>
          ) : (
            <div className="h-[600px] bg-slate-50 dark:bg-slate-900/40 rounded-[3rem] border-2 border-dashed border-slate-200 dark:border-white/5 flex flex-col items-center justify-center text-center px-10 opacity-40">
               <div className="w-20 h-20 bg-slate-200 dark:bg-slate-800 rounded-[2rem] flex items-center justify-center mb-8">
                 <svg className="w-10 h-10 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
               </div>
               <h3 className="text-base font-black dark:text-white uppercase tracking-[0.2em] mb-3 italic">Audit Node Inactive</h3>
               <p className="text-[11px] font-bold text-slate-500 leading-relaxed uppercase max-w-xs">Select a citizen degree payload from the federated shard to begin deep packet inspection.</p>
            </div>
          )}
        </div>
      </div>
      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #10b981; border-radius: 20px; }
      `}</style>
    </div>
  );
};

export default EducationVerifier;
