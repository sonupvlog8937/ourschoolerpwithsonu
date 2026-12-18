import { createActivitySlice } from "./activitySliceFactory";

const { reducer, actions, thunks, stateKey, itemKey } = createActivitySlice({
  name: "activityAdmissionQuery",
  basePath: "/api/school-activity/admission-query",
  itemKey: "admissionQueries",
  withBulkDelete: false,
});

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
