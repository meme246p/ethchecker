
import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ETHIOPIAN_REGIONS, REGION_ZONES } from '../../constants';
import { UserRole, UserProfile } from '../../types';

// Helper for date conversion
const getEthiopianDate = (gregDate: Date) => {
  const year = gregDate.getFullYear() - 8;
  const month = (gregDate.getMonth() + 4) % 12 || 12;
  const day = (gregDate.getDate() + 10) % 30 || 1;
  return { d: day.toString().padStart(2, '0'), m: month.toString().padStart(2, '0'), y: year.toString() };
};

// --- Interfaces ---
interface FilePreviews {
  front?: string;
  back?: string;
  frontType?: string;
  backType?: string;
}

interface SignupProps {
  onSignup: (userData: Partial<UserProfile> & { password?: string }) => void;
}

// --- Custom Components ---
const DateSegmentInput = ({ value, onChange, placeholder, maxLen = 2 }: { value: string, onChange: (v: string) => void, placeholder: string, maxLen?: number }) => (
  <input
    type="text"
    placeholder={placeholder}
    className="w-full bg-slate-100 dark:bg-slate-800/50 border border-slate-200 dark:border-white/5 rounded-lg py-2 text-center text-xs font-bold focus:ring-2 focus:ring-emerald-500 outline-none transition-all placeholder:text-slate-400 dark:text-white"
    value={value}
    onChange={(e) => {
      const v = e.target.value.replace(/\D/g, '').slice(0, maxLen);
      onChange(v);
    }}
  />
);

const SearchableList = ({ items, selected, onSelect, placeholder, disabled }: { items: string[], selected: string, onSelect: (v: string) => void, placeholder: string, disabled?: boolean }) => {
  const [search, setSearch] = useState('');
  const filtered = useMemo(() => items.filter(i => i.toLowerCase().includes(search.toLowerCase())), [items, search]);

  return (
    <div className={`space-y-3 transition-all duration-500 ${disabled ? 'opacity-30 pointer-events-none grayscale' : 'opacity-100'}`}>
      <div className="relative">
        <input 
          type="text" 
          placeholder={placeholder} 
          className="w-full bg-slate-100 dark:bg-slate-800/80 backdrop-blur-md rounded-xl p-3 text-xs font-bold focus:ring-2 focus:ring-emerald-500 outline-none pr-10 dark:text-white border border-slate-200 dark:border-white/5"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <svg className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
      </div>
      <div className="max-h-[250px] overflow-y-auto grid grid-cols-1 gap-1.5 pr-2 scrollbar-thin scrollbar-thumb-slate-300 dark:scrollbar-thumb-slate-700">
        {filtered.map(item => (
          <button
            key={item}
            type="button"
            onClick={() => onSelect(item)}
            className={`flex items-center justify-between px-4 py-3 rounded-xl text-left text-[10px] font-black uppercase tracking-widest transition-all border-2 ${selected === item ? 'bg-emerald-600 border-emerald-600 text-white shadow-lg' : 'bg-white dark:bg-slate-900 border-slate-100 dark:border-white/5 text-slate-600 dark:text-slate-300 hover:border-emerald-500'}`}
          >
            <span>{item}</span>
            {selected === item && (
              <div className="w-4 h-4 bg-white rounded-full flex items-center justify-center">
                <svg className="w-2.5 h-2.5 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg>
              </div>
            )}
          </button>
        ))}
        {filtered.length === 0 && <p className="text-center text-[9px] font-black uppercase tracking-widest text-slate-400 py-6 italic opacity-50">Zero matches</p>}
      </div>
    </div>
  );
};

