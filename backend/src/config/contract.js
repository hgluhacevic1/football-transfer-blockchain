const { ethers } = require("ethers");
require("dotenv").config();

// Contract ABI (samo najbitnije funkcije)
const CONTRACT_ABI = [
  "function transferCount() view returns (uint256)",
  "function getTransfer(uint256 _transferId) view returns (address sellingClub, address buyingClub, address player, string playerName, uint256 transferFee, bool isCompleted, string ipfsHash)",
  "function getAllTransfers() view returns (tuple(uint256 transferId, address sellingClub, address buyingClub, address player, address agent, string playerName, uint256 transferFee, uint256 agentCommission, uint256 playerBonus, uint256 sellOnPercentage, uint256 timestamp, bool isCompleted, string ipfsHash)[])",
  "function createTransfer(address sellingClub, address buyingClub, address player, address agent, string playerName, uint256 transferFee, uint256 agentCommission, uint256 playerBonus, uint256 sellOnPercentage) returns (uint256)",
  "event TransferCreated(uint256 indexed transferId, address indexed sellingClub, address indexed buyingClub, string playerName, uint256 transferFee)",
  "event TransferCompleted(uint256 indexed transferId, uint256 totalPaid, uint256 clubReceived, uint256 agentReceived, uint256 playerReceived)",
];

// Podrazumijevane vrijednosti: sistem radi bez ikakve konfiguracije (bez .env fajla).
// Javni Sepolia RPC endpoint ne zahtijeva API ključ; adresa je javni ugovor sa Sepolia mreže.
const DEFAULT_RPC_URL = "https://ethereum-sepolia-rpc.publicnode.com";
const DEFAULT_CONTRACT_ADDRESS = "0x69f5a9858D258567a47Bbbd9eD41818b93970D6c";

// Provider i Contract instanca (.env vrijednosti, ako postoje, imaju prednost)
const provider = new ethers.JsonRpcProvider(process.env.SEPOLIA_RPC_URL || DEFAULT_RPC_URL);
const contract = new ethers.Contract(
  process.env.CONTRACT_ADDRESS || DEFAULT_CONTRACT_ADDRESS,
  CONTRACT_ABI,
  provider
);

module.exports = { contract, provider, CONTRACT_ABI };
