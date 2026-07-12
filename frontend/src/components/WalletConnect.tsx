import React from 'react';
import { useWallet, useWalletList, useLovelace, useNetwork } from '@meshsdk/react';

export const WalletConnect: React.FC = () => {
  const { connected, name, connecting, connect, disconnect } = useWallet();
  const wallets = useWalletList();
  
  const lovelace = useLovelace();
  const network = useNetwork();
  
  const balance = lovelace ? (Number(lovelace) / 1000000).toFixed(2) : null;

  if (connected) {
    return (
      <div className="bg-white p-4 sm:p-6 rounded-lg shadow-sm border border-gray-100 flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <div>
            <h3 className="font-semibold text-gray-900">Connected to {name}</h3>
            <p className="text-sm text-gray-500">
              {network === 0 ? 'Preprod Testnet' : network === 1 ? 'Mainnet' : 'Unknown Network'}
            </p>
          </div>
          <button 
            onClick={disconnect}
            className="w-full sm:w-auto px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-md transition-colors border border-red-100 sm:border-transparent text-center"
          >
            Disconnect
          </button>
        </div>
        
        {network !== 0 && (
          <div className="bg-red-50 text-red-600 p-3 rounded text-sm">
            Warning: Please switch your wallet to Preprod Testnet!
          </div>
        )}

        <div className="bg-gray-50 p-4 rounded-md">
          <p className="text-sm text-gray-500 mb-1">Balance</p>
          <p className="text-2xl font-bold text-gray-900">
            {balance ? `${balance} ADA` : 'Loading...'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white p-4 sm:p-6 rounded-lg shadow-sm border border-gray-100">
      <h3 className="font-semibold text-gray-900 mb-4">Connect Wallet</h3>
      <div className="flex flex-col gap-3">
        {wallets.length === 0 ? (
          <p className="text-sm text-gray-500">No CIP-30 wallets installed.</p>
        ) : (
          wallets.map((w, index) => (
            <button
              key={index}
              onClick={() => connect(w.name)}
              disabled={connecting}
              className="flex items-center gap-3 p-3 w-full border border-gray-200 rounded-md hover:bg-gray-50 transition-colors disabled:opacity-50"
            >
              <img src={w.icon} alt={`${w.name} icon`} className="w-8 h-8" />
              <span className="font-medium text-gray-700 capitalize">{w.name}</span>
            </button>
          ))
        )}
      </div>
    </div>
  );
};
