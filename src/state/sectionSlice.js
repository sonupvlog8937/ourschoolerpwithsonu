import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { baseUrl } from "../environment";

const config = () => { const token = localStorage.getItem("token"); return { headers: { Authorization: token?.startsWith("Bearer ") ? token : `Bearer ${token || ""}` } }; };
export const fetchSections = createAsyncThunk(
  "sections/fetch",
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${baseUrl}/sections`, { ...config(), params });
      return { records: response.data.data || [], pagination: response.data.pagination || null };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Unable to load sections");
    }
  }
);
export const createSection = createAsyncThunk("sections/create", async (payload, { rejectWithValue }) => { try { return (await axios.post(`${baseUrl}/sections`, payload, config())).data.data; } catch (error) { return rejectWithValue(error.response?.data?.message || "Unable to create section"); } });
export const updateSection = createAsyncThunk("sections/update", async ({ id, updates }, { rejectWithValue }) => { try { return (await axios.put(`${baseUrl}/sections/${id}`, updates, config())).data.data; } catch (error) { return rejectWithValue(error.response?.data?.message || "Unable to update section"); } });
export const deleteSection = createAsyncThunk("sections/delete", async (id, { rejectWithValue }) => { try { await axios.delete(`${baseUrl}/sections/${id}`, config()); return id; } catch (error) { return rejectWithValue(error.response?.data?.message || "Unable to remove section"); } });
export const saveSectionPositions = createAsyncThunk("sections/savePositions", async (sections, { rejectWithValue }) => { try { await axios.put(`${baseUrl}/sections/positions`, { sections }, config()); return sections; } catch (error) { return rejectWithValue(error.response?.data?.message || "Unable to save positions"); } });

const slice = createSlice({
  name: "sections",
  initialState: { records: [], pagination: { page: 1, limit: 10, total: 0, totalPages: 1 }, loading: false, saving: false, error: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchSections.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchSections.fulfilled, (state, action) => {
        state.loading = false;
        state.records = action.payload.records;
        if (action.payload.pagination) state.pagination = action.payload.pagination;
      })
      .addCase(fetchSections.rejected, (state, action) => { state.loading = false; state.error = action.payload; })
      .addCase(createSection.fulfilled, (state, action) => { state.records.push(action.payload); })
      .addCase(updateSection.fulfilled, (state, action) => { const index = state.records.findIndex((record) => record._id === action.payload._id); if (index >= 0) state.records[index] = action.payload; })
      .addCase(deleteSection.fulfilled, (state, action) => { state.records = state.records.filter((record) => record._id !== action.payload); })
      .addCase(saveSectionPositions.fulfilled, (state, action) => { action.payload.forEach((item) => { const record = state.records.find((row) => row._id === item.id); if (record) record.position = item.position; }); });
  },
});
export default slice.reducer;
