import React, { useState } from 'react';
import { UserProfile } from '../../types';

interface ProfileSetupProps {
  user: UserProfile;
  onComplete: (businessEmail: string, bio: string) => void;
}

const ProfileSetup: React.FC<ProfileSetupProps> = ({ user, onComplete }) => {
  const [email, setEmail] = useState('');
  const [bio, setBio] = useState('');
  const [error, setError] = useState('');

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes('@')) {
      setError('Please enter a valid business email address.');
      return;
    }
    if (bio.trim().length < 20) {
      setError('Professional bio must be at least 20 characters.');
      return;
    }
    onComplete(email, bio);
  };

  return (
    <div className="max-w-xl mx-auto py-20 px-6">
      <div className="bg-white dark:bg-slate-900 rounded-[3rem] shadow-2xl p-12 border border-slate-100 dark:border-white/5 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-emerald-600 to-emerald-400"></div>
        
        <div className="mb-10 text-center">
          <div className="w-16 h-16 bg-emerald-500/10 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <svg className="w-8 h-8 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg>
          </div>
          <h2 className="text-3xl font-black text-slate-900 dark:text-white tracking-tighter mb-2">Finalize Your Profile</h2>
          <p className="text-xs font-medium text-slate-500 max-w-xs mx-auto">Welcome, <span className="text-emerald-600 font-bold">{user.username}</span>. Please complete your professional node initialization.</p>
        </div>

        <form onSubmit={handleManualSubmit} className="space-y-6">
          <div>
            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2 block ml-1">Business Email Address</label>
            <input 
              type="email" 
              placeholder="e.g. workspace@company.gov.et" 
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-white/5 rounded-2xl py-4 px-6 text-sm font-bold dark:text-white outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
              value={email}
              onChange={(e) => { setEmail(e.target.value); setError(''); }}
              required
            />
          </div>

          <div>
            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2 block ml-1">Professional Bio</label>
            <textarea 
              placeholder="Describe your professional background and expertise..." 
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-white/5 rounded-2xl py-4 px-6 text-sm font-bold dark:text-white outline-none focus:ring-2 focus:ring-emerald-500 transition-all min-h-[120px]"
              value={bio}
              onChange={(e) => { setBio(e.target.value); setError(''); }}
              required
            />
          </div>

          {error && <p className="text-[10px] font-bold text-red-500 mt-2 ml-1">{error}</p>}

          <button type="submit" className="w-full bg-emerald-600 text-white py-5 rounded-[2rem] font-black text-[10px] uppercase tracking-[0.2em] shadow-xl shadow-emerald-600/20 hover:bg-emerald-500 hover:-translate-y-1 transition-all active:scale-95">
            Initialize Node & Enter Dashboard
          </button>
        </form>
      </div>
    </div>
  );
};

export default ProfileSetup;