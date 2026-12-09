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
      const accounts = await window.ethereum.request({
        method: "eth_requestAccounts",
      });

      this.account = accounts[0];
      this.provider = new ethers.BrowserProvider(window.ethereum);
      this.signer = await this.provider.getSigner();
      this.contract = new ethers.Contract(
        config.CONTRACT_ADDRESS,
        CONTRACT_ABI,
        this.signer,
      );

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

  async switchToSepolia() {
    try {
      await window.ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: config.SEPOLIA_CHAIN_ID }],
      });
    } catch (error) {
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

  async getAllTransfers() {
    if (!this.contract) throw new Error("Wallet not connected");
    return await this.contract.getAllTransfers();
  }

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
      transferData.sellOnPercentage,
    );

    return await tx.wait();
  }

  // 🔥 FIXED: Execute transfer with proper gas limit
  async executeTransfer(transferId, value) {
    if (!this.contract) throw new Error("Wallet not connected");

    console.log("💰 Executing transfer with params:", {
      transferId,
      value: value.toString(),
      valueETH: ethers.formatEther(value),
    });

    try {
      // 🔥 FIX: Add gas limit for complex transactions
      const tx = await this.contract.executeTransfer(transferId, {
        value: value,
        gasLimit: 500000, // Enough for 3 transfers + logic
      });

      console.log("📝 Transaction sent:", tx.hash);
      return await tx.wait();
    } catch (error) {
      console.error("❌ Transaction failed:", error);

      // Parse Solidity revert reasons
      if (error.data) {
        try {
          const decodedError = this.contract.interface.parseError(error.data);
          console.error("Contract revert reason:", decodedError);
        } catch {}
      }

      throw error;
    }
  }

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
      },
    );
  }

  // 🔥 NEW: Listen to TransferCompleted events
  onTransferCompleted(callback) {
    if (!this.contract) return;

    this.contract.on(
      "TransferCompleted",
      (transferId, totalPaid, clubReceived, agentReceived, playerReceived) => {
        callback({
          transferId: Number(transferId),
          totalPaid: ethers.formatEther(totalPaid),
          clubReceived: ethers.formatEther(clubReceived),
          agentReceived: ethers.formatEther(agentReceived),
          playerReceived: ethers.formatEther(playerReceived),
        });
      },
    );
  }

  disconnect() {
    this.provider = null;
    this.signer = null;
    this.contract = null;
    this.account = null;
  }
}

export default new WalletService();
