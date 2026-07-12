"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const blockfrost_1 = require("../config/blockfrost");
const router = (0, express_1.Router)();
router.get('/blockfrost', async (req, res) => {
    try {
        const networkInfo = await blockfrost_1.blockfrostAPI.network();
        const latestBlock = await blockfrost_1.blockfrostAPI.blocksLatest();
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
    }
    catch (error) {
        console.error('Blockfrost health check failed:', error);
        res.status(500).json({
            status: 'error',
            message: 'Failed to connect to Blockfrost',
            error: error instanceof Error ? error.message : String(error)
        });
    }
});
exports.default = router;
//# sourceMappingURL=health.js.map