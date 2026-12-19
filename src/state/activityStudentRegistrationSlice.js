import { createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { createActivitySlice } from "./activitySliceFactory";

const { reducer, actions, thunks, stateKey, itemKey } = createActivitySlice({
  name: "activityStudentRegistration",
  basePath: "/api/school-activity/student-registration",
  itemKey: "studentRegistrations",
  withBulkDelete: false,
});

export const sendRegistrationMessage = createAsyncThunk(
  "activityStudentRegistration/sendMessage",
  async (payload, { rejectWithValue }) => {
    try {
      const res = await axios.post("/api/school-activity/student-registration/send-message", payload);
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

// NOTE: create/update accept either a plain JSON object or FormData
// (photo file + parentsInfo/guardianInfo as JSON strings). Pass through as-is.
export const fetchStudentRegistrations = thunks.fetchItems;
export const createStudentRegistration = thunks.createItem;
export const updateStudentRegistration = thunks.updateItem;
export const updateStudentRegistrationStatus = thunks.patchItem;
export const deleteStudentRegistration = thunks.deleteItem;
export const { clearMessages } = actions;
export const selectStudentRegistrationState = (state) => state[stateKey];
export const selectStudentRegistrations = (state) => state[stateKey][itemKey];

const activityStudentRegistrationReducer = reducer;
export default activityStudentRegistrationReducer;