const Signup: React.FC<SignupProps> = ({ onSignup }) => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  
  const [formData, setFormData] = useState({
    firstNameEnglish: '',
    middleNameEnglish: '',
    lastNameEnglish: '',
    firstNameAmharic: '',
    middleNameAmharic: '',
    lastNameAmharic: '',
    gender: 'Male',
    nationality: 'Ethiopia',
    finCode: '',
    fanCode: '',
    snCode: '',
    region: '',
    zone: '',
    email: '',
    username: '',
    password: '',
    confirmPassword: '',
    phoneNumber: '',
  });

  const [dob, setDob] = useState({ d: '', m: '', y: '' });
  const [dobEth, setDobEth] = useState({ d: '', m: '', y: '' });
  const [expDate, setExpDate] = useState({ d: '', m: '', y: '' });
  const [previews, setPreviews] = useState<FilePreviews>({});

  const validateDate = (dStr: string, mStr: string, yStr: string) => {
    if (!dStr || !mStr || yStr.length < 4) return null;
    const day = parseInt(dStr);
    const month = parseInt(mStr);
    const year = parseInt(yStr);
    const date = new Date(year, month - 1, day);
    if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return null;
    return isNaN(date.getTime()) ? null : date;
  };

  const passwordReqs = useMemo(() => ([
    { id: 'len', label: '12+ chars', met: formData.password.length >= 12 },
    { id: 'upper', label: 'Uppercase', met: /[A-Z]/.test(formData.password) },
    { id: 'num', label: 'Numeric', met: /[0-9]/.test(formData.password) },
    { id: 'spec', label: 'Special', met: /[!@#$%^&*(),.?":{}|<>]/.test(formData.password) },
  ]), [formData.password]);

  const passwordMetCount = passwordReqs.filter(r => r.met).length;
  const passwordsMatch = formData.password.length > 0 && formData.password === formData.confirmPassword;

  const canGoNext = useMemo(() => {
    const birthDate = validateDate(dob.d, dob.m, dob.y);
    const expiry = validateDate(expDate.d, expDate.m, expDate.y);
    switch(step) {
      case 1: {
        const now = new Date();
        // Logical check: Date must be valid, not in future, and user should be under 120 years old
        const minDate = new Date(now.getFullYear() - 120, now.getMonth(), now.getDate());
        const isLogical = birthDate !== null && birthDate <= now && birthDate >= minDate;
        return formData.firstNameEnglish.trim().length >= 2 && formData.firstNameAmharic.trim().length >= 2 && isLogical;
      }
      case 2: return formData.finCode.length > 5 && formData.fanCode.length > 5 && expiry !== null && expiry > new Date() && !!previews.front && !!previews.back;
      case 3: return !!formData.region && !!formData.zone;
      case 4: return formData.email.includes('@') && formData.username.length > 3 && passwordMetCount === 4 && passwordsMatch;
      default: return false;
    }
  }, [step, formData, dob, expDate, previews, passwordMetCount, passwordsMatch]);

  useEffect(() => {
    const date = validateDate(dob.d, dob.m, dob.y);
    // Show conversion as long as the date is valid Gregorian, 
    // even if it's "illogical" (canGoNext handles the actual blockage)
    if (date !== null) setDobEth(getEthiopianDate(date));
    else setDobEth({ d: '', m: '', y: '' });
  }, [dob]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, side: 'front' | 'back') => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const result = ev.target?.result as string;
      setPreviews(prev => ({ ...prev, [side]: result, [`${side}Type`]: file.type }));
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const inputStyles = "w-full bg-slate-100 dark:bg-slate-900 border border-slate-100 dark:border-white/5 rounded-xl py-2.5 px-4 text-xs font-bold dark:text-white focus:ring-2 focus:ring-emerald-500 transition-all placeholder:text-slate-400 outline-none";
  const labelStyles = "text-[9px] font-black uppercase tracking-[0.15em] text-slate-500 mb-1.5 block ml-1";

  const renderStepHeader = (title: string, subtitle: string) => (
    <div className="mb-8 text-center">
      <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[8px] font-black uppercase tracking-widest mb-3">
        <span className="w-1 h-1 bg-emerald-500 rounded-full animate-pulse"></span>
        <span>Federal Phase {step} / 4</span>
      </div>
      <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight mb-2">{title}</h2>
      <p className="text-slate-500 font-bold text-xs max-w-md mx-auto leading-relaxed">{subtitle}</p>
    </div>
  );

  const handleFinalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canGoNext) return;

    const birthDate = validateDate(dob.d, dob.m, dob.y);
    const expiry = validateDate(expDate.d, expDate.m, expDate.y);

    const profileData: Partial<UserProfile> & { password?: string } = {
      username: formData.username,
      password: formData.password, // Plain text for hashing in App.tsx
      email: formData.email,
      fullNameEnglish: `${formData.firstNameEnglish} ${formData.middleNameEnglish} ${formData.lastNameEnglish}`,
      fullNameAmharic: `${formData.firstNameAmharic} ${formData.middleNameAmharic} ${formData.lastNameAmharic}`,
      role: UserRole.INDIVIDUAL,
      dateOfBirthGregorian: birthDate?.toISOString() || '',
      dateOfBirthEthiopian: `${dobEth.d}/${dobEth.m}/${dobEth.y}`,
      idExpiryDate: expiry?.toISOString().split('T')[0] || '',
      finCode: formData.finCode,
      fanCode: formData.fanCode,
      snCode: formData.snCode,
      region: formData.region,
      zone: formData.zone,
      phoneNumber: formData.phoneNumber,
      nationality: formData.nationality,
      gender: formData.gender,
    };

    onSignup(profileData);
    navigate('/login');
  };

  return (
    <div className="max-w-3xl mx-auto py-10 px-6 relative">
      {/* Background Decor */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 blur-[80px] rounded-full -z-10"></div>
      
      {/* Progress Architecture */}
      <div className="flex justify-between items-center mb-12 px-8 relative">
        <div className="absolute top-1/2 left-0 w-full h-0.5 bg-slate-100 dark:bg-slate-800 -translate-y-1/2 -z-10 rounded-full"></div>
        <div className="absolute top-1/2 left-0 h-0.5 bg-emerald-500 -translate-y-1/2 -z-10 transition-all duration-1000 ease-out rounded-full shadow-[0_0_10px_rgba(16,185,129,0.3)]" style={{ width: `${((step - 1) / 3) * 100}%` }}></div>
        {[1, 2, 3, 4].map(i => (
          <div key={i} className={`relative z-10 w-10 h-10 rounded-xl flex items-center justify-center text-xs font-black transition-all duration-500 ${step >= i ? 'bg-emerald-600 text-white shadow-lg scale-110' : 'bg-white dark:bg-slate-900 border border-slate-100 dark:border-white/5 text-slate-300'}`}>
            {step > i ? (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg>
            ) : i}
          </div>
        ))}
      </div>

      <form onSubmit={step === 4 ? handleFinalSubmit : (e) => e.preventDefault()} className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-100 dark:border-white/5 shadow-xl p-8 md:p-10 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-600 to-emerald-400"></div>
        
        {step === 1 && (
          <div className="animate-in fade-in slide-in-from-right-4 duration-500">
            {renderStepHeader("Citizen Identity", "Initialize your official legal profile.")}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="space-y-6">
                <div>
                  <label className={labelStyles}>Name (English)</label>
                  <div className="space-y-2">
                    <input type="text" className={inputStyles} placeholder="First Name" value={formData.firstNameEnglish} onChange={e => setFormData({...formData, firstNameEnglish: e.target.value})} />
                    <div className="grid grid-cols-2 gap-2">
                      <input type="text" className={inputStyles} placeholder="Middle" value={formData.middleNameEnglish} onChange={e => setFormData({...formData, middleNameEnglish: e.target.value})} />
                      <input type="text" className={inputStyles} placeholder="Last" value={formData.lastNameEnglish} onChange={e => setFormData({...formData, lastNameEnglish: e.target.value})} />
                    </div>
                  </div>
                </div>
                <div>
                  <label className={labelStyles}>የአማርኛ ስም (Amharic)</label>
                  <div className="space-y-2">
                    <input type="text" className={inputStyles} placeholder="የመጀመሪያ ስም" value={formData.firstNameAmharic} onChange={e => setFormData({...formData, firstNameAmharic: e.target.value})} />
                    <div className="grid grid-cols-2 gap-2">
                      <input type="text" className={inputStyles} placeholder="የአባት" value={formData.middleNameAmharic} onChange={e => setFormData({...formData, middleNameAmharic: e.target.value})} />
                      <input type="text" className={inputStyles} placeholder="የአያት" value={formData.lastNameAmharic} onChange={e => setFormData({...formData, lastNameAmharic: e.target.value})} />
                    </div>
                  </div>
                </div>
              </div>
              <div className="bg-slate-50 dark:bg-slate-950 p-6 rounded-3xl border border-slate-100 dark:border-white/5 self-center">
                <label className={labelStyles}>Date of Birth</label>
                <div className="flex gap-2 mb-6">
                  <DateSegmentInput value={dob.d} onChange={v => setDob({...dob, d: v})} placeholder="DD" />
                  <DateSegmentInput value={dob.m} onChange={v => setDob({...dob, m: v})} placeholder="MM" />
                  <DateSegmentInput value={dob.y} onChange={v => setDob({...dob, y: v})} placeholder="YYYY" maxLen={4} />
                </div>
                <div className="relative p-5 bg-emerald-600 rounded-2xl shadow-lg text-center overflow-hidden">
                  <p className="text-[8px] font-black text-white/60 uppercase tracking-widest mb-1">Ethiopian Sync</p>
                  <p className="text-lg font-black text-white tracking-widest font-mono">
                    {dobEth.d ? `${dobEth.d}•${dobEth.m}•${dobEth.y}` : '--•--•----'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="animate-in fade-in slide-in-from-right-4 duration-500">
            {renderStepHeader("Document Ledger", "Capture and synchronize federal credentials.")}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
              {['FIN', 'FAN', 'SN'].map(code => (
                <div key={code} className="bg-slate-50 dark:bg-slate-950 p-4 rounded-xl border border-slate-100 dark:border-white/5">
                  <label className={labelStyles}>{code} ID</label>
                  <input type="text" className="w-full bg-transparent border-none text-base font-black tracking-widest text-emerald-600 dark:text-emerald-400 focus:ring-0 placeholder:text-slate-300 dark:placeholder:text-slate-700 p-0" placeholder={`${code}-XXXXXX`} value={formData[`${code.toLowerCase()}Code` as keyof typeof formData]} onChange={e => setFormData({...formData, [`${code.toLowerCase()}Code`]: e.target.value})} />
                </div>
              ))}
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              {['front', 'back'].map(side => (
                <div key={side}>
                  <label className={labelStyles}>ID Capture ({side.toUpperCase()})</label>
                  <label className="block w-full aspect-[4/2.5] bg-slate-50 dark:bg-slate-950 border-2 border-dashed border-slate-200 dark:border-white/10 rounded-2xl relative overflow-hidden group cursor-pointer hover:border-emerald-500 transition-all">
                    {previews[side as 'front'|'back'] ? (
                      <img src={previews[side as 'front'|'back']} className="w-full h-full object-cover" alt={side} />
                    ) : (
                      <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-300 group-hover:text-emerald-500">
                        <svg className="w-8 h-8 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812-1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"></path></svg>
                        <p className="text-[8px] font-black uppercase tracking-widest">Upload {side}</p>
                      </div>
                    )}
                    <input type="file" className="hidden" accept="image/*" onChange={e => handleFileChange(e, side as 'front'|'back')} />
                  </label>
                </div>
              ))}
            </div>

            <div className="bg-slate-100 dark:bg-slate-950 rounded-2xl p-6 flex items-center justify-between border border-slate-200 dark:border-white/5">
              <div className="flex-1 max-w-[180px]">
                <label className={labelStyles}>ID Expiry</label>
                <div className="flex gap-1.5">
                  <DateSegmentInput value={expDate.d} onChange={v => setExpDate({...expDate, d: v})} placeholder="DD" />
                  <DateSegmentInput value={expDate.m} onChange={v => setExpDate({...expDate, m: v})} placeholder="MM" />
                  <DateSegmentInput value={expDate.y} onChange={v => setExpDate({...expDate, y: v})} placeholder="YYYY" maxLen={4} />
                </div>
              </div>
              <div className="flex space-x-4 items-center">
                 {[{ l: 'FIN', m: formData.finCode.length > 5 }, { l: 'Exp', m: !!expDate.y }, { l: 'Img', m: previews.front && previews.back }].map(c => (
                   <div key={c.l} className="flex flex-col items-center">
                      <div className={`w-2 h-2 rounded-full mb-1 ${c.m ? 'bg-emerald-500 shadow-[0_0_5px_#10b981]' : 'bg-slate-200 dark:bg-slate-800'}`}></div>
                      <span className="text-[7px] font-black uppercase tracking-widest text-slate-400">{c.l}</span>
                   </div>
                 ))}
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="animate-in fade-in slide-in-from-right-4 duration-500">
            {renderStepHeader("Geographic Jurisdiction", "Map your location to the federal grid.")}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="space-y-4">
                <label className={labelStyles}>Region</label>
                <div className="grid grid-cols-2 gap-2 max-h-[300px] overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-slate-800">
                  {ETHIOPIAN_REGIONS.map(r => (
                    <button key={r} type="button" onClick={() => setFormData({...formData, region: r, zone: ''})} className={`flex items-center justify-center p-4 rounded-xl border-2 transition-all ${formData.region === r ? 'bg-emerald-600 border-emerald-600 text-white' : 'bg-slate-50 dark:bg-slate-950 border-slate-100 dark:border-white/5 text-slate-500 text-[9px] font-black uppercase hover:border-emerald-500'}`}>
                      <span className="text-center leading-tight">{r}</span>
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-4">
                <label className={labelStyles}>Zone / Sub-City</label>
                <SearchableList items={REGION_ZONES[formData.region] || []} selected={formData.zone} onSelect={v => setFormData({...formData, zone: v})} placeholder="Search..." disabled={!formData.region} />
              </div>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="animate-in fade-in slide-in-from-right-4 duration-500">
            {renderStepHeader("Vault Initialization", "Initialize secure account credentials.")}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
              <div className="space-y-5">
                <div>
                  <label className={labelStyles}>Primary Email</label>
                  <input type="email" className={inputStyles} placeholder="gateway@example.com" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
                </div>
                <div>
                  <label className={labelStyles}>Username Alias</label>
                  <input type="text" className={inputStyles} placeholder="Unique Handle" value={formData.username} onChange={e => setFormData({...formData, username: e.target.value})} />
                </div>
                <div>
                  <label className={labelStyles}>Mobile Phone</label>
                  <input type="tel" className={inputStyles} placeholder="+251 9..." value={formData.phoneNumber} onChange={e => setFormData({...formData, phoneNumber: e.target.value})} />
                </div>
              </div>

              <div className="bg-slate-950 p-6 rounded-[2rem] border border-white/5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center space-x-3 mb-6">
                    <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center text-white">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path></svg>
                    </div>
                    <span className="text-[9px] font-black text-emerald-500 uppercase tracking-widest">Secured Node</span>
                  </div>
                  <div className="space-y-3">
                    <input type="password" placeholder="Key Phrase" className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-xs text-white outline-none focus:ring-1 focus:ring-emerald-500" value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} />
                    <div className="flex h-0.5 gap-1">
                      {[1, 2, 3, 4].map(i => (
                        <div key={i} className={`flex-1 rounded-full ${passwordMetCount >= i ? (passwordMetCount === 4 ? 'bg-emerald-500' : 'bg-amber-500') : 'bg-slate-800'}`}></div>
                      ))}
                    </div>
                    <input type="password" placeholder="Confirm Phrase" className={`w-full bg-white/5 border rounded-xl p-3 text-xs text-white outline-none focus:ring-1 focus:ring-emerald-500 ${formData.confirmPassword && !passwordsMatch ? 'border-red-500/50' : 'border-white/10'}`} value={formData.confirmPassword} onChange={e => setFormData({...formData, confirmPassword: e.target.value})} />
                  </div>
                </div>
                <div className="mt-6 grid grid-cols-2 gap-2">
                  {passwordReqs.map(req => (
                    <div key={req.id} className="flex items-center space-x-2">
                      <div className={`w-1 h-1 rounded-full ${req.met ? 'bg-emerald-500' : 'bg-slate-800'}`}></div>
                      <span className={`text-[7px] font-black uppercase tracking-widest ${req.met ? 'text-emerald-500' : 'text-slate-600'}`}>{req.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="mt-12 pt-8 flex justify-between items-center border-t border-slate-50 dark:border-white/5">
          {step > 1 ? (
            <button type="button" onClick={() => setStep(s => s - 1)} className="group px-6 py-3 rounded-2xl border border-slate-100 dark:border-white/5 text-[9px] font-black uppercase tracking-widest text-slate-400 flex items-center hover:bg-slate-50 transition-all">
              <svg className="w-3 h-3 mr-1.5 group-hover:-translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M15 19l-7-7 7-7"></path></svg>
              Back
            </button>
          ) : <div />}
          <button 
            type={step === 4 ? "submit" : "button"} 
            onClick={() => { if (step < 4 && canGoNext) setStep(s => s + 1); }} 
            disabled={!canGoNext} 
            className={`px-10 py-4 rounded-2xl text-[9px] font-black uppercase tracking-[0.2em] shadow-lg transition-all ${canGoNext ? 'bg-emerald-600 text-white hover:bg-emerald-500 active:scale-95' : 'bg-slate-100 dark:bg-slate-800 text-slate-300 cursor-not-allowed'}`}
          >
            {step === 4 ? 'Enroll Now' : 'Continue'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default Signup;
