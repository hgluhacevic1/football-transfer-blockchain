import { useState, useEffect } from "react";
import {
  BarChart3,
  CheckCircle,
  Clock,
  DollarSign,
  Search,
} from "lucide-react";
import CountUp from "react-countup";
import toast from "react-hot-toast";
import apiService from "../services/apiService";
import TransferCard from "../components/TransferCard";
import CreateTransferForm from "../components/CreateTransferForm";
import Analytics from "../components/Analytics";
import "../styles/Dashboard.css";

function Dashboard() {
  const [transfers, setTransfers] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const [filter, setFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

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

      toast.success("Transfers loaded successfully", {
        icon: "✓",
      });
    } catch (err) {
      console.error("Error loading data:", err);
      setError("Failed to load data from blockchain");

      toast.error("Failed to load transfers from blockchain");
    } finally {
      setLoading(false);
    }
  };

  const handleTransferCreated = () => {
    setShowForm(false);
    toast.success("Transfer created! Syncing with blockchain...", {
      icon: "✓",
    });
    setTimeout(() => {
      loadData();
    }, 3000);
  };

  const filteredTransfers = transfers.filter((transfer) => {
    if (filter === "pending" && transfer.isCompleted) return false;
    if (filter === "completed" && !transfer.isCompleted) return false;

    if (searchQuery) {
      return transfer.playerName
        .toLowerCase()
        .includes(searchQuery.toLowerCase());
    }

    return true;
  });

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
            <div className="stat-icon">
              <BarChart3 size={48} color="#00d4aa" strokeWidth={2} />
            </div>
            <div className="stat-content">
              <h3>
                <CountUp
                  start={0}
                  end={stats.totalTransfers}
                  duration={2.5}
                  separator=","
                  useEasing={true}
                  easingFn={(t, b, c, d) => {
                    return c * ((t = t / d - 1) * t * t + 1) + b;
                  }}
                />
              </h3>
              <p>Total Transfers</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">
              <CheckCircle size={48} color="#00d4aa" strokeWidth={2} />
            </div>
            <div className="stat-content">
              <h3>
                <CountUp
                  start={0}
                  end={stats.completedTransfers}
                  duration={2.5}
                  separator=","
                  useEasing={true}
                  easingFn={(t, b, c, d) => {
                    return c * ((t = t / d - 1) * t * t + 1) + b;
                  }}
                />
              </h3>
              <p>Completed</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">
              <Clock size={48} color="#00d4aa" strokeWidth={2} />
            </div>
            <div className="stat-content">
              <h3>
                <CountUp
                  start={0}
                  end={stats.pendingTransfers}
                  duration={2.5}
                  separator=","
                  useEasing={true}
                  easingFn={(t, b, c, d) => {
                    return c * ((t = t / d - 1) * t * t + 1) + b;
                  }}
                />
              </h3>
              <p>Pending</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">
              <DollarSign size={48} color="#00d4aa" strokeWidth={2} />
            </div>
            <div className="stat-content">
              <h3>
                <CountUp
                  start={0}
                  end={parseFloat(stats.totalValue)}
                  duration={3}
                  decimals={2}
                  decimal="."
                  separator=","
                  suffix=" ETH"
                  useEasing={true}
                  easingFn={(t, b, c, d) => {
                    return c * ((t = t / d - 1) * t * t + 1) + b;
                  }}
                />
              </h3>
              <p>Total Value</p>
            </div>
          </div>
        </div>
      )}

      {transfers.length > 0 && <Analytics transfers={transfers} />}

      <div className="transfers-section">
        <div className="transfers-header">
          <h2>Recent Transfers</h2>

          <div className="filters-container">
            <div className="filter-buttons">
              <button
                className={`filter-btn ${filter === "all" ? "active" : ""}`}
                onClick={() => setFilter("all")}
              >
                All ({transfers.length})
              </button>
              <button
                className={`filter-btn ${filter === "pending" ? "active" : ""}`}
                onClick={() => setFilter("pending")}
              >
                Pending ({transfers.filter((t) => !t.isCompleted).length})
              </button>
              <button
                className={`filter-btn ${filter === "completed" ? "active" : ""}`}
                onClick={() => setFilter("completed")}
              >
                Completed ({transfers.filter((t) => t.isCompleted).length})
              </button>
            </div>

            <div className="search-box">
              <Search size={20} color="#8b92b0" />
              <input
                type="text"
                placeholder="Search by player name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
        </div>

        {filteredTransfers.length === 0 ? (
          <div className="empty-state">
            <p>
              {searchQuery
                ? `No transfers found for "${searchQuery}"`
                : "No transfers found"}
            </p>
          </div>
        ) : (
          <div className="transfers-grid">
            {filteredTransfers.map((transfer) => (
              <TransferCard
                key={transfer.transferId}
                transfer={transfer}
                onExecute={loadData}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
