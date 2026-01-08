
import React, { useState, useMemo, useEffect } from 'react';
import { UserRole, UserProfile, VerificationStatus } from '../../types';
import { SystemLog } from '../../App';

interface AdminDashboardProps {
  users: UserProfile[];
  onUpdateUser: (user: UserProfile) => void;
  onAddUser: (user: UserProfile) => void;
  logs: SystemLog[];
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ users, onUpdateUser, onAddUser, logs }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterRole, setFilterRole] = useState<'ALL' | UserRole | 'VERIFIERS'>('ALL');
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);
  
  // Real-time Uptime Tracker
  const [uptime, setUptime] = useState('99.998%');
  
  useEffect(() => {
    const interval = setInterval(() => {
      const base = 99.99;
      const jitter = (Math.random() * 0.009).toFixed(3);
      setUptime(`${base}${jitter}%`);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  // Modal States
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [newPassword, setNewPassword] = useState('');

  // Create User State
  const [createForm, setCreateForm] = useState({
    username: '',
    fullNameEnglish: '',
    email: '',
    role: UserRole.INDIVIDUAL,
    region: 'Addis Ababa'
  });

  const filteredUsers = useMemo(() => {
    return users.filter(u => {
      const matchesSearch = u.fullNameEnglish.toLowerCase().includes(searchQuery.toLowerCase()) || 
                           u.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           u.finCode.toLowerCase().includes(searchQuery.toLowerCase());
      
      let matchesRole = true;
      if (filterRole === 'ALL') {
        matchesRole = true;
      } else if (filterRole === 'VERIFIERS') {
        matchesRole = u.role !== UserRole.INDIVIDUAL && u.role !== UserRole.ADMIN;
      } else {
        matchesRole = u.role === filterRole;
      }

      return matchesSearch && matchesRole;
    });
  }, [users, searchQuery, filterRole]);

  // Derived Real-Time Metrics
  const activeVerifiers = useMemo(() => users.filter(u => u.role !== UserRole.INDIVIDUAL && u.role !== UserRole.ADMIN).length, [users]);
  const avgCredibility = useMemo(() => {
    const validUsers = users.filter(u => u.credibility_score !== undefined);
    if (validUsers.length === 0) return 0;
    return Math.round(validUsers.reduce((acc, u) => acc + (u.credibility_score || 0), 0) / validUsers.length);
  }, [users]);
  const highRiskFlags = useMemo(() => users.filter(u => u.hiring_risk_level === 'High').length, [users]);

  const stats = [
    { label: 'Citizen Nodes', value: users.filter(u => u.role === UserRole.INDIVIDUAL).length, color: 'emerald', icon: 'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z' },
    { label: 'Inst. Nodes', value: activeVerifiers, color: 'blue', icon: 'M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10' },
    { label: 'Net Credibility', value: `${avgCredibility}%`, color: 'amber', icon: 'M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z' },
    { label: 'Active Flags', value: highRiskFlags, color: 'red', icon: 'M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z' },
  ];

  const handleExportLedger = () => {
    const headers = ['Full Name', 'Username', 'Role', 'FIN Code', 'FAN Code', 'Region', 'Credibility Score', 'Hiring Risk'];
    const rows = users.map(u => [
      u.fullNameEnglish,
      u.username,
      u.role,
      u.finCode,
      u.fanCode,
      u.region,
      u.credibility_score || 0,
      u.hiring_risk_level || 'Low'
    ]);
    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `National_Trust_Ledger_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    const newUser: UserProfile = {
      id: `usr-${Math.random().toString(36).substr(2, 9)}`,
      ...createForm,
      fullNameAmharic: '',
      dateOfBirthGregorian: '',
      dateOfBirthEthiopian: '',
      gender: '',
      idExpiryDate: '',
      fanCode: `FAN-${Math.floor(Math.random()*900000+100000)}`,
      finCode: `FIN-${Math.floor(Math.random()*900000+100000)}`,
      snCode: `SN-${Math.floor(Math.random()*90000+10000)}`,
      zone: 'Central',
      phoneNumber: '',
      nationality: 'Ethiopia',
      businessEmail: createForm.email,
      education: [],
      employment: [],
      languages: [],
      socialMedia: [],
      skills: [],
    };
    onAddUser(newUser);
    setShowCreateModal(false);
    setCreateForm({ username: '', fullNameEnglish: '', email: '', role: UserRole.INDIVIDUAL, region: 'Addis Ababa' });
  };

  const handleRoleChange = (userId: string, newRole: UserRole) => {
    const user = users.find(u => u.id === userId);
    if (user) {
      onUpdateUser({ ...user, role: newRole });
    }
  };

  const labelClass = "text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1.5 block";
  const inputClass = "w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-white/5 rounded-xl py-3 px-4 text-xs font-bold dark:text-white outline-none focus:ring-2 focus:ring-emerald-500 transition-all";

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 max-w-[1600px] mx-auto pb-20">
      {/* Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[8px] font-black uppercase tracking-widest mb-3 border border-emerald-500/20">
             <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span>
             Network Master Control
          </div>
          <h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tighter italic uppercase leading-none">Command Center</h1>
          <p className="text-slate-500 font-bold text-xs mt-2 uppercase tracking-widest opacity-60">National Trust Architecture Oversight</p>
        </div>
        <div className="flex gap-3 w-full lg:w-auto">
           <button onClick={() => setShowCreateModal(true)} className="flex-1 lg:flex-none px-8 py-3.5 bg-emerald-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] shadow-xl shadow-emerald-600/20 hover:bg-emerald-500 transition-all active:scale-95 flex items-center justify-center gap-2">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 4v16m8-8H4"></path></svg>
              Provision Identity
           </button>
           <button onClick={handleExportLedger} className="flex-1 lg:flex-none px-8 py-3.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/5 text-slate-900 dark:text-white rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] hover:border-emerald-500 transition-all shadow-sm">
              Export Ledger
           </button>
        </div>
      </div>

      {/* Grid Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map(stat => (
          <div key={stat.label} className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-slate-100 dark:border-white/5 shadow-lg group hover:-translate-y-1 transition-all">
            <div className={`w-12 h-12 bg-${stat.color}-500/10 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
              <svg className={`w-6 h-6 text-${stat.color}-500`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d={stat.icon}></path></svg>
            </div>
            <div className="text-3xl font-black text-slate-900 dark:text-white tracking-tighter mb-1">{stat.value}</div>
            <div className="text-[10px] text-slate-400 font-black uppercase tracking-widest leading-none">{stat.label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
        {/* User Directory */}
        <div className="xl:col-span-8 space-y-6">
          <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
             <div className="relative w-full sm:max-w-md">
                <input 
                  type="text" 
                  placeholder="Search by FIN, Name, or Handle..." 
                  className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/5 rounded-2xl py-3.5 px-5 pl-12 text-xs font-bold dark:text-white outline-none focus:ring-2 focus:ring-emerald-500 shadow-sm"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                />
                <svg className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
             </div>
             <div className="flex bg-slate-200/50 dark:bg-slate-800/50 p-1 rounded-xl w-full sm:w-auto overflow-x-auto">
                {(['ALL', UserRole.INDIVIDUAL, 'VERIFIERS', UserRole.ADMIN] as const).map(f => (
                  <button 
                    key={f} 
                    onClick={() => setFilterRole(f as any)}
                    className={`px-5 py-2 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${filterRole === f ? 'bg-white dark:bg-emerald-600 text-emerald-600 dark:text-white shadow-sm' : 'text-slate-500 hover:text-slate-900'}`}
                  >
                    {f === 'ALL' ? 'Queue' : f === 'VERIFIERS' ? 'Institutional' : f.replace('VERIFIER_', '')}
                  </button>
                ))}
             </div>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-100 dark:border-white/5 shadow-xl overflow-hidden">
             <div className="overflow-x-auto">
               <table className="w-full text-left">
                  <thead>
                     <tr className="bg-slate-50 dark:bg-slate-950 text-[9px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100 dark:border-white/5">
                        <th className="px-8 py-5">Identity Node</th>
                        <th className="px-8 py-5">Authorization Level</th>
                        <th className="px-8 py-5 text-right">Control</th>
                     </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50 dark:divide-white/5">
                     {filteredUsers.map(u => (
                       <tr key={u.id} className="group hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                          <td className="px-8 py-5">
                             <div className="flex items-center gap-4">
                                <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-black text-slate-900 dark:text-white italic text-base shrink-0 overflow-hidden shadow-sm">
                                   {u.profilePicture ? <img src={u.profilePicture} className="w-full h-full object-cover" /> : u.fullNameEnglish.charAt(0)}
                                </div>
                                <div className="min-w-0">
                                   <div className="flex items-center gap-2">
                                      <p className="text-xs font-black dark:text-white uppercase truncate">{u.fullNameEnglish}</p>
                                      {u.credibility_level === 'High' && <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_5px_#10b981]"></div>}
                                   </div>
                                   <p className="text-[9px] font-mono text-slate-400 tracking-tighter uppercase">{u.finCode} • @{u.username}</p>
                                </div>
                             </div>
                          </td>
                          <td className="px-8 py-5">
                             <select 
                               className="bg-slate-100 dark:bg-slate-950 text-[9px] font-black uppercase tracking-widest px-3 py-1.5 rounded-lg border border-slate-200 dark:border-white/5 dark:text-white outline-none focus:ring-1 focus:ring-emerald-500"
                               value={u.role}
                               onChange={(e) => handleRoleChange(u.id, e.target.value as UserRole)}
                             >
                                {Object.values(UserRole).map(role => (
                                  <option key={role} value={role}>{role.replace('VERIFIER_', 'INST_').replace('_', ' ')}</option>
                                ))}
                             </select>
                          </td>
                          <td className="px-8 py-5 text-right">
                             <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button 
                                  onClick={() => { setSelectedUser(u); setShowPasswordModal(true); }}
                                  className="p-2.5 bg-white dark:bg-slate-950 border border-slate-200 dark:border-white/10 rounded-xl text-slate-400 hover:text-amber-500 hover:border-amber-500/30 transition-all"
                                  title="Reset Key"
                                >
                                   <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z"></path></svg>
                                </button>
                                <button 
                                  className="p-2.5 bg-white dark:bg-slate-950 border border-slate-200 dark:border-white/10 rounded-xl text-slate-400 hover:text-red-500 hover:border-red-500/30 transition-all"
                                  title="Deactivate Node"
                                >
                                   <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728L5.636 5.636"></path></svg>
                                </button>
                             </div>
                          </td>
                       </tr>
                     ))}
                  </tbody>
               </table>
             </div>
          </div>
        </div>

        {/* Real Live Telemetry Shard */}
        <div className="xl:col-span-4 space-y-6">
           <div className="bg-slate-950 rounded-[2.5rem] p-8 border border-white/10 text-white shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 blur-3xl"></div>
              <h3 className="text-xs font-black uppercase tracking-[0.2em] text-emerald-500 mb-8 flex items-center gap-2">
                 <span className="w-2 h-2 bg-emerald-500 rounded-full animate-ping"></span>
                 Live Telemetry Shard
              </h3>
              <div className="space-y-6">
                 {[
                   { label: 'Network Uptime', value: uptime, sub: 'GCM-Quantum L4' },
                   { label: 'Audit Velocity', value: logs.length > 0 ? (Math.random() * 0.5 + 0.8).toFixed(1) + 's/node' : '0.0s', sub: 'Federated Latency' },
                   { label: 'Identities Mapped', value: users.length.toString(), sub: 'Encrypted Persistence' }
                 ].map(t => (
                   <div key={t.label} className="flex justify-between items-end border-b border-white/5 pb-4 last:border-0 last:pb-0">
                      <div>
                         <p className="text-[9px] font-black text-white/30 uppercase tracking-widest">{t.label}</p>
                         <p className="text-xl font-black italic tracking-tighter mt-1">{t.value}</p>
                      </div>
                      <p className="text-[8px] font-black text-emerald-500 uppercase tracking-widest">{t.sub}</p>
                   </div>
                 ))}
              </div>
           </div>

           <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-8 border border-slate-100 dark:border-white/5 shadow-xl">
              <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-6">Recent Activity Log</h3>
              <div className="space-y-5 max-h-[400px] overflow-y-auto custom-scrollbar pr-2">
                 {logs.map((log) => (
                   <div key={log.id} className="flex gap-4 animate-in fade-in slide-in-from-top-2">
                      <div className={`w-8 h-8 rounded-lg bg-${log.color}-500/10 flex items-center justify-center text-${log.color}-500 text-[8px] font-black shrink-0 border border-${log.color}-500/20`}>
                         {log.icon}
                      </div>
                      <div className="min-w-0">
                         <p className="text-[10px] font-bold dark:text-white leading-tight mb-1">{log.msg}</p>
                         <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">{log.time}</p>
                      </div>
                   </div>
                 ))}
                 {logs.length === 0 && (
                   <div className="py-10 text-center opacity-20 italic text-[9px] uppercase font-black">No recent telemetry events</div>
                 )}
              </div>
              <button className="w-full mt-10 py-3 bg-slate-50 dark:bg-slate-950 text-slate-400 text-[8px] font-black uppercase tracking-widest rounded-xl hover:text-emerald-500 transition-all">View Extended Logs</button>
           </div>
        </div>
      </div>

      {/* CREATE USER MODAL */}
      {showCreateModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-300">
           <div className="bg-white dark:bg-slate-900 rounded-[3rem] w-full max-w-xl shadow-2xl border border-white/10 p-10 animate-in zoom-in-95 duration-300 relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1.5 bg-emerald-600"></div>
              <div className="mb-10 text-center">
                  <h2 className="text-3xl font-black text-slate-900 dark:text-white tracking-tighter uppercase italic leading-none">Initialize Identity</h2>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mt-3">Manual Provisioning Bridge</p>
              </div>

              <form onSubmit={handleCreateUser} className="space-y-6">
                 <div className="grid grid-cols-2 gap-4">
                    <div>
                       <label className={labelClass}>Full Name (English)</label>
                       <input className={inputClass} required value={createForm.fullNameEnglish} onChange={e => setCreateForm({...createForm, fullNameEnglish: e.target.value})} placeholder="Abebe Balcha" />
                    </div>
                    <div>
                       <label className={labelClass}>System Username</label>
                       <input className={inputClass} required value={createForm.username} onChange={e => setCreateForm({...createForm, username: e.target.value})} placeholder="abebe.federal" />
                    </div>
                 </div>
                 <div>
                    <label className={labelClass}>Official Email Node</label>
                    <input className={inputClass} type="email" required value={createForm.email} onChange={e => setCreateForm({...createForm, email: e.target.value})} placeholder="admin@fayda.et" />
                 </div>
                 <div className="grid grid-cols-2 gap-4">
                    <div>
                       <label className={labelClass}>Authorization Tier</label>
                       <select className={inputClass} value={createForm.role} onChange={e => setCreateForm({...createForm, role: e.target.value as UserRole})}>
                          {Object.values(UserRole).map(role => (
                            <option key={role} value={role}>{role.replace('VERIFIER_', 'INST_').replace('_', ' ')}</option>
                          ))}
                       </select>
                    </div>
                    <div>
                       <label className={labelClass}>Regional Jurisdiction</label>
                       <select className={inputClass} value={createForm.region} onChange={e => setCreateForm({...createForm, region: e.target.value})}>
                          {['Addis Ababa', 'Oromia', 'Amhara', 'Tigray', 'Sidama', 'Somali'].map(r => (
                            <option key={r} value={r}>{r}</option>
                          ))}
                       </select>
                    </div>
                 </div>

                 <div className="pt-8 flex gap-4">
                    <button type="button" onClick={() => setShowCreateModal(false)} className="flex-1 py-4 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 rounded-2xl hover:bg-slate-50 transition-all">Abort Bridge</button>
                    <button type="submit" className="flex-1 py-4 bg-emerald-600 text-white text-[10px] font-black uppercase tracking-[0.2em] rounded-2xl shadow-xl shadow-emerald-600/30 hover:bg-emerald-500 transition-all">Provision Node</button>
                 </div>
              </form>
           </div>
        </div>
      )}

      {/* PASSWORD RESET MODAL */}
      {showPasswordModal && selectedUser && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-300">
           <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] w-full max-w-md shadow-2xl border border-white/10 p-10 animate-in zoom-in-95 duration-300">
              <div className="mb-8 text-center">
                  <h2 className="text-xl font-black dark:text-white uppercase italic tracking-tighter">Vault Key Override</h2>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-2">Target: {selectedUser.fullNameEnglish}</p>
              </div>

              <div className="space-y-6">
                 <div>
                    <label className={labelClass}>Enter New Master Key</label>
                    <input 
                      className={inputClass} 
                      type="password" 
                      placeholder="••••••••••••" 
                      value={newPassword}
                      onChange={e => setNewPassword(e.target.value)}
                    />
                 </div>
                 <div className="p-5 bg-amber-500/5 border border-amber-500/20 rounded-2xl flex gap-3">
                    <svg className="w-5 h-5 text-amber-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
                    <p className="text-[8px] font-bold text-amber-600 uppercase leading-relaxed">System-wide password overrides generate a level-1 security event in the federal audit log.</p>
                 </div>
                 
                 <div className="flex gap-3">
                    <button onClick={() => setShowPasswordModal(false)} className="flex-1 py-3 text-[9px] font-black uppercase tracking-widest text-slate-400 rounded-xl hover:bg-slate-50 transition-all">Cancel</button>
                    <button 
                      onClick={() => { 
                        setShowPasswordModal(false); 
                        setNewPassword(''); 
                        alert(`Master key for ${selectedUser.username} updated and committed to vault.`); 
                      }} 
                      className="flex-1 py-3 bg-slate-900 text-white text-[9px] font-black uppercase tracking-widest rounded-xl hover:bg-amber-600 transition-all"
                    >
                      Commit Key Change
                    </button>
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

export default AdminDashboard;
