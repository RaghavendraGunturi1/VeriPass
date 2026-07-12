"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const mintingService_1 = require("../services/mintingService");
const router = (0, express_1.Router)();
router.post('/mint', async (req, res) => {
    try {
        const { recipientAddress, recordType, title, issuer, tier, evidenceNote } = req.body;
        if (!recipientAddress || !recordType || !title || !issuer || !tier) {
            res.status(400).json({ error: "Missing required fields" });
            return;
        }
        if (!recipientAddress.startsWith('addr_test1')) {
            res.status(400).json({ error: "Invalid or missing recipient address" });
            return;
        }
        const result = await (0, mintingService_1.mintRecord)({ recipientAddress, recordType, title, issuer, tier, evidenceNote });
        res.json(result);
    }
    catch (error) {
        console.error("Minting error:", error);
        // Check for insufficient funds
        if (error.message && (error.message.includes("Not enough ADA") || error.message.includes("insufficient"))) {
            res.status(400).json({ error: "Platform wallet has insufficient funds to mint. Please contact support." });
            return;
        }
        // Check for network/submission errors
        if (error.message && (error.message.includes("submit") || error.message.includes("Network") || error.message.includes("timeout"))) {
            res.status(502).json({ error: "Failed to submit transaction to Cardano network. Please try again." });
            return;
        }
        // Generic safe error
        res.status(500).json({ error: "An unexpected error occurred during minting." });
    }
});
router.get('/:address', async (req, res) => {
    try {
        const { address } = req.params;
        if (!address || typeof address !== 'string' || !address.startsWith('addr_test1')) {
            res.status(400).json({ error: "Invalid address" });
            return;
        }
        const records = await (0, mintingService_1.getRecordsByAddress)(address);
        res.json(records);
    }
    catch (error) {
        console.error("Error fetching records:", error);
        res.status(500).json({ error: "An unexpected error occurred while fetching records." });
    }
});
exports.default = router;
//# sourceMappingURL=records.js.map