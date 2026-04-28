import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const API_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';

// Async thunk to fetch school data
export const fetchSchoolData = createAsyncThunk(
  'school/fetchSchoolData',
  async (_, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('No authentication token found');
      }

      const response = await axios.get(`${API_URL}/school/fetch-single`, {
        headers: {
          Authorization: token,
        },
      });

      if (response.data.success) {
        return response.data.data;
      } else {
        throw new Error(response.data.message || 'Failed to fetch school data');
      }
    } catch (error) {
      console.error('Error fetching school data:', error);
      return rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

const schoolSlice = createSlice({
  name: 'school',
  initialState: {
    data: null,
    loading: false,
    error: null,
  },
  reducers: {
    clearSchoolData: (state) => {
      state.data = null;
      state.loading = false;
      state.error = null;
    },
    setSchoolData: (state, action) => {
      state.data = action.payload;
      state.loading = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSchoolData.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSchoolData.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
        state.error = null;
      })
      .addCase(fetchSchoolData.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearSchoolData, setSchoolData } = schoolSlice.actions;
export default schoolSlice.reducer;
