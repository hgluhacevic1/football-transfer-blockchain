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

// Provider i Contract instanca
const provider = new ethers.JsonRpcProvider(process.env.SEPOLIA_RPC_URL);
const contract = new ethers.Contract(
  process.env.CONTRACT_ADDRESS,
  CONTRACT_ABI,
  provider
);

module.exports = { contract, provider, CONTRACT_ABI };
