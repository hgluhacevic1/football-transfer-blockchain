const express = require("express");
const router = express.Router();
const transferController = require("../controllers/transferController");

// GET /api/transfers - dohvati sve transfere
router.get("/", transferController.getAllTransfers);

// GET /api/transfers/stats - dohvati statistike
router.get("/stats", transferController.getStats);

// GET /api/transfers/sync - sinkronizuj sa blockchain-om
router.get("/sync", transferController.syncTransfers);

// GET /api/transfers/:id - dohvati jedan transfer
router.get("/:id", transferController.getTransferById);

module.exports = router;
