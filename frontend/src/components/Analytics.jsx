import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import CountUp from "react-countup";
import { TrendingUp, DollarSign, Users, Percent } from "lucide-react";
import "../styles/Analytics.css";

function Analytics({ transfers }) {
  // Prepare data for charts
  const statusData = [
    {
      name: "Completed",
      value: transfers.filter((t) => t.isCompleted).length,
      color: "#00d4aa",
    },
    {
      name: "Pending",
      value: transfers.filter((t) => !t.isCompleted).length,
      color: "#ed8936",
    },
  ];

  const playerData = transfers.map((t) => ({
    name: t.playerName.split(" ")[0],
    fee: parseFloat(t.transferFee),
    agent: ((parseFloat(t.transferFee) * t.agentCommission) / 100).toFixed(2),
    player: ((parseFloat(t.transferFee) * t.playerBonus) / 100).toFixed(2),
    club: (
      (parseFloat(t.transferFee) * (100 - t.agentCommission - t.playerBonus)) /
      100
    ).toFixed(2),
  }));

  const distributionData = transfers.map((t) => ({
    name: t.playerName,
    "Agent Fee": parseFloat(
      ((parseFloat(t.transferFee) * t.agentCommission) / 100).toFixed(2),
    ),
    "Player Bonus": parseFloat(
      ((parseFloat(t.transferFee) * t.playerBonus) / 100).toFixed(2),
    ),
    "Club Amount": parseFloat(
      (
        (parseFloat(t.transferFee) *
          (100 - t.agentCommission - t.playerBonus)) /
        100
      ).toFixed(2),
    ),
  }));

  const totalStats = {
    totalValue: transfers
      .reduce((sum, t) => sum + parseFloat(t.transferFee), 0)
      .toFixed(2),
    totalAgentFees: transfers
      .reduce(
        (sum, t) => sum + (parseFloat(t.transferFee) * t.agentCommission) / 100,
        0,
      )
      .toFixed(2),
    totalPlayerBonus: transfers
      .reduce(
        (sum, t) => sum + (parseFloat(t.transferFee) * t.playerBonus) / 100,
        0,
      )
      .toFixed(2),
    avgTransferFee: (
      transfers.reduce((sum, t) => sum + parseFloat(t.transferFee), 0) /
      transfers.length
    ).toFixed(2),
  };

  const COLORS = ["#00d4aa", "#ed8936"];

  return (
    <div className="analytics-section">
      <h2>Transfer Analytics</h2>

      {/* Summary Cards */}
      <div className="analytics-summary">
        <div className="summary-card">
          <div className="summary-icon">
            <DollarSign size={40} color="#00d4aa" strokeWidth={2} />
          </div>
          <div className="summary-content">
            <h3>
              <CountUp
                start={0}
                end={parseFloat(totalStats.totalValue)}
                duration={2.5}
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
            <p>Total Transfer Value</p>
          </div>
        </div>

        <div className="summary-card">
          <div className="summary-icon">
            <TrendingUp size={40} color="#00d4aa" strokeWidth={2} />
          </div>
          <div className="summary-content">
            <h3>
              <CountUp
                start={0}
                end={parseFloat(totalStats.avgTransferFee)}
                duration={2.5}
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
            <p>Average Transfer Fee</p>
          </div>
        </div>

        <div className="summary-card">
          <div className="summary-icon">
            <Users size={40} color="#00d4aa" strokeWidth={2} />
          </div>
          <div className="summary-content">
            <h3>
              <CountUp
                start={0}
                end={parseFloat(totalStats.totalAgentFees)}
                duration={2.5}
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
            <p>Total Agent Fees</p>
          </div>
        </div>

        <div className="summary-card">
          <div className="summary-icon">
            <Percent size={40} color="#00d4aa" strokeWidth={2} />
          </div>
          <div className="summary-content">
            <h3>
              <CountUp
                start={0}
                end={parseFloat(totalStats.totalPlayerBonus)}
                duration={2.5}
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
            <p>Total Player Bonuses</p>
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="charts-grid">
        {/* Status Pie Chart */}
        <div className="chart-card">
          <h3>Transfer Status</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={statusData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) =>
                  `${name}: ${(percent * 100).toFixed(0)}%`
                }
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {statusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Transfer Fees Bar Chart */}
        <div className="chart-card">
          <h3>Transfer Fees by Player</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={playerData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e2a5e" />
              <XAxis dataKey="name" stroke="#8b92b0" />
              <YAxis stroke="#8b92b0" />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#151b3d",
                  border: "1px solid #1e2a5e",
                  borderRadius: "8px",
                  color: "#ffffff",
                }}
              />
              <Bar dataKey="fee" fill="#00d4aa" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Money Distribution */}
        <div className="chart-card full-width">
          <h3>Money Distribution per Transfer</h3>
          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={distributionData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e2a5e" />
              <XAxis dataKey="name" stroke="#8b92b0" />
              <YAxis stroke="#8b92b0" />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#151b3d",
                  border: "1px solid #1e2a5e",
                  borderRadius: "8px",
                  color: "#ffffff",
                }}
              />
              <Legend />
              <Bar dataKey="Club Amount" stackId="a" fill="#00d4aa" />
              <Bar dataKey="Agent Fee" stackId="a" fill="#ed8936" />
              <Bar dataKey="Player Bonus" stackId="a" fill="#48bb78" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

export default Analytics;
