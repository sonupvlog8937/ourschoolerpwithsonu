import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { baseUrl } from "../environment";

const getAuthHeaders = () => {
  const token = localStorage.getItem("token") || sessionStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const fetchInventoryStockReport = createAsyncThunk(
  "inventoryStockReport/fetchReport",
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${baseUrl}/reports/inventory-stock`, {
        params,
        headers: getAuthHeaders(),
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch inventory stock report"
      );
    }
  }
);

const initialState = {
  items: [],
  totals: {
    quantity: 0,
    purchasePrice: 0,
    sellingPrice: 0,
    totalPurchaseValue: 0,
    totalSellValue: 0,
    totalProfit: 0,
  },
  totalSellStockValue: 0,
  school: null,
  loading: false,
  error: null,
};

const inventoryStockReportSlice = createSlice({
  name: "inventoryStockReport",
  initialState,
  reducers: {
    clearInventoryStockReportError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchInventoryStockReport.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchInventoryStockReport.fulfilled, (state, action) => {
        state.loading = false;
        state.items = Array.isArray(action.payload?.data) ? action.payload.data : [];
        state.totals = action.payload?.totals || initialState.totals;
        state.totalSellStockValue = Number(action.payload?.totalSellStockValue || 0);
        state.school = action.payload?.school || null;
      })
      .addCase(fetchInventoryStockReport.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to load inventory stock report";
      });
  },
});

export const { clearInventoryStockReportError } = inventoryStockReportSlice.actions;
export default inventoryStockReportSlice.reducer;
