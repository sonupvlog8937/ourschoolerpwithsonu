import { createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { createActivitySlice } from "./activitySliceFactory";

const { reducer, actions, thunks, stateKey, itemKey } = createActivitySlice({
  name: "activityAdmissionQuery",
  basePath: "/api/school-activity/admission-query",
  itemKey: "admissionQueries",
  withBulkDelete: false,
});

export const sendAdmissionQueryMessage = createAsyncThunk(
  "activityAdmissionQuery/sendMessage",
  async (payload, { rejectWithValue }) => {
    try {
      const res = await axios.post("/api/school-activity/admission-query/send-message", payload);
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const fetchEnquiryQrInfo = createAsyncThunk(
  "activityAdmissionQuery/fetchQrInfo",
  async (_, { rejectWithValue }) => {
    try {
      const res = await axios.get("/api/school-activity/admission-query/qr");
      return res.data?.data ?? res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const fetchAdmissionQueries = thunks.fetchItems;
export const createAdmissionQuery = thunks.createItem;
export const updateAdmissionQuery = thunks.updateItem;
export const updateAdmissionQueryStatus = thunks.patchItem;
export const deleteAdmissionQuery = thunks.deleteItem;
export const { clearMessages } = actions;
export const selectAdmissionQueryState = (state) => state[stateKey];
export const selectAdmissionQueries = (state) => state[stateKey][itemKey];

const activityAdmissionQueryReducer = reducer;
export default activityAdmissionQueryReducer;
