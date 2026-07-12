# VeriPass Stage 1 Setup Guide

Follow these steps to set up and run the VeriPass Stage 1 dApp locally.

## 1. Blockfrost Preprod Project ID

1. Go to [Blockfrost.io](https://blockfrost.io/) and create a free account or log in.
2. Click on "Add project".
3. Name your project and select **Cardano Preprod** as the network.
4. Once created, copy the generated Project ID.
5. In the `backend` directory, copy `.env.example` to `.env`:
   ```bash
   cp backend/.env.example backend/.env
   ```
6. Replace the `BLOCKFROST_PROJECT_ID` value in `backend/.env` with your copied ID.

## 2. Platform Wallet Setup (Backend Issuer)

The backend acts as the issuer of VeriPass capability records and requires its own Cardano wallet (with ADA for minting fees).

1. To generate a new mnemonic phrase and address, run the following command from the `backend` directory:
   ```bash
   npm run tsx scripts/generateWallet.ts
   ```
   *(Note: This uses Mesh SDK's programmatic wallet generation).*
2. Copy the **Mnemonic Phrase** from the output and add it to `backend/.env`:
   ```env
   PLATFORM_WALLET_MNEMONIC="word1 word2 ... word24"
   ```
3. Copy the **Payment Address** from the output.
4. Go to the [Cardano Testnet Faucet](https://docs.cardano.org/cardano-testnet/tools/faucet/), select "Preprod", and request test ADA to this address. (Do this 2-3 times to ensure sufficient funds for minting fees and min-UTxO deposits).

## 3. CIP-30 Wallet Setup (Preprod Network)

1. Install a Cardano CIP-30 compatible wallet extension in your browser (e.g., [Nami](https://namiwallet.io/), [Eternl](https://eternl.io/), or [Lace](https://www.lace.io/)).
2. Create a new wallet or import an existing one.
3. Switch the wallet's network to **Preprod**:
   - **Nami**: Click your profile icon -> Settings -> Network -> select "Preprod".
   - **Eternl**: Click the network dropdown at the bottom right -> select "Preprod Testnet".
   - **Lace**: Click the network dropdown at the top -> select "Preprod".

## 4. Funding your Wallet (Preprod Faucet)

1. Copy your wallet's receiving address.
2. Go to the [Cardano Testnet Faucet](https://docs.cardano.org/cardano-testnet/tools/faucet/).
3. Select "Preprod" as the environment.
4. Select "Receive test ADA".
5. Paste your wallet address, complete the captcha, and click "Request funds".
6. Wait a few moments for the transaction to confirm and your wallet balance to update.

## 5. Running the Application Locally

You will need two separate terminal windows.

### Terminal 1 (Backend)
```bash
cd backend
npm run dev
```
*The backend should start on `http://localhost:3000`.*

### Terminal 2 (Frontend)
```bash
cd frontend
npm run dev
```
*The frontend should start on `http://localhost:5173`.*

## 5. Verification Checklist

To confirm Stage 1 is successful, perform the following checks:

- [ ] **Backend Health Check**: Open `http://localhost:3000/api/health/blockfrost` in your browser. It should return a JSON response containing `status: "ok"` and a live network `tip` (slot and epoch).
- [ ] **Frontend UI**: Open `http://localhost:5173` in your browser. You should see the VeriPass header.
- [ ] **Wallet Connection**: In the UI, click on your installed wallet (e.g., Nami) to connect. It should prompt you to grant access.
- [ ] **Wallet Status**: Once connected, the UI must display your wallet name, confirm you are on the "Preprod Testnet", and show your test ADA balance.
