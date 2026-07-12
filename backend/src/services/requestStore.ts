import fs from 'fs';
import path from 'path';

export interface VerificationRequest {
  id: string;
  recordAssetId: string;
  recordTitle: string;
  recipientAddress: string;
  claimedIssuer: string;
  recordType: 'job' | 'academic' | 'certification';
  evidenceNote?: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

const dataFilePath = path.join(__dirname, '../../data/requests.json');

// Initialize data file if it doesn't exist
if (!fs.existsSync(dataFilePath)) {
  fs.mkdirSync(path.dirname(dataFilePath), { recursive: true });
  fs.writeFileSync(dataFilePath, JSON.stringify([]));
}

function readData(): VerificationRequest[] {
  try {
    const content = fs.readFileSync(dataFilePath, 'utf-8');
    return JSON.parse(content);
  } catch (error) {
    console.error('Failed to read requestStore:', error);
    return [];
  }
}

function writeData(data: VerificationRequest[]) {
  try {
    fs.writeFileSync(dataFilePath, JSON.stringify(data, null, 2));
  } catch (error) {
    console.error('Failed to write requestStore:', error);
  }
}

export const requestStore = {
  createRequest: (data: Omit<VerificationRequest, 'id' | 'status' | 'createdAt'>) => {
    const requests = readData();
    const newRequest: VerificationRequest = {
      ...data,
      id: `req_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      status: 'pending',
      createdAt: new Date().toISOString()
    };
    requests.push(newRequest);
    writeData(requests);
    return newRequest;
  },

  getPendingRequestsByIssuer: (issuer: string) => {
    const requests = readData();
    return requests.filter(req => req.claimedIssuer === issuer && req.status === 'pending');
  },

  getRequestById: (id: string) => {
    const requests = readData();
    return requests.find(req => req.id === id);
  },

  updateRequestStatus: (id: string, status: 'approved' | 'rejected') => {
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
