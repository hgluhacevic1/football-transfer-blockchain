import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ethers } from "ethers";
import toast from "react-hot-toast";
import walletService from "../services/walletService";
import { config } from "../config";
import "../styles/TransferCard.css";

function TransferCard({ transfer, onExecute }) {
  const [executing, setExecuting] = useState(false);
  const navigate = useNavigate();

  const formatAddress = (address) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const formatDate = (timestamp) => {
    return new Date(timestamp).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const handleExecute = async (e) => {
    e.stopPropagation();

    if (!window.ethereum) {
      toast.error("Please install MetaMask first!");
      return;
    }

    await walletService.connect();
    const currentWallet = walletService.account;

    console.log("🔍 Your wallet:", currentWallet);
    console.log("🔍 Buying club:", transfer.buyingClub);
    console.log(
      "🔍 Match?",
      currentWallet.toLowerCase() === transfer.buyingClub.toLowerCase(),
    );

    if (currentWallet.toLowerCase() !== transfer.buyingClub.toLowerCase()) {
      toast.error("Only buying club can execute!", {
        duration: 4000,
      });
      return;
    }

    if (transfer.isCompleted) {
      toast.error("Transfer already completed!");
      return;
    }

    const confirmed = window.confirm(
      `Execute transfer for ${transfer.playerName}?\n\n` +
        `You will pay ${transfer.transferFee} ETH\n` +
        `This will be distributed to:\n` +
        `- Club: ${((parseFloat(transfer.transferFee) * (100 - transfer.agentCommission - transfer.playerBonus)) / 100).toFixed(2)} ETH\n` +
        `- Agent: ${((parseFloat(transfer.transferFee) * transfer.agentCommission) / 100).toFixed(2)} ETH\n` +
        `- Player: ${((parseFloat(transfer.transferFee) * transfer.playerBonus) / 100).toFixed(2)} ETH`,
    );

    if (!confirmed) return;

    setExecuting(true);
    const loadingToast = toast.loading("Submitting transaction...");

    try {
      const tx = await walletService.contract.executeTransfer(
        transfer.transferId,
        {
          value: ethers.parseEther(transfer.transferFee.toString()),
          gasLimit: 500000,
        },
      );

      toast.loading("Waiting for confirmation...", {
        id: loadingToast,
      });

      await tx.wait();

      toast.success(
        `Transfer executed! ${transfer.transferFee} ETH distributed`,
        {
          id: loadingToast,
          duration: 5000,
        },
      );

      if (onExecute) onExecute();
    } catch (error) {
      console.error("Error executing transfer:", error);

      toast.error("Transaction failed. Check console for details.", {
        id: loadingToast,
        duration: 5000,
      });
    } finally {
      setExecuting(false);
    }
  };

  const handleCardClick = () => {
    navigate(`/transfer/${transfer.transferId}`);
  };

  return (
    <div className="transfer-card" onClick={handleCardClick}>
      <div className="transfer-header">
        <h3>{transfer.playerName}</h3>
        <span
          className={`status ${transfer.isCompleted ? "completed" : "pending"}`}
        >
          {transfer.isCompleted ? "✅ Completed" : "⏳ Pending"}
        </span>
      </div>

      <div className="transfer-body">
        <div className="transfer-row">
          <span className="label">Transfer ID</span>
          <span className="value">#{transfer.transferId}</span>
        </div>

        <div className="transfer-row">
          <span className="label">Transfer Fee</span>
          <span className="value highlight">{transfer.transferFee} ETH</span>
        </div>

        <div className="transfer-clubs">
          <div className="club">
            <span className="club-label">FROM</span>
            <span className="club-address">
              {formatAddress(transfer.sellingClub)}
            </span>
          </div>
          <div className="arrow">→</div>
          <div className="club">
            <span className="club-label">TO</span>
            <span className="club-address">
              {formatAddress(transfer.buyingClub)}
            </span>
          </div>
        </div>

        <div className="transfer-row">
          <span className="label">Agent Commission</span>
          <span className="value">{transfer.agentCommission}%</span>
        </div>

        <div className="transfer-row">
          <span className="label">Player Bonus</span>
          <span className="value">{transfer.playerBonus}%</span>
        </div>

        <div className="transfer-row">
          <span className="label">Sell-on Clause</span>
          <span className="value">{transfer.sellOnPercentage}%</span>
        </div>

        {!transfer.isCompleted && (
          <button
            className="execute-button"
            onClick={handleExecute}
            disabled={executing}
          >
            {executing ? "Executing..." : "💰 Execute Transfer"}
          </button>
        )}

        <div className="transfer-footer">
          <span className="date">{formatDate(transfer.timestamp)}</span>
          <a
            href={`${config.BLOCK_EXPLORER}/address/${config.CONTRACT_ADDRESS}`}
            target="_blank"
            rel="noopener noreferrer"
            className="explorer-link"
            onClick={(e) => e.stopPropagation()}
          >
            View on Etherscan →
          </a>
        </div>
      </div>
    </div>
  );
}

export default TransferCard;
