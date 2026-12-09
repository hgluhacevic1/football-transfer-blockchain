# CryptoScout – blockchain sistem za fudbalske transfere

Izvorni kod prototipa iz master rada **„Primjena blockchain tehnologije u fudbalu: Transparentno upravljanje transferima i evidencija vlasništva"** (Univerzitet u Sarajevu – Fakultet za saobraćaj i komunikacije).

**Sve se pokreće bez ikakve konfiguracije i bez API ključeva** – nije potrebno ništa upisivati ni kreirati `.env` fajlove. Sistem podrazumijevano koristi javni Sepolia RPC endpoint i adresu ugovora deployanog na Sepolia mreži.

Detaljna tehnička dokumentacija: [`blockchain/README.md`](blockchain/README.md).

## Verzije

| Oznaka | Sadržaj |
|---|---|
| [`v1.0-sepolia`](../../tree/v1.0-sepolia) | Izvorni kod koji odgovara instanci ugovora deployanoj na Sepolia mreži i korištenoj za mjerenja u poglavlju 7 rada (bez ReentrancyGuard zaštite, 9 testova). |
| [`v1.1-final`](../../tree/v1.1-final) | Konačna verzija: ReentrancyGuard (`nonReentrant`) na `executeTransfer`, 14 automatizovanih testova, skripta `blockchain/scripts/measureSettlement.js`. |

Ugovor na Sepolia mreži: [`0x69f5a9858D258567a47Bbbd9eD41818b93970D6c`](https://sepolia.etherscan.io/address/0x69f5a9858D258567a47Bbbd9eD41818b93970D6c)

## Struktura

```
blockchain/   Solidity ugovor (Hardhat), testovi, deploy i mjerna skripta
backend/      Node.js / Express API (čita stanje ugovora direktno sa Sepolia mreže)
frontend/     React (Vite) aplikacija + MetaMask integracija
```

## Pokretanje

Potrebno je samo [Node.js](https://nodejs.org) (LTS verzija, ≥ 18).

### 1. Testovi pametnog ugovora i gas potrošnja

```bash
cd blockchain
npm install
npx hardhat test                         # 14 testova
```

Ispis gas potrošnje (Tabela 5 i Slika 30 u radu):

```bash
REPORT_GAS=true npx hardhat test          # Git Bash / Linux / macOS
$env:REPORT_GAS="true"; npx hardhat test  # Windows PowerShell
```

### 2. Backend (API)

```bash
cd backend
npm install
npm start                                # http://localhost:5000/api/transfers
```

Transferi se čitaju direktno sa Sepolia mreže. MongoDB nije potreban; ako nije dostupan, API radi normalno, a nedostupna je samo opcionalna ruta `/api/transfers/sync`.

### 3. Frontend

```bash
cd frontend
npm install
npm run dev                              # http://localhost:5173
```

Pregled transfera radi odmah. Za kreiranje i izvršavanje transfera iz aplikacije potreban je MetaMask novčanik sa testnim Sepolia ETH-om (besplatno sa Sepolia faucet-a).

### 4. Provjera izvršenih mjerenja (bez ikakvog naloga)

Svih 15 `executeTransfer` transakcija korištenih u radu (Tabela 6, Prilog A) javno je vidljivo na Etherscan-u, npr. pregledom ugovora:
<https://sepolia.etherscan.io/address/0x69f5a9858D258567a47Bbbd9eD41818b93970D6c>

### 5. Ponovno mjerenje vremena potvrde (opcionalno)

Skripta `blockchain/scripts/measureSettlement.js` šalje **stvarne** transakcije na Sepolia mrežu, pa jedino ona traži vlastiti testni nalog sa Sepolia ETH-om (≈0,02 ETH za 15 mjerenja). U `blockchain/.env` upisati samo `PRIVATE_KEY` tog testnog naloga (predložak: `blockchain/.env.example`), zatim:

```bash
cd blockchain
npx hardhat run scripts/measureSettlement.js --network sepolia
```

Privatni ključ novčanika se, kao ni lozinka, nikada ne objavljuje: ko ima privatni ključ, ima potpunu kontrolu nad tim novčanikom.

## Opcionalna konfiguracija

Vrijednosti u `.env` fajlovima (predlošci `backend/.env.example` i `blockchain/.env.example`) nisu potrebne za pokretanje; služe samo za zamjenu podrazumijevanih postavki (npr. vlastiti Alchemy RPC endpoint ili vlastita MongoDB baza).
