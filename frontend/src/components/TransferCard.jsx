import { config } from "../config";
import "../styles/TransferCard.css";

function TransferCard({ transfer }) {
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

  return (
    <div className="transfer-card">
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
          <span className="label">Transfer ID:</span>
          <span className="value">#{transfer.transferId}</span>
        </div>

        <div className="transfer-row">
          <span className="label">Transfer Fee:</span>
          <span className="value highlight">{transfer.transferFee} ETH</span>
        </div>

        <div className="transfer-clubs">
          <div className="club">
            <span className="club-label">From</span>
            <span className="club-address">
              {formatAddress(transfer.sellingClub)}
            </span>
          </div>
          <div className="arrow">→</div>
          <div className="club">
            <span className="club-label">To</span>
            <span className="club-address">
              {formatAddress(transfer.buyingClub)}
            </span>
          </div>
        </div>

        <div className="transfer-details">
          <div className="detail-item">
            <span>Agent Commission:</span>
            <span>{transfer.agentCommission}%</span>
          </div>
          <div className="detail-item">
            <span>Player Bonus:</span>
            <span>{transfer.playerBonus}%</span>
          </div>
          <div className="detail-item">
            <span>Sell-on Clause:</span>
            <span>{transfer.sellOnPercentage}%</span>
          </div>
        </div>

        <div className="transfer-footer">
          <span className="date">{formatDate(transfer.timestamp)}</span>
          <a
            href={`${config.BLOCK_EXPLORER}/address/${config.CONTRACT_ADDRESS}`}
            target="_blank"
            rel="noopener noreferrer"
            className="explorer-link"
          >
            View on Etherscan →
          </a>
        </div>
      </div>
    </div>
  );
}

export default TransferCard;
