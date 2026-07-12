"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const dotenv_1 = __importDefault(require("dotenv"));
const health_1 = __importDefault(require("./routes/health"));
const records_1 = __importDefault(require("./routes/records"));
const requests_1 = require("./routes/requests");
const upload_1 = require("./routes/upload");
const path_1 = __importDefault(require("path"));
dotenv_1.default.config();
const app = (0, express_1.default)();
const PORT = process.env.PORT || 3000;
app.use((0, cors_1.default)({ origin: 'http://localhost:5173' }));
app.use(express_1.default.json());
app.use('/api/health', health_1.default);
app.use('/api/records', records_1.default);
app.use('/api/requests', requests_1.requestsRoute);
app.use('/api/upload', upload_1.uploadRoute);
// Serve uploads folder statically
app.use('/uploads', express_1.default.static(path_1.default.join(__dirname, '../data/uploads')));
app.get('/', (req, res) => {
    res.json({ service: 'veripass-backend', status: 'ok' });
});
app.listen(PORT, () => {
    console.log(`VeriPass Backend running on port ${PORT}`);
});
//# sourceMappingURL=index.js.map