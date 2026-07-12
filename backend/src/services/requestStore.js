"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.requestStore = void 0;
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const dataFilePath = path_1.default.join(__dirname, '../../data/requests.json');
// Initialize data file if it doesn't exist
if (!fs_1.default.existsSync(dataFilePath)) {
    fs_1.default.mkdirSync(path_1.default.dirname(dataFilePath), { recursive: true });
    fs_1.default.writeFileSync(dataFilePath, JSON.stringify([]));
}
function readData() {
    try {
        const content = fs_1.default.readFileSync(dataFilePath, 'utf-8');
        return JSON.parse(content);
    }
    catch (error) {
        console.error('Failed to read requestStore:', error);
        return [];
    }
}
function writeData(data) {
    try {
        fs_1.default.writeFileSync(dataFilePath, JSON.stringify(data, null, 2));
    }
    catch (error) {
        console.error('Failed to write requestStore:', error);
    }
}
exports.requestStore = {
    createRequest: (data) => {
        const requests = readData();
        const newRequest = {
            ...data,
            id: `req_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
            status: 'pending',
            createdAt: new Date().toISOString()
        };
        requests.push(newRequest);
        writeData(requests);
        return newRequest;
    },
    getPendingRequestsByIssuer: (issuer) => {
        const requests = readData();
        return requests.filter(req => req.claimedIssuer === issuer && req.status === 'pending');
    },
    getRequestById: (id) => {
        const requests = readData();
        return requests.find(req => req.id === id);
    },
    updateRequestStatus: (id, status) => {
        const requests = readData();
        const index = requests.findIndex(req => req.id === id);
        if (index !== -1) {
            const target = requests[index];
            if (target) {
                target.status = status;
                writeData(requests);
                return target;
            }
        }
        return null;
    }
};
//# sourceMappingURL=requestStore.js.map