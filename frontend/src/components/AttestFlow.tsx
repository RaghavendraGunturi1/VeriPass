import { useState, type FC, type FormEvent } from 'react';
import { useAddress } from '@meshsdk/react';
import { Info, Loader2, XCircle, UploadCloud } from 'lucide-react';

export const AttestFlow: FC = () => {
  const address = useAddress();

  const [recordType, setRecordType] = useState('academic');
  const [title, setTitle] = useState('');
  const [evidenceNote, setEvidenceNote] = useState('');
  const [issuer, setIssuer] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [txHash, setTxHash] = useState<string | null>(null);
  const [explorerUrl, setExplorerUrl] = useState<string | null>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('http://localhost:3000/api/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to upload file');

      // Append the URL to the evidence note
      setEvidenceNote(prev => {
        const text = prev.trim();
        return text ? `${text}\n\nCertificate: ${data.fileUrl}` : `Certificate: ${data.fileUrl}`;
      });
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsUploading(false);
      // Reset input
      e.target.value = '';
    }
  };

  const handleMint = async (e: FormEvent) => {
    e.preventDefault();
    if (!address) return;

    setIsSubmitting(true);
    setStatus('Submitting to Cardano... this can take up to a minute.');
    setError(null);
    setTxHash(null);
    setExplorerUrl(null);

    const actualIssuer = issuer.trim() || `Self-attested by ${address.substring(0, 12)}...`;

    try {
      const response = await fetch('http://localhost:3000/api/records/mint', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recipientAddress: address,
          recordType,
          title,
          issuer: actualIssuer,
          tier: 'attested',
          evidenceNote
        })
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to mint record');
      }

      setTxHash(data.txHash);
      setExplorerUrl(data.explorerUrl);
      setStatus('Success! Self-attested record has been anchored on-chain.');
      
      setTitle('');
      setEvidenceNote('');
      setIssuer('');
    } catch (err: any) {
      setError(err.message);
      setStatus(null);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!address) return null;

  return (
    <div className="w-full max-w-2xl mx-auto mt-4 sm:mt-8 bg-white p-5 sm:p-8 rounded-2xl shadow-xl border border-amber-100">
      <div className="flex items-start gap-4 mb-6">
        <div className="bg-amber-100 p-3 rounded-full text-amber-600">
          <Info className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Add History (Self-Attested)</h2>
          <p className="text-slate-500 mt-1">
            Add legacy work experience or academic records. These will appear as "Attested" (Amber) on your passport until independently verified by the issuing institution.
          </p>
        </div>
      </div>
      
      <form onSubmit={handleMint} className="space-y-5">
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1">Record Type</label>
          <select 
            value={recordType} 
            onChange={(e) => setRecordType(e.target.value)}
            className="w-full rounded-lg border-slate-300 shadow-sm focus:border-amber-500 focus:ring-amber-500 p-3 bg-slate-50"
          >
            <option value="academic">Academic / Education</option>
            <option value="job">Work Experience</option>
            <option value="certification">Certification</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1">Title</label>
          <input 
            type="text" 
            required 
            value={title} 
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. B.Tech Computer Science, 2024"
            className="w-full rounded-lg border-slate-300 shadow-sm focus:border-amber-500 focus:ring-amber-500 p-3 bg-slate-50"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1">Institution / Employer Name (Optional)</label>
          <input 
            type="text" 
            value={issuer} 
            onChange={(e) => setIssuer(e.target.value)}
            placeholder="e.g. ACE Engineering College"
            className="w-full rounded-lg border-slate-300 shadow-sm focus:border-amber-500 focus:ring-amber-500 p-3 bg-slate-50"
          />
          <p className="text-xs text-slate-500 mt-1">Leave blank to default to your wallet address.</p>
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1">Evidence Note</label>
          <textarea 
            required 
            value={evidenceNote} 
            onChange={(e) => setEvidenceNote(e.target.value)}
            placeholder="e.g. Uploaded transcript to IPFS / Ratings screenshot from Urban Company profile"
            className="w-full rounded-lg border-slate-300 shadow-sm focus:border-amber-500 focus:ring-amber-500 p-3 bg-slate-50 min-h-[100px] mb-2"
          />
          <div className="flex items-center gap-4">
            <label className={`flex items-center gap-2 px-4 py-2 bg-white border border-slate-300 rounded-lg shadow-sm text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer transition-colors ${isUploading ? 'opacity-50 pointer-events-none' : ''}`}>
              {isUploading ? <Loader2 className="w-4 h-4 animate-spin text-amber-500" /> : <UploadCloud className="w-4 h-4 text-amber-500" />}
              {isUploading ? 'Uploading...' : 'Upload Certificate'}
              <input type="file" className="hidden" onChange={handleFileUpload} accept="image/*,application/pdf" />
            </label>
            <span className="text-xs text-slate-500">Optional: Attach an image or PDF to support your claim.</span>
          </div>
        </div>

        <button 
          type="submit" 
          disabled={isSubmitting}
          className="w-full py-3 px-4 rounded-xl shadow-md text-white font-bold bg-amber-500 hover:bg-amber-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-500 disabled:opacity-50 transition-colors mt-4 flex items-center justify-center gap-2"
        >
          {isSubmitting && <Loader2 className="w-5 h-5 animate-spin" />}
          {isSubmitting ? 'Submitting...' : 'Add Attested Record to Passport'}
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
          <a href={explorerUrl} target="_blank" rel="noopener noreferrer" className="text-amber-600 hover:text-amber-800 underline font-mono">
            {txHash}
          </a>
        </div>
      )}
    </div>
  );
};
