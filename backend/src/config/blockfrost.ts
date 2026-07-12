import { BlockFrostAPI } from '@blockfrost/blockfrost-js';
import dotenv from 'dotenv';

dotenv.config();

if (!process.env.BLOCKFROST_PROJECT_ID) {
  throw new Error('BLOCKFROST_PROJECT_ID is required in .env');
}

export const blockfrostAPI = new BlockFrostAPI({
  projectId: process.env.BLOCKFROST_PROJECT_ID,
});
