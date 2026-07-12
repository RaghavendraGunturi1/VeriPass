"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.mintRecord = mintRecord;
exports.getRecordsByAddress = getRecordsByAddress;
const core_1 = require("@meshsdk/core");
const platformWallet_1 = require("../config/platformWallet");
const blockfrost_1 = require("../config/blockfrost");
const crypto_1 = __importDefault(require("crypto"));
/**
 * Returns the forging script and policy ID for VeriPass records
 */
async function getMintingPolicy() {
    const address = await platformWallet_1.platformWallet.getChangeAddress();
    const forgingScript = core_1.ForgeScript.withOneSignature(address);
    const policyId = (0, core_1.resolveScriptHash)(forgingScript);
    return { forgingScript, policyId };
}
/**
 * Cardano metadata strings are limited to 64 bytes.
 * This splits longer strings into an array of strings to comply with CIP-25.
 */
function chunkString(str, size = 64) {
    if (str.length <= size)
        return str;
    const chunks = [];
    for (let i = 0; i < str.length; i += size) {
        chunks.push(str.substring(i, i + size));
    }
    return chunks;
}
/**
 * Mint a new VeriPass record
 */
async function mintRecord(data) {
    const { recipientAddress, recordType, title, issuer, tier } = data;
    // 1. Setup Minting Policy
    const { forgingScript, policyId } = await getMintingPolicy();
    // 2. Generate a unique, short asset name (max 32 bytes)
    const timestamp = Date.now().toString();
    const hash = crypto_1.default.createHash('sha256').update(`${title}${issuer}${timestamp}`).digest('hex').substring(0, 8);
    const assetName = `VP_${hash}`;
    // 3. Build CIP-25 Metadata
    const metadata = {
        name: chunkString(title),
        description: chunkString(`VeriPass Record by ${issuer}`),
        recordType: chunkString(recordType),
        title: chunkString(title),
        issuer: chunkString(issuer),
        tier: chunkString(tier),
        timestamp: chunkString(timestamp),
        recipientAddress: chunkString(recipientAddress),
    };
    if (data.evidenceNote) {
        metadata.evidenceNote = chunkString(data.evidenceNote);
    }
    if (data.upgradedFromAssetId) {
        metadata.upgradedFromAssetId = chunkString(data.upgradedFromAssetId);
    }
    if (data.verificationNote) {
        metadata.verificationNote = chunkString(data.verificationNote);
    }
    // 4. Build Transaction
    const tx = new core_1.Transaction({ initiator: platformWallet_1.platformWallet })
        .mintAsset(forgingScript, {
        assetName: assetName,
        assetQuantity: '1',
        metadata: metadata,
        label: '721',
        recipient: recipientAddress,
    });
    // 5. Build, Sign, and Submit
    const unsignedTx = await tx.build();
    const signedTx = await platformWallet_1.platformWallet.signTx(unsignedTx);
    const txHash = await platformWallet_1.platformWallet.submitTx(signedTx);
    return {
        txHash,
        assetId: `${policyId}${Buffer.from(assetName, 'utf8').toString('hex')}`,
        explorerUrl: `https://preprod.cardanoscan.io/transaction/${txHash}`
    };
}
/**
 * Retrieve all VeriPass records for a given address
 */
async function getRecordsByAddress(address) {
    const { policyId } = await getMintingPolicy();
    try {
        const addressData = await blockfrost_1.blockfrostAPI.addresses(address);
        const amounts = addressData.amount || [];
        // Filter assets matching our policy ID
        const veripassAssets = amounts.filter(asset => asset.unit.startsWith(policyId));
        // Fetch on-chain metadata for each
        const records = await Promise.all(veripassAssets.map(async (asset) => {
            try {
                const assetData = await blockfrost_1.blockfrostAPI.assetsById(asset.unit);
                let metadata = assetData.onchain_metadata;
                // Un-chunk any arrays of strings back to regular strings
                if (metadata) {
                    const unchunkedMetadata = {};
                    for (const [key, value] of Object.entries(metadata)) {
                        if (Array.isArray(value)) {
                            unchunkedMetadata[key] = value.join('');
                        }
                        else if (typeof value === 'string') {
                            unchunkedMetadata[key] = value;
                        }
                        else {
                            // Ignore nested or non-string/array fields for now
                            unchunkedMetadata[key] = String(value);
                        }
                    }
                    metadata = unchunkedMetadata;
                }
                return {
                    unit: asset.unit,
                    assetName: assetData.asset_name,
                    fingerprint: assetData.fingerprint,
                    metadata: metadata || {}
                };
            }
            catch (error) {
                console.error(`Error fetching asset ${asset.unit}:`, error);
                return null;
            }
        }));
        return records.filter(r => r !== null);
    }
    catch (error) {
        if (error.status_code === 404) {
            // Address not found or has no transactions yet
            return [];
        }
        throw error;
    }
}
//# sourceMappingURL=mintingService.js.map