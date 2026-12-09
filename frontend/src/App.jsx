import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import Header from "./components/Header";
import Dashboard from "./pages/Dashboard";
import TransferDetails from "./pages/TransferDetails";
import "./App.css";

function App() {
  return (
    <Router>
      <div className="App">
        <Header />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/transfer/:id" element={<TransferDetails />} />
          </Routes>
        </main>

        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: "#151b3d",
              color: "#fff",
              border: "2px solid #00d4aa",
              borderRadius: "12px",
              padding: "16px",
              fontFamily: "Ubuntu, sans-serif",
              fontWeight: "600",
            },
            success: {
              iconTheme: {
                primary: "#00d4aa",
                secondary: "#151b3d",
              },
            },
            error: {
              iconTheme: {
                primary: "#ef4444",
                secondary: "#151b3d",
              },
            },
          }}
        />
      </div>
    </Router>
  );
}

export default App;
