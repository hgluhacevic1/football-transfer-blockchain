import { ethers } from "ethers";
import { config, CONTRACT_ABI } from "../config";

class WalletService {
  constructor() {
    this.provider = null;
    this.signer = null;
    this.contract = null;
    this.account = null;
  }

  // Connect MetaMask
  async connect() {
    if (!window.ethereum) {
      throw new Error("MetaMask nije instaliran!");
    }

    try {
      // Request account access
      const accounts = await window.ethereum.request({
        method: "eth_requestAccounts",
      });

      this.account = accounts[0];

      // Setup provider and signer
      this.provider = new ethers.BrowserProvider(window.ethereum);
      this.signer = await this.provider.getSigner();

      // Setup contract
      this.contract = new ethers.Contract(
        config.CONTRACT_ADDRESS,
        CONTRACT_ABI,
        this.signer
      );

      // Check if on correct network
      const network = await this.provider.getNetwork();
      if (network.chainId !== BigInt(11155111)) {
        await this.switchToSepolia();
      }

      return this.account;
    } catch (error) {
      console.error("Error connecting wallet:", error);
      throw error;
    }
  }

  // Switch to Sepolia network
  async switchToSepolia() {
    try {
      await window.ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: config.SEPOLIA_CHAIN_ID }],
      });
    } catch (error) {
      // If network doesn't exist, add it
      if (error.code === 4902) {
        await window.ethereum.request({
          method: "wallet_addEthereumChain",
          params: [
            {
              chainId: config.SEPOLIA_CHAIN_ID,
              chainName: config.NETWORK_NAME,
              rpcUrls: [config.RPC_URL],
              blockExplorerUrls: [config.BLOCK_EXPLORER],
              nativeCurrency: {
                name: "Sepolia ETH",
                symbol: "ETH",
                decimals: 18,
              },
            },
          ],
        });
      } else {
        throw error;
      }
    }
  }

  // Get all transfers
  async getAllTransfers() {
    if (!this.contract) throw new Error("Wallet not connected");
    return await this.contract.getAllTransfers();
  }

  // Create new transfer
  async createTransfer(transferData) {
    if (!this.contract) throw new Error("Wallet not connected");

    const tx = await this.contract.createTransfer(
      transferData.sellingClub,
      transferData.buyingClub,
      transferData.player,
      transferData.agent,
      transferData.playerName,
      ethers.parseEther(transferData.transferFee.toString()),
      transferData.agentCommission,
      transferData.playerBonus,
      transferData.sellOnPercentage
    );

    return await tx.wait();
  }

  // Listen for events
  onTransferCreated(callback) {
    if (!this.contract) return;

    this.contract.on(
      "TransferCreated",
      (transferId, sellingClub, buyingClub, playerName, transferFee) => {
        callback({
          transferId: Number(transferId),
          sellingClub,
          buyingClub,
          playerName,
          transferFee: ethers.formatEther(transferFee),
        });
      }
    );
  }

  // Disconnect
  disconnect() {
    this.provider = null;
    this.signer = null;
    this.contract = null;
    this.account = null;
  }
}

export default new WalletService();
