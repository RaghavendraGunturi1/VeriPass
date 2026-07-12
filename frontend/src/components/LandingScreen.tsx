import { type FC } from 'react';
import { useWallet, useWalletList } from '@meshsdk/react';
import { ShieldCheck, BadgeCheck, FileText, Globe } from 'lucide-react';

export const LandingScreen: FC = () => {
  const { connect, connecting } = useWallet();
  const wallets = useWalletList();

  const handleConnect = () => {
    // If Lace is available, prefer it, otherwise pick the first available
    const lace = wallets.find(w => w.name.toLowerCase() === 'lace');
    if (lace) {
      connect(lace.name);
    } else if (wallets.length > 0) {
      connect(wallets[0].name);
    } else {
      alert("No Cardano wallet found. Please install Lace or Nami.");
    }
  };

  return (
    <div className="flex flex-col items-center justify-center py-10 sm:py-20 px-4 text-center max-w-4xl mx-auto">
      <div className="flex items-center gap-3 text-indigo-600 mb-6 sm:mb-8">
        <ShieldCheck className="w-16 h-16" />
        <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-slate-900">
          VeriPass
        </h1>
      </div>
      
      <p className="text-xl sm:text-2xl font-medium text-slate-600 mb-10 sm:mb-16 leading-relaxed max-w-3xl">
        A portable, verified capability passport for India's gig workers, freshers, and professionals — built on Cardano.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 mb-10 sm:mb-16 w-full text-left">
        <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-6 shadow-sm flex flex-col items-center text-center">
          <BadgeCheck className="w-10 h-10 text-emerald-600 mb-4" />
          <h3 className="font-bold text-slate-800 text-lg mb-2">Verified by employers and institutions</h3>
          <p className="text-slate-600 text-sm">Official records minted directly by institutions, anchored immutably on-chain.</p>
        </div>
        
        <div className="bg-amber-50 border border-amber-100 rounded-2xl p-6 shadow-sm flex flex-col items-center text-center">
          <FileText className="w-10 h-10 text-amber-500 mb-4" />
          <h3 className="font-bold text-slate-800 text-lg mb-2">Self-attested history for freshers</h3>
          <p className="text-slate-600 text-sm">Add your own legacy experience or academic history with supporting evidence.</p>
        </div>
        
        <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-6 shadow-sm flex flex-col items-center text-center">
          <Globe className="w-10 h-10 text-indigo-600 mb-4" />
          <h3 className="font-bold text-slate-800 text-lg mb-2">Portable across every platform</h3>
          <p className="text-slate-600 text-sm">You own your record. Take your verified history seamlessly to any new platform.</p>
        </div>
      </div>

      <button 
        onClick={handleConnect}
        disabled={connecting}
        className="w-full sm:w-auto text-base sm:text-lg px-6 sm:px-8 py-3 sm:py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-full shadow-xl hover:shadow-2xl transition-all transform hover:-translate-y-1 disabled:opacity-50 disabled:transform-none"
      >
        {connecting ? 'Connecting...' : 'Connect Wallet to Get Started'}
      </button>
    </div>
  );
};
