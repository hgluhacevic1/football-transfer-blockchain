export const config = {
  // Backend API
  API_URL: "http://localhost:5000/api",

  // Smart Contract
  CONTRACT_ADDRESS: "0x69f5a9858D258567a47Bbbd9eD41818b93970D6c",
  SEPOLIA_CHAIN_ID: "0xaa36a7", // 11155111 u hex

  // Network details
  NETWORK_NAME: "Sepolia Test Network",
  RPC_URL: "https://ethereum-sepolia-rpc.publicnode.com",
  BLOCK_EXPLORER: "https://sepolia.etherscan.io",
};

// Contract ABI - samo najbitnije funkcije
export const CONTRACT_ABI = [
  "function transferCount() view returns (uint256)",
  "function getTransfer(uint256 _transferId) view returns (address sellingClub, address buyingClub, address player, string playerName, uint256 transferFee, bool isCompleted, string ipfsHash)",
  "function getAllTransfers() view returns (tuple(uint256 transferId, address sellingClub, address buyingClub, address player, address agent, string playerName, uint256 transferFee, uint256 agentCommission, uint256 playerBonus, uint256 sellOnPercentage, uint256 timestamp, bool isCompleted, string ipfsHash)[])",
  "function createTransfer(address sellingClub, address buyingClub, address player, address agent, string playerName, uint256 transferFee, uint256 agentCommission, uint256 playerBonus, uint256 sellOnPercentage) returns (uint256)",
  "event TransferCreated(uint256 indexed transferId, address indexed sellingClub, address indexed buyingClub, string playerName, uint256 transferFee)",
];
