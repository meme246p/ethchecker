import React, { useState, useMemo, useEffect } from 'react';
import { UserProfile, VerificationStatus, UserRole, HiringDataRequest } from '../../types';
import StatusBadge from '../../components/StatusBadge';

interface GlobalUserLookupProps {
  users: UserProfile[];
  hiringRequests: HiringDataRequest[];
  onRequestData: (targetUserId: string) => void;
  onMarkAsRead: (requestId: string) => void;
  currentUser: UserProfile | null;
}

const GlobalUserLookup: React.FC<GlobalUserLookupProps> = ({ users, hiringRequests, onRequestData, onMarkAsRead, currentUser }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);

  const filteredUsers = useMemo(() => {
    if (!searchQuery.trim()) return [];
    return users.filter(u => 
      u.role === UserRole.INDIVIDUAL && (
        u.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
        u.finCode.toLowerCase().includes(searchQuery.toLowerCase())
      )
    ).slice(0, 10);
  }, [users, searchQuery]);

  const getRequestStatus = (userId: string) => {
    if (!currentUser) return null;
    return hiringRequests.find(r => r.requesterId === currentUser.id && r.targetUserId === userId);
  };

  useEffect(() => {
    if (selectedUser && currentUser) {
      const req = getRequestStatus(selectedUser.id);
      if (req) {
        onMarkAsRead(req.id);
      }
    }
  }, [selectedUser, currentUser]);

  const formatName = (name: string) => {
    const parts = name.split(' ');
    if (parts.length < 2) return name;
    return `${parts[0]} ${parts[parts.length - 1].charAt(0)}.`;
  };

  const calculateAge = (dob: string) => {
    if (!dob) return 'N/A';
    const birthDate = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) age--;
    return age;
  };

  const getVerifiedEducation = (user: UserProfile, request?: HiringDataRequest) => {
    const verified = user.education.filter(e => e.verificationStatus === VerificationStatus.VERIFIED);
    if (verified.length === 0) return 'None';
    const latest = verified[0];
    const year = latest.endDate ? new Date(latest.endDate).getFullYear() : 'Ongoing';
    return `${latest.educationLevel} (${year}) - ${verified.length} Degrees`;
  };

  const getEmploymentStatus = (user: UserProfile) => {
    const verified = user.employment.filter(e => e.verificationStatus === VerificationStatus.VERIFIED);
    const currentlyWorking = verified.some(e => e.isCurrent);
    return currentlyWorking ? 'Currently working' : 'Unemployed';
  };

  return (
    <div className="max-w-[1200px] mx-auto space-y-12 animate-in fade-in duration-700 pb-20">
      <div className="text-center">
        <h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tighter uppercase italic mb-4 leading-none">Global Identity Lookup</h1>
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">National Citizen Directory Bridge</p>
      </div>

      <div className="max-w-2xl mx-auto relative group">
        <input 
          type="text" 
          placeholder="Search Citizen by Username or FIN Code..." 
          className="w-full bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-white/5 rounded-[2rem] px-10 py-6 text-lg font-bold dark:text-white outline-none focus:ring-4 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all shadow-xl"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        <svg className="w-8 h-8 absolute right-8 top-1/2 -translate-y-1/2 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
      </div>

      {searchQuery.trim() && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in slide-in-from-bottom-4 duration-500">
          {filteredUsers.map(user => {
            const request = getRequestStatus(user.id);
            const hasUnread = request && request.messages.some(m => m.senderId !== currentUser?.id && !m.isRead);
            return (
              <div 
                key={user.id} 
                onClick={() => setSelectedUser(user)}
                className="bg-white dark:bg-slate-900 p-6 rounded-[2.5rem] border border-slate-100 dark:border-white/5 shadow-lg hover:border-emerald-500 transition-all cursor-pointer group relative"
              >
                {hasUnread && <div className="absolute top-4 right-4 w-2 h-2 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_8px_#10b981]"></div>}
                <div className="flex items-center gap-5">
                  <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center overflow-hidden shrink-0 border border-slate-200 dark:border-white/10">
                    {user.privacySettings?.showProfilePicture && user.profilePicture ? (
                      <img src={user.profilePicture} className="w-full h-full object-cover" alt="Profile" />
                    ) : (
                      <span className="text-xl font-black text-slate-400 uppercase italic">{user.fullNameEnglish.charAt(0)}</span>
                    )}
                  </div>
                  <div className="min-w-0 flex-grow">
                    <h3 className="text-sm font-black dark:text-white uppercase truncate">{formatName(user.fullNameEnglish)}</h3>
                    <div className="flex items-center justify-between mt-1">
                      <p className="text-[8px] font-black text-emerald-500 uppercase tracking-widest">@{user.username}</p>
                      {request && (
                        <span className={`text-[7px] font-black uppercase px-2 py-0.5 rounded ${request.status === 'APPROVED' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-amber-500/10 text-amber-500'}`}>
                          {request.status}
                        </span>
                      )}
                    </div>
                    <p className="text-[9px] font-bold text-slate-400 mt-0.5">{user.region} Shard</p>
                  </div>
                </div>
              </div>
            );
          })}
          {filteredUsers.length === 0 && (
            <div className="col-span-full py-20 text-center opacity-30 text-[10px] font-black uppercase italic tracking-widest">No matching individual identities found</div>
          )}
        </div>
      )}

      {selectedUser && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-white dark:bg-slate-900 rounded-[3rem] w-full max-w-4xl shadow-2xl border border-white/10 p-10 md:p-12 animate-in zoom-in-95 duration-300 relative overflow-hidden flex flex-col max-h-[90vh]">
            <div className="absolute top-0 left-0 w-full h-1.5 bg-emerald-600"></div>
            <button onClick={() => setSelectedUser(null)} className="absolute top-8 right-8 text-slate-400 hover:text-slate-900 dark:hover:text-white z-20"><svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12"></path></svg></button>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-12 overflow-y-auto pr-4 custom-scrollbar">
              <div className="md:col-span-4 flex flex-col items-center text-center">
                <div className="w-48 h-48 rounded-[3rem] bg-slate-100 dark:bg-slate-800 p-1 mb-8 shadow-xl overflow-hidden border-2 border-emerald-500/20">
                   {selectedUser.privacySettings?.showProfilePicture && selectedUser.profilePicture ? (
                     <img src={selectedUser.profilePicture} className="w-full h-full object-cover rounded-[2.8rem]" alt="Profile" />
                   ) : (
                     <div className="w-full h-full flex items-center justify-center bg-slate-900 text-6xl font-black text-emerald-500 italic uppercase">
                       {selectedUser.fullNameEnglish.charAt(0)}
                     </div>
                   )}
                </div>
                <div className="space-y-2 w-full">
                   <h2 className="text-2xl font-black dark:text-white uppercase tracking-tighter italic">{formatName(selectedUser.fullNameEnglish)}</h2>
                   <div className="inline-flex px-3 py-1 bg-emerald-500/10 text-emerald-500 rounded-lg text-[10px] font-black uppercase tracking-[0.2em] border border-emerald-500/20">
                     Verified Citizen
                   </div>
                   
                   <div className="pt-6">
                      {currentUser && currentUser.id !== selectedUser.id && (
                        <>
                          {getRequestStatus(selectedUser.id) ? (
                            <div className={`p-4 rounded-2xl border text-[10px] font-black uppercase tracking-widest ${getRequestStatus(selectedUser.id)?.status === 'APPROVED' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500' : 'bg-amber-500/10 border-amber-500/20 text-amber-500'}`}>
                              {getRequestStatus(selectedUser.id)?.status === 'PENDING' ? 'Access Pending Approval' : 'Extended Access Granted'}
                            </div>
                          ) : (
                            <button 
                              onClick={() => onRequestData(selectedUser.id)}
                              className="w-full py-4 bg-emerald-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] shadow-lg shadow-emerald-600/20 hover:bg-emerald-500 transition-all active:scale-95"
                            >
                              Request More Data
                            </button>
                          )}
                        </>
                      )}
                   </div>

                   <div className="pt-8 flex flex-col items-center gap-2">
                      <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Credibility Index</p>
                      <div className="text-3xl font-black text-emerald-500 italic">{selectedUser.credibility_score}%</div>
                   </div>
                </div>
              </div>

              <div className="md:col-span-8 space-y-10">
                {(() => {
                  const req = getRequestStatus(selectedUser.id);
                  const isApproved = req?.status === 'APPROVED';
                  const fields = req?.approvedFields || [];

                  return (
                    <>
                      {/* IDENTITY SECTION */}
                      <section>
                        <div className="flex items-center justify-between mb-4">
                           <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Identity Matrix</h4>
                           {isApproved && <span className="text-[8px] font-black text-emerald-500 bg-emerald-500/5 px-2 py-0.5 rounded border border-emerald-500/10">Shared by User Approval</span>}
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                            <div className="p-4 bg-slate-50 dark:bg-slate-950/60 rounded-2xl border border-slate-100 dark:border-white/5">
                              <p className="text-[8px] font-black text-slate-400 uppercase mb-1">Age</p>
                              <p className="text-xs font-bold dark:text-white">{calculateAge(selectedUser.dateOfBirthGregorian)} Years</p>
                            </div>
                            <div className="p-4 bg-slate-50 dark:bg-slate-950/60 rounded-2xl border border-slate-100 dark:border-white/5">
                              <p className="text-[8px] font-black text-slate-400 uppercase mb-1">Gender</p>
                              <p className="text-xs font-bold dark:text-white uppercase">{selectedUser.gender}</p>
                            </div>
                            <div className="p-4 bg-slate-50 dark:bg-slate-950/60 rounded-2xl border border-slate-100 dark:border-white/5">
                              <p className="text-[8px] font-black text-slate-400 uppercase mb-1">Status</p>
                              <p className="text-xs font-bold text-emerald-500 uppercase">{getEmploymentStatus(selectedUser)}</p>
                            </div>
                            {isApproved && fields.includes('work_email') && (
                               <div className="col-span-full p-4 bg-emerald-500/5 rounded-2xl border border-emerald-500/10">
                                  <p className="text-[8px] font-black text-emerald-600 uppercase mb-1">Verified Work Email</p>
                                  <p className="text-xs font-bold dark:text-white">{selectedUser.businessEmail}</p>
                               </div>
                            )}
                        </div>
                      </section>

                      {/* BIO SECTION */}
                      {(selectedUser.privacySettings?.showBio || (isApproved && fields.includes('full_bio'))) && (
                        <section>
                          <div className="flex items-center justify-between mb-4">
                             <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Professional Bio</h4>
                             {isApproved && fields.includes('full_bio') && !selectedUser.privacySettings?.showBio && <span className="text-[8px] font-black text-emerald-500 bg-emerald-500/5 px-2 py-0.5 rounded border border-emerald-500/10">Shared by User Approval</span>}
                          </div>
                          <div className="p-6 bg-slate-50 dark:bg-slate-950 rounded-3xl border border-slate-100 dark:border-white/5">
                              <p className="text-sm font-bold dark:text-slate-300 leading-relaxed italic">
                                {selectedUser.bio}
                              </p>
                          </div>
                        </section>
                      )}

                      {/* EDUCATION SECTION */}
                      <section>
                        <div className="flex items-center justify-between mb-4">
                           <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Academic Registry</h4>
                           {isApproved && fields.includes('full_education') && <span className="text-[8px] font-black text-emerald-500 bg-emerald-500/5 px-2 py-0.5 rounded border border-emerald-500/10">Shared by User Approval</span>}
                        </div>
                        {isApproved && fields.includes('full_education') ? (
                          <div className="space-y-4">
                            {selectedUser.education.filter(e => e.verificationStatus === VerificationStatus.VERIFIED).map(edu => (
                              <div key={edu.id} className="p-5 bg-blue-500/5 rounded-2xl border border-blue-500/10">
                                <div className="flex justify-between items-start mb-2">
                                   <p className="text-xs font-black dark:text-white uppercase tracking-tight">{edu.educationLevel} in {edu.field}</p>
                                   <StatusBadge status={edu.verificationStatus} />
                                </div>
                                <p className="text-[10px] font-bold text-slate-400 uppercase">{edu.institution} • {edu.endDate ? new Date(edu.endDate).getFullYear() : 'N/A'}</p>
                                <div className="mt-3 grid grid-cols-2 gap-4">
                                   <div><p className="text-[7px] font-black text-slate-400 uppercase">Grade/GPA</p><p className="text-[10px] font-bold dark:text-white">{edu.gpa || 'N/A'}</p></div>
                                   <div><p className="text-[7px] font-black text-slate-400 uppercase">System ID</p><p className="text-[10px] font-mono dark:text-white">{edu.idNumber}</p></div>
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="p-5 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-100 dark:border-white/5 opacity-60">
                             <p className="text-xs font-bold dark:text-white">{getVerifiedEducation(selectedUser)}</p>
                             <p className="text-[7px] font-black text-slate-400 uppercase tracking-widest mt-2 italic">Detailed registry access restricted</p>
                          </div>
                        )}
                      </section>

                      {/* EMPLOYMENT SECTION */}
                      <section>
                         <div className="flex items-center justify-between mb-4">
                            <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Career Ledger</h4>
                            {isApproved && fields.includes('full_employment') && <span className="text-[8px] font-black text-emerald-500 bg-emerald-500/5 px-2 py-0.5 rounded border border-emerald-500/10">Shared by User Approval</span>}
                         </div>
                         {isApproved && fields.includes('full_employment') ? (
                           <div className="space-y-4">
                             {selectedUser.employment.filter(e => e.verificationStatus === VerificationStatus.VERIFIED).map(emp => (
                               <div key={emp.id} className="p-5 bg-emerald-500/5 rounded-2xl border border-emerald-500/10">
                                 <div className="flex justify-between items-start mb-2">
                                    <p className="text-xs font-black dark:text-white uppercase tracking-tight">{emp.role}</p>
                                    <StatusBadge status={emp.verificationStatus} />
                                 </div>
                                 <p className="text-[10px] font-bold text-slate-400 uppercase">{emp.company} • {emp.startDate} - {emp.isCurrent ? 'Current' : emp.endDate}</p>
                                 <div className="mt-3">
                                    <p className="text-[7px] font-black text-slate-400 uppercase">Reliability Index</p>
                                    <div className="flex gap-1 mt-1">
                                       {[1,2,3,4,5].map(i => <div key={i} className={`h-1 w-4 rounded-full ${i <= (emp.attendanceRating || 0) ? 'bg-emerald-500' : 'bg-slate-200 dark:bg-slate-800'}`}></div>)}
                                    </div>
                                 </div>
                               </div>
                             ))}
                           </div>
                         ) : (
                            <div className="p-5 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-100 dark:border-white/5 opacity-60">
                               <p className="text-xs font-bold dark:text-white uppercase">{getEmploymentStatus(selectedUser)}</p>
                               <p className="text-[7px] font-black text-slate-400 uppercase tracking-widest mt-2 italic">Professional payload access restricted</p>
                            </div>
                         )}
                      </section>

                      {/* SKILLS SECTION */}
                      {isApproved && selectedUser.skills.length > 0 && (
                        <section>
                           <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-4">Functional Shards</h4>
                           <div className="flex flex-wrap gap-2">
                              {selectedUser.skills.map(s => <span key={s} className="px-3 py-1 bg-emerald-500/10 text-emerald-600 rounded-lg text-[9px] font-black uppercase border border-emerald-500/20">{s}</span>)}
                           </div>
                        </section>
                      )}

                      {/* SECURITY SECTION */}
                      {isApproved && fields.includes('security_rating') && (
                        <section className="pt-6 border-t border-slate-100 dark:border-white/5">
                           <div className="p-4 bg-red-500/5 rounded-2xl border border-red-500/10 flex items-center justify-between">
                              <div>
                                 <p className="text-[8px] font-black text-red-500 uppercase mb-1">Shared Security Clearance Index</p>
                                 <p className="text-xs font-bold dark:text-white uppercase">{selectedUser.criminalStatus || 'CLEARED'}</p>
                              </div>
                              <div className="text-right">
                                 <p className="text-[8px] font-black text-red-400 uppercase mb-1">Risk Rating</p>
                                 <p className="text-lg font-black text-red-600 italic">{selectedUser.dangerRating || 0}/100</p>
                              </div>
                           </div>
                        </section>
                      )}
                    </>
                  );
                })()}
              </div>
            </div>
          </div>
        </div>
      )}
      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #10b981; border-radius: 20px; }
      `}</style>
    </div>
  );
};

export default GlobalUserLookup;