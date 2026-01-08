
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserRole } from '../../types';

interface LoginProps {
  onLogin: (username: string, passwordRaw: string, role: UserRole) => { success: boolean, message?: string };
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>(UserRole.INDIVIDUAL);
  const [isFocused, setIsFocused] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const result = onLogin(username, password, role);
    if (result.success) {
      navigate('/dashboard');
    } else {
      setError(result.message || "Federal Identity Record not found.");
    }
  };

  const inputClass = (field: string) => `w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-white/5 rounded-xl py-3 px-4 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all outline-none font-bold text-xs dark:text-white placeholder:text-slate-400 ${isFocused === field ? 'shadow-lg shadow-emerald-500/10' : ''} ${error ? 'border-red-300 dark:border-red-900/50' : ''}`;
  
  const labelClass = "text-[9px] font-black uppercase tracking-[0.15em] text-slate-500 mb-1.5 block ml-1";

  return (
    <div className="max-w-md mx-auto py-16 px-6 relative">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-emerald-500/5 blur-[100px] rounded-full pointer-events-none -z-10"></div>

      <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-xl p-10 border border-slate-100 dark:border-white/5 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-600 via-emerald-400 to-blue-500"></div>
        
        <div className="mb-10 text-center">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[8px] font-black uppercase tracking-widest mb-4">
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path></svg>
            <span>Authorized Entry Only</span>
          </div>
          <h2 className="text-3xl font-black text-slate-900 dark:text-white tracking-tighter mb-2">Network Login</h2>
          <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border border-slate-100 dark:border-white/5 mt-4">
             <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Demo Matrix (PW: <span className="text-emerald-500">pass</span>)</p>
             <div className="grid grid-cols-2 gap-2 text-[9px] font-bold text-slate-500 uppercase">
                <div className="flex flex-col"><span>User: <span className="text-emerald-600 dark:text-emerald-400">user</span></span><span>Edu: <span className="text-emerald-600 dark:text-emerald-400">edu</span></span><span>Emp: <span className="text-emerald-600 dark:text-emerald-400">job</span></span></div>
                <div className="flex flex-col"><span>Sec: <span className="text-emerald-600 dark:text-emerald-400">sec</span></span><span>Bank: <span className="text-emerald-600 dark:text-emerald-400">mon</span></span><span>Admin: <span className="text-emerald-600 dark:text-emerald-400">admin</span></span></div>
             </div>
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-900/30 rounded-2xl flex items-start space-x-3 animate-in fade-in slide-in-from-top-2">
            <svg className="w-5 h-5 text-red-500 mt-0.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
            <p className="text-[10px] font-bold text-red-600 dark:text-red-400 leading-relaxed">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="relative">
            <label className={labelClass}>National Username</label>
            <div className="relative group">
              <input 
                type="text" 
                required 
                className={inputClass('username')} 
                value={username} 
                onChange={e => setUsername(e.target.value)} 
                onFocus={() => setIsFocused('username')}
                onBlur={() => setIsFocused(null)}
                placeholder="Citizen Alias"
              />
              <div className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 pointer-events-none">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path></svg>
              </div>
            </div>
          </div>
          
          <div>
            <label className={labelClass}>Access Profile</label>
            <div className="relative">
              <select 
                className={`${inputClass('role')} appearance-none pr-10`} 
                value={role} 
                onChange={e => setRole(e.target.value as UserRole)}
                onFocus={() => setIsFocused('role')}
                onBlur={() => setIsFocused(null)}
              >
                <option value={UserRole.INDIVIDUAL}>Individual User</option>
                <option value={UserRole.VERIFIER_EDUCATION}>Education Verifier</option>
                <option value={UserRole.VERIFIER_EMPLOYMENT}>Employment Verifier</option>
                <option value={UserRole.VERIFIER_SECURITY}>Security Verifier</option>
                <option value={UserRole.VERIFIER_FINANCIAL}>Financial Verifier</option>
                <option value={UserRole.ADMIN}>Admin</option>
              </select>
              <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M19 9l-7 7-7-7"></path></svg>
              </div>
            </div>
          </div>

          <div>
            <label className={labelClass}>Vault Key (Password)</label>
            <input 
              type="password" 
              required 
              className={inputClass('password')} 
              value={password}
              onChange={e => setPassword(e.target.value)}
              onFocus={() => setIsFocused('password')}
              onBlur={() => setIsFocused(null)}
              placeholder="••••••••••••" 
            />
          </div>

          <div className="pt-2">
            <button type="submit" className="group relative w-full bg-emerald-600 text-white py-4 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] shadow-lg shadow-emerald-600/20 hover:bg-emerald-500 hover:-translate-y-1 active:scale-95 transition-all overflow-hidden">
              <span className="relative z-10">Initialize Session</span>
              <div className="absolute inset-0 bg-white/10 translate-x-full group-hover:translate-x-0 transition-transform duration-500"></div>
            </button>
          </div>
        </form>

        <div className="mt-10 pt-8 border-t border-slate-50 dark:border-white/5 flex flex-col items-center">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">No Digital ID yet?</p>
          <button 
            type="button"
            onClick={() => navigate('/signup')} 
            className="px-6 py-2.5 bg-slate-100 dark:bg-slate-800 rounded-xl text-[9px] font-black uppercase tracking-widest text-slate-900 dark:text-white hover:bg-emerald-600 hover:text-white transition-all border border-transparent hover:border-emerald-500/20"
          >
            Create Federal Identity
          </button>
        </div>
      </div>
    </div>
  );
};

export default Login;
