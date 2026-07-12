# VeriPass — Verified Capability Passport on Cardano

**IndiaCodex'26 — General Track (Built on Cardano)**

> A portable, verifiable work and capability passport for India's gig workers, freshers, and professionals — built on Cardano, owned by the individual, not locked inside any single company's database.

\---

## The Problem

India's gig and platform workforce was **7.7 million workers in 2020–21** and is projected to reach **23.5 million by 2029–30**, forming 6.7% of the non-agricultural workforce (NITI Aayog, *India's Booming Gig and Platform Economy*, 2022).

Every one of those workers faces the same problem: their work history lives inside one company's private database. Switch platforms, apply for a new job, or try to access credit — and their reputation resets to zero. There is no portable, trustworthy, cross-platform record of what they've actually done.

Freshers face the mirror version of this problem: no work history at all, and no easy way to signal verified capability from academics, certifications, or early projects.

## The Solution

**VeriPass** is a capability passport that lives in a person's own Cardano wallet — not in any company's system. Every verified job, credential, or achievement is minted as a native Cardano token directly into the worker's wallet, carrying on-chain metadata that describes what happened, who confirmed it, and when.

### Two-tier trust system

* 🟢 **Verified** — issued by an employer or institution attesting to something real (e.g. a completed job, a confirmed degree). Solid, high-trust.
* 🟡 **Attested** — self-declared by the individual, used for pre-existing experience and for freshers adding academic/certification history before they have platform-verified work. Clearly marked "not independently verified," with an attached evidence note.

### Verification request system

An attested (amber) record isn't a dead end. The worker can request verification directly from the company they claim to have worked for. If the company confirms it, a **new verified token is minted** referencing the original record, and the passport visually upgrades that entry from amber to green — a real, on-chain confirmation, not just a claim.

## Why Cardano, and why no smart contract

VeriPass uses **native asset minting** — a first-class Cardano feature — instead of Plutus/Aiken smart contracts. Each capability record is a native token with **CIP-25 metadata** attached, describing `recordType`, `title`, `issuer`, `tier`, `timestamp`, `evidenceNote`, and (for upgraded records) `upgradedFromAssetId` and `verificationNote`.

This matters for the "why blockchain, not a database" question: the value here isn't storage, it's **portability across organizations that don't trust each other**. No single platform has an incentive to build a shared reputation layer for its competitors — a public ledger is the one piece of infrastructure that doesn't need to be owned by anyone for it to work for everyone.

## Tech Stack

|Layer|Technology|
|-|-|
|Frontend|React 18 + Vite + TypeScript, Tailwind CSS, Lucide React|
|Wallet / Chain interaction|Mesh SDK (`@meshsdk/react`, `@meshsdk/core`) — CIP-30 wallet connection, native asset transaction building|
|Backend|Node.js + Express + TypeScript|
|Chain data / submission|Blockfrost API (Cardano Preprod testnet)|
|Metadata standard|CIP-25 (NFT metadata, label `721`)|
|Minting mechanism|Native forging script, no smart contract|

See [`ARCHITECTURE.md`](./ARCHITECTURE.md) for the full system diagram.

## What's Real vs. Demo-Simplified (full transparency)

We've been deliberately upfront about this throughout the build, and we stay upfront about it here:

* **Minting, metadata, and wallet interactions are 100% real** — every transaction shown in the demo is a genuine, confirmed transaction on Cardano Preprod, verifiable on Cardanoscan.
* **Issuer identity is simulated for the hackathon.** In production, each employer/institution would hold its own signing key, verified once (KYC/KYB-style) and added to a multi-signer native script policy — so a "verified" record is cryptographically traceable to the actual organization, not a shared platform key. Today's demo uses one platform wallet with a dropdown of mock issuer identities to demonstrate the full user flow within hackathon time constraints. This is clearly labeled `(Demo)` in the UI wherever it appears.
* **The verification-request/upgrade system is functionally real** — real request storage, real approval flow, real new mint on approval — using the same disclosed issuer-simulation shortcut described above.

## Core User Flows

1. **Worker connects wallet** → their wallet address is their passport identity, no separate account needed.
2. **Employer mints a verified record** → worker instantly receives a token in their wallet with full CIP-25 metadata.
3. **Worker/fresher self-attests a record** → adds academic history, certifications, or legacy work experience with an evidence note, tagged amber.
4. **Worker requests verification on an amber record** → sends a request to the claimed issuer.
5. **Issuer approves** → a new verified token is minted, referencing the original, and the passport view upgrades the record visually.
6. **Anyone viewing the wallet** → sees a clear, tiered, tamper-evident capability history.

## Setup Instructions

See [`SETUP.md`](./SETUP.md) for full local setup, including Blockfrost Preprod project setup, wallet installation, and faucet funding.

Quick start:

```bash
# Backend
cd backend
npm install
cp .env.example .env   # fill in BLOCKFROST\\\_PROJECT\\\_ID and PLATFORM\\\_WALLET\\\_MNEMONIC
npm run dev

# Frontend
cd frontend
npm install
cp .env.example .env   # fill in VITE\\\_API\\\_URL
npm run dev
```

## Team

***TEAM VeriPass***



***Members:-
1}Raghavendra Gunturi***

***2}Yashwanth Guduru
3}Pranitha Ganji***



## What's Next

* Multi-signer native script policy so each verified issuer holds its own key instead of a shared platform wallet
* On-chain issuer registry (KYC/KYB-verified organizations)
* Mainnet deployment
* Employer-facing dashboard for managing issued records and verification requests at scale



