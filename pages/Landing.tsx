
import React from 'react';
import { Link } from 'react-router-dom';

const Landing: React.FC = () => {
  return (
    <div className="relative min-h-[90vh] flex flex-col items-center overflow-x-hidden">
      {/* Dynamic Background */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[400 md:h-[600px]] bg-emerald-500/10 blur-[80px] md:blur-[120px] rounded-full pointer-events-none -z-10"></div>
      
      <div className="pt-12 md:pt-20 pb-20 md:pb-32 px-4 md:px-6 flex flex-col items-center text-center max-w-5xl">
        <div className="inline-flex items-center space-x-3 px-3 md:px-4 py-2 rounded-full bg-slate-900/80 backdrop-blur-md border border-white/10 mb-8 md:mb-10 animate-in fade-in slide-in-from-top-4 duration-1000">
          <div className="flex -space-x-2">
            {[1,2,3].map(i => <div key={i} className="w-4 h-4 md:w-5 md:h-5 rounded-full border-2 border-slate-900 bg-emerald-500"></div>)}
          </div>
          <span className="text-[8px] md:text-[10px] font-black text-emerald-400 uppercase tracking-[0.2em]">Live: 45k+ Verified Citizens</span>
        </div>

        <h1 className="text-4xl sm:text-6xl md:text-8xl font-black text-slate-900 dark:text-white mb-6 md:mb-8 tracking-tighter leading-[1] md:leading-[0.9] text-balance">
          Ethiopia's <span className="text-emerald-500">Digital Trust</span> Layer.
        </h1>

        <p className="text-lg md:text-xl text-slate-600 dark:text-slate-400 mb-8 md:mb-12 max-w-2xl font-medium leading-relaxed px-4">
          The official verification bridge between Fayda National ID and the modern economy. Secure, AI-integrated, and federal-grade.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 md:gap-6 w-full sm:w-auto px-6 sm:px-0">
          <Link to="/signup" className="group relative px-8 md:px-12 py-4 md:py-6 bg-emerald-600 text-white rounded-2xl md:rounded-[2rem] font-black text-base md:text-lg shadow-2xl shadow-emerald-500/40 hover:bg-emerald-500 transition-all overflow-hidden text-center">
            <span className="relative z-10">Get Verified Now</span>
            <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-500"></div>
          </Link>
          <Link to="/login" className="px-8 md:px-12 py-4 md:py-6 bg-white dark:bg-slate-900 text-slate-900 dark:text-white border-2 border-slate-200 dark:border-slate-800 rounded-2xl md:rounded-[2rem] font-black text-base md:text-lg hover:border-emerald-500 transition-all shadow-xl text-center">
            Verifier Portal
          </Link>
        </div>
      </div>

      {/* Hero Mockup: The Digital Passport */}
      <div className="relative w-full max-w-6xl px-4 md:px-6 mb-20 md:mb-32">
        <div className="bg-slate-950 rounded-[2rem] md:rounded-[4rem] p-3 md:p-4 shadow-[0_0_100px_rgba(16,185,129,0.15)] border border-white/5 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-1/2 h-full bg-emerald-500/5 blur-[100px]"></div>
          <div className="bg-slate-900 rounded-[1.8rem] md:rounded-[3.5rem] overflow-hidden min-h-[400px] md:aspect-[21/9] flex items-center justify-center relative border border-white/5 py-12 md:py-0">
            <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(#10b981 1px, transparent 1px)', backgroundSize: '30px 30px' }}></div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 w-full px-6 md:px-20 relative z-10">
              {/* Card 1 */}
              <div className="bg-slate-950/80 backdrop-blur-xl p-6 md:p-8 rounded-2xl md:rounded-[2.5rem] border border-white/10 md:transform md:-rotate-2 md:hover:rotate-0 transition-all duration-700 shadow-2xl">
                 <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl md:rounded-2xl bg-emerald-500/20 flex items-center justify-center mb-4 md:mb-6">
                    <svg className="w-5 h-5 md:w-6 md:h-6 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"></path></svg>
                 </div>
                 <div className="space-y-2">
                    <div className="h-2 w-2/3 bg-white/20 rounded-full"></div>
                    <div className="h-2 w-1/2 bg-white/10 rounded-full"></div>
                 </div>
                 <div className="mt-6 md:mt-8 flex justify-between items-center">
                    <span className="text-[7px] md:text-[8px] font-black text-emerald-500 uppercase tracking-widest">Security Clearance</span>
                    <span className="text-[7px] md:text-[8px] font-black text-white/40">100%</span>
                 </div>
              </div>

              {/* Main Card */}
              <div className="bg-emerald-600 p-6 md:p-8 rounded-2xl md:rounded-[2.5rem] shadow-2xl shadow-emerald-500/20 md:scale-110 relative z-20 order-first md:order-none">
                 <div className="flex justify-between items-start mb-8 md:mb-12">
                    <div className="font-black text-xl md:text-2xl text-white">E</div>
                    <div className="text-[7px] md:text-[8px] font-black text-white/60 uppercase tracking-widest">Fayda ID</div>
                 </div>
                 <div className="space-y-2">
                    <div className="text-white font-black text-base md:text-lg tracking-widest">FIN-889022</div>
                    <div className="text-white/60 font-bold text-[9px] md:text-[10px] uppercase">Abebe Balcha</div>
                 </div>
                 <div className="mt-6 md:mt-8 h-1 w-full bg-white/20 rounded-full overflow-hidden">
                    <div className="h-full bg-white w-3/4"></div>
                 </div>
              </div>

              {/* Card 3 */}
              <div className="bg-slate-950/80 backdrop-blur-xl p-6 md:p-8 rounded-2xl md:rounded-[2.5rem] border border-white/10 md:transform md:rotate-2 md:hover:rotate-0 transition-all duration-700 shadow-2xl">
                 <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl md:rounded-2xl bg-blue-500/20 flex items-center justify-center mb-4 md:mb-6">
                    <svg className="w-5 h-5 md:w-6 md:h-6 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 14l9-5-9-5-9 5 9 5z"></path></svg>
                 </div>
                 <div className="space-y-2">
                    <div className="h-2 w-3/4 bg-white/20 rounded-full"></div>
                    <div className="h-2 w-2/3 bg-white/10 rounded-full"></div>
                 </div>
                 <div className="mt-6 md:mt-8 flex justify-between items-center">
                    <span className="text-[7px] md:text-[8px] font-black text-blue-500 uppercase tracking-widest">Education Verified</span>
                    <svg className="w-3 h-3 md:w-4 md:h-4 text-emerald-500" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"></path></svg>
                 </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 w-full max-w-7xl px-4 md:px-6 pb-24 md:pb-40">
        {[
          { title: 'Identity Orchestration', desc: 'Single-source-of-truth identity mapping for the entire Ethiopian workforce.', color: 'emerald', icon: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z' },
          { title: 'Institutional Trust', desc: 'Providing banks and federal agencies with encrypted, consent-based record streams.', color: 'blue', icon: 'M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7m0 10a2 2 0 002 2h2a2 2 0 002-2V7a2 2 0 00-2-2h-2a2 2 0 00-2 2' },
          { title: 'Modern Economy', desc: 'Reducing recruitment timelines from weeks to seconds with AI-driven lookups.', color: 'amber', icon: 'M13 10V3L4 14h7v7l9-11h-7z' }
        ].map((item, idx) => (
          <div key={idx} className="bg-white dark:bg-slate-900/50 backdrop-blur-md p-8 md:p-10 rounded-3xl md:rounded-[3rem] border border-slate-200 dark:border-white/5 hover:-translate-y-2 transition-all duration-500 shadow-xl group">
            <div className={`w-12 h-12 md:w-14 md:h-14 bg-${item.color}-500/10 rounded-xl md:rounded-2xl flex items-center justify-center mb-6 md:mb-8 group-hover:scale-110 transition-transform`}>
              <svg className={`w-6 h-6 text-${item.color}-500`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={item.icon}></path></svg>
            </div>
            <h3 className="text-lg md:text-xl font-black mb-3 md:mb-4 dark:text-white tracking-tight">{item.title}</h3>
            <p className="text-sm md:text-base text-slate-500 dark:text-slate-400 font-medium leading-relaxed">{item.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Landing;
