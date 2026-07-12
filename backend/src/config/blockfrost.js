"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.blockfrostAPI = void 0;
const blockfrost_js_1 = require("@blockfrost/blockfrost-js");
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
if (!process.env.BLOCKFROST_PROJECT_ID) {
    throw new Error('BLOCKFROST_PROJECT_ID is required in .env');
}
exports.blockfrostAPI = new blockfrost_js_1.BlockFrostAPI({
    projectId: process.env.BLOCKFROST_PROJECT_ID,
});
//# sourceMappingURL=blockfrost.js.map