import { useState, useEffect } from "react";
import { Wallet } from "lucide-react";
import walletService from "../services/walletService";
import "../styles/Header.css";

function Header() {
  const [account, setAccount] = useState(null);
  const [balance, setBalance] = useState(null);
  const [connecting, setConnecting] = useState(false);

  useEffect(() => {
    if (window.ethereum && window.ethereum.selectedAddress) {
      setAccount(window.ethereum.selectedAddress);
      loadBalance(window.ethereum.selectedAddress);
    }

    if (window.ethereum) {
      window.ethereum.on("accountsChanged", (accounts) => {
        const newAccount = accounts[0] || null;
        setAccount(newAccount);
        if (newAccount) {
          loadBalance(newAccount);
        } else {
          setBalance(null);
        }
      });
    }
  }, []);

  const loadBalance = async (address) => {
    try {
      await walletService.connect();
      const balanceWei = await walletService.provider.getBalance(address);
      const balanceEth = (Number(balanceWei) / 1e18).toFixed(4);
      setBalance(balanceEth);
    } catch (error) {
      console.error("Error loading balance:", error);
      setBalance("0.0000");
    }
  };

  const connectWallet = async () => {
    setConnecting(true);
    try {
      const acc = await walletService.connect();
      setAccount(acc);
      await loadBalance(acc);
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
          <img src="/logo.png" alt="CryptoScout" className="logo-img" />
          <h1>CryptoScout</h1>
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

              {balance !== null && (
                <>
                  <span className="wallet-divider">|</span>
                  <div className="wallet-balance">
                    <Wallet size={18} color="#00d4aa" strokeWidth={2.5} />
                    <span className="balance-amount">{balance} ETH</span>
                  </div>
                </>
              )}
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
