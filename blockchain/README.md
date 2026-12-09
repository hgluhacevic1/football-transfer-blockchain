# ⚽ CryptoScout — Football Transfer Blockchain System

> **Transparentno upravljanje fudbalskim transferima i evidencija vlasništva pomoću blockchain tehnologije (Ethereum / Sepolia Testnet)**

![Sepolia Testnet](https://img.shields.io/badge/Network-Sepolia%20Testnet-blue)
![Solidity](https://img.shields.io/badge/Solidity-0.8.20-brightgreen)
![React](https://img.shields.io/badge/React-19.2-61DAFB?logo=react)
![Node.js](https://img.shields.io/badge/Node.js-Express%205-green)
![MongoDB](https://img.shields.io/badge/Database-MongoDB-47A248)
![Hardhat](https://img.shields.io/badge/Framework-Hardhat-FFF100)

---

## 📋 Table of Contents

1. [Project Overview](#-project-overview)
2. [Architecture](#-architecture)
3. [Tech Stack](#-tech-stack)
4. [Project Structure](#-project-structure)
5. [Smart Contract](#-smart-contract)
6. [Backend API](#-backend-api)
7. [Frontend App](#-frontend-app)
8. [Getting Started](#-getting-started)
9. [Environment Variables](#-environment-variables)
10. [API Endpoints](#-api-endpoints)
11. [Deployed Contract](#-deployed-contract)
12. [How Transfers Work](#-how-transfers-work)
13. [Security](#-security)
14. [Testing](#-testing)

---

## 📌 Project Overview

**CryptoScout** je full-stack decentralizovana aplikacija (dApp) koja koristi **Ethereum blockchain** za transparentno upravljanje fudbalskim transferima. Sistem automatski distribuira sredstva između prodavajućeg kluba, kupujućeg kluba, agenta i igrača na osnovu ugovoreno-definisanih procentaza — sve bez posrednika.

Ključne sposobnosti:

- Kreacija i praćenje transfera igrača na blockchain-u
- Automatska raspodjela sredstava (klub, agent, igrač) via smart contract
- Real-time statistike i analytics dashboards
- MetaMask wallet integracija
- Sell-on clause tracking za buduće transfere

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        FRONTEND (React 19)                       │
│   Dashboard │ TransferDetails │ Analytics │ CreateTransferForm   │
│              walletService        apiService                     │
└───────────┬─────────────────────────┬───────────────────────────┘
            │  MetaMask (ethers.js)   │  axios (REST)
            ▼                         ▼
┌───────────────────┐     ┌───────────────────────┐
│  ETHEREUM NODE    │     │   BACKEND (Express 5) │
│  Sepolia Testnet  │◄────│  transferController   │
│  (Alchemy RPC)    │     │  MongoDB (Mongoose)   │
└────────┬──────────┘     └───────────────────────┘
         ▼
┌───────────────────┐
│  SMART CONTRACT   │
│  FootballTransfer │
│  (Solidity 0.8.20)│
└───────────────────┘
```

**Flow:**

1. Frontend komunicira direktno sa smart contract-om via MetaMask za kreaciju/izvršavanje transfera
2. Frontend koristi Backend REST API za čitanje i caching transfera iz blockchain-a
3. Backend synciira podatke sa blockchain-a u MongoDB za brže čitanje
4. Smart contract čuva sve transfer logiku i distribuira sredstva automatski

---

## 🛠️ Tech Stack

| Layer              | Technologies                                                     |
| ------------------ | ---------------------------------------------------------------- |
| **Smart Contract** | Solidity 0.8.20, Hardhat, OpenZeppelin, Chai (testing)           |
| **Backend**        | Node.js, Express 5, Mongoose, Ethers.js v6, MongoDB              |
| **Frontend**       | React 19, Vite 7, React Router v7, Ethers.js v6, Recharts, Axios |
| **Blockchain**     | Ethereum Sepolia Testnet, Alchemy RPC, MetaMask                  |
| **UI/UX**          | Lucide React, React Hot Toast, React CountUp                     |

---

## 📂 Project Structure

```
project-root/
│
├── backend/                        # Node.js Express API
│   ├── src/
│   │   ├── config/
│   │   │   └── contract.js         # Ethers.js provider + contract instance
│   │   ├── controllers/
│   │   │   └── transferController.js  # GET transfers, stats, sync logic
│   │   ├── models/
│   │   │   └── Transfer.js         # Mongoose schema za Transfer
│   │   ├── routes/
│   │   │   └── transfers.js        # Express routes (/api/transfers)
│   │   └── server.js               # Express app entry point
│   ├── package.json
│   └── .env                        # MONGODB_URI, SEPOLIA_RPC_URL, CONTRACT_ADDRESS
│
├── blockchain/                     # Hardhat smart contract project
│   ├── contracts/
│   │   └── FootballTransfer.sol    # Solidity smart contract
│   ├── scripts/
│   │   └── deploy.js               # Deploy + sample data script
│   ├── test/
│   │   └── FootballTransfer.test.js # 9 test cases (Mocha + Chai)
│   ├── hardhat.config.js           # Hardhat config (Sepolia + optimizer)
│   ├── package.json
│   └── .env                        # PRIVATE_KEY, ALCHEMY_API_KEY
│
└── frontend/                       # React + Vite app
    ├── src/
    │   ├── components/
    │   │   ├── Analytics.jsx       # Charts (Pie, Bar) + summary cards
    │   │   ├── CreateTransferForm.jsx  # Form za kreaciju transfera
    │   │   ├── Header.jsx          # Navigation + wallet connection
    │   │   └── TransferCard.jsx    # Card prikaz jednog transfera
    │   ├── pages/
    │   │   ├── Dashboard.jsx       # Hlavna page: stats, filters, cards
    │   │   └── TransferDetails.jsx # Detail page jednog transfera
    │   ├── services/
    │   │   ├── apiService.js       # Axios API calls sa backend-om
    │   │   └── walletService.js    # MetaMask connect + contract calls
    │   ├── styles/                 # CSS za sve komponente (dark theme)
    │   ├── config.js               # CONTRACT_ADDRESS, ABI, network config
    │   ├── App.jsx                 # Router + Toaster setup
    │   ├── App.css                 # Global styles / reset
    │   ├── main.jsx                # React 18 entry (createRoot)
    │   └── index.css               # Base CSS (Vite default)
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── eslint.config.js
```

---

## ⛓️ Smart Contract

### FootballTransfer.sol

Centralan dio projekta. Kreira, čuva i izvršava transfere na blockchain-u.

**Struct Transfer** čuva:

- `sellingClub`, `buyingClub`, `player`, `agent` — adrese
- `playerName` — ime igrača
- `transferFee` — iznos u wei
- `agentCommission`, `playerBonus`, `sellOnPercentage` — procenti
- `isCompleted` — status transfera

**Ključne funkcije:**

| Funkcija                   | Opis                                                |
| -------------------------- | --------------------------------------------------- |
| `createTransfer(...)`      | Kreira novi transfer sa validacijom svih polja      |
| `executeTransfer(id)`      | Kupujući klub šalje sredstva — automatski se dijele |
| `getTransfer(id)`          | Vraća detalje jednog transfera                      |
| `getAllTransfers()`        | Vraća sve transfere                                 |
| `calculateCommissions(id)` | Preview raspodjele sredstava                        |

**Events:**

- `TransferCreated` — emituje se na kreologii transfera
- `TransferCompleted` — emituje se na izvršavanju sa raspodjelom iznosa

**Validacioni limiti:**

- Agent commission: max **20%**
- Player bonus: max **30%**
- Sell-on percentage: max **50%**

---

## 🖥️ Backend API

### server.js

Express 5 server sa:

- CORS middleware (omnidirektionalni)
- JSON body parser
- MongoDB konekcija via Mongoose
- Transfer routes na `/api/transfers`

### transferController.js

| Funkcija          | Opis                                                               |
| ----------------- | ------------------------------------------------------------------ |
| `getAllTransfers` | Dohvata sve transfere sa blockchain-a, formatira ih                |
| `getTransferById` | Dohvata jedan transfer po ID                                       |
| `getStats`        | Vraća ukupan broj transfera, completed, pending, ukupnu vrijednost |
| `syncTransfers`   | Sinkronizira sve transfere sa blockchain-a u MongoDB               |

### Transfer.js (Mongoose Model)

Schema čuva sve polje transfera + `transactionHash`, `blockNumber`, i auto `createdAt`/`updatedAt` timestamps.

---

## 🖼️ Frontend App

### Pages

- **Dashboard** — Gaza page sa stats cards (CountUp animacija), Analytics charts, filter (All/Pending/Completed), search by player, grid TransferCard-ova, + forma za kreaciju
- **TransferDetails** — Full detail page sa breakdown distribucije, progress bars, Etherscan links

### Components

- **Header** — Sticky nav sa logo, Dashboard/Transfers links, MetaMask connect + balance display
- **Analytics** — 4 summary cards + 3 charts (Status Pie, Fees Bar, Distribution Stacked Bar)
- **CreateTransferForm** — Form sa validacijom adresa (ethers.isAddress), toast notifikacija, blockchain tx
- **TransferCard** — Card prikaz transfera sa execute button, FROM→TO flow, Etherscan link

### Services

- **apiService** — Axios wrapper za backend REST API
- **walletService** — MetaMask integracija: connect, Sepolia switch, createTransfer, executeTransfer, event listeners

---

## 🚀 Getting Started

### Prerequisites

- Node.js >= 18
- npm >= 9
- MetaMask browser extension
- MongoDB (lokalni ili Atlas)
- Sepolia testnet ETH (sa faucet-om)

---

### 1. Kloniranje projekta

```bash
git clone https://github.com/hgluhacevic1/football-transfer-blockchain.git
cd football-transfer-blockchain
```

> Nije potrebna nikakva konfiguracija niti API ključevi: bez `.env` fajlova sistem koristi javni Sepolia RPC endpoint (`https://ethereum-sepolia-rpc.publicnode.com`) i adresu ugovora `0x69f5a9858D258567a47Bbbd9eD41818b93970D6c`.

---

### 2. Blockchain (testovi i gas potrošnja)

```bash
cd blockchain
npm install
npx hardhat test                  # 14 testova na lokalnoj Hardhat mreži
REPORT_GAS=true npx hardhat test  # ispis gas potrošnje (PowerShell: $env:REPORT_GAS="true"; npx hardhat test)
```

**Deploy na lokalnu mrežu:**

```bash
npx hardhat run scripts/deploy.js
```

**Deploy na Sepolia / ponovno mjerenje vremena potvrde** (šalju stvarne transakcije, pa traže vlastiti testni nalog sa Sepolia ETH-om – u `blockchain/.env` upisati samo `PRIVATE_KEY`, vidjeti `.env.example`):

```bash
npx hardhat run scripts/deploy.js --network sepolia
npx hardhat run scripts/measureSettlement.js --network sepolia
```

---

### 3. Backend

```bash
cd backend
npm install
npm start         # http://localhost:5000/api/transfers
```

Transferi se čitaju direktno sa Sepolia mreže. MongoDB je opcionalan (potreban samo za `/api/transfers/sync`).

---

### 4. Frontend

```bash
cd frontend
npm install
npm run dev       # http://localhost:5173
npm run build     # production build
```

---

## 🔐 Opcionalne environment varijable

Nijedna varijabla nije obavezna za pokretanje; služe samo za zamjenu podrazumijevanih vrijednosti.

### blockchain/.env

| Varijabla | Opis | Podrazumijevano |
| --- | --- | --- |
| `PRIVATE_KEY` | privatni ključ testnog naloga – samo za deploy i mjerenje na Sepolia mreži | – |
| `ALCHEMY_API_KEY` | vlastiti Alchemy RPC endpoint | javni Sepolia RPC |
| `CONTRACT_ADDRESS_FOR_MEASUREMENT` | ugovor za mjernu skriptu | `0x69f5…0D6c` |

### backend/.env

| Varijabla | Opis | Podrazumijevano |
| --- | --- | --- |
| `SEPOLIA_RPC_URL` | RPC endpoint za čitanje stanja ugovora | javni Sepolia RPC |
| `CONTRACT_ADDRESS` | adresa deployanog ugovora | `0x69f5…0D6c` |
| `MONGODB_URI` | MongoDB baza (opcionalno) | `mongodb://localhost:27017/football-transfers` |
| `PORT` | port servera | `5000` |

---

## 📡 API Endpoints

| Method | Endpoint               | Opis                                          |
| ------ | ---------------------- | --------------------------------------------- |
| `GET`  | `/api/transfers`       | Sve transfere sa blockchain-a                 |
| `GET`  | `/api/transfers/:id`   | Jedan transfer po ID                          |
| `GET`  | `/api/transfers/stats` | Statistike (total, completed, pending, value) |
| `GET`  | `/api/transfers/sync`  | Sync transfera iz blockchain-a u MongoDB      |

**Base URL:** `http://localhost:5000/api`

### Response format

```json
{
  "success": true,
  "count": 2,
  "data": [
    {
      "transferId": 1,
      "sellingClub": "0x...",
      "buyingClub": "0x...",
      "player": "0x...",
      "agent": "0x...",
      "playerName": "Cristiano Ronaldo",
      "transferFee": "80.0",
      "agentCommission": 10,
      "playerBonus": 15,
      "sellOnPercentage": 20,
      "timestamp": "2024-01-15T10:30:00.000Z",
      "isCompleted": false
    }
  ]
}
```

---

## 📍 Deployed Contract

| Info                 | Value                                                                                                |
| -------------------- | ---------------------------------------------------------------------------------------------------- |
| **Network**          | Sepolia Testnet                                                                                      |
| **Contract Address** | `0x69f5a9858D258567a47Bbbd9eD41818b93970D6c`                                                         |
| **Etherscan**        | [View on Etherscan](https://sepolia.etherscan.io/address/0x69f5a9858D258567a47Bbbd9eD41818b93970D6c) |
| **Solidity Version** | 0.8.20                                                                                               |
| **Optimizer**        | Enabled (200 runs)                                                                                   |

---

## 💰 How Transfers Work

### 1. Kreacija transfera

Bilo koji korisnik sa MetaMask-om može kreirati transfer sa:

- Adresama kluba prodavca i kupca
- Adresom igrača i agenta
- Transfer fee (u ETH)
- Procentazima (agent commission, player bonus, sell-on)

### 2. Izvršavanje transfera

Samo **kupujući klub** (buyingClub adresa) može izvršiti transfer:

1. Šalje ukupan iznos (`transferFee`) u ETH
2. Smart contract automatski dijeli sredstva:
   - **Klub dobija:** `transferFee - agentCommission% - playerBonus%`
   - **Agent dobija:** `agentCommission%` od transferFee
   - **Igrač dobija:** `playerBonus%` od transferFee
3. Višak sredstava (ako šalje više od transferFee) se vraća pošiljaocu
4. Transfer se markira kao `isCompleted = true`

### 3. Primjer raspodjele

Za transfer od **100 ETH** sa 10% agent commission i 20% player bonus:

| Primatelja       | Procenat | Iznos  |
| ---------------- | -------- | ------ |
| Prodavajuci klub | 70%      | 70 ETH |
| Agent            | 10%      | 10 ETH |
| Igrač            | 20%      | 20 ETH |

---

## 🔒 Security

- ✅ **Access Control** — Samo buyingClub adresa može izvršiti transfer (`onlyBuyingClub` modifier)
- ✅ **Input Validation** — Sve adrese se provjeravaju, fee mora biti > 0
- ✅ **Commission Limits** — Hard caps na sve procente (agent max 20%, player max 30%, sell-on max 50%)
- ✅ **Double Execution Prevention** — `notCompleted` modifier sprečava re-execution
- ✅ **Overpayment Protection** — Višak se vraća kupcu automatski
- ✅ **OpenZeppelin** — Industry-standard contract libraries
- ✅ **Frontend Validation** — `ethers.isAddress()` za sve adrese pre submita
- ✅ **Network Check** — Auto switch na Sepolia ako korisnik ima drugu network

---

## 🧪 Testing

### Smart Contract Tests

```bash
cd blockchain
npx hardhat test
```

**9 test cases** pokrivaju:

| Test Suite            | Tests                                                            |
| --------------------- | ---------------------------------------------------------------- |
| Kreacija transfera    | ✅ Uspješna kreacija, ❌ Viška provizija (>20%), ❌ Nula cijena  |
| Izvršavanje transfera | ✅ Raspodjela sredstava, ❌ Neovlašćen sender, ❌ Nedovoljno ETH |
| Kalkulacija provizija | ✅ Tačan izračun (agent/player/klub)                             |
| Dohvaćanje transfera  | ✅ Vraća sve kreirane transfere                                  |

### Gas Costs (Sepolia)

| Operacija           | Gas        |
| ------------------- | ---------- |
| Contract Deployment | ~2,000,000 |
| Create Transfer     | ~150,000   |
| Execute Transfer    | ~80,000    |

---

## 👨‍💻 Author

Završni rad — _Primjena blockchain tehnologije u fudbalu: Transparentno upravljanje transferima i evidencija vlasništva_

---

_Made with ⚽ and ⛓️_
