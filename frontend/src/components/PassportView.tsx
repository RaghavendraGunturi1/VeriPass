import { useEffect, useState, type FC } from 'react';
import { useAddress } from '@meshsdk/react';
import { Briefcase, GraduationCap, Award, RefreshCw, CheckCircle, ShieldAlert, Loader2, XCircle } from 'lucide-react';

export const PassportView: FC = () => {
  const address = useAddress();
  const [records, setRecords] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [activeVerifyForm, setActiveVerifyForm] = useState<string | null>(null);
  const [requestingId, setRequestingId] = useState<string | null>(null);
  const [requestStatus, setRequestStatus] = useState<Record<string, { type: 'success' | 'error', message: string }>>({});

  const fetchRecords = async () => {
    if (!address) return;
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`http://localhost:3000/api/records/${address}`);
      const data = await response.json();
      if (response.ok) {
        // Sort newest first
        const sorted = data.sort((a: any, b: any) => {
          const timeA = parseInt(a.metadata?.timestamp || '0');
          const timeB = parseInt(b.metadata?.timestamp || '0');
          return timeB - timeA;
        });
        setRecords(sorted);
      } else {
        setError(data.error || 'Failed to fetch records');
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecords();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [address]);

  if (!address) return null;

  const verifiedRecords = records.filter(r => r.metadata?.tier === 'verified');
  const attestedRecords = records.filter(r => r.metadata?.tier === 'attested');

  const upgradedAssetIds = new Set(
    verifiedRecords
      .map(r => r.metadata?.upgradedFromAssetId)
      .filter(Boolean)
  );

  const requestVerification = async (record: any) => {
    setRequestingId(record.unit);
    try {
      const payload = {
        recordAssetId: record.unit,
        recordTitle: record.metadata?.title || record.metadata?.name || 'Untitled Record',
        recipientAddress: address,
        claimedIssuer: record.metadata?.issuer || 'Unknown Issuer',
        recordType: record.metadata?.recordType || 'job',
        evidenceNote: record.metadata?.evidenceNote
      };

      const response = await fetch('http://localhost:3000/api/requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to request verification');
      }
      
      setRequestStatus(prev => ({
        ...prev,
        [record.unit]: { type: 'success', message: `Verification request sent to ${payload.claimedIssuer}.` }
      }));
      setActiveVerifyForm(null);
    } catch (err: any) {
      setRequestStatus(prev => ({
        ...prev,
        [record.unit]: { type: 'error', message: err.message }
      }));
    } finally {
      setRequestingId(null);
    }
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'job': return <Briefcase className="w-5 h-5" />;
      case 'academic': return <GraduationCap className="w-5 h-5" />;
      case 'certification': return <Award className="w-5 h-5" />;
      default: return <Award className="w-5 h-5" />;
    }
  };

  const formatDate = (timestamp?: string) => {
    if (!timestamp) return 'Unknown Date';
    return new Date(parseInt(timestamp)).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="w-full max-w-4xl mx-auto mt-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <h2 className="text-2xl sm:text-3xl font-bold text-slate-800 tracking-tight">My Capability Passport</h2>
        <button 
          onClick={fetchRecords}
          disabled={loading}
          className="flex items-center gap-2 py-2 px-4 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg text-sm font-medium transition-colors shadow-sm disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="mb-8 p-4 rounded-lg bg-red-50 text-red-700 border border-red-200">
          {error}
        </div>
      )}

      {records.length === 0 && !loading && !error && (
        <div className="text-center py-16 bg-white border border-slate-200 border-dashed rounded-xl shadow-sm">
          <Award className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-slate-900 mb-1">No records yet</h3>
          <p className="text-slate-500">Mint your first verified record or add an attested entry to get started.</p>
        </div>
      )}

      {verifiedRecords.length > 0 && (
        <div className="mb-10">
          <div className="flex items-center gap-2 mb-4 px-2">
            <CheckCircle className="w-5 h-5 text-emerald-600" />
            <h3 className="text-xl font-bold text-slate-800">Verified Credentials</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {verifiedRecords.map((record, idx) => (
              <div key={idx} className="bg-white p-5 rounded-xl border-2 border-emerald-500 shadow-md relative overflow-hidden group hover:shadow-lg transition-shadow">
                <div className="absolute top-0 right-0 bg-emerald-500 text-white text-[10px] font-bold uppercase tracking-widest py-1 px-3 rounded-bl-lg">
                  Verified
                </div>
                <div className="flex items-start gap-4">
                  <div className="p-3 bg-slate-100 text-slate-700 rounded-lg">
                    {getIcon(record.metadata?.recordType)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-lg font-bold text-slate-900 leading-tight mb-1 truncate">
                      {record.metadata?.title || record.metadata?.name || 'Untitled Record'}
                    </h4>
                    <p className="text-slate-600 text-sm font-medium truncate">{record.metadata?.issuer}</p>
                    <div className="flex items-center gap-2 mt-3 text-xs text-slate-500 font-medium">
                      <span>{formatDate(record.metadata?.timestamp)}</span>
                      <span>•</span>
                      <span className="uppercase tracking-wider">{record.metadata?.recordType}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {attestedRecords.length > 0 && (
        <div className="mb-10">
          <div className="flex items-center gap-2 mb-4 px-2">
            <ShieldAlert className="w-5 h-5 text-amber-500" />
            <h3 className="text-xl font-bold text-slate-800">Self-Attested History</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {attestedRecords.map((record, idx) => {
              const isUpgraded = upgradedAssetIds.has(record.unit);
              return (
              <div key={idx} className={`p-5 rounded-xl border-2 border-dashed shadow-sm relative overflow-hidden transition-all ${
                isUpgraded 
                  ? 'bg-slate-50/50 border-slate-300 opacity-60 grayscale-[20%]' 
                  : 'bg-slate-50 border-amber-400 hover:bg-white hover:shadow'
              }`}>
                <div className="absolute top-0 right-0 bg-amber-200 text-amber-800 text-[10px] font-bold uppercase tracking-widest py-1 px-3 rounded-bl-lg">
                  Attested
                </div>
                <div className="flex items-start gap-4">
                  <div className="p-3 bg-white border border-slate-200 text-slate-500 rounded-lg shadow-sm">
                    {getIcon(record.metadata?.recordType)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-lg font-bold text-slate-800 leading-tight mb-1 truncate">
                      {record.metadata?.title || record.metadata?.name || 'Untitled Record'}
                    </h4>
                    <p className="text-slate-500 text-sm font-medium truncate">{record.metadata?.issuer}</p>
                    <div className="flex items-center gap-2 mt-2 text-xs text-slate-400 font-medium">
                      <span>{formatDate(record.metadata?.timestamp)}</span>
                      <span>•</span>
                      <span className="uppercase tracking-wider">{record.metadata?.recordType}</span>
                    </div>
                    {record.metadata?.evidenceNote && (
                      <div className="mt-3 text-xs bg-amber-50 border border-amber-100 text-amber-800 p-2 rounded">
                        <span className="font-semibold block mb-0.5">Evidence Note:</span>
                        {record.metadata?.evidenceNote}
                      </div>
                    )}
                    <p className="mt-2 text-[10px] text-amber-600/80 italic font-medium">
                      * Not independently verified
                    </p>
                  </div>
                  
                  {upgradedAssetIds.has(record.unit) ? (
                    <div className="mt-4 inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-emerald-100 text-emerald-800 font-bold text-xs rounded-md shadow-sm border border-emerald-200">
                      <CheckCircle className="w-3.5 h-3.5" />
                      ✓ Upgraded to Verified
                    </div>
                  ) : (
                    <div className="mt-4 pt-3 border-t border-amber-200/50">
                      {activeVerifyForm !== record.unit && !requestStatus[record.unit] ? (
                        <button 
                          onClick={() => setActiveVerifyForm(record.unit)}
                          className="text-indigo-600 font-bold text-sm hover:text-indigo-800 transition-colors"
                        >
                          Request Verification →
                        </button>
                      ) : null}

                      {activeVerifyForm === record.unit && !requestStatus[record.unit] && (
                        <div className="bg-white p-3 rounded-lg border border-indigo-100 shadow-sm mt-2">
                          <p className="text-xs font-semibold text-slate-600 mb-2">Send verification request to:</p>
                          <input 
                            type="text" 
                            disabled 
                            value={record.metadata?.issuer || ''}
                            className="w-full bg-slate-50 text-slate-600 font-semibold border border-slate-200 rounded p-2 text-sm mb-3 cursor-not-allowed" 
                          />
                          <div className="flex gap-2">
                            <button 
                              onClick={() => requestVerification(record)}
                              disabled={requestingId === record.unit}
                              className="bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1.5 rounded text-sm font-bold flex items-center gap-2 disabled:opacity-50"
                            >
                              {requestingId === record.unit && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                              Submit Request
                            </button>
                            <button 
                              onClick={() => setActiveVerifyForm(null)}
                              disabled={requestingId === record.unit}
                              className="text-slate-500 hover:text-slate-700 px-3 py-1.5 text-sm font-bold disabled:opacity-50"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      )}

                      {requestStatus[record.unit] && (
                        <div className={`mt-2 p-2.5 rounded-lg text-sm font-semibold ${
                          requestStatus[record.unit].type === 'success' 
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-red-50 text-red-700 border border-red-200 flex justify-between items-start shadow-sm'
                        }`}>
                          <span>{requestStatus[record.unit].message}</span>
                          {requestStatus[record.unit].type === 'error' && (
                             <button onClick={() => setRequestStatus(prev => { const n = {...prev}; delete n[record.unit]; return n; })} className="text-red-500 mt-0.5">
                               <XCircle className="w-4 h-4" />
                             </button>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
