export interface MintRecordRequest {
    recipientAddress: string;
    recordType: 'job' | 'academic' | 'certification';
    title: string;
    issuer: string;
    tier: 'verified' | 'attested';
    evidenceNote?: string;
    upgradedFromAssetId?: string;
    verificationNote?: string;
}
/**
 * Mint a new VeriPass record
 */
export declare function mintRecord(data: MintRecordRequest): Promise<{
    txHash: string;
    assetId: string;
    explorerUrl: string;
}>;
/**
 * Retrieve all VeriPass records for a given address
 */
export declare function getRecordsByAddress(address: string): Promise<{
    unit: string;
    assetName: string | null;
    fingerprint: string;
    metadata: {
        [key: string]: unknown;
    };
}[]>;
//# sourceMappingURL=mintingService.d.ts.map