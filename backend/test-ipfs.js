"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const blockfrost_js_1 = require("@blockfrost/blockfrost-js");
const ipfs = new blockfrost_js_1.BlockFrostIPFS({ projectId: process.env.BLOCKFROST_PROJECT_ID });
ipfs.add(__filename).then(console.log).catch(console.error);
//# sourceMappingURL=test-ipfs.js.map