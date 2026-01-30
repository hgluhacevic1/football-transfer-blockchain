const mongoose = require("mongoose");

const transferSchema = new mongoose.Schema(
  {
    transferId: {
      type: Number,
      required: true,
      unique: true,
    },
    sellingClub: {
      type: String,
      required: true,
    },
    buyingClub: {
      type: String,
      required: true,
    },
    player: {
      type: String,
      required: true,
    },
    agent: {
      type: String,
      required: true,
    },
    playerName: {
      type: String,
      required: true,
    },
    transferFee: {
      type: String, // Spremamo kao string jer su ETH brojevi veliki
      required: true,
    },
    agentCommission: {
      type: Number,
      required: true,
    },
    playerBonus: {
      type: Number,
      required: true,
    },
    sellOnPercentage: {
      type: Number,
      required: true,
    },
    timestamp: {
      type: Date,
      required: true,
    },
    isCompleted: {
      type: Boolean,
      default: false,
    },
    ipfsHash: {
      type: String,
      default: "",
    },
    transactionHash: {
      type: String,
      required: true,
    },
    blockNumber: {
      type: Number,
      required: true,
    },
  },
  {
    timestamps: true, // Dodaje createdAt i updatedAt automatski
  }
);

module.exports = mongoose.model("Transfer", transferSchema);
