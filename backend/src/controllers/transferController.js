const { contract } = require("../config/contract");
const { ethers } = require("ethers");
const Transfer = require("../models/Transfer");

// Dohvati sve transfere sa blockchain-a
exports.getAllTransfers = async (req, res) => {
  try {
    const transfers = await contract.getAllTransfers();

    const formattedTransfers = transfers.map((transfer) => ({
      transferId: Number(transfer.transferId),
      sellingClub: transfer.sellingClub,
      buyingClub: transfer.buyingClub,
      player: transfer.player,
      agent: transfer.agent,
      playerName: transfer.playerName,
      transferFee: ethers.formatEther(transfer.transferFee),
      agentCommission: Number(transfer.agentCommission),
      playerBonus: Number(transfer.playerBonus),
      sellOnPercentage: Number(transfer.sellOnPercentage),
      timestamp: new Date(Number(transfer.timestamp) * 1000),
      isCompleted: transfer.isCompleted,
      ipfsHash: transfer.ipfsHash,
    }));

    res.json({
      success: true,
      count: formattedTransfers.length,
      data: formattedTransfers,
    });
  } catch (error) {
    console.error("Error fetching transfers:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch transfers",
    });
  }
};

// Dohvati jedan transfer po ID-u
exports.getTransferById = async (req, res) => {
  try {
    const { id } = req.params;

    // Get all transfers and find the one we need
    const allTransfers = await contract.getAllTransfers();
    const transfer = allTransfers.find(
      (t) => Number(t.transferId) === Number(id),
    );

    if (!transfer) {
      return res.status(404).json({
        success: false,
        error: "Transfer not found",
      });
    }

    const formattedTransfer = {
      transferId: Number(transfer.transferId),
      sellingClub: transfer.sellingClub,
      buyingClub: transfer.buyingClub,
      player: transfer.player,
      agent: transfer.agent,
      playerName: transfer.playerName,
      transferFee: ethers.formatEther(transfer.transferFee),
      agentCommission: Number(transfer.agentCommission),
      playerBonus: Number(transfer.playerBonus),
      sellOnPercentage: Number(transfer.sellOnPercentage),
      timestamp: new Date(Number(transfer.timestamp) * 1000),
      isCompleted: transfer.isCompleted,
      ipfsHash: transfer.ipfsHash,
    };

    res.json({
      success: true,
      data: formattedTransfer,
    });
  } catch (error) {
    console.error("Error fetching transfer:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch transfer",
    });
  }
};

// Dohvati statistike
exports.getStats = async (req, res) => {
  try {
    const transferCount = await contract.transferCount();
    const allTransfers = await contract.getAllTransfers();

    let totalValue = BigInt(0);
    let completedCount = 0;

    allTransfers.forEach((transfer) => {
      totalValue += transfer.transferFee;
      if (transfer.isCompleted) completedCount++;
    });

    res.json({
      success: true,
      data: {
        totalTransfers: Number(transferCount),
        completedTransfers: completedCount,
        pendingTransfers: Number(transferCount) - completedCount,
        totalValue: ethers.formatEther(totalValue),
      },
    });
  } catch (error) {
    console.error("Error fetching stats:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch stats",
    });
  }
};

// Sync svih transfera u MongoDB
exports.syncTransfers = async (req, res) => {
  try {
    const transfers = await contract.getAllTransfers();

    for (const transfer of transfers) {
      await Transfer.findOneAndUpdate(
        { transferId: Number(transfer.transferId) },
        {
          transferId: Number(transfer.transferId),
          sellingClub: transfer.sellingClub,
          buyingClub: transfer.buyingClub,
          player: transfer.player,
          agent: transfer.agent,
          playerName: transfer.playerName,
          transferFee: transfer.transferFee.toString(),
          agentCommission: Number(transfer.agentCommission),
          playerBonus: Number(transfer.playerBonus),
          sellOnPercentage: Number(transfer.sellOnPercentage),
          timestamp: new Date(Number(transfer.timestamp) * 1000),
          isCompleted: transfer.isCompleted,
          ipfsHash: transfer.ipfsHash,
          transactionHash: "0x0", // Placeholder
          blockNumber: 0, // Placeholder
        },
        { upsert: true, new: true },
      );
    }

    res.json({
      success: true,
      message: `Synced ${transfers.length} transfers to database`,
    });
  } catch (error) {
    console.error("Error syncing transfers:", error);
    res.status(500).json({
      success: false,
      error: "Failed to sync transfers",
    });
  }
};
