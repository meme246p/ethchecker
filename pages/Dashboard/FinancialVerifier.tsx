
import React, { useState, useMemo } from 'react';
import { VerificationRecord, VerificationStatus, UserProfile, FinancialAuditEntry } from '../../types';
import StatusBadge from '../../components/StatusBadge';

interface FinancialVerifierProps {
  verifications: VerificationRecord[];
  onProcess: (recordId: string, status: VerificationStatus, updatedDetails?: any) => void;
  users: UserProfile[];
}

const FinancialVerifier: React.FC<FinancialVerifierProps> = ({ verifications, onProcess, users }) => {
  const [selectedRecord, setSelectedRecord] = useState<VerificationRecord | null>(null);
  const [filter, setFilter] = useState<'ALL' | VerificationStatus>('ALL');
  
  // Audit Form States
  const [showAuditModal, setShowAuditModal] = useState(false);
  const [bankName, setBankName] = useState('');
  const [balance, setBalance] = useState('');
  const [hasDebt, setHasDebt] = useState(false);
  const [debtAmount, setDebtAmount] = useState('');
  const [rating, setRating] = useState(5);
  const [riskLevel, setRiskLevel] = useState<'LOW' | 'MEDIUM' | 'HIGH'>('LOW');
  
  // List of audits for the current session
  const [auditEntries, setAuditEntries] = useState<FinancialAuditEntry[]>([]);

  const filteredQueue = useMemo(() => {
    if (filter === 'ALL') return verifications;
    return verifications.filter(r => r.status === filter);
  }, [verifications, filter]);

  const stats = useMemo(() => ({
    pending: verifications.filter(r => r.status === VerificationStatus.PENDING).length,
    verified: verifications.filter(r => r.status === VerificationStatus.VERIFIED).length,
    rejected: verifications.filter(r => r.status === VerificationStatus.REJECTED).length,
  }), [verifications]);

  const targetUser = useMemo(() => {
    if (!selectedRecord) return null;
    return users.find(u => u.id === selectedRecord.userId);
  }, [selectedRecord, users]);

  const handleStartAudit = () => {
    setAuditEntries([]);
    resetEntryFields();
    setRiskLevel('LOW');
    setShowAuditModal(true);
  };

  const resetEntryFields = () => {
    setBankName('');
    setBalance('');
    setHasDebt(false);
    setDebtAmount('');
    setRating(5);
  };

  const addBankNode = () => {
    if (!bankName) {
      alert("Bank Name is mandatory for synchronization.");
      return;
    }
    const newEntry: FinancialAuditEntry = {
      bankName,
      balance: balance || undefined,
      hasDebt,
      debtAmount: hasDebt ? debtAmount : undefined,
      rating
    };
    setAuditEntries([...auditEntries, newEntry]);
    resetEntryFields();
  };

  const removeBankNode = (index: number) => {
    setAuditEntries(auditEntries.filter((_, i) => i !== index));
  };

  const commitAudit = () => {
    if (!selectedRecord) return;
    
    // If verifier has fields filled but hasn't clicked "Add" yet, add it automatically
    let finalEntries = [...auditEntries];
    if (bankName.trim()) {
      finalEntries.push({
        bankName,
        balance: balance || undefined,
        hasDebt,
        debtAmount: hasDebt ? debtAmount : undefined,
        rating
      });
    }

    if (finalEntries.length === 0) {
      alert("Please add at least one bank node to commit the audit.");
      return;
    }

    onProcess(selectedRecord.id, VerificationStatus.VERIFIED, {
      riskLevel,
      auditEntries: finalEntries
    });

    setSelectedRecord(null);
    setShowAuditModal(false);
  };

  const updateStatus = (id: string, newStatus: VerificationStatus) => {
    if (newStatus === VerificationStatus.PENDING) {
      onProcess(id, newStatus);
      setSelectedRecord(null);
    }
  };

  const labelClass = "text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1";
  const valueClass = "text-xs font-bold dark:text-white uppercase truncate";
  const inputClass = "w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-white/5 rounded-xl py-3 px-4 text-xs font-bold dark:text-white outline-none focus:ring-2 focus:ring-indigo-500 transition-all";

  return (
    <div className="space-y-8 animate-in fade-in duration-700 max-w-[1600px] mx-auto">
      {/* Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-6 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
             <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-indigo-600/20">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z"></path></svg>
             </div>
             <div>
                <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tighter uppercase italic leading-none">Financial Verifier</h1>
                <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest mt-1">National Bank of Ethiopia • Institutional Risk Node</p>
             </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 w-full lg:w-auto">
          <div className="bg-white dark:bg-slate-900 px-6 py-4 rounded-[1.5rem] border border-slate-100 dark:border-white/5 shadow-sm text-center">
             <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">Queue Size</p>
             <p className="text-2xl font-black text-slate-900 dark:text-white leading-none">{stats.pending}</p>
          </div>
          <div className="bg-white dark:bg-slate-900 px-6 py-4 rounded-[1.5rem] border border-slate-100 dark:border-white/5 shadow-sm text-center">
             <p className="text-[8px] font-black text-indigo-500 uppercase tracking-widest mb-1">Processed</p>
             <p className="text-2xl font-black text-indigo-600 leading-none">{stats.verified}</p>
          </div>
          <div className="bg-white dark:bg-slate-900 px-6 py-4 rounded-[1.5rem] border border-slate-100 dark:border-white/5 shadow-sm text-center">
             <p className="text-[8px] font-black text-amber-500 uppercase tracking-widest mb-1">High Risk</p>
             <p className="text-2xl font-black text-amber-600 leading-none">{verifications.filter(v => v.details?.riskLevel === 'HIGH').length}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
        {/* Left: Queue */}
        <div className="xl:col-span-5 space-y-6">
          <div className="flex bg-slate-200/50 dark:bg-slate-800/50 p-1 rounded-xl w-auto self-start inline-flex">
            {(['ALL', VerificationStatus.PENDING, VerificationStatus.VERIFIED, VerificationStatus.REJECTED] as const).map(f => (
              <button 
                key={f} 
                onClick={() => setFilter(f)}
                className={`px-4 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${filter === f ? 'bg-white dark:bg-indigo-600 text-indigo-600 dark:text-white shadow-sm' : 'text-slate-500'}`}
              >
                {f === 'ALL' ? 'Everything' : f.charAt(0)}
              </button>
            ))}
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-100 dark:border-white/5 shadow-xl overflow-hidden">
            <div className="max-h-[600px] overflow-y-auto custom-scrollbar">
              {filteredQueue.map(record => (
                <div 
                  key={record.id}
                  onClick={() => setSelectedRecord(record)}
                  className={`p-6 flex items-center justify-between gap-4 cursor-pointer transition-colors border-b border-slate-50 dark:border-white/5 last:border-0 ${selectedRecord?.id === record.id ? 'bg-indigo-50/50 dark:bg-indigo-500/5' : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'}`}
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="w-11 h-11 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-black text-slate-900 dark:text-white text-sm shrink-0 overflow-hidden">
                      {users.find(u => u.id === record.userId)?.profilePicture ? (
                        <img src={users.find(u => u.id === record.userId)?.profilePicture} className="w-full h-full object-cover" alt="Citizen" />
                      ) : record.userName.charAt(0)}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-black dark:text-white uppercase truncate tracking-tight">{record.userName}</p>
                      <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">{record.title}</p>
                    </div>
                  </div>
                  <StatusBadge status={record.status} />
                </div>
              ))}
              {filteredQueue.length === 0 && (
                <div className="py-24 text-center opacity-30 text-[9px] font-black uppercase tracking-[0.3em] italic">No Records Map</div>
              )}
            </div>
          </div>
        </div>

        {/* Right: Inspection */}
        <div className="xl:col-span-7 sticky top-24">
          {selectedRecord && targetUser ? (
            <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-100 dark:border-white/5 shadow-2xl p-8 space-y-8 animate-in slide-in-from-right-4 duration-500 relative max-h-[85vh] overflow-y-auto custom-scrollbar">
              <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 blur-3xl -z-10"></div>
              
              <div className="flex items-center gap-6 pb-6 border-b border-slate-100 dark:border-white/5">
                <div className="w-20 h-20 rounded-3xl bg-slate-100 dark:bg-slate-800 p-0.5 shadow-md overflow-hidden flex items-center justify-center shrink-0">
                  {targetUser.profilePicture ? <img src={targetUser.profilePicture} className="w-full h-full object-cover" alt="Biometric" /> : <span className="text-xl font-black text-slate-400">{targetUser.fullNameEnglish.charAt(0)}</span>}
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="text-[8px] font-black text-indigo-500 bg-indigo-500/10 px-2 py-0.5 rounded uppercase tracking-widest border border-indigo-500/20">Citizen Asset Node</span>
                    <span className="text-[8px] font-mono text-slate-400 uppercase">{targetUser.finCode}</span>
                  </div>
                  <h3 className="text-xl font-black dark:text-white uppercase tracking-tighter italic">{targetUser.fullNameEnglish}</h3>
                  <div className="grid grid-cols-2 gap-4 mt-4">
                     <div><p className={labelClass}>Jurisdiction</p><p className={valueClass}>{targetUser.region}</p></div>
                     <div><p className={labelClass}>Nationality</p><p className={valueClass}>{targetUser.nationality}</p></div>
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                 <div className="p-6 bg-slate-50 dark:bg-slate-950/60 rounded-[2rem] border border-slate-100 dark:border-white/5">
                    <div className="flex items-center gap-4 mb-4">
                       <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-600">
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"></path></svg>
                       </div>
                       <div>
                          <h4 className="text-xs font-black dark:text-white uppercase tracking-tight italic">Financial Risk Audit</h4>
                          <p className="text-[8px] font-bold text-slate-400 uppercase mt-0.5">Asset & Liability Ledger Sync</p>
                       </div>
                    </div>
                    <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-white/5">
                       <p className={labelClass}>Audit Payload Description</p>
                       <p className="text-xs font-bold dark:text-slate-300 italic">{selectedRecord.title}: {selectedRecord.description}</p>
                    </div>
                 </div>

                 {selectedRecord.status === VerificationStatus.VERIFIED && selectedRecord.details?.auditEntries && (
                   <div className="p-6 bg-emerald-500/5 rounded-[2rem] border border-emerald-500/10 space-y-4">
                      <div className="flex justify-between items-center mb-2">
                         <h4 className="text-[10px] font-black text-emerald-600 uppercase tracking-widest italic">Committed Bank Nodes</h4>
                         <span className={`px-3 py-1 rounded-lg text-[8px] font-black uppercase ${selectedRecord.details.riskLevel === 'LOW' ? 'bg-emerald-100 text-emerald-700' : selectedRecord.details.riskLevel === 'MEDIUM' ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'}`}>
                           Risk: {selectedRecord.details.riskLevel}
                         </span>
                      </div>
                      <div className="space-y-4">
                        {(selectedRecord.details.auditEntries as FinancialAuditEntry[]).map((entry, idx) => (
                          <ul key={idx} className="space-y-1.5 p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-white/5">
                            <li className="flex justify-between text-xs font-bold dark:text-white">
                              <span className="text-slate-400 font-black uppercase tracking-widest text-[8px]">1. Institution</span>
                              <span>{entry.bankName}</span>
                            </li>
                            <li className="flex justify-between text-xs font-bold dark:text-white">
                              <span className="text-slate-400 font-black uppercase tracking-widest text-[8px]">2. Net Balance</span>
                              <span>{entry.balance || 'NULL'}</span>
                            </li>
                            <li className="flex justify-between text-xs font-bold dark:text-white">
                              <span className="text-slate-400 font-black uppercase tracking-widest text-[8px]">3. Debt Exposure</span>
                              <span className={entry.hasDebt ? 'text-red-500' : 'text-emerald-500'}>
                                {entry.hasDebt ? `YES (${entry.debtAmount || 'UNKNOWN'})` : 'NO DEBT'}
                              </span>
                            </li>
                            <li className="flex justify-between text-xs font-bold dark:text-white pt-1 border-t border-slate-50 dark:border-white/5">
                              <span className="text-slate-400 font-black uppercase tracking-widest text-[8px]">4. Health Rating</span>
                              <div className="flex gap-0.5">
                                {[1, 2, 3, 4, 5].map(star => (
                                  <svg key={star} className={`w-2.5 h-2.5 ${entry.rating && entry.rating >= star ? 'text-indigo-500' : 'text-slate-200 dark:text-slate-800'}`} fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>
                                ))}
                              </div>
                            </li>
                          </ul>
                        ))}
                      </div>
                   </div>
                 )}
              </div>

              {selectedRecord.status === VerificationStatus.PENDING ? (
                <button 
                  onClick={handleStartAudit}
                  className="w-full py-5 bg-indigo-600 text-white rounded-[1.5rem] text-[10px] font-black uppercase tracking-[0.2em] shadow-xl shadow-indigo-600/20 hover:bg-indigo-500 transition-all hover:-translate-y-1 active:scale-95"
                >
                  INITIALIZE FINANCIAL AUDIT
                </button>
              ) : (
                <div className="p-10 bg-slate-50 dark:bg-slate-950 rounded-[2.5rem] border border-slate-100 dark:border-white/5 flex flex-col items-center justify-center text-center">
                   <div className="w-14 h-14 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 flex items-center justify-center mb-6 shadow-sm text-emerald-500">
                      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg>
                   </div>
                   <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest italic mb-8">Asset Ledger Synchronized with Shard Node</p>
                   <button onClick={() => updateStatus(selectedRecord.id, VerificationStatus.PENDING)} className="px-10 py-3 bg-slate-200 dark:bg-slate-800 text-slate-500 text-[8px] font-black uppercase tracking-[0.2em] rounded-xl hover:bg-slate-300 transition-all">REVOKE & RE-AUDIT</button>
                </div>
              )}
            </div>
          ) : (
            <div className="h-[600px] bg-slate-50 dark:bg-slate-900/40 rounded-[3rem] border-2 border-dashed border-slate-200 dark:border-white/5 flex flex-col items-center justify-center text-center px-10 opacity-30">
               <div className="w-20 h-20 bg-slate-200 dark:bg-slate-800 rounded-[2rem] flex items-center justify-center mb-8">
                 <svg className="w-10 h-10 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
               </div>
               <h3 className="text-base font-black dark:text-white uppercase tracking-[0.2em] mb-3">Audit Stream Inactive</h3>
               <p className="text-[11px] font-bold text-slate-500 leading-relaxed uppercase max-w-xs">Select a financial verification node from the queue to start institutional asset mapping.</p>
            </div>
          )}
        </div>
      </div>

      {/* Audit Modal */}
      {showAuditModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md animate-in fade-in duration-300">
           <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] w-full max-w-2xl shadow-2xl border border-white/10 p-10 animate-in zoom-in-95 duration-300 relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1.5 bg-indigo-600"></div>
              
              <div className="mb-8">
                  <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tighter uppercase italic leading-none">SYNC FINANCIAL NODES</h2>
                  <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-2">Map multiple institutional assets to federal citizen profile.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                {/* Left: Input for new Bank Node */}
                <div className="space-y-6">
                   <h3 className="text-[10px] font-black uppercase tracking-widest text-indigo-600">Add Bank Node</h3>
                   <div className="space-y-4">
                      <div>
                        <label className={labelClass}>1. Financial Institution</label>
                        <input 
                          className={inputClass} 
                          placeholder="e.g. Commercial Bank of Ethiopia" 
                          value={bankName}
                          onChange={e => setBankName(e.target.value)}
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                         <div>
                            <label className={labelClass}>2. Liquid Balance</label>
                            <input 
                              className={inputClass} 
                              placeholder="e.g. 50k ETB" 
                              value={balance}
                              onChange={e => setBalance(e.target.value)}
                            />
                         </div>
                         <div>
                            <label className={labelClass}>4. Health Rating</label>
                            <div className="flex bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-white/5 rounded-xl h-[46px] items-center justify-center gap-1">
                               {[1, 2, 3, 4, 5].map(star => (
                                 <button key={star} onClick={() => setRating(star)} className="focus:outline-none">
                                   <svg className={`w-4 h-4 ${rating >= star ? 'text-indigo-500' : 'text-slate-200 dark:text-slate-800'}`} fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>
                                 </button>
                               ))}
                            </div>
                         </div>
                      </div>
                      <div className="p-5 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-white/5 rounded-2xl">
                         <div className="flex items-center justify-between mb-4">
                            <div>
                               <p className="text-[10px] font-black uppercase tracking-widest text-slate-900 dark:text-white">3. Debt Exposure</p>
                               <p className="text-[8px] font-bold text-slate-400 uppercase mt-0.5">Toggle if liabilities exist</p>
                            </div>
                            <button 
                              onClick={() => setHasDebt(!hasDebt)}
                              className={`w-12 h-6 rounded-full transition-all relative ${hasDebt ? 'bg-red-600' : 'bg-slate-200 dark:bg-slate-800'}`}
                            >
                               <div className={`absolute top-1 w-5 h-5 rounded-full bg-white transition-all shadow-md ${hasDebt ? 'left-7' : 'left-1'}`}></div>
                            </button>
                         </div>
                         {hasDebt && (
                           <div className="animate-in slide-in-from-top-4 duration-300">
                             <input 
                               className={inputClass} 
                               placeholder="e.g. 120,000 ETB Loan" 
                               value={debtAmount}
                               onChange={e => setDebtAmount(e.target.value)}
                             />
                           </div>
                         )}
                      </div>
                      <button 
                        onClick={addBankNode}
                        className="w-full py-3 bg-slate-900 dark:bg-slate-800 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-indigo-600 transition-all flex items-center justify-center gap-2"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 4v16m8-8H4"></path></svg>
                        Add Bank Shard
                      </button>
                   </div>

                   <div className="pt-4 border-t border-slate-100 dark:border-white/5">
                      <label className={labelClass}>Final Risk Classification</label>
                      <div className="flex gap-2 mt-2">
                         {(['LOW', 'MEDIUM', 'HIGH'] as const).map(l => (
                           <button 
                             key={l}
                             onClick={() => setRiskLevel(l)}
                             className={`flex-1 py-2.5 rounded-lg text-[8px] font-black uppercase tracking-widest transition-all border-2 ${riskLevel === l ? 'bg-indigo-600 border-indigo-600 text-white shadow-lg' : 'bg-white dark:bg-slate-900 border-slate-100 dark:border-white/5 text-slate-400'}`}
                           >
                             {l}
                           </button>
                         ))}
                      </div>
                   </div>
                </div>

                {/* Right: Current List of nodes */}
                <div className="space-y-6">
                   <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-500">Staged Nodes ({auditEntries.length})</h3>
                   <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                      {auditEntries.map((entry, idx) => (
                        <div key={idx} className="p-4 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-white/5 rounded-2xl group relative animate-in zoom-in-95">
                           <button 
                             onClick={() => removeBankNode(idx)}
                             className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
                           >
                              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12"></path></svg>
                           </button>
                           <div className="flex justify-between items-start mb-1">
                              <p className="text-[10px] font-black text-slate-900 dark:text-white uppercase truncate">{idx + 1}. {entry.bankName}</p>
                              <div className="flex gap-0.5">
                                {[1, 2, 3, 4, 5].map(star => (
                                  <svg key={star} className={`w-2 h-2 ${entry.rating && entry.rating >= star ? 'text-indigo-500' : 'text-slate-200 dark:text-slate-800'}`} fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>
                                ))}
                              </div>
                           </div>
                           <div className="flex gap-4">
                              <div><p className="text-[7px] font-black text-slate-400 uppercase tracking-widest">Balance</p><p className="text-[10px] font-bold dark:text-white">{entry.balance || 'NULL'}</p></div>
                              <div><p className="text-[7px] font-black text-slate-400 uppercase tracking-widest">Debt</p><p className={`text-[10px] font-bold ${entry.hasDebt ? 'text-red-500' : 'text-emerald-500'}`}>{entry.hasDebt ? entry.debtAmount : 'CLEAN'}</p></div>
                           </div>
                        </div>
                      ))}
                      {auditEntries.length === 0 && (
                        <div className="h-full flex flex-col items-center justify-center text-center opacity-20 py-20 border-2 border-dashed border-slate-200 dark:border-white/5 rounded-[2rem]">
                           <svg className="w-10 h-10 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path></svg>
                           <p className="text-[9px] font-black uppercase tracking-widest italic">No Shards Staged</p>
                        </div>
                      )}
                   </div>
                </div>
              </div>

              <div className="mt-12 flex gap-4">
                  <button onClick={() => setShowAuditModal(false)} className="flex-1 py-4 text-[9px] font-black uppercase tracking-widest text-slate-400 border border-slate-100 dark:border-white/5 rounded-2xl hover:bg-slate-50 transition-all">ABORT</button>
                  <button 
                    onClick={commitAudit} 
                    className="flex-1 py-4 bg-indigo-600 text-white text-[10px] font-black uppercase tracking-[0.2em] rounded-2xl shadow-xl shadow-indigo-600/30 hover:bg-indigo-500 transition-all active:scale-95"
                  >
                    COMMIT ALL SHARDS
                  </button>
              </div>
           </div>
        </div>
      )}

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #4f46e5; border-radius: 20px; }
      `}</style>
    </div>
  );
};

export default FinancialVerifier;
