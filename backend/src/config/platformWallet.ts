import { MeshWallet, BlockfrostProvider } from '@meshsdk/core';
import dotenv from 'dotenv';

dotenv.config();

const projectId = process.env.BLOCKFROST_PROJECT_ID;
if (!projectId) {
  throw new Error("BLOCKFROST_PROJECT_ID is missing in .env");
}

const mnemonic = process.env.PLATFORM_WALLET_MNEMONIC;
if (!mnemonic) {
  throw new Error("PLATFORM_WALLET_MNEMONIC is missing in .env");
}

export const blockfrostProvider = new BlockfrostProvider(projectId);

export const platformWallet = new MeshWallet({
  networkId: 0, // 0 for Preprod
  fetcher: blockfrostProvider,
  submitter: blockfrostProvider,
  key: {
    type: 'mnemonic',
    words: mnemonic.trim().split(/\s+/), // handle extra spaces
  },
});
