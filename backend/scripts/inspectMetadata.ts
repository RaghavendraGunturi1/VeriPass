import { blockfrostAPI } from '../src/config/blockfrost';
import { platformWallet } from '../src/config/platformWallet';
import { ForgeScript, resolveScriptHash } from '@meshsdk/core';

async function main() {
  const address = await platformWallet.getChangeAddress();
  const forgingScript = ForgeScript.withOneSignature(address);
  const policyId = resolveScriptHash(forgingScript);

  console.log(`Policy ID: ${policyId}`);

  try {
    const assets = await blockfrostAPI.assetsPolicyById(policyId);
    console.log(`Found ${assets.length} assets under this policy.`);
    
    for (const asset of assets) {
      const assetData = await blockfrostAPI.assetsById(asset.asset);
      console.log(`Asset: ${asset.asset}`);
      console.log(`Metadata:`, JSON.stringify(assetData.onchain_metadata, null, 2));
      console.log('---');
    }
  } catch (err) {
    console.error(err);
  }
}

main();
