# VeriPass Architecture

Below is the high-level architecture diagram for the VeriPass capability passport system.

```mermaid
graph TD
    %% Styling
    classDef actor fill:#f8fafc,stroke:#94a3b8,stroke-width:2px,color:#0f172a,stroke-dasharray: 5 5;
    classDef frontend fill:#eff6ff,stroke:#3b82f6,stroke-width:2px,color:#1e40af;
    classDef backend fill:#fefce8,stroke:#eab308,stroke-width:2px,color:#854d0e;
    classDef blockchain fill:#f0fdf4,stroke:#22c55e,stroke-width:2px,color:#166534;
    classDef note fill:#fef2f2,stroke:#ef4444,stroke-width:2px,color:#991b1b,stroke-dasharray: 5 5;

    %% Components
    User((User / Issuer)):::actor
    Wallet[Lace Wallet\nCIP-30]:::frontend
    
    subgraph Frontend [VeriPass Frontend - React / Mesh SDK]
        MintFlow[MintFlow\nIssuer-Initiated Verified Record]:::frontend
        AttestFlow[AttestFlow\nSelf-Initiated Attested Record]:::frontend
        PassportView[PassportView\nReads On-Chain Data]:::frontend
    end

    subgraph Backend [VeriPass Backend - Express API]
        MintRoute(POST /api/records/mint):::backend
        GetRoute(GET /api/records/:address):::backend
        PlatformWallet[Platform Wallet\nMesh Signing]:::backend
    end
    
    subgraph Infrastructure [Cardano Preprod Network]
        Blockfrost[Blockfrost API]:::blockchain
        Cardano[(Cardano Ledger)]:::blockchain
    end
    
    Note>No Smart Contract Used.\nNative Asset Minting Only.]:::note

    %% Interactions
    User -->|Connects| Wallet
    User -->|Submits Proof| AttestFlow
    User -->|Issues Record| MintFlow
    
    Wallet <-->|CIP-30 Connection| Frontend
    
    MintFlow -->|Payload: title, tier, etc.| MintRoute
    AttestFlow -->|Payload: title, evidenceNote, etc.| MintRoute
    
    MintRoute -->|Builds Tx with CIP-25 Metadata| PlatformWallet
    PlatformWallet -->|Signs Mint Tx| Blockfrost
    Blockfrost -->|Submits Tx| Cardano
    
    PassportView -->|Queries Address| GetRoute
    GetRoute -->|Fetches Assets & Metadata| Blockfrost
    Blockfrost <-->|Reads State| Cardano

    %% Note linking
    PlatformWallet -.- Note
```
