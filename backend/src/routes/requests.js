"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.requestsRoute = void 0;
const express_1 = __importDefault(require("express"));
const requestStore_1 = require("../services/requestStore");
const mintingService_1 = require("../services/mintingService");
exports.requestsRoute = express_1.default.Router();
const VALID_ISSUERS = ['Zomato', 'ACE Engineering College', 'Urban Company'];
// POST /api/requests - Create a new verification request
exports.requestsRoute.post('/', (req, res) => {
    try {
        const { recordAssetId, recordTitle, recipientAddress, claimedIssuer, evidenceNote, recordType } = req.body;
        if (!recordAssetId || !recordTitle || !recipientAddress || !claimedIssuer || !recordType) {
            return res.status(400).json({ error: 'Missing required fields' });
        }
        if (!VALID_ISSUERS.includes(claimedIssuer)) {
            return res.status(400).json({ error: 'This issuer is not yet registered on VeriPass.' });
        }
        const newRequest = requestStore_1.requestStore.createRequest({
            recordAssetId,
            recordTitle,
            recipientAddress,
            claimedIssuer,
            recordType,
            evidenceNote,
        });
        res.json(newRequest);
    }
    catch (err) {
        console.error('Create request error:', err);
        res.status(500).json({ error: 'An unexpected error occurred while creating the request.' });
    }
});
// GET /api/requests/:issuer - List all pending requests for a given issuer
exports.requestsRoute.get('/:issuer', (req, res) => {
    try {
        const issuer = req.params.issuer;
        const pendingRequests = requestStore_1.requestStore.getPendingRequestsByIssuer(issuer);
        res.json(pendingRequests);
    }
    catch (err) {
        console.error('Get requests error:', err);
        res.status(500).json({ error: 'An unexpected error occurred while fetching requests.' });
    }
});
// POST /api/requests/:id/approve - Approve request and mint new verified record
exports.requestsRoute.post('/:id/approve', async (req, res) => {
    try {
        const id = req.params.id;
        const request = requestStore_1.requestStore.getRequestById(id);
        if (!request) {
            return res.status(404).json({ error: 'Request not found' });
        }
        if (request.status !== 'pending') {
            return res.status(400).json({ error: `Request is already ${request.status}` });
        }
        const updated = requestStore_1.requestStore.updateRequestStatus(id, 'approved');
        const recordType = request.recordType || 'job'; // fallback if old data is missing it
        const mintPayload = {
            recipientAddress: request.recipientAddress,
            recordType: recordType,
            title: request.recordTitle,
            issuer: request.claimedIssuer,
            tier: 'verified',
            upgradedFromAssetId: request.recordAssetId,
            verificationNote: `Originally self-attested, confirmed by ${request.claimedIssuer} on ${new Date().toLocaleDateString('en-US')}`
        };
        if (request.evidenceNote) {
            mintPayload.evidenceNote = request.evidenceNote;
        }
        const mintResult = await (0, mintingService_1.mintRecord)(mintPayload);
        res.json({
            ...mintResult,
            message: 'Request approved and record upgraded to verified successfully.'
        });
    }
    catch (err) {
        console.error('Approve request error:', err);
        if (err.message?.includes('Not enough ADA') || err.message?.includes('insufficient')) {
            return res.status(400).json({ error: 'Platform wallet has insufficient funds to mint. Please contact support.' });
        }
        return res.status(502).json({ error: 'Failed to submit transaction to Cardano network. Please try again.' });
    }
});
// POST /api/requests/:id/reject - Reject request
exports.requestsRoute.post('/:id/reject', (req, res) => {
    try {
        const id = req.params.id;
        const request = requestStore_1.requestStore.getRequestById(id);
        if (!request) {
            return res.status(404).json({ error: 'Request not found' });
        }
        if (request.status !== 'pending') {
            return res.status(400).json({ error: `Request is already ${request.status}` });
        }
        const updated = requestStore_1.requestStore.updateRequestStatus(id, 'rejected');
        res.json(updated);
    }
    catch (err) {
        console.error('Reject request error:', err);
        res.status(500).json({ error: 'An unexpected error occurred while rejecting the request.' });
    }
});
//# sourceMappingURL=requests.js.map