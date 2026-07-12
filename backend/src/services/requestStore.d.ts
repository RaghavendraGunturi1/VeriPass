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
export declare const requestStore: {
    createRequest: (data: Omit<VerificationRequest, 'id' | 'status' | 'createdAt'>) => VerificationRequest;
    getPendingRequestsByIssuer: (issuer: string) => VerificationRequest[];
    getRequestById: (id: string) => VerificationRequest | undefined;
    updateRequestStatus: (id: string, status: 'approved' | 'rejected') => VerificationRequest | null;
};
//# sourceMappingURL=requestStore.d.ts.map