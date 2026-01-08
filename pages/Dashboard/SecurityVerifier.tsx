
import React, { useState, useMemo } from 'react';
import { VerificationRecord, VerificationStatus, UserProfile, SocialMediaEntry } from '../../types';
import StatusBadge from '../../components/StatusBadge';

interface SecurityVerifierProps {
  verifications: VerificationRecord[];
  onProcess: (recordId: string, status: VerificationStatus, updatedDetails?: any) => void;
  users: UserProfile[];
}

const SecurityVerifier: React.FC<SecurityVerifierProps> = ({ verifications, onProcess, users }) => {
  const [selectedRecord, setSelectedRecord] = useState<VerificationRecord | null>(null);
  const [filter, setFilter] = useState<'ALL' | VerificationStatus>('ALL');
  
  // Security Processing States
  const [showSecurityModal, setShowSecurityModal] = useState(false);
  const [dangerRating, setDangerRating] = useState(0);
  const [isCriminal, setIsCriminal] = useState(false);
  const [integrityRating, setIntegrityRating] = useState(10);

  const filteredQueue = useMemo(() => {
    if (filter === 'ALL') return verifications;
    return verifications.filter(r => r.status === filter);
  }, [verifications, filter]);

  const stats = useMemo(() => ({
    pending: verifications.filter(r => r.status === VerificationStatus.PENDING).length,
    cleared: verifications.filter(r => r.status === VerificationStatus.VERIFIED).length,
    flagged: verifications.filter(r => r.status === VerificationStatus.REJECTED).length,
  }), [verifications]);

  const targetUser = useMemo(() => {
    if (!selectedRecord) return null;
    return users.find(u => u.id === selectedRecord.userId);
  }, [selectedRecord, users]);

  const handleStartProcess = () => {
    if (selectedRecord?.type === 'SECURITY') {
      setIsCriminal(false);
      setDangerRating(0);
    } else {
      setIntegrityRating(10);
    }
    setShowSecurityModal(true);
  };

  const commitProcess = () => {
    if (!selectedRecord) return;
    
    if (selectedRecord.type === 'SECURITY') {
      onProcess(
        selectedRecord.id, 
        isCriminal ? VerificationStatus.REJECTED : VerificationStatus.VERIFIED,
        { dangerRating: isCriminal ? dangerRating : 0 }
      );
    } else if (selectedRecord.type === 'SOCIAL') {
      onProcess(
        selectedRecord.id,
        VerificationStatus.VERIFIED,
        { ...selectedRecord.details, integrityRating }
      );
    }

    setSelectedRecord(null);
    setShowSecurityModal(false);
  };

  const updateStatus = (id: string, newStatus: VerificationStatus) => {
    if (newStatus === VerificationStatus.PENDING) {
      onProcess(id, newStatus);
      setSelectedRecord(null);
    }
  };

  const labelClass = "text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1";
  const valueClass = "text-xs font-bold dark:text-white uppercase truncate";

  return (
    <div className="space-y-8 animate-in fade-in duration-700 max-w-[1600px] mx-auto">
      <div className="flex flex-col lg:grid lg:grid-cols-12 gap-8 items-start">
        {/* Left Side: Stats & List */}
        <div className="lg:col-span-5 space-y-6">
          <div className="flex items-center justify-between">
             <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-red-600 rounded-xl flex items-center justify-center text-white">
                   <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path></svg>
                </div>
                <h1 className="text-xl font-black text-slate-900 dark:text-white uppercase tracking-tighter">Security Registry</h1>
             </div>
             <div className="flex bg-slate-200/50 dark:bg-slate-800/50 p-1 rounded-xl">
               {(['ALL', VerificationStatus.PENDING, VerificationStatus.VERIFIED, VerificationStatus.REJECTED] as const).map(f => (
                 <button 
                   key={f} 
                   onClick={() => setFilter(f)}
                   className={`px-3 py-1.5 rounded-lg text-[8px] font-black uppercase tracking-widest transition-all ${filter === f ? 'bg-white dark:bg-red-600 text-red-600 dark:text-white shadow-sm' : 'text-slate-500'}`}
                 >
                   {f === 'ALL' ? 'Everything' : f.charAt(0)}
                 </button>
               ))}
             </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
             {[
               { l: 'Pending', v: stats.pending, c: 'slate' },
               { l: 'Cleared', v: stats.cleared, c: 'emerald' },
               { l: 'Flagged', v: stats.flagged, c: 'red' }
             ].map(s => (
               <div key={s.l} className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-100 dark:border-white/5 shadow-sm">
                  <p className="text-[7px] font-black uppercase text-slate-400 mb-1">{s.l}</p>
                  <p className={`text-xl font-black text-${s.c}-600`}>{s.v}</p>
               </div>
             ))}
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-[2rem] border border-slate-100 dark:border-white/5 shadow-xl overflow-hidden">
             <div className="max-h-[500px] overflow-y-auto custom-scrollbar">
                {filteredQueue.map(record => (
                  <div 
                    key={record.id}
                    onClick={() => setSelectedRecord(record)}
                    className={`p-5 flex items-center justify-between gap-4 cursor-pointer transition-colors border-b border-slate-50 dark:border-white/5 last:border-0 ${selectedRecord?.id === record.id ? 'bg-red-50/50 dark:bg-red-500/5' : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'}`}
                  >
                    <div className="flex items-center gap-4 min-w-0">
                       <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-black text-slate-900 dark:text-white text-xs italic shrink-0 overflow-hidden">
                          {users.find(u => u.id === record.userId)?.profilePicture ? (
                            <img src={users.find(u => u.id === record.userId)?.profilePicture} className="w-full h-full object-cover" alt="Identity" />
                          ) : record.userName.charAt(0)}
                       </div>
                       <div className="min-w-0">
                          <p className="text-[11px] font-black dark:text-white uppercase truncate">{record.userName}</p>
                          <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">
                            {record.type === 'SOCIAL' ? `${(record.details as SocialMediaEntry).platform}: ${(record.details as SocialMediaEntry).handle}` : record.title}
                          </p>
                       </div>
                    </div>
                    <StatusBadge status={record.status} />
                  </div>
                ))}
                {filteredQueue.length === 0 && <div className="py-20 text-center opacity-30 text-[9px] font-black uppercase italic tracking-widest">No Active Sessions</div>}
             </div>
          </div>
        </div>

        {/* Right Side: Deep Packet Inspection */}
        <div className="lg:col-span-7 w-full sticky top-24">
          {selectedRecord && targetUser ? (
            <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-100 dark:border-white/5 shadow-2xl p-8 space-y-8 animate-in slide-in-from-right-4 duration-500 relative max-h-[85vh] overflow-y-auto custom-scrollbar">
              <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/5 blur-3xl -z-10"></div>
              
              <div className="flex items-center gap-6 pb-6 border-b border-slate-100 dark:border-white/5">
                <div className="w-20 h-20 rounded-3xl bg-slate-100 dark:bg-slate-800 p-0.5 shadow-md overflow-hidden flex items-center justify-center shrink-0">
                  {targetUser.profilePicture ? <img src={targetUser.profilePicture} className="w-full h-full object-cover" alt="Biometric" /> : <span className="text-xl font-black text-slate-400">{targetUser.fullNameEnglish.charAt(0)}</span>}
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="text-[8px] font-black text-red-500 bg-red-500/10 px-2 py-0.5 rounded uppercase tracking-widest border border-red-500/20">Fayda Citizen Node</span>
                    <span className="text-[8px] font-mono text-slate-400 uppercase">{targetUser.finCode}</span>
                  </div>
                  <h3 className="text-xl font-black dark:text-white uppercase tracking-tighter italic">{targetUser.fullNameEnglish}</h3>
                  <div className="grid grid-cols-2 gap-x-8 gap-y-2 mt-4">
                     <div><p className={labelClass}>Jurisdiction</p><p className={valueClass}>{targetUser.region}</p></div>
                     <div><p className={labelClass}>Nationality</p><p className={valueClass}>{targetUser.nationality}</p></div>
                  </div>
                </div>
              </div>

              <div className="p-6 bg-slate-50 dark:bg-slate-950/60 rounded-[2rem] border border-slate-100 dark:border-white/5">
                 <div className="flex items-center gap-4 mb-4">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${selectedRecord.type === 'SECURITY' ? 'bg-red-500/10 text-red-600' : 'bg-fuchsia-500/10 text-fuchsia-600'}`}>
                       <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d={selectedRecord.type === 'SECURITY' ? "M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" : "M13 10V3L4 14h7v7l9-11h-7z"}></path></svg>
                    </div>
                    <div>
                       <h4 className="text-xs font-black dark:text-white uppercase tracking-tight italic">{selectedRecord.type === 'SECURITY' ? 'Criminal Background Audit' : 'Digital Sentiment Node'}</h4>
                       <p className="text-[8px] font-bold text-slate-400 uppercase mt-0.5">National Security Matrix Synchronization</p>
                    </div>
                 </div>
                 <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-white/5">
                    <p className={labelClass}>Audit Payload</p>
                    <p className="text-xs font-bold dark:text-slate-300 italic">
                      {selectedRecord.type === 'SOCIAL' ? `${(selectedRecord.details as SocialMediaEntry).platform}: ${(selectedRecord.details as SocialMediaEntry).handle}` : `${selectedRecord.title}: ${selectedRecord.description}`}
                    </p>
                 </div>
              </div>

              {selectedRecord.status === VerificationStatus.PENDING ? (
                <button 
                  onClick={handleStartProcess}
                  className={`w-full py-5 rounded-[1.5rem] text-[10px] font-black uppercase tracking-[0.2em] shadow-xl transition-all hover:-translate-y-1 active:scale-95 ${selectedRecord.type === 'SECURITY' ? 'bg-red-600 text-white shadow-red-600/20 hover:bg-red-500' : 'bg-fuchsia-600 text-white shadow-fuchsia-600/20 hover:bg-fuchsia-500'}`}
                >
                  INITIALIZE AUDIT PAYLOAD
                </button>
              ) : (
                <div className="p-8 bg-slate-50 dark:bg-slate-950 rounded-[2rem] border border-slate-100 dark:border-white/5 flex flex-col items-center justify-center text-center">
                   <div className="w-12 h-12 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 flex items-center justify-center mb-4 shadow-sm">
                      <svg className={`w-6 h-6 ${selectedRecord.status === VerificationStatus.VERIFIED ? 'text-emerald-500' : 'text-red-500'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg>
                   </div>
                   <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest italic mb-6">Decision Committed to Federal Node</p>
                   <button onClick={() => updateStatus(selectedRecord.id, VerificationStatus.PENDING)} className="px-8 py-2.5 bg-slate-200 dark:bg-slate-800 text-slate-500 text-[8px] font-black uppercase tracking-[0.2em] rounded-xl hover:bg-slate-300 transition-all">REVOKE AUDIT</button>
                </div>
              )}
            </div>
          ) : (
            <div className="h-[600px] bg-slate-50 dark:bg-slate-900/40 rounded-[3rem] border-2 border-dashed border-slate-200 dark:border-white/5 flex flex-col items-center justify-center text-center px-10 opacity-30">
               <div className="w-16 h-16 bg-slate-200 dark:bg-slate-800 rounded-2xl flex items-center justify-center mb-8">
                  <svg className="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 21h4m1.5-12.5a5.5 5.5 0 11-11 0 5.5 5.5 0 0111 0zM12 21V12"></path></svg>
               </div>
               <h3 className="text-sm font-black dark:text-white uppercase tracking-[0.2em] mb-3">Identity Inspection Inactive</h3>
               <p className="text-[10px] font-bold text-slate-500 uppercase max-w-xs leading-relaxed">Select a verification node from the registry queue to initiate federated security lookups.</p>
            </div>
          )}
        </div>
      </div>

      {/* Audit Commit Modal */}
      {showSecurityModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-sm animate-in fade-in duration-300">
           <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] w-full max-w-md shadow-2xl border border-white/10 p-10 animate-in zoom-in-95 duration-300 relative overflow-hidden">
              <div className={`absolute top-0 left-0 w-full h-1.5 ${selectedRecord?.type === 'SECURITY' ? 'bg-red-600' : 'bg-fuchsia-600'}`}></div>
              
              <div className="mb-10">
                  <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tighter uppercase italic leading-none">COMMIT AUDIT</h2>
                  <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-2">Append federal risk telemetry to citizen node.</p>
              </div>

              {selectedRecord?.type === 'SECURITY' ? (
                <div className="space-y-8">
                   <div className="flex items-center justify-between p-6 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-white/5 rounded-2xl">
                      <div>
                         <p className="text-[10px] font-black uppercase tracking-widest text-slate-900 dark:text-white">NATIONAL CLEARANCE</p>
                         <p className="text-[8px] font-bold text-slate-400 uppercase mt-0.5">State: {isCriminal ? 'FLAGGED ANOMALY' : 'CLEARED'}</p>
                      </div>
                      <button 
                        onClick={() => setIsCriminal(!isCriminal)}
                        className={`w-14 h-7 rounded-full transition-all relative ${isCriminal ? 'bg-red-600 shadow-[0_0_10px_rgba(220,38,38,0.4)]' : 'bg-emerald-600 shadow-[0_0_10px_rgba(5,150,105,0.4)]'}`}
                      >
                         <div className={`absolute top-1 w-5 h-5 rounded-full bg-white transition-all shadow-md ${isCriminal ? 'left-8' : 'left-1'}`}></div>
                      </button>
                   </div>

                   {isCriminal && (
                     <div className="space-y-4 animate-in slide-in-from-top-4">
                        <div className="flex justify-between items-center">
                           <label className="text-[9px] font-black uppercase tracking-widest text-slate-500">DANGER RATING INDEX</label>
                           <span className="px-3 py-1 bg-red-600 text-white rounded-lg text-[10px] font-black italic">{dangerRating}/100</span>
                        </div>
                        <input 
                           type="range" 
                           min="0" 
                           max="100" 
                           value={dangerRating}
                           onChange={(e) => setDangerRating(parseInt(e.target.value))}
                           className="w-full h-1.5 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-red-600"
                        />
                     </div>
                   )}
                </div>
              ) : (
                <div className="space-y-8">
                   <div className="p-8 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-white/5 rounded-[2rem] text-center">
                      <p className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 mb-4">DIGITAL INTEGRITY INDEX</p>
                      <div className="text-5xl font-black text-fuchsia-600 italic leading-none">{integrityRating}<span className="text-sm text-slate-400 font-bold ml-1">/10</span></div>
                   </div>
                   <div className="space-y-4">
                      <label className="text-[9px] font-black uppercase tracking-widest text-slate-500">ADJUST SENTIMENT SCORE</label>
                      <input 
                         type="range" 
                         min="1" 
                         max="10" 
                         value={integrityRating}
                         onChange={(e) => setIntegrityRating(parseInt(e.target.value))}
                         className="w-full h-1.5 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-fuchsia-600"
                      />
                      <div className="flex justify-between text-[7px] font-black text-slate-400 uppercase tracking-widest">
                         <span>High Risk</span>
                         <span>Pristine</span>
                      </div>
                   </div>
                </div>
              )}

              <div className="mt-12 flex gap-4">
                  <button onClick={() => setShowSecurityModal(false)} className="flex-1 py-4 text-[9px] font-black uppercase tracking-widest text-slate-400 border border-slate-100 dark:border-white/5 rounded-2xl hover:bg-slate-50 transition-all">ABORT</button>
                  <button 
                    onClick={commitProcess} 
                    className={`flex-1 py-4 text-white text-[9px] font-black uppercase tracking-[0.2em] rounded-2xl shadow-xl transition-all active:scale-95 ${selectedRecord?.type === 'SECURITY' ? 'bg-red-600 shadow-red-600/30 hover:bg-red-500' : 'bg-fuchsia-600 shadow-fuchsia-600/30 hover:bg-fuchsia-500'}`}
                  >
                    COMMIT TO SHARD
                  </button>
              </div>
           </div>
        </div>
      )}

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #dc2626; border-radius: 20px; }
      `}</style>
    </div>
  );
};

export default SecurityVerifier;
