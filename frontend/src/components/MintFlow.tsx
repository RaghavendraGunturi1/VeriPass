import { useState, type FC, type FormEvent } from 'react';
import { useAddress } from '@meshsdk/react';
import { CheckCircle2, Loader2, XCircle } from 'lucide-react';

const MOCK_ISSUERS = [
  { name: 'Zomato', type: 'job' },
  { name: 'Urban Company', type: 'job' },
  { name: 'ACE Engineering College', type: 'academic' },
  { name: 'AWS Certification', type: 'certification' },
];

export const MintFlow: FC = () => {
  const address = useAddress();

  const [selectedIssuer, setSelectedIssuer] = useState(MOCK_ISSUERS[0]);
  const [title, setTitle] = useState('');
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [txHash, setTxHash] = useState<string | null>(null);
  const [explorerUrl, setExplorerUrl] = useState<string | null>(null);

  const handleMint = async (e: FormEvent) => {
    e.preventDefault();
    if (!address) return;

    setIsSubmitting(true);
    setStatus('Simulating issuer platform... Minting to Cardano.');
    setError(null);
    setTxHash(null);
    setExplorerUrl(null);

    try {
      const response = await fetch('http://localhost:3000/api/records/mint', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recipientAddress: address,
          recordType: selectedIssuer.type,
          title,
          issuer: selectedIssuer.name,
          tier: 'verified'
        })
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to mint record');
      }

      setTxHash(data.txHash);
      setExplorerUrl(data.explorerUrl);
      setStatus(`Success! ${selectedIssuer.name} has issued a Verified Record to your passport.`);
      
      setTitle('');
    } catch (err: any) {
      setError(err.message);
      setStatus(null);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!address) return null;

  return (
    <div className="w-full max-w-2xl mx-auto mt-4 sm:mt-8 bg-white p-5 sm:p-8 rounded-2xl shadow-xl border border-emerald-100">
      <div className="flex items-start gap-4 mb-6">
        <div className="bg-emerald-100 p-3 rounded-full text-emerald-600">
          <CheckCircle2 className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Receive Verified Record</h2>
          <p className="text-slate-500 mt-1">
            Normally, an employer or institution triggers this from their own portal. 
            <span className="font-bold text-indigo-600 ml-1">(Demo: simulating issuer-side minting)</span>
          </p>
        </div>
      </div>
      
      <form onSubmit={handleMint} className="space-y-5">
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1">Simulate Issuing Institution</label>
          <select 
            value={selectedIssuer.name} 
            onChange={(e) => {
              const issuer = MOCK_ISSUERS.find(i => i.name === e.target.value);
              if (issuer) setSelectedIssuer(issuer);
            }}
            className="w-full rounded-lg border-slate-300 shadow-sm focus:border-emerald-500 focus:ring-emerald-500 p-3 bg-slate-50"
          >
            {MOCK_ISSUERS.map(issuer => (
              <option key={issuer.name} value={issuer.name}>
                {issuer.name} ({issuer.type})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1">Record Title</label>
          <input 
            type="text" 
            required 
            value={title} 
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Completed 500+ Deliveries"
            className="w-full rounded-lg border-slate-300 shadow-sm focus:border-emerald-500 focus:ring-emerald-500 p-3 bg-slate-50"
          />
        </div>

        <button 
          type="submit" 
          disabled={isSubmitting}
          className="w-full py-3 px-4 rounded-xl shadow-md text-white font-bold bg-emerald-600 hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 disabled:opacity-50 transition-colors mt-4 flex items-center justify-center gap-2"
        >
          {isSubmitting && <Loader2 className="w-5 h-5 animate-spin" />}
          {isSubmitting ? 'Submitting...' : 'Issue Verified Record'}
        </button>
      </form>

      {status && (
        <div className="mt-6 p-4 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200">
          {status}
        </div>
      )}
      
      {error && (
        <div className="mt-6 p-4 rounded-lg bg-red-50 text-red-700 border border-red-200 flex justify-between items-start shadow-sm">
          <div className="flex-1 mr-4">
            <h4 className="font-bold mb-1">Minting Error</h4>
            <p className="text-sm">{error}</p>
          </div>
          <button onClick={() => setError(null)} className="text-red-500 hover:text-red-700">
            <XCircle className="w-5 h-5" />
          </button>
        </div>
      )}

      {txHash && explorerUrl && (
        <div className="mt-4 p-4 rounded-lg bg-slate-50 text-slate-700 border border-slate-200 break-all text-sm">
          <p className="font-semibold mb-1">Transaction Hash:</p>
          <a href={explorerUrl} target="_blank" rel="noopener noreferrer" className="text-emerald-600 hover:text-emerald-800 underline font-mono">
            {txHash}
          </a>
        </div>
      )}
    </div>
  );
};
