import { useState, useEffect } from "react";
import apiService from "../services/apiService";
import TransferCard from "../components/TransferCard";
import CreateTransferForm from "../components/CreateTransferForm";
import "../styles/Dashboard.css";

function Dashboard() {
  const [transfers, setTransfers] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [transfersData, statsData] = await Promise.all([
        apiService.getAllTransfers(),
        apiService.getStats(),
      ]);

      setTransfers(transfersData.data);
      setStats(statsData.data);
      setError(null);
    } catch (err) {
      console.error("Error loading data:", err);
      setError("Failed to load data from blockchain");
    } finally {
      setLoading(false);
    }
  };

  const handleTransferCreated = () => {
    setShowForm(false);
    // Wait a bit for blockchain to confirm, then reload
    setTimeout(() => {
      loadData();
    }, 3000);
  };

  if (loading) {
    return (
      <div className="dashboard">
        <div className="loading">
          <div className="spinner"></div>
          <p>Loading transfers from blockchain...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard">
        <div className="error-message">
          <h3>⚠️ Error</h3>
          <p>{error}</p>
          <button onClick={loadData} className="retry-button">
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Transfer Dashboard</h1>
        <div className="header-actions">
          <button
            onClick={() => setShowForm(!showForm)}
            className="create-button"
          >
            {showForm ? "✕ Close Form" : "+ New Transfer"}
          </button>
          <button onClick={loadData} className="refresh-button">
            🔄 Refresh
          </button>
        </div>
      </div>

      {showForm && <CreateTransferForm onSuccess={handleTransferCreated} />}

      {stats && (
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">📊</div>
            <div className="stat-content">
              <h3>{stats.totalTransfers}</h3>
              <p>Total Transfers</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">✅</div>
            <div className="stat-content">
              <h3>{stats.completedTransfers}</h3>
              <p>Completed</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">⏳</div>
            <div className="stat-content">
              <h3>{stats.pendingTransfers}</h3>
              <p>Pending</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">💰</div>
            <div className="stat-content">
              <h3>{stats.totalValue} ETH</h3>
              <p>Total Value</p>
            </div>
          </div>
        </div>
      )}

      <div className="transfers-section">
        <h2>Recent Transfers</h2>
        {transfers.length === 0 ? (
          <div className="empty-state">
            <p>No transfers found</p>
          </div>
        ) : (
          <div className="transfers-grid">
            {transfers.map((transfer) => (
              <TransferCard key={transfer.transferId} transfer={transfer} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
