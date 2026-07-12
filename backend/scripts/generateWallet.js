"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@meshsdk/core");
async function generateWallet() {
    // Generate a 24-word mnemonic phrase
    const mnemonic = core_1.MeshWallet.brew(false);
    // Initialize wallet to get the address
    const wallet = new core_1.MeshWallet({
        networkId: 0, // 0 for Preprod, 1 for Mainnet
        key: {
            type: 'mnemonic',
            words: mnemonic,
        },
    });
    const address = await wallet.getChangeAddress();
    console.log("\n=======================================================");
    console.log("             PLATFORM WALLET GENERATED                 ");
    console.log("=======================================================\n");
    console.log("MNEMONIC PHRASE (Copy to backend/.env as PLATFORM_WALLET_MNEMONIC):");
    console.log(mnemonic.join(' '));
    console.log("\n-------------------------------------------------------\n");
    console.log("PAYMENT ADDRESS (Fund this at https://docs.cardano.org/cardano-testnet/tools/faucet):");
    console.log(address);
    console.log("\n=======================================================\n");
}
generateWallet();
//# sourceMappingURL=generateWallet.js.map