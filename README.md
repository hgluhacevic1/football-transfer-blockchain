# CryptoScout – blockchain sistem za fudbalske transfere

Izvorni kod prototipa iz master rada **„Primjena blockchain tehnologije u fudbalu: Transparentno upravljanje transferima i evidencija vlasništva"** (Univerzitet u Sarajevu – Fakultet za saobraćaj i komunikacije).

Detaljna tehnička dokumentacija: [`blockchain/README.md`](blockchain/README.md).

## Verzije

| Oznaka | Sadržaj |
|---|---|
| `v1.0-sepolia` | Izvorni kod koji odgovara instanci ugovora deployanoj na Sepolia mreži i korištenoj za mjerenja u poglavlju 7 rada (bez ReentrancyGuard zaštite, 9 testova). |
| `v1.1-final` | Konačna verzija: ReentrancyGuard (`nonReentrant`) na `executeTransfer`, 14 automatizovanih testova, skripta `blockchain/scripts/measureSettlement.js`. |

Ugovor na Sepolia mreži: [`0x69f5a9858D258567a47Bbbd9eD41818b93970D6c`](https://sepolia.etherscan.io/address/0x69f5a9858D258567a47Bbbd9eD41818b93970D6c)

## Struktura

```
blockchain/   Solidity ugovor (Hardhat), testovi, deploy i mjerna skripta
backend/      Node.js / Express API (čitanje stanja ugovora preko RPC-a)
frontend/     React (Vite) aplikacija + MetaMask integracija
```

## Pokretanje

Potrebno: Node.js LTS (≥ 18), za rad na Sepolia mreži Alchemy API ključ i testni nalog sa Sepolia ETH-om.

```bash
# 1. Pametni ugovor – testovi i gas potrošnja (lokalna Hardhat mreža, bez .env)
cd blockchain
npm install
npx hardhat test
REPORT_GAS=true npx hardhat test        # PowerShell: $env:REPORT_GAS="true"; npx hardhat test

# 2. Mjerenje vremena potvrde executeTransfer na Sepolia mreži (15 mjerenja)
cp .env.example .env                    # popuniti ALCHEMY_API_KEY, PRIVATE_KEY, CONTRACT_ADDRESS_FOR_MEASUREMENT
npx hardhat run scripts/measureSettlement.js --network sepolia

# 3. Backend
cd ../backend
npm install
cp .env.example .env                    # popuniti MONGODB_URI, SEPOLIA_RPC_URL, CONTRACT_ADDRESS
node src/server.js                      # http://localhost:5000/api

# 4. Frontend
cd ../frontend
npm install
npm run dev                             # http://localhost:5173
```

Fajlovi `.env` sadrže tajne podatke i nisu dio repozitorija; predlošci su u `.env.example`.
