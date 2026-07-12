import { Router, Request, Response } from 'express';
import { blockfrostAPI } from '../config/blockfrost';

const router = Router();

router.get('/blockfrost', async (req: Request, res: Response) => {
  try {
    const networkInfo = await blockfrostAPI.network();
    const latestBlock = await blockfrostAPI.blocksLatest();
    
    res.json({
      status: 'ok',
      message: 'Blockfrost connection alive',
      network: {
        supply: networkInfo.supply,
        stake: networkInfo.stake,
      },
      tip: {
        slot: latestBlock.slot,
        epoch: latestBlock.epoch,
        hash: latestBlock.hash,
      }
    });
  } catch (error) {
    console.error('Blockfrost health check failed:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to connect to Blockfrost',
      error: error instanceof Error ? error.message : String(error)
    });
  }
});

export default router;
