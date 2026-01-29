# ⚽ Football Blockchain Transfer System

Blockchain sistem za transparentno upravljanje fudbalskim transferima sa automatskim plaćanjima.

## 🚀 Deployed Contract

**Network:** Sepolia Testnet  
**Contract Address:** `0x69f5a9858D258567a47Bbbd9eD41818b93970D6c`  
**Etherscan:** https://sepolia.etherscan.io/address/0x69f5a9858D258567a47Bbbd9eD41818b93970D6c

## 📋 Features

✅ Transparentni transferi igrača  
✅ Automatska raspodjela plaćanja (klub, igrač, agent)  
✅ Smart contract validacija (max provizije, bonusi)  
✅ IPFS integracija za dokumente  
✅ Sell-on clause tracking

## 🛠️ Tech Stack

- **Blockchain:** Ethereum (Solidity 0.8.20)
- **Framework:** Hardhat
- **Network:** Sepolia Testnet
- **Testing:** Mocha + Chai
- **Libraries:** OpenZeppelin, Ethers.js

## 🧪 Testing

```bash
npm test
```

**Test Results:** 9/9 passing ✅

## 🚀 Deployment

### Local Network

```bash
npx hardhat run scripts/deploy.js
```

### Sepolia Testnet

```bash
npx hardhat run scripts/deploy.js --network sepolia
```

## 📊 Contract Functions

### Create Transfer

```javascript
createTransfer(
  sellingClub, // Adresa kluba prodavca
  buyingClub, // Adresa kluba kupca
  player, // Adresa igrača
  agent, // Adresa agenta
  playerName, // Ime igrača
  transferFee, // Cijena u wei
  agentCommission, // Provizija agenta (%)
  playerBonus, // Bonus igrača (%)
  sellOnPercentage // % od naredne prodaje
);
```

### Execute Transfer

```javascript
executeTransfer(transferId, { value: transferFee });
```

Automatski distribuira:

- **Klub dobija:** transferFee - agentCommission - playerBonus
- **Agent dobija:** agentCommission%
- **Igrač dobija:** playerBonus%

### View Transfer

```javascript
getTransfer(transferId);
getAllTransfers();
calculateCommissions(transferId);
```

## 🔒 Security

✅ OpenZeppelin contracts  
✅ Input validation  
✅ Access control (only buying club can execute)  
✅ Reentrancy protection  
✅ Max commission limits (Agent: 20%, Player: 30%)

## 📈 Gas Costs (Sepolia)

- Contract Deployment: ~2,000,000 gas
- Create Transfer: ~150,000 gas
- Execute Transfer: ~80,000 gas
- Upload Document: ~50,000 gas

## 📝 Environment Variables

Create `.env` file:

```env
PRIVATE_KEY=your_metamask_private_key
ALCHEMY_API_KEY=your_alchemy_api_key
```

## 👨‍💻 Author

Završni rad - Primjena blockchain tehnologije u fudbalu

## 📅 Development Timeline

- **Day 1:** Smart contract + Tests + Deployment ✅
- **Days 2-4:** Backend API (Node.js + Express)
- **Days 5-10:** Frontend (React + Web3)
- **Days 11-29:** Features, Testing, Documentation

---

**Made with ⚽ and ⛓️**
