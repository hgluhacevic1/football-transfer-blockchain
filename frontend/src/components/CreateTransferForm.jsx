import { useState } from "react";
import { ethers } from "ethers";
import toast from "react-hot-toast";
import walletService from "../services/walletService";
import "../styles/CreateTransferForm.css";

function CreateTransferForm({ onSuccess }) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    playerName: "",
    sellingClub: "",
    buyingClub: "",
    player: "",
    agent: "",
    transferFee: "",
    agentCommission: "10",
    playerBonus: "15",
    sellOnPercentage: "20",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Validate addresses
      if (!ethers.isAddress(formData.sellingClub)) {
        throw new Error("Invalid selling club address");
      }
      if (!ethers.isAddress(formData.buyingClub)) {
        throw new Error("Invalid buying club address");
      }
      if (!ethers.isAddress(formData.player)) {
        throw new Error("Invalid player address");
      }
      if (!ethers.isAddress(formData.agent)) {
        throw new Error("Invalid agent address");
      }

      const loadingToast = toast.loading("Creating transfer on blockchain...");

      // Create transfer on blockchain
      const receipt = await walletService.createTransfer({
        sellingClub: formData.sellingClub,
        buyingClub: formData.buyingClub,
        player: formData.player,
        agent: formData.agent,
        playerName: formData.playerName,
        transferFee: formData.transferFee,
        agentCommission: parseInt(formData.agentCommission),
        playerBonus: parseInt(formData.playerBonus),
        sellOnPercentage: parseInt(formData.sellOnPercentage),
      });

      toast.success("Transfer created successfully!", {
        id: loadingToast,
        duration: 5000,
      });

      // Reset form
      setFormData({
        playerName: "",
        sellingClub: "",
        buyingClub: "",
        player: "",
        agent: "",
        transferFee: "",
        agentCommission: "10",
        playerBonus: "15",
        sellOnPercentage: "20",
      });

      if (onSuccess) onSuccess();
    } catch (error) {
      console.error("Error creating transfer:", error);
      toast.error("Failed to create transfer. Check console for details.", {
        duration: 5000,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-transfer-form">
      <h2>Create New Transfer</h2>

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Player Name *</label>
          <input
            type="text"
            name="playerName"
            value={formData.playerName}
            onChange={handleChange}
            placeholder="e.g. Kylian Mbappé"
            required
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Transfer Fee (ETH) *</label>
            <input
              type="number"
              name="transferFee"
              value={formData.transferFee}
              onChange={handleChange}
              placeholder="e.g. 50"
              step="0.01"
              min="0"
              required
            />
          </div>

          <div className="form-group">
            <label>Agent Commission (%) *</label>
            <input
              type="number"
              name="agentCommission"
              value={formData.agentCommission}
              onChange={handleChange}
              min="0"
              max="20"
              required
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Player Bonus (%) *</label>
            <input
              type="number"
              name="playerBonus"
              value={formData.playerBonus}
              onChange={handleChange}
              min="0"
              max="30"
              required
            />
          </div>

          <div className="form-group">
            <label>Sell-on Clause (%) *</label>
            <input
              type="number"
              name="sellOnPercentage"
              value={formData.sellOnPercentage}
              onChange={handleChange}
              min="0"
              max="50"
              required
            />
          </div>
        </div>

        <div className="form-group">
          <label>Selling Club Address *</label>
          <input
            type="text"
            name="sellingClub"
            value={formData.sellingClub}
            onChange={handleChange}
            placeholder="0x..."
            required
          />
        </div>

        <div className="form-group">
          <label>Buying Club Address *</label>
          <input
            type="text"
            name="buyingClub"
            value={formData.buyingClub}
            onChange={handleChange}
            placeholder="0x..."
            required
          />
        </div>

        <div className="form-group">
          <label>Player Address *</label>
          <input
            type="text"
            name="player"
            value={formData.player}
            onChange={handleChange}
            placeholder="0x..."
            required
          />
        </div>

        <div className="form-group">
          <label>Agent Address *</label>
          <input
            type="text"
            name="agent"
            value={formData.agent}
            onChange={handleChange}
            placeholder="0x..."
            required
          />
        </div>

        <button type="submit" className="submit-button" disabled={loading}>
          {loading ? "Creating Transfer..." : "Create Transfer"}
        </button>
      </form>

      <div className="form-info">
        <p>
          💡 <strong>Note:</strong> This will create a real transaction on
          Sepolia testnet. Make sure you have test ETH in your wallet.
        </p>
      </div>
    </div>
  );
}

export default CreateTransferForm;
