"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const blockfrost_1 = require("../src/config/blockfrost");
const platformWallet_1 = require("../src/config/platformWallet");
const core_1 = require("@meshsdk/core");
async function main() {
    const address = await platformWallet_1.platformWallet.getChangeAddress();
    const forgingScript = core_1.ForgeScript.withOneSignature(address);
    const policyId = (0, core_1.resolveScriptHash)(forgingScript);
    console.log(`Policy ID: ${policyId}`);
    try {
        const assets = await blockfrost_1.blockfrostAPI.assetsPolicyById(policyId);
        console.log(`Found ${assets.length} assets under this policy.`);
        for (const asset of assets) {
            const assetData = await blockfrost_1.blockfrostAPI.assetsById(asset.asset);
            console.log(`Asset: ${asset.asset}`);
            console.log(`Metadata:`, JSON.stringify(assetData.onchain_metadata, null, 2));
            console.log('---');
        }
    }
    catch (err) {
        console.error(err);
    }
}
main();
//# sourceMappingURL=inspectMetadata.js.map