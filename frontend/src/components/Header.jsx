import { useState, useEffect } from "react";
import walletService from "../services/walletService";
import "../styles/Header.css";

function Header() {
  const [account, setAccount] = useState(null);
  const [connecting, setConnecting] = useState(false);

  useEffect(() => {
    // Check if already connected
    if (window.ethereum && window.ethereum.selectedAddress) {
      setAccount(window.ethereum.selectedAddress);
    }

    // Listen for account changes
    if (window.ethereum) {
      window.ethereum.on("accountsChanged", (accounts) => {
        setAccount(accounts[0] || null);
      });
    }
  }, []);

  const connectWallet = async () => {
    setConnecting(true);
    try {
      const acc = await walletService.connect();
      setAccount(acc);
    } catch (error) {
      console.error("Failed to connect wallet:", error);
      alert("Failed to connect wallet: " + error.message);
    } finally {
      setConnecting(false);
    }
  };

  const formatAddress = (address) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  return (
    <header className="header">
      <div className="header-container">
        <div className="logo">
          <h1>⚽ CryptoScout</h1>
        </div>

        <nav className="nav">
          <a href="/">Dashboard</a>
          <a href="/transfers">Transfers</a>
        </nav>

        <div className="wallet-section">
          {account ? (
            <div className="wallet-info">
              <span className="wallet-indicator">🟢</span>
              <span className="wallet-address">{formatAddress(account)}</span>
            </div>
          ) : (
            <button
              className="connect-button"
              onClick={connectWallet}
              disabled={connecting}
            >
              {connecting ? "Connecting..." : "Connect Wallet"}
            </button>
          )}
        </div>
      </div>
    </header>
  );
}

export default Header;
