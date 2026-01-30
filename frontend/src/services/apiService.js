import axios from "axios";
import { config } from "../config";

const api = axios.create({
  baseURL: config.API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

class ApiService {
  // Get all transfers from backend
  async getAllTransfers() {
    const response = await api.get("/transfers");
    return response.data;
  }

  // Get transfer by ID
  async getTransferById(id) {
    const response = await api.get(`/transfers/${id}`);
    return response.data;
  }

  // Get statistics
  async getStats() {
    const response = await api.get("/transfers/stats");
    return response.data;
  }

  // Sync transfers from blockchain
  async syncTransfers() {
    const response = await api.get("/transfers/sync");
    return response.data;
  }
}

export default new ApiService();
