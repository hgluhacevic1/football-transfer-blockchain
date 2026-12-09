import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ExternalLink,
  Clock,
  CheckCircle2,
  Users,
  Wallet,
  DollarSign,
  Calendar,
  TrendingUp,
  ArrowRight,
} from "lucide-react";
import apiService from "../services/apiService";
import { config } from "../config";
import "../styles/TransferDetails.css";

function TransferDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [transfer, setTransfer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadTransferDetails();
  }, [id]);

  const loadTransferDetails = async () => {
    try {
      setLoading(true);
      const response = await apiService.getTransferById(id);
      setTransfer(response.data);
      setError(null);
    } catch (err) {
      console.error("Error loading transfer:", err);
      setError("Failed to load transfer details");
    } finally {
      setLoading(false);
    }
  };

  const formatAddress = (address) => {
    if (!address) return "";
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const formatDate = (timestamp) => {
    return new Date(timestamp).toLocaleString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (loading) {
    return (
      <div className="transfer-details">
        <div className="loading">
          <div className="spinner"></div>
          <p>Loading transfer details...</p>
        </div>
      </div>
    );
  }

  if (error || !transfer) {
    return (
      <div className="transfer-details">
        <div className="error-message">
          <h3>⚠️ Error</h3>
          <p>{error || "Transfer not found"}</p>
          <button onClick={() => navigate("/")} className="back-button">
            ← Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  // Calculate distribution
  const clubAmount =
    (parseFloat(transfer.transferFee) *
      (100 - transfer.agentCommission - transfer.playerBonus)) /
    100;
  const agentAmount =
    (parseFloat(transfer.transferFee) * transfer.agentCommission) / 100;
  const playerAmount =
    (parseFloat(transfer.transferFee) * transfer.playerBonus) / 100;

  return (
    <div className="transfer-details">
      <div className="details-container">
        {/* HEADER */}
        <div className="details-header">
          <button onClick={() => navigate("/")} className="back-button">
            <ArrowLeft size={20} />
            Back to Dashboard
          </button>
        </div>

        {/* PLAYER HEADER */}
        <div className="player-header">
          <div className="player-info">
            <h1>{transfer.playerName}</h1>
            <div className="status-badge">
              {transfer.isCompleted ? (
                <>
                  <CheckCircle2 size={24} color="#00d4aa" />
                  <span className="status-text completed">Completed</span>
                </>
              ) : (
                <>
                  <Clock size={24} color="#ed8936" />
                  <span className="status-text pending">Pending</span>
                </>
              )}
            </div>
          </div>

          <div className="transfer-id-badge">
            Transfer #{transfer.transferId}
          </div>
        </div>

        {/* MAIN INFO */}
        <div className="main-info-block">
          <div className="info-section">
            <div className="section-title">
              <DollarSign size={24} color="#00d4aa" />
              Transfer Information
            </div>

            <div className="info-rows">
              <div className="info-row">
                <div className="info-label">
                  <DollarSign size={20} color="#8b92b0" />
                  Transfer Fee
                </div>
                <div className="info-value highlight">
                  {transfer.transferFee} ETH
                </div>
              </div>

              <div className="info-row">
                <div className="info-label">
                  <Calendar size={20} color="#8b92b0" />
                  Date Created
                </div>
                <div className="info-value">
                  {formatDate(transfer.timestamp)}
                </div>
              </div>

              <div className="info-row">
                <div className="info-label">
                  <TrendingUp size={20} color="#8b92b0" />
                  Sell-on Clause
                </div>
                <div className="info-value">{transfer.sellOnPercentage}%</div>
              </div>
            </div>
          </div>

          {/* CLUBS */}
          <div className="clubs-info">
            <div className="section-title">
              <Users size={24} color="#00d4aa" />
              Clubs Involved
            </div>

            <div className="clubs-row">
              <div className="club-item">
                <div className="club-label">FROM</div>
                <div className="club-address-text">
                  {formatAddress(transfer.sellingClub)}
                </div>

                <a
                  href={`${config.BLOCK_EXPLORER}/address/${transfer.sellingClub}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="explorer-link-small"
                >
                  <ExternalLink size={14} />
                  Etherscan
                </a>
              </div>

              <div className="arrow-icon">
                <ArrowRight size={32} color="#00d4aa" strokeWidth={3} />
              </div>

              <div className="club-item">
                <div className="club-label">TO</div>
                <div className="club-address-text">
                  {formatAddress(transfer.buyingClub)}
                </div>

                <a
                  href={`${config.BLOCK_EXPLORER}/address/${transfer.buyingClub}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="explorer-link-small"
                >
                  <ExternalLink size={14} />
                  Etherscan
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* PLAYER & AGENT */}
        <div className="player-agent-block">
          <div className="section-title">
            <Users size={24} color="#00d4aa" />
            Player & Agent Details
          </div>

          <div className="player-agent-grid">
            <div className="player-agent-card">
              <div className="pa-icon player">
                <Users size={32} />
              </div>
              <div className="pa-info">
                <div className="pa-label">Player</div>
                <div className="pa-address">
                  {formatAddress(transfer.player)}
                </div>

                <a
                  href={`${config.BLOCK_EXPLORER}/address/${transfer.player}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="explorer-link-small"
                >
                  <ExternalLink size={14} />
                  View on Etherscan
                </a>
              </div>
            </div>

            <div className="player-agent-card">
              <div className="pa-icon agent">
                <Wallet size={32} />
              </div>
              <div className="pa-info">
                <div className="pa-label">Agent</div>
                <div className="pa-address">
                  {formatAddress(transfer.agent)}
                </div>

                <a
                  href={`${config.BLOCK_EXPLORER}/address/${transfer.agent}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="explorer-link-small"
                >
                  <ExternalLink size={14} />
                  View on Etherscan
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* DISTRIBUTION */}
        <div className="distribution-block">
          <div className="section-title">
            <Wallet size={24} color="#00d4aa" />
            Distribution Breakdown
          </div>

          <div className="distribution-grid">
            <div className="distribution-card">
              <div className="distribution-header">
                <div className="distribution-info">
                  <div className="distribution-icon club">
                    <Users size={28} />
                  </div>
                  <div className="distribution-text">
                    <h3>{clubAmount.toFixed(2)} ETH</h3>
                    <div className="distribution-label">Selling Club</div>
                  </div>
                </div>
                <div className="distribution-percentage">
                  {100 - transfer.agentCommission - transfer.playerBonus}%
                </div>
              </div>
              <div className="progress-bar-container">
                <div
                  className="progress-bar club"
                  style={{
                    width: `${
                      100 - transfer.agentCommission - transfer.playerBonus
                    }%`,
                  }}
                ></div>
              </div>
            </div>

            <div className="distribution-card">
              <div className="distribution-header">
                <div className="distribution-info">
                  <div className="distribution-icon agent">
                    <Wallet size={28} />
                  </div>
                  <div className="distribution-text">
                    <h3>{agentAmount.toFixed(2)} ETH</h3>
                    <div className="distribution-label">Agent Commission</div>
                  </div>
                </div>
                <div className="distribution-percentage">
                  {transfer.agentCommission}%
                </div>
              </div>
              <div className="progress-bar-container">
                <div
                  className="progress-bar agent"
                  style={{ width: `${transfer.agentCommission}%` }}
                ></div>
              </div>
            </div>

            <div className="distribution-card">
              <div className="distribution-header">
                <div className="distribution-info">
                  <div className="distribution-icon player">
                    <Users size={28} />
                  </div>
                  <div className="distribution-text">
                    <h3>{playerAmount.toFixed(2)} ETH</h3>
                    <div className="distribution-label">Player Bonus</div>
                  </div>
                </div>
                <div className="distribution-percentage">
                  {transfer.playerBonus}%
                </div>
              </div>
              <div className="progress-bar-container">
                <div
                  className="progress-bar player"
                  style={{ width: `${transfer.playerBonus}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>

        {/* CONTRACT */}
        <div className="contract-section">
          <a
            href={`${config.BLOCK_EXPLORER}/address/${config.CONTRACT_ADDRESS}`}
            target="_blank"
            rel="noopener noreferrer"
            className="contract-link"
          >
            <ExternalLink size={20} />
            View Smart Contract on Etherscan
          </a>
        </div>
      </div>
    </div>
  );
}

export default TransferDetails;
