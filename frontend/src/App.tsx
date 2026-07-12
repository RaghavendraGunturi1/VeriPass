import { useState } from 'react';
import { WalletConnect } from './components/WalletConnect';
import { PassportView } from './components/PassportView';
import { AttestFlow } from './components/AttestFlow';
import { MintFlow } from './components/MintFlow';
import { IssuerPanel } from './components/IssuerPanel';
import { LandingScreen } from './components/LandingScreen';
import { useWallet } from '@meshsdk/react';
import { ShieldCheck } from 'lucide-react';

type Tab = 'passport' | 'attest' | 'issue' | 'issuerPanel';

function App() {
  const { connected } = useWallet();
  const [activeTab, setActiveTab] = useState<Tab>('passport');

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3 text-indigo-600">
            <ShieldCheck className="w-10 h-10" />
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-slate-900">
              VeriPass
            </h1>
          </div>
          
          <div className="flex-shrink-0 w-full sm:w-auto mt-4 sm:mt-0">
            <WalletConnect />
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        {!connected ? (
          <LandingScreen />
        ) : (
          <div className="w-full">
            <div className="flex overflow-x-auto pb-4 sm:pb-0 sm:flex-wrap sm:justify-center gap-3 mb-8 w-full snap-x">
              <button 
                onClick={() => setActiveTab('passport')}
                className={`whitespace-nowrap flex-shrink-0 snap-center px-6 py-2.5 rounded-full font-bold text-sm transition-colors ${
                  activeTab === 'passport' 
                    ? 'bg-slate-800 text-white shadow-md' 
                    : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                }`}
              >
                My Passport
              </button>
              <button 
                onClick={() => setActiveTab('attest')}
                className={`whitespace-nowrap flex-shrink-0 snap-center px-6 py-2.5 rounded-full font-bold text-sm transition-colors ${
                  activeTab === 'attest' 
                    ? 'bg-amber-500 text-white shadow-md' 
                    : 'bg-white text-amber-600 hover:bg-amber-50 border border-amber-200'
                }`}
              >
                + Add History (Self-Attest)
              </button>
              <button 
                onClick={() => setActiveTab('issue')}
                className={`whitespace-nowrap flex-shrink-0 snap-center px-6 py-2.5 rounded-full font-bold text-sm transition-colors ${
                  activeTab === 'issue' 
                    ? 'bg-emerald-600 text-white shadow-md' 
                    : 'bg-white text-emerald-600 hover:bg-emerald-50 border border-emerald-200'
                }`}
              >
                + Receive Record (Verified Demo)
              </button>
              <button 
                onClick={() => setActiveTab('issuerPanel')}
                className={`whitespace-nowrap flex-shrink-0 snap-center px-6 py-2.5 rounded-full font-bold text-sm transition-colors ${
                  activeTab === 'issuerPanel' 
                    ? 'bg-indigo-600 text-white shadow-md' 
                    : 'bg-white text-indigo-600 hover:bg-indigo-50 border border-indigo-200'
                }`}
              >
                Issuer Panel (Demo)
              </button>
            </div>

            <div className="transition-all duration-300">
              {activeTab === 'passport' && <PassportView />}
              {activeTab === 'attest' && <AttestFlow />}
              {activeTab === 'issue' && <MintFlow />}
              {activeTab === 'issuerPanel' && <IssuerPanel />}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
