"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.platformWallet = exports.blockfrostProvider = void 0;
const core_1 = require("@meshsdk/core");
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const projectId = process.env.BLOCKFROST_PROJECT_ID;
if (!projectId) {
    throw new Error("BLOCKFROST_PROJECT_ID is missing in .env");
}
const mnemonic = process.env.PLATFORM_WALLET_MNEMONIC;
if (!mnemonic) {
    throw new Error("PLATFORM_WALLET_MNEMONIC is missing in .env");
}
exports.blockfrostProvider = new core_1.BlockfrostProvider(projectId);
exports.platformWallet = new core_1.MeshWallet({
    networkId: 0, // 0 for Preprod
    fetcher: exports.blockfrostProvider,
    submitter: exports.blockfrostProvider,
    key: {
        type: 'mnemonic',
        words: mnemonic.trim().split(/\s+/), // handle extra spaces
    },
});
//# sourceMappingURL=platformWallet.js.map