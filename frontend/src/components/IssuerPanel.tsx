import { useState, useEffect, type FC } from 'react';
import { useAddress } from '@meshsdk/react';
import { Loader2, CheckCircle, XCircle, Building2 } from 'lucide-react';

const MOCK_ISSUERS = ['Zomato', 'ACE Engineering College', 'Urban Company'];

export const IssuerPanel: FC = () => {
  const address = useAddress();
  const [selectedIssuer, setSelectedIssuer] = useState(MOCK_ISSUERS[0]);
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [actioningId, setActioningId] = useState<string | null>(null);
  const [statusMap, setStatusMap] = useState<Record<string, { type: 'success' | 'error', message: string, txHash?: string, explorerUrl?: string }>>({});

  const fetchRequests = async (issuer: string) => {
    setLoading(true);
    try {
      const response = await fetch(`http://localhost:3000/api/requests/${encodeURIComponent(issuer)}`);
      const data = await response.json();
      if (response.ok) {
        setRequests(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests(selectedIssuer);
  }, [selectedIssuer]);

  const handleAction = async (id: string, action: 'approve' | 'reject') => {
    setActioningId(id);
    setStatusMap(prev => { const next = { ...prev }; delete next[id]; return next; });

    try {
      const response = await fetch(`http://localhost:3000/api/requests/${id}/${action}`, {
        method: 'POST'
      });
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || `Failed to ${action} request`);
      }

      if (action === 'approve') {
        setStatusMap(prev => ({
          ...prev,
          [id]: { type: 'success', message: 'Record upgraded to verified!', txHash: data.txHash, explorerUrl: data.explorerUrl }
        }));
      }

      // Remove from list or let them see success
      if (action === 'reject') {
        setRequests(prev => prev.filter(r => r.id !== id));
      }
    } catch (err: any) {
      setStatusMap(prev => ({
        ...prev,
        [id]: { type: 'error', message: err.message }
      }));
    } finally {
      setActioningId(null);
    }
  };

  if (!address) return null;

  return (
    <div className="w-full max-w-3xl mx-auto mt-4 sm:mt-8 bg-white p-5 sm:p-8 rounded-2xl shadow-xl border border-indigo-100">
      <div className="flex items-start gap-4 mb-6">
        <div className="bg-indigo-100 p-3 rounded-full text-indigo-600">
          <Building2 className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Issuer Panel (Demo)</h2>
          <p className="text-slate-500 mt-1">
            Simulate a platform backend. Review incoming verification requests and approve them to mint official verified credentials.
          </p>
        </div>
      </div>

      <div className="mb-8">
        <label className="block text-sm font-semibold text-slate-700 mb-2">Acting as Platform / Institution:</label>
        <select 
          value={selectedIssuer} 
          onChange={(e) => setSelectedIssuer(e.target.value)}
          className="w-full sm:w-1/2 rounded-lg border-slate-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 p-3 bg-slate-50"
        >
          {MOCK_ISSUERS.map(issuer => (
            <option key={issuer} value={issuer}>{issuer}</option>
          ))}
        </select>
      </div>

      <h3 className="text-lg font-bold text-slate-800 mb-4">Pending Requests for {selectedIssuer}</h3>

      {loading ? (
        <div className="flex justify-center p-8">
          <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
        </div>
      ) : requests.length === 0 ? (
        <div className="text-center py-12 bg-slate-50 border border-slate-200 border-dashed rounded-xl">
          <p className="text-slate-500">No pending verification requests.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {requests.map((req) => (
            <div key={req.id} className="bg-white border border-slate-200 p-5 rounded-xl shadow-sm">
              <div className="flex justify-between items-start mb-2">
                <h4 className="text-lg font-bold text-slate-900">{req.recordTitle}</h4>
                <span className="text-xs font-mono bg-slate-100 text-slate-600 px-2 py-1 rounded">
                  User: {req.recipientAddress.substring(0, 12)}...
                </span>
              </div>
              <p className="text-sm text-slate-600 mb-4">
                <span className="font-semibold">Evidence provided:</span> {req.evidenceNote || 'None'}
              </p>

              {statusMap[req.id]?.type === 'error' && (
                <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-lg text-sm flex items-start gap-2 border border-red-100">
                  <XCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                  <span>{statusMap[req.id].message}</span>
                </div>
              )}

              {statusMap[req.id]?.type === 'success' ? (
                <div className="p-4 bg-emerald-50 text-emerald-800 rounded-lg border border-emerald-200">
                  <div className="flex items-center gap-2 mb-2">
                    <CheckCircle className="w-5 h-5 text-emerald-600" />
                    <span className="font-bold">{statusMap[req.id].message}</span>
                  </div>
                  <a href={statusMap[req.id].explorerUrl} target="_blank" rel="noopener noreferrer" className="text-emerald-700 underline text-sm font-mono break-all">
                    Tx: {statusMap[req.id].txHash}
                  </a>
                </div>
              ) : (
                <div className="flex gap-3">
                  <button
                    onClick={() => handleAction(req.id, 'approve')}
                    disabled={actioningId !== null}
                    className="flex-1 py-2 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-lg shadow-sm transition-colors flex justify-center items-center gap-2 disabled:opacity-50"
                  >
                    {actioningId === req.id && <Loader2 className="w-4 h-4 animate-spin" />}
                    {actioningId === req.id ? 'Minting...' : 'Approve & Mint'}
                  </button>
                  <button
                    onClick={() => handleAction(req.id, 'reject')}
                    disabled={actioningId !== null}
                    className="py-2 px-6 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 font-semibold rounded-lg shadow-sm transition-colors disabled:opacity-50"
                  >
                    Reject
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
