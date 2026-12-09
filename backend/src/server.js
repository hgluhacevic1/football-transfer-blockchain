const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB connection (opcionalno): čitanje transfera ide direktno sa blockchaina,
// MongoDB se koristi samo za /api/transfers/sync. Bez baze API i dalje radi.
mongoose.set("bufferCommands", false);
mongoose
  .connect(
    process.env.MONGODB_URI || "mongodb://localhost:27017/football-transfers"
  )
  .then(() => console.log("✅ MongoDB connected"))
  .catch((err) =>
    console.warn(
      "⚠️  MongoDB nije dostupan (" + err.message + ") - API radi, podaci se čitaju direktno sa blockchaina; /sync nije dostupan."
    )
  );

// Routes
app.get("/", (req, res) => {
  res.json({
    message: "Football Transfer API is running!",
    endpoints: {
      transfers: "/api/transfers",
      stats: "/api/transfers/stats",
      sync: "/api/transfers/sync",
    },
  });
});

// Transfer routes
app.use("/api/transfers", require("./routes/transfers"));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📊 API endpoints available at http://localhost:${PORT}`);
});
